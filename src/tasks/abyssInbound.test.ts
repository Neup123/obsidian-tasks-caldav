import { nativeEntryRows, patchNativeEntries, nativeEntrySignature } from './abyssInbound';
import type { AbyssWireProperty } from './abyssProjection';
const comment=(value:string,timestamp?:string):AbyssWireProperty=>({name:'comment',type:'text',value,...(timestamp?{timestamp}:{})});
const session=(startMs:number,endMs:number):AbyssWireProperty=>({name:'x-obsidian-time-entry',type:'text',value:JSON.stringify({state:'closed',startMs,endMs})});
describe('guarded native entry imports',()=>{
  const header='- [ ] Task 🆔 a';
  it('updates exact comments and adds closed sessions without touching nested tasks or description',()=>{
    const old=comment('Old','2026-12-12');
    const next=comment('New','2026-12-12');
    const time=session(Date.parse('2026-12-12T09:00:00Z'),Date.parse('2026-12-12T10:00:00Z'));
    const raw=[header,'    - > Description','    - 2026-12-12: Old','    - [ ] Child','        - untouched','- [ ] Neighbor'].join('\n');
    const updated=patchNativeEntries(raw,0,header,[old],[next,time]);
    expect(updated).toContain('    - 2026-12-12: New');
    expect(updated).toContain('2026-12-12T09:00:00.000Z → 2026-12-12T10:00:00.000Z');
    expect(updated).not.toContain('2026-12-12: Old');
    expect(updated).toContain('    - > Description\n    - [ ] Child\n        - untouched\n- [ ] Neighbor');
    expect(patchNativeEntries(updated,0,header,[next,time],[next,time])).toBe(updated);
  });
  it('preserves CRLF and supports removal of a native UTC session with zero fractional seconds',()=>{
    const time=session(Date.parse('2026-12-12T09:00:00Z'),Date.parse('2026-12-12T10:00:00Z'));
    const raw=[header,'    - 2026-12-12T09:00:00Z → 2026-12-12T10:00:00Z','- [ ] Other'].join('\r\n');
    expect(patchNativeEntries(raw,0,header,[time],[])).toBe([header,'- [ ] Other'].join('\r\n'));
  });
  it('refuses unproven, ambiguous, or partially matched source and never starts a timer',()=>{
    const old=comment('Old');
    expect(()=>patchNativeEntries(header,0,header,[old],[])).toThrow('uniquely prove');
    expect(()=>patchNativeEntries(header+'\n    - Old\n    - Old',0,header,[old],[])).toThrow('uniquely prove');
    expect(()=>patchNativeEntries(header+'\n    - Old\n      continuation',0,header,[old],[])).toThrow('continuation');
    expect(()=>nativeEntryRows({name:'x-obsidian-time-entry',type:'text',value:'{"state":"running","startMs":1}'})).toThrow('read-only');
    expect(()=>nativeEntryRows(comment('[ ] injected task'))).toThrow('Ambiguous');
    expect(()=>nativeEntryRows(comment('Text','2026-02-31'))).toThrow('timestamp');
  });
  it('preserves exact timestamp and multiline comment text',()=>{
    expect(nativeEntryRows(comment('First\nSecond','2026-12-12T10:00:00+02:00'))).toEqual(['- 2026-12-12T08:00:00.000Z: First','  Second']);
    expect(nativeEntrySignature([comment('A'),comment('B')])).toBe(nativeEntrySignature([comment('B'),comment('A')]));
  });
});
