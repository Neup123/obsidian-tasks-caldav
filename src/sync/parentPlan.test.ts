import { planParentChange, type ParentPlanInput } from './parentPlan';

describe('parent change planning', () => {
  const base: ParentPlanInput = {previous:'a',next:'b',structural:'a',sameNote:true,dependencies:[],known:new Set(['a','b','c'])};
  it('nests within the same note', () => expect(planParentChange(base)).toEqual({dependencies:[],move:'nest'}));
  it('uses a dependency across notes', () => expect(planParentChange({...base,sameNote:false})).toEqual({dependencies:['b'],move:'detach'}));
  it('preserves independent dependencies', () => expect(planParentChange({...base,dependencies:['a','outside'],structural:null})).toEqual({dependencies:['b','outside'],move:'none'}));
  it('prevents another synced dependency from overriding the new parent', () => expect(planParentChange({...base,dependencies:['c','outside']})).toEqual({dependencies:['b','c','outside'],move:'detach'}));
  it('detaches without dropping unsynced dependencies', () => expect(planParentChange({...base,next:null,dependencies:['outside']})).toEqual({dependencies:['outside'],move:'detach'}));
  it('rejects ambiguous detach rather than deleting an independent synced dependency', () => expect(() => planParentChange({...base,next:null,dependencies:['a','c']})).toThrow('another synced dependency'));
  it('rejects an unresolved parent', () => expect(() => planParentChange({...base,next:'remote'})).toThrow('unresolved'));
  it('leaves unchanged hierarchy alone', () => expect(planParentChange({...base,next:'a',dependencies:['a','c']})).toEqual({dependencies:['a','c'],move:'none'}));
});
