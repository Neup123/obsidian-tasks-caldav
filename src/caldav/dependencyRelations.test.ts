import ICAL from 'ical.js';
import {VTODOMapper} from './vtodoMapper';
import {assertAcyclicDependencies, dependencySetsEqual, mergeAuthoredDependencies} from '../sync/dependencies';
import type {CommonTask} from '../sync/types';

const base: CommonTask = {uid:'local',title:'Child',status:'TODO',dueDate:null,startDate:null,scheduledDate:null,completedDate:null,priority:'none',tags:[],recurrenceRule:'',body:''};
const todo = (data:string)=>new ICAL.Component(ICAL.parse(data) as unknown[]).getFirstSubcomponent('vtodo')!;
describe('RFC 9253 dependency relations',()=>{
  const m=new VTODOMapper();
  beforeEach(()=>m.setExtendedFields(true));
  it('exports all prerequisites separately from PARENT and reads them',()=>{
    const data=m.taskToVTODO({...base,parentUid:'p1',dependencyUids:['p1','p2','p2']},'c');
    const props=todo(data).getAllProperties('related-to');
    expect(props.filter(p=>p.getParameter('reltype')==='DEPENDS-ON').map(p=>p.getFirstValue())).toEqual(['p1','p2']);
    const read=m.vtodoToTask({url:'test',data});
    expect(read.parentUid).toBe('p1');
    expect(read.dependencyUids).toEqual(['p1','p2']);
  });
  it('clears managed dependencies without deleting unrelated foreign edges',()=>{
    const data=m.taskToVTODO({...base,parentUid:'p1',dependencyUids:['p1','p2']},'c');
    const foreign=data.replace('END:VTODO','RELATED-TO;RELTYPE=DEPENDS-ON:external\r\nRELATED-TO;RELTYPE=SIBLING:other\r\nEND:VTODO');
    const updated=m.taskToVTODO({...base,parentUid:'p1',dependencyUids:[],managedDependencyIds:['p1','p2']},'c',foreign);
    const props=todo(updated).getAllProperties('related-to');
    expect(props.map(p=>p.getFirstValue()).sort()).toEqual(['external','other','p1']);
  });
  it('preserves local unresolved IDs and the cross-note parent token',()=>{
    expect(mergeAuthoredDependencies(['local-only','p1'],['p2','p3'],new Set(['p1','p2','p3']),'p2',true)).toEqual(['p2','p3','local-only']);
    expect(dependencySetsEqual(['p1','p2'],['p2','p1'])).toBe(true);
    expect(()=>assertAcyclicDependencies(new Map([['a',['b']],['b',['a']]]))).toThrow('Cyclic');
  });
});
