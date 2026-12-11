import { browser, expect } from '@wdio/globals';
import { DOMParser } from '@xmldom/xmldom';
import ICAL from 'ical.js';
import { createIsolatedCalendar } from '../../helpers/radicaleSetup';
import { useCalendarUrl, waitForTaskInCache, syncNow } from '../helpers/pluginConfig';
import { fetchVtodos } from '../helpers/calendarQuery';
import { putVtodo, buildVtodoIcs } from '../helpers/serverVtodo';
import { setFileContent } from '../helpers/vaultEdit';

const abyss = process.env.FORK_TEST_SOURCE === 'abyss';
const parentTitle = 'Fork acceptance parent plan';
const childTitle = 'Fork acceptance child';

async function serverTasks(calendar: string) {
  const xml = new DOMParser().parseFromString(await fetchVtodos(calendar), 'application/xml');
  const nodes = xml.getElementsByTagNameNS('urn:ietf:params:xml:ns:caldav', 'calendar-data');
  return Array.from({length: nodes.length}, (_, index) => {
    const root = new ICAL.Component(ICAL.parse(nodes.item(index)?.textContent ?? '') as unknown[]);
    return {root, todo: root.getFirstSubcomponent('vtodo')!};
  });
}
async function vaultText() {
  return browser.executeObsidian(async ({app}) => app.vault.read(app.vault.getAbstractFileByPath('Tasks.md') as any));
}
async function waitForProvider(text: string) {
  if (!abyss) return waitForTaskInCache(text);
  await browser.waitUntil(async () => browser.executeObsidian(async ({app}, title) => {
    const plugin = (app as any).plugins.plugins['abyss-tasks'];
    const acquired = plugin?.getApi(1, {consumerId:'fork-acceptance'});
    if (!acquired?.ok) return false;
    const client = acquired.value;
    try {
      const ready = await client.ready();
      if (!ready.ok) return false;
      const page = await client.tasks.list({limit:100});
      return page.ok && page.value.items.some((task:any) => task.title.includes(title) || task.markdownTitle.includes(title));
    } finally { client.dispose(); }
  }, text), {timeout:30000,interval:500,timeoutMsg:'Abyss did not index '+text});
}

describe('Fork acceptance with '+(abyss?'Abyss 2.4.0':'Tasks'), function () {
  let calendarName: string;
  let cleanup: (()=>Promise<void>)|undefined;

  before(async function () {
    const cal = await createIsolatedCalendar();
    calendarName = cal.calendarName;
    cleanup = cal.cleanup;
    await useCalendarUrl(calendarName);
    await browser.executeObsidian(async ({app}, source) => {
      const plugin = (app as any).plugins.plugins['tasks-caldav-sync'];
      Object.assign(plugin.settings, {
        taskSource: source, includeObsidianLink:true, notesCleaning:'markdown', obsidianLinkFormat:'markdown',
        requireManualConflictResolution:false, newTasksDestination:'Tasks.md',
      });
      await plugin.saveSettings();
    }, abyss?'abyss':'tasks');
  });
  after(async function () { await cleanup?.(); });

  it('projects title and notes, writes the parent relation, preserves authored text, and round-trips a new remote child', async function () {
    await setFileContent('Tasks.md', [
      '- [ ] **Fork acceptance parent** [[Note|plan]] #sync'+(abyss?' ⏰ 08:15 ⏱️ 1h30m ⏫':''),
      '    - ==authored note==',
      '    - [ ] '+childTitle+' #sync',
    ].join('\n'));
    await waitForProvider('Fork acceptance parent');
    await waitForProvider(childTitle);
    await syncNow();
    await browser.waitUntil(async () => {
      const rows = await serverTasks(calendarName);
      return rows.some(x=>x.todo.getFirstPropertyValue('summary')===parentTitle) && rows.some(x=>x.todo.getFirstPropertyValue('summary')===childTitle);
    }, {timeout:20000,interval:500,timeoutMsg:'both projected tasks did not reach CalDAV'});
    const rows = await serverTasks(calendarName);
    expect(rows).toHaveLength(2);
    const parent = rows.find(x=>x.todo.getFirstPropertyValue('summary')===parentTitle)!;
    const child = rows.find(x=>x.todo.getFirstPropertyValue('summary')===childTitle)!;
    const uid = String(parent.todo.getFirstPropertyValue('uid'));
    expect(String(parent.todo.getFirstPropertyValue('description'))).toMatch(/^authored note\n\n\[Open in Obsidian\]\(obsidian:\/\/open\?vault=.+\)$/);
    expect(child.todo.getFirstPropertyValue('related-to')).toBe(uid);
    expect(child.todo.getFirstProperty('related-to')?.getParameter('reltype')).toBe('PARENT');
    if (abyss) {
      expect(parent.todo.getFirstPropertyValue('x-obsidian-time')).toBe('08:15');
      expect(parent.todo.getFirstPropertyValue('x-obsidian-duration')).toBe('90');
      expect(Number(parent.todo.getFirstPropertyValue('priority'))).toBe(3);
      parent.todo.updatePropertyWithValue('x-obsidian-time','09:45');
      parent.todo.updatePropertyWithValue('x-obsidian-duration','60');
    }
    parent.todo.updatePropertyWithValue('due',ICAL.Time.fromDateString('2027-01-03'));
    // Once a due date exists, its clock carries the time.
    if (abyss) {
      const due = ICAL.Time.fromString('2027-01-03T09:45:00');
      parent.todo.updatePropertyWithValue('due',due);
      parent.todo.removeAllProperties('x-obsidian-time');
    }
    await putVtodo(calendarName,uid,parent.root.toString());
    await syncNow();
    await browser.waitUntil(async()=> (await vaultText()).includes('2027-01-03'),{timeout:20000,interval:500});
    const written = await vaultText();
    expect(written).toContain('**Fork acceptance parent** [[Note|plan]]');
    expect(written).toContain('==authored note==');
    expect(written).not.toContain('obsidian://open');
    if(abyss) {
      expect(written).toContain('⏰ 09:45');
      expect(written).toContain('⏱️ 1h');
    }
    const remoteChild = 'Fork remote child';
    await putVtodo(calendarName,'fork-remote-child',buildVtodoIcs('fork-remote-child',remoteChild,{'RELATED-TO;RELTYPE=PARENT':uid}));
    await syncNow();
    await browser.waitUntil(async()=> (await vaultText()).includes(remoteChild),{timeout:20000,interval:500});
    expect(await vaultText()).toMatch(/^ {4}- \[ \] Fork remote child/m);
    await syncNow();
    expect(await serverTasks(calendarName)).toHaveLength(3);
  });
});
