import { browser, expect } from '@wdio/globals';
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { DOMParser } from '@xmldom/xmldom';
import ICAL from 'ical.js';
import { createIsolatedCalendar } from '../../helpers/radicaleSetup';
import { calendarUrlFor } from '../helpers/pluginConfig';
import { fetchVtodos } from '../helpers/calendarQuery';

const vault=path.resolve('demo-vault/CalDAV Demo Vault');
const seed=process.env.DEMO_SEED_PROJECTS==='1';

async function rows(calendar:string){
  const xml=new DOMParser().parseFromString(await fetchVtodos(calendar),'application/xml');
  const nodes=xml.getElementsByTagNameNS('urn:ietf:params:xml:ns:caldav','calendar-data');
  return Array.from({length:nodes.length},(_,i)=>new ICAL.Component(ICAL.parse(nodes.item(i)?.textContent??'') as unknown[]).getFirstSubcomponent('vtodo')!);
}
async function sync(){
  const r=await browser.executeObsidian(async ({app})=>(app as any).plugins.plugins['tasks-caldav-sync'].syncAllEngines(false));
  if(!r||r.some((x:any)=>!x.success))throw new Error('Demo sync: '+JSON.stringify(r?.map((x:any)=>x.message)));
}
describe('Actual packaged demo vault',()=>{
  it('loads both packaged plugins and recognizes two native projects and representative tasks',async()=>{
    const result=await browser.executeObsidian(async ({app},makeProjects)=>{
      const plugin=(app as any).plugins.plugins['tasks-caldav-sync'];
      const provider=(app as any).plugins.plugins['abyss-tasks'];
      if(!plugin||!provider)throw new Error('Bundled plugin missing');
      if(plugin.settings.calendars.length!==0)throw new Error('Unexpected preconfigured calendar');
      const acquired=provider.getApi(1,{consumerId:'demo-acceptance'});
      if(!acquired.ok)throw new Error(JSON.stringify(acquired));
      const client=acquired.value;
      try{
        const ready=await client.ready();if(!ready.ok)throw new Error(JSON.stringify(ready));
        const schema=await client.projects.schema();if(!schema.ok)throw new Error(JSON.stringify(schema));
        const list=async()=>{
          for(let i=0;i<30;i++){
            const r=await client.projects.list({limit:100});
            if(r.ok)return r.value.items;
            await new Promise(resolve=>setTimeout(resolve,200));
          }
          throw new Error('Project index unavailable');
        };
        const output:{path:string;content:string}[]=[];
        for(const [name,taskLines] of [
          ['Demo project A',['- [ ] P01 Move to project B #demo 🆔 demopra','- [ ] P02 Second task in project A #demo']],
          ['Demo project B',['- [ ] P03 Task in project B #demo 🆔 demoprb']],
        ] as const){
          let item=(await list()).find((p:any)=>p.name===name);
          if(!item&&makeProjects){
            const status=schema.value.statuses[0]?.id;
            const fields=schema.value.fields.filter((f:any)=>f.kind==='field'&&f.writable&&f.type==='text').slice(0,1).map((f:any)=>({fieldId:f.id,value:'Synthetic project details: '+name}));
            const created=await client.projects.create({name,...(status?{statusId:status}:{}),...(fields.length?{fields}:{}),requestId:crypto.randomUUID(),expiresAt:Date.now()+10000});
            if(!created.ok&&created.effects!=='committed')throw new Error('Project creation: '+JSON.stringify(created));
            for(let i=0;i<30&&!item;i++){await new Promise(resolve=>setTimeout(resolve,200));item=(await list()).find((p:any)=>p.name===name);}
            if(!item)throw new Error('Created project not indexed: '+name);
            await app.vault.append(app.vault.getAbstractFileByPath(item.path) as any,'\n'+taskLines.join('\n')+'\n');
          }
          if(!item)throw new Error('Packaged native project missing: '+name);
          const content=await app.vault.read(app.vault.getAbstractFileByPath(item.path) as any);
          for(const line of taskLines)if(!content.includes(line))throw new Error('Project task missing: '+line);
          output.push({path:item.path,content});
        }
        return {files:output,version:provider.manifest.version};
      }finally{client.dispose();}
    },seed);
    expect(result.version).toBe('2.4.0');
    if(seed)for(const file of result.files){
      const dest=path.resolve(vault,file.path);
      if(!dest.startsWith(vault+path.sep))throw new Error('Unexpected project path');
      mkdirSync(path.dirname(dest),{recursive:true});writeFileSync(dest,file.content);
    }
    await browser.waitUntil(async()=>browser.executeObsidian(async ({app})=>{
      const acquired=(app as any).plugins.plugins['abyss-tasks'].getApi(1,{consumerId:'demo-acceptance'});
      if(!acquired.ok)return false;
      const client=acquired.value;
      try{
        if(!(await client.ready()).ok)return false;
        let cursor: string|undefined;const titles:string[]=[];
        do{const r=await client.tasks.list({limit:100,...(cursor?{cursor}:{})});if(!r.ok)return false;titles.push(...r.value.items.map((t:any)=>t.title));cursor=r.value.nextCursor;}while(cursor);
        return ['M01','M02','P01','P03','ID06','D04','G06'].every(prefix=>titles.some(t=>t.startsWith(prefix)));
      }finally{client.dispose();}
    }),{timeout:30000,interval:500});
  });

  it('syncs packaged demo into an isolated calendar and repeats without duplicate UIDs',async()=>{
    const cal=await createIsolatedCalendar();
    try{
      await browser.executeObsidian(async ({app},url)=>{
        const p=(app as any).plugins.plugins['tasks-caldav-sync'];
        p.settings.calendars=[{obsidianTag:'demo',caldavCategory:'demo',calendarName:'',serverUrl:'',username:'test',password:'',calendarUrl:url}];
        p.settings.requireManualConflictResolution=false;
        p.settings.includeAbyssProjectFields=true;
        await p.saveSettings();
      },calendarUrlFor(cal.calendarName));
      await sync();
      const first=await rows(cal.calendarName);
      expect(first.length).toBeGreaterThan(100);
      const task=(prefix:string)=>{const t=first.find(t=>String(t.getFirstPropertyValue('summary')).startsWith(prefix+' '));if(!t)throw new Error('Missing demo task '+prefix);return t;};
      expect(task('M01').getAllProperties('comment')).toHaveLength(2);
      expect(task('M02').getAllProperties('x-obsidian-time-entry')).toHaveLength(2);
      expect(String(task('M02').getFirstPropertyValue('x-obsidian-tracked-ms'))).toBe('5400000');
      expect(String(task('M02').getFirstPropertyValue('estimated-duration'))).toBe('PT2H');
      expect(task('M03').getAllProperties('link').length).toBeGreaterThan(0);
      expect(task('M03').getAllProperties('attach')).toHaveLength(1);
      expect(task('ID06').getAllProperties('related-to').filter(p=>p.getParameter('reltype')==='DEPENDS-ON')).toHaveLength(2);
      expect(task('P01').getFirstPropertyValue('refid')).toBe(task('P02').getFirstPropertyValue('refid'));
      expect(task('P01').getFirstPropertyValue('refid')).not.toBe(task('P03').getFirstPropertyValue('refid'));
      expect(task('P01').getFirstPropertyValue('x-obsidian-project')).toBeTruthy();
      expect(task('G06').getFirstPropertyValue('x-obsidian-on-completion')).toBe('delete');
      const uids=first.map(t=>String(t.getFirstPropertyValue('uid'))).sort();
      expect(new Set(uids).size).toBe(uids.length);
      await sync();await sync();
      expect((await rows(cal.calendarName)).map(t=>String(t.getFirstPropertyValue('uid'))).sort()).toEqual(uids);
      console.log('DEMO_SYNC_VERIFIED count='+uids.length);
    }finally{await cal.cleanup();}
  });
});
