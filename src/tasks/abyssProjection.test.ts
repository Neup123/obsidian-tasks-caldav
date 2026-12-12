import { projectProperties, externalLinkProperties, projectionSignature } from './abyssProjection';
import { VTODOMapper } from '../caldav/vtodoMapper';
import { diff } from '../sync/diff';
import type { CommonTask } from '../sync/types';
const base: CommonTask={uid:'a',title:'Task',status:'TODO',dueDate:null,startDate:null,scheduledDate:null,completedDate:null,priority:'none',tags:[],recurrenceRule:'',body:''};
describe('Abyss wire metadata',()=>{
  const values=projectProperties([{text:'Hello, world;\nsecond line',timestamp:{precision:'day',value:'2026-12-12'}}],[
    {state:'closed',startMs:1000,endMs:61000,note:'note'},{state:'running',startMs:70000},{state:'broken',issue:'invalid-start'}
  ],{id:'urn:obsidian-project:abc',data:{name:'Project',fields:[{id:'budget',value:42}]}});
  values.push(...externalLinkProperties('[Reference](https://example.org/ref) ![Image](https://example.org/image.png) [Private](file:///private.txt) <mailto:test@example.org>'));
  it('round-trips marked standard properties, typed URIs and JSON text',()=>{
    const mapper=new VTODOMapper();mapper.setExtendedFields(true);
    const wire=mapper.taskToVTODO({...base,abyssProjection:values},'a');
    expect(wire).toContain('COMMENT;');
    expect(wire).toContain('LINK;');
    expect(wire).toContain('ATTACH;');
    expect(wire).toContain('REFID;');
    expect(wire).not.toContain('private.txt');
    const remote=mapper.vtodoToTask({url:'a',data:wire});
    expect(projectionSignature(remote.abyssProjection)).toEqual(projectionSignature(values));
    expect(values.find(v=>v.name==='x-obsidian-tracked-ms')?.value).toBe('60000');
  });
  it('removes only plugin-owned properties when source metadata is cleared',()=>{
    const mapper=new VTODOMapper();mapper.setExtendedFields(true);
    const original=mapper.taskToVTODO({...base,abyssProjection:values},'a').replace('END:VTODO','COMMENT:Foreign comment\r\nATTACH:https://example.org/foreign\r\nEND:VTODO');
    const updated=mapper.taskToVTODO({...base,abyssProjection:[]},'a',original);
    expect(updated).toContain('COMMENT:Foreign comment');
    expect(updated).toContain('https://example.org/foreign');
    expect(mapper.vtodoToTask({url:'a',data:updated}).abyssProjection).toEqual([]);
  });
  it('pushes changed projections without a false content conflict and is idempotent',()=>{
    const local={...base,abyssProjection:values};
    const remote={...base,abyssProjection:[]};
    expect(diff([local],[remote],[base],'caldav-wins').toCalDAV).toHaveLength(1);
    expect(diff([local],[{...base,abyssProjection:[...values].reverse()}],[base],'caldav-wins').toCalDAV).toHaveLength(0);
    const edit={...remote,title:'Remote edit'};
    const changes=diff([local],[edit],[base],'caldav-wins');
    expect(changes.toObsidian).toHaveLength(1);
    expect(changes.toCalDAV).toHaveLength(0);
    expect(changes.conflicts).toHaveLength(0);
  });
  it('does not manage rich fields for ordinary Tasks',()=>{
    expect(diff([base],[{...base,abyssProjection:values}],[base],'caldav-wins').toCalDAV).toHaveLength(0);
    const mapper=new VTODOMapper();
    const wire=mapper.taskToVTODO({...base,abyssProjection:values},'a');
    expect(mapper.taskToVTODO(base,'a',wire)).toContain('COMMENT;');
  });
});
