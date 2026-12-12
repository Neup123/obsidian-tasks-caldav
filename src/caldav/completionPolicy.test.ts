import {VTODOMapper} from './vtodoMapper';
import {ObsidianMapper} from '../tasks/obsidianMapper';
import {detectRecurrenceCompletion} from './recurrenceDetector';
import {tasksEqual} from '../sync/diff';
import type {CommonTask} from '../sync/types';

const base: CommonTask={uid:'a',title:'Repeat',status:'TODO',dueDate:'2027-01-01',startDate:null,scheduledDate:null,completedDate:null,priority:'none',tags:[],recurrenceRule:'FREQ=DAILY',body:''};
describe('Abyss completion extensions',()=>{
  const m=new VTODOMapper();
  beforeEach(()=>m.setExtendedFields(true));
  it('round-trips explicit delete policy and completion-relative recurrence',()=>{
    const task={...base,completionPolicy:'delete' as const,completionPolicyExplicit:true,recurrenceWhenDone:true};
    const data=m.taskToVTODO(task,'server');
    expect(data).toContain('X-OBSIDIAN-ON-COMPLETION:delete');
    expect(data).toContain('X-OBSIDIAN-RECURRENCE-WHEN-DONE:TRUE');
    const actual={uid:'a',...m.vtodoToTask({url:'test',data})};
    expect(tasksEqual(task,actual)).toBe(true);
    expect(new ObsidianMapper().toMarkdown(actual)).toContain('when done');
    expect(new ObsidianMapper().toMarkdown(actual)).toContain('🏁 delete');
  });
  it('never infers completion from a date move for completion-relative recurrence',()=>{
    const prior={...base,recurrenceWhenDone:true};
    expect(detectRecurrenceCompletion({...prior,dueDate:'2027-01-02'},prior).isCompletion).toBe(false);
  });
  it('clears explicit policy and recurrence marker on an ordinary rewrite',()=>{
    const data=m.taskToVTODO({...base,completionPolicy:'delete',completionPolicyExplicit:true,recurrenceWhenDone:true},'server');
    const updated=m.taskToVTODO({...base,recurrenceRule:'',completionPolicy:null,completionPolicyExplicit:false,recurrenceWhenDone:false},'server',data);
    expect(updated).not.toContain('X-OBSIDIAN-ON-COMPLETION');
    expect(updated).not.toContain('X-OBSIDIAN-RECURRENCE-WHEN-DONE');
  });
});
