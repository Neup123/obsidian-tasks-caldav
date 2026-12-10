import { strict as assert } from 'node:assert';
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
    ready: async () => success(observation),
    subscribe: callback => {
      listener = callback;
      callback({...observation, lifecycle: 'ready'});
      return success(() => { unsubscribed++; listener = undefined; });
    },
    dispose: () => { disposed++; },
    tasks: {
      list: async () => success({...observation, items: [task]}),
      get: async () => success(task),
      resolve: async () => success({type: 'found' as const, task}),
      statuses: async () => success({items: [{symbol: 'x', status: 'done' as const, defaultForStatus: true}]}),
      toggleCompletion: async () => ({ok: true, receipt: {effects: 'committed', recovery: 'none'}}),
      setStatus: async () => ({ok: true, receipt: {effects: 'committed', recovery: 'none'}}),
    },
  };
  return {
    client,
    source: new AbyssTaskSource({getApi: () => success(client)}, async () => '- [ ] **Review**'),
    emit: (lifecycle: Parameters<Listener>[0]['lifecycle'], revision = 1) => listener?.({...observation, lifecycle, revision}),
    cleanup: () => ({disposed, unsubscribed}),
  };
}

describe('Abyss scan and mutation safety', () => {
  it('reads the configured default checkbox for a newly pulled cancelled task', async () => {
    const f = fixture();
    f.client.tasks.statuses = async () => success({items: [{symbol: '-', status: 'cancelled' as const, defaultForStatus: true}]});
    assert.equal(await f.source.defaultStatusSymbol('CANCELLED'), '-');
    assert.equal(f.cleanup().disposed, 1);
  });

  it('fails if the requested status has no configured default checkbox', async () => {
    const f = fixture();
    await assert.rejects(f.source.defaultStatusSymbol('CANCELLED'), /no default checkbox/);
  });

  it('accepts a complete ready scan and releases the subscription and client', async () => {
    const f = fixture();
    const tasks = await f.source.list();
    assert.equal(tasks.length, 1);
    assert.equal(tasks[0].id, 'original');
    assert.equal(tasks[0].description, '**Review**');
    assert.deepEqual(f.cleanup(), {disposed: 1, unsubscribed: 1});
  });

  it('keeps the subscription active during associated vault reads and retries stale results', async () => {
    const f = fixture();
    let revision = 1;
    let assemblies = 0;
    f.client.tasks.list = async () => success({...observation, revision, items: [{...task, markdownTitle: 'Version ' + revision}]});
    const result = await f.source.listConsistent(async tasks => {
      assemblies++;
      assert.deepEqual(f.cleanup(), {disposed: 0, unsubscribed: 0});
      if (revision === 1) {
        revision = 2;
        f.emit('ready', revision);
      }
      return tasks.map(t => t.description);
    });
    assert.deepEqual(result, ['Version 2']);
    assert.equal(assemblies, 2);
    assert.deepEqual(f.cleanup(), {disposed: 1, unsubscribed: 1});
  });

  it('rejects a failed vault read without returning a partial snapshot', async () => {
    const f = fixture();
    await assert.rejects(f.source.listConsistent(async () => { throw new Error('Vault read failed'); }), /Vault read failed/);
    assert.deepEqual(f.cleanup(), {disposed: 1, unsubscribed: 1});
  });

  it('does not accept a page after the provider leaves ready with the same observation', async () => {
    const f = fixture();
    f.client.tasks.list = async () => {
      f.emit('failed');
      return success({...observation, items: [task]});
    };
    await assert.rejects(f.source.list(), /refusing incomplete sync/);
    assert.deepEqual(f.cleanup(), {disposed: 1, unsubscribed: 1});
  });

  it('discards staged pages and restarts on a changed observation', async () => {
    const f = fixture();
    const updated = {...observation, revision: 2};
    let page = 0;
    f.client.tasks.list = async ({cursor}) => {
      page++;
      if (page === 1) return success({...observation, items: [task], nextCursor: 'next'});
      if (page === 2) {
        assert.equal(cursor, 'next');
        f.emit('ready', 2);
        return success({...updated, items: [task]});
      }
      assert.equal(cursor, undefined);
      return success({...updated, items: [{...task, title: 'New', markdownTitle: 'New'}]});
    };
    const tasks = await f.source.list();
    assert.deepEqual(tasks.map(t => t.description), ['New']);
    assert.equal(page, 3);
  });

  it('rejects a committed receipt requiring reconciliation rather than claiming success', async () => {
    const f = fixture();
    f.client.tasks.toggleCompletion = async () => ({ok: true, receipt: {effects: 'committed', recovery: 'reconcile'}});
    await assert.rejects(f.source.setStatus(mapAbyssTask(task, '- [ ] Review'), 'DONE', true), /requires reconciliation/);
    assert.equal(f.cleanup().disposed, 1);
  });

  it('rejects repeated pagination cursors', async () => {
    const f = fixture();
    f.client.tasks.list = async () => success({...observation, items: [task], nextCursor: 'loop'});
    await assert.rejects(f.source.list(), /repeated cursor/);
    assert.deepEqual(f.cleanup(), {disposed: 1, unsubscribed: 1});
  });

  it('uses the resolved revision and accepts verified readback', async () => {
    const f = fixture();
    let completed = false;
    f.client.tasks.resolve = async () => success({type: 'found' as const, task: completed ? {...task, status: 'done' as const, statusSymbol: 'x'} : task});
    f.client.tasks.setStatus = async input => {
      assert.equal(input.target, task.target);
      assert.equal(input.expectedRevision, task.revision);
      assert.equal(input.symbol, 'x');
      assert.ok(input.expiresAt > Date.now());
      completed = true;
      return {ok: true, receipt: {effects: 'committed', recovery: 'reread'}};
    };
    const result = await f.source.setStatus(mapAbyssTask(task, '- [ ] Review'), 'DONE');
    assert.equal(result.task?.isDone, true);
  });

  it('returns a distinct next recurring occurrence only with a settled receipt', async () => {
    const f = fixture();
    f.client.tasks.toggleCompletion = async () => ({ok: true, receipt: {effects: 'committed', recovery: 'none', next: {target: 'next', task: {...task, target: 'next', authoredId: 'next-id'}}}});
    const result = await f.source.setStatus(mapAbyssTask(task, '- [ ] Review'), 'DONE', true);
    assert.equal(result.nextId, 'next-id');
  });

  it('does not claim a status write succeeded if readback still has the old status', async () => {
    const f = fixture();
    await assert.rejects(f.source.setStatus(mapAbyssTask(task, '- [ ] Review'), 'DONE'), /status.*read back/);
    assert.equal(f.cleanup().disposed, 1);
  });
});
