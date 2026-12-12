import { planStatusWrite, statusFromVTODO } from './statusPlan';

describe('CalDAV status transition contract', () => {
  it.each(['NEEDS-ACTION', 'IN-PROCESS', ''])('preserves open or absent status %s on metadata updates', current => {
    expect(planStatusWrite(current, 'TODO', true)).toEqual({resetProgress:false});
  });
  it.each(['COMPLETED', 'CANCELLED'])('reopens %s and clears stale progress', current => {
    expect(planStatusWrite(current, 'TODO', true)).toEqual({status:'NEEDS-ACTION', resetProgress:true});
  });
  it('creates an open task', () => expect(planStatusWrite('', 'TODO', false)).toEqual({status:'NEEDS-ACTION',resetProgress:false}));
  it.each([['DONE','COMPLETED'], ['CANCELLED','CANCELLED']] as const)('writes terminal status %s', (desired, raw) => {
    expect(planStatusWrite('IN-PROCESS', desired, true)).toEqual({status:raw,resetProgress:false});
    expect(statusFromVTODO(raw)).toBe(desired);
  });
  it('maps in-progress to TODO', () => expect(statusFromVTODO('IN-PROCESS')).toBe('TODO'));
});

 describe('Abyss explicit IN-PROCESS transitions', () => {
  it('distinguishes in-progress only in extended mode', () => { expect(statusFromVTODO('IN-PROCESS', true)).toBe('IN_PROGRESS'); expect(statusFromVTODO('IN-PROCESS')).toBe('TODO'); });
  it('keeps ongoing progress and resets stale progress on explicit reopening', () => { expect(planStatusWrite('IN-PROCESS','IN_PROGRESS',true,true)).toEqual({status:'IN-PROCESS',resetProgress:false}); expect(planStatusWrite('IN-PROCESS','TODO',true,true)).toEqual({status:'NEEDS-ACTION',resetProgress:true}); expect(planStatusWrite('COMPLETED','IN_PROGRESS',true,true)).toEqual({status:'IN-PROCESS',resetProgress:true}); });
 });
