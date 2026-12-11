import { AbyssTaskSource, mapAbyssTask, type AbyssClient, type AbyssTask } from './abyssTaskSource';

const observation = {providerEpoch: 'epoch', revision: 1, generation: 1, scopeRevision: 1, semanticsRevision: 1};
const task: AbyssTask = {
  target: 'target', revision: 'r1', title: 'Review', markdownTitle: '**Review**',
  status: 'open', statusSymbol: ' ', priority: 'B', dates: {due: '2027-01-01'},
  tags: ['work'], authoredId: 'original', source: {path: 'Tasks.md', line: 2},
};
const success = <T>(value: T) => ({ok: true as const, value});
type Listener = Parameters<AbyssClient['subscribe']>[0];

function fixture() {
  let listener: Listener | undefined;
  let disposed = 0;
  let unsubscribed = 0;
  const client: AbyssClient = {
    info: {apiVersion: 1, limits: {maxPageSize: 10, maxRequestWindowMs: 60000}},
    ready: () => Promise.resolve(success(observation)),
    subscribe: callback => {
      listener = callback;
      callback({...observation, lifecycle: 'ready'});
      return success(() => { unsubscribed++; listener = undefined; });
    },
    dispose: () => { disposed++; },
    tasks: {
      list: () => Promise.resolve(success({...observation, items: [task]})),
      get: () => Promise.resolve(success(task)),
      resolve: () => Promise.resolve(success({type: 'found' as const, task})),
      statuses: () => Promise.resolve(success({items: [{symbol: 'x', status: 'done' as const, defaultForStatus: true}]})),
      toggleCompletion: () => Promise.resolve({ok: true, receipt: {effects: 'committed', recovery: 'none'}}),
      setStatus: () => Promise.resolve({ok: true, receipt: {effects: 'committed', recovery: 'none'}}),
    },
  };
  return {
    client,
    source: new AbyssTaskSource({getApi: () => success(client)}, () => Promise.resolve('- [ ] **Review**')),
    emit: (lifecycle: Parameters<Listener>[0]['lifecycle'], revision = 1) => listener?.({...observation, lifecycle, revision}),
    cleanup: () => ({disposed, unsubscribed}),
  };
}

describe('Abyss scan and mutation safety', () => {
  it('reads the configured default checkbox for a newly pulled cancelled task', async () => {
    const f = fixture();
    f.client.tasks.statuses = () => Promise.resolve(success({items: [{symbol: '-', status: 'cancelled' as const, defaultForStatus: true}]}));
    expect(await f.source.defaultStatusSymbol('CANCELLED')).toBe('-');
    expect(f.cleanup().disposed).toBe(1);
  });

  it('fails if the requested status has no configured default checkbox', async () => {
    const f = fixture();
    await expect(f.source.defaultStatusSymbol('CANCELLED')).rejects.toThrow(/no default checkbox/);
  });

  it('accepts a complete ready scan and releases the subscription and client', async () => {
    const f = fixture();
    const tasks = await f.source.list();
    expect(tasks.length).toBe(1);
    expect(tasks[0].id).toBe('original');
    expect(tasks[0].description).toBe('**Review**');
    expect(f.cleanup()).toEqual({disposed: 1, unsubscribed: 1});
  });

  it('keeps the subscription active during associated vault reads and retries stale results', async () => {
    const f = fixture();
    let revision = 1;
    let assemblies = 0;
    f.client.tasks.list = () => Promise.resolve(success({...observation, revision, items: [{...task, markdownTitle: 'Version ' + revision}]}));
    const result = await f.source.listConsistent(tasks => {
      assemblies++;
      expect(f.cleanup()).toEqual({disposed: 0, unsubscribed: 0});
      if (revision === 1) {
        revision = 2;
        f.emit('ready', revision);
      }
      return Promise.resolve(tasks.map(t => t.description));
    });
    expect(result).toEqual(['Version 2']);
    expect(assemblies).toBe(2);
    expect(f.cleanup()).toEqual({disposed: 1, unsubscribed: 1});
  });

  it('rejects a failed vault read without returning a partial snapshot', async () => {
    const f = fixture();
    await expect(f.source.listConsistent(() => Promise.reject(new Error('Vault read failed')))).rejects.toThrow(/Vault read failed/);
    expect(f.cleanup()).toEqual({disposed: 1, unsubscribed: 1});
  });

  it('does not accept a page after the provider leaves ready with the same observation', async () => {
    const f = fixture();
    f.client.tasks.list = () => {
      f.emit('failed');
      return Promise.resolve(success({...observation, items: [task]}));
    };
    await expect(f.source.list()).rejects.toThrow(/refusing incomplete sync/);
    expect(f.cleanup()).toEqual({disposed: 1, unsubscribed: 1});
  });

  it('discards staged pages and restarts on a changed observation', async () => {
    const f = fixture();
    const updated = {...observation, revision: 2};
    let page = 0;
    f.client.tasks.list = ({cursor}) => {
      page++;
      if (page === 1) return Promise.resolve(success({...observation, items: [task], nextCursor: 'next'}));
      if (page === 2) {
        expect(cursor).toBe('next');
        f.emit('ready', 2);
        return Promise.resolve(success({...updated, items: [task]}));
      }
      expect(cursor).toBe(undefined);
      return Promise.resolve(success({...updated, items: [{...task, title: 'New', markdownTitle: 'New'}]}));
    };
    const tasks = await f.source.list();
    expect(tasks.map(t => t.description)).toEqual(['New']);
    expect(page).toBe(3);
  });

  it('rejects a committed receipt requiring reconciliation rather than claiming success', async () => {
    const f = fixture();
    f.client.tasks.toggleCompletion = () => Promise.resolve({ok: true, receipt: {effects: 'committed', recovery: 'reconcile'}});
    await expect(f.source.setStatus(mapAbyssTask(task, '- [ ] Review'), 'DONE', true)).rejects.toThrow(/requires reconciliation/);
    expect(f.cleanup().disposed).toBe(1);
  });

  it('rejects repeated pagination cursors', async () => {
    const f = fixture();
    f.client.tasks.list = () => Promise.resolve(success({...observation, items: [task], nextCursor: 'loop'}));
    await expect(f.source.list()).rejects.toThrow(/repeated cursor/);
    expect(f.cleanup()).toEqual({disposed: 1, unsubscribed: 1});
  });

  it('uses the resolved revision and accepts verified readback', async () => {
    const f = fixture();
    let completed = false;
    f.client.tasks.resolve = () => Promise.resolve(success({type: 'found' as const, task: completed ? {...task, status: 'done' as const, statusSymbol: 'x'} : task}));
    f.client.tasks.setStatus = input => {
      expect(input.target).toBe(task.target);
      expect(input.expectedRevision).toBe(task.revision);
      expect(input.symbol).toBe('x');
      expect(input.expiresAt > Date.now()).toBe(true);
      completed = true;
      return Promise.resolve({ok: true, receipt: {effects: 'committed', recovery: 'reread'}});
    };
    const result = await f.source.setStatus(mapAbyssTask(task, '- [ ] Review'), 'DONE');
    expect(result.task?.isDone).toBe(true);
  });

  it('returns a distinct next recurring occurrence only with a settled receipt', async () => {
    const f = fixture();
    f.client.tasks.toggleCompletion = () => Promise.resolve({ok: true, receipt: {effects: 'committed', recovery: 'none', next: {target: 'next', task: {...task, target: 'next', authoredId: 'next-id'}}}});
    const result = await f.source.setStatus(mapAbyssTask(task, '- [ ] Review'), 'DONE', true);
    expect(result.nextId).toBe('next-id');
  });

  it('does not claim a status write succeeded if readback still has the old status', async () => {
    const f = fixture();
    await expect(f.source.setStatus(mapAbyssTask(task, '- [ ] Review'), 'DONE')).rejects.toThrow(/status.*read back/);
    expect(f.cleanup().disposed).toBe(1);
  });
});
