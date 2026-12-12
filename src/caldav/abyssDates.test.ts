import ICAL from 'ical.js';
import {VTODOMapper} from './vtodoMapper';
import {ObsidianMapper} from '../tasks/obsidianMapper';
import {tasksEqual} from '../sync/diff';
import type {CommonTask} from '../sync/types';

const base: CommonTask = {uid:'local',title:'Dates',status:'TODO',dueDate:null,startDate:null,scheduledDate:null,completedDate:null,priority:'none',tags:[],recurrenceRule:'',body:''};
const read = (m:VTODOMapper,data:string) => m.vtodoToTask({url:'test',data});
describe('Abyss date semantics', () => {
  const m = new VTODOMapper();
  beforeEach(()=>m.setExtendedFields(true));
  it('writes creation UTC, distinct start and schedule, cancellation and time',()=>{
    const task = {...base,abyssStartDate:'2027-01-01',scheduledDate:'2027-01-02',dueDate:'2027-01-03',createdDate:'2026-12-01',cancelledDate:'2026-12-02',timeOfDay:'08:15'};
    const data = m.taskToVTODO(task,'server');
    expect(data).toMatch(/CREATED:\d{8}T\d{6}Z/);
    expect(data).toContain('DTSTART;VALUE=DATE:20270101');
    expect(data).toContain('X-OBSIDIAN-SCHEDULED-DATE:2027-01-02');
    expect(data).toContain('X-OBSIDIAN-TIME:08:15');
    const actual = {...read(m,data),uid:'local'};
    expect(tasksEqual(task,actual)).toBe(true);
    const line = new ObsidianMapper().toMarkdown(actual);
    expect(line).toContain('➕ 2026-12-01');
    expect(line).toContain('🛫 2027-01-01');
    expect(line).toContain('⏳ 2027-01-02');
    expect(line).toContain('❌ 2026-12-02');
  });
  it('reads legacy DTSTART as scheduled and does not invent a separate start',()=>{
    const data = m.taskToVTODO({...base,scheduledDate:'2027-01-02'},'server');
    expect(read(m,data)).toMatchObject({scheduledDate:'2027-01-02',abyssStartDate:null});
  });
  it('preserves exact foreign CREATED instant on unrelated edits',()=>{
    const data = m.taskToVTODO({...base,createdDate:'2026-12-01'},'server');
    const old = new ICAL.Component(ICAL.parse(data) as unknown[]).getFirstSubcomponent('vtodo')!;
    const before = String(old.getFirstPropertyValue('created'));
    const updated = m.taskToVTODO({...base,createdDate:'2026-12-01',title:'changed'},'server',data);
    expect(String(new ICAL.Component(ICAL.parse(updated) as unknown[]).getFirstSubcomponent('vtodo')!.getFirstPropertyValue('created'))).toBe(before);
  });
  it('clears managed fields but leaves ordinary Tasks dates unmanaged',()=>{
    const data=m.taskToVTODO({...base,abyssStartDate:'2027-01-01',createdDate:'2026-12-01',cancelledDate:'2026-12-02'},'server');
    const updated=m.taskToVTODO({...base,abyssStartDate:null,createdDate:null,cancelledDate:null},'server',data);
    expect(read(m,updated)).toMatchObject({abyssStartDate:null,createdDate:null,cancelledDate:null});
    m.setExtendedFields(false);
    expect(read(m,data).createdDate).toBeUndefined();
  });
});
