'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {spawnSync}=require('node:child_process');
const path=require('node:path');
const V=require('../src/engine.js');
const im={...V.defaults.immich},nc={...V.defaults.nextcloud};
const v2={...V.edit(im,'from','2'),vector:'vchord',cpu:'modern'};
const v1=V.edit(im,'from','1');
const ids=s=>V.plan(s).steps.map(t=>t.id);
const has=(s,id)=>ids(s).includes(id);
const blocks=s=>V.plan(s).steps.filter(t=>t.level==='block').map(t=>t.id);

test('The example has two actionable warnings',()=>{
  assert.deepEqual(blocks(im),['imBackup','phones']);
  assert.deepEqual(blocks({...im,backup:'full',mobile:'3'}),[]);
});
test('Backups of either component alone require action',()=>{
  for(const value of ['none','unsure','media','db'])assert.ok(has({...im,backup:value},'imBackup'));
  assert.ok(!has({...im,backup:'full'},'imBackup'));
});
test('An older mobile client must be reviewed for v4',()=>{
  assert.ok(has(im,'phones'));
  for(const mobile of ['3','4','none'])assert.ok(!has({...im,mobile},'phones'));
  assert.ok(has({...v2,mobile:'4'},'mismatch'));
});
test('A database version change remains optional for v4',()=>{
  for(let x=14;x<19;x++)assert.equal(V.plan({...im,pg:String(x)}).steps.find(x=>x.id==='pg19').level,'option');
  assert.ok(!has({...im,pg:'19'},'pg19'));
  assert.ok(has({...im,pg:'unsure'},'unknownPg'));
});
test('Storage checks describe the database only',()=>{
  for(const storage of ['share','win'])assert.ok(blocks({...im,storage}).includes('storage'));
  for(const storage of ['volume','local'])assert.ok(!has({...im,storage},'storage'));
  assert.ok(has({...im,storage:'unsure'},'storageCheck'));
});
test('Legacy vector extensions and x86 CPU support are checked before v3',()=>{
  assert.ok(has({...v2,vector:'old'},'vchord'));assert.ok(has({...v2,cpu:'v1'},'cpu'));
  assert.ok(!has({...v2,cpu:'arm'},'cpu'));
  assert.ok(has(V.edit(im,'from','2'),'vectorUnknown'));
});
test('A staged v2 to v4 plan includes a verification in between',()=>{
  assert.deepEqual(V.plan(v2).route,[2,3,4]);
  assert.deepEqual(ids(v2).slice(-4),['hop3','verify3','hop4','verify4']);
  const three=V.edit(v2,'to','3');
  assert.ok(!has(three,'pg19'));assert.ok(!has(three,'review4'));
  assert.ok(!Object.hasOwn(three,'models'));
  assert.equal(V.edit(three,'from','3').to,'4');
});
test('A legacy starting point never produces a complete path',()=>{
  for(const legacy of ['early','bridge','later','unsure']){
    const p=V.plan({...v1,legacy});assert.deepEqual(p.route,[]);assert.equal(p.review,true);
  }
  assert.match(V.markdown(V.pack({...v1,legacy:'early'})),/1\.132\.3/);
});
test('Custom or unknown installations stop before upgrade instructions',()=>{
  for(const base of [im,nc])for(const s of [{...base,install:'other'},{...base,install:'unsure'},{...base,from:'other'}]){
    const plan=V.plan(s);assert.equal(plan.review,true);
    assert.equal(plan.route.length,0);assert.ok(!plan.steps.some(t=>t.level==='step'));
    assert.deepEqual(V.pack(s,ids(s)).done,[]);
  }
});
test('Offline machine learning setups receive a model reminder',()=>{
  assert.ok(has({...im,models:'offline'},'models'));assert.ok(!has({...im,models:'none'},'models'));
});
test('Nextcloud uses all major releases and checks jobs at each stop',()=>{
  for(let from=30;from<35;from++)for(let to=from+1;to<=35;to++){
    const s={...nc,from:String(from),to:String(to)};
    const {route,steps}=V.plan(s);
    assert.equal(route.length,to-from+1);assert.equal(route.at(-1),to);
    for(let i=from+1;i<=to;i++){
      assert.equal(route[i-from],i);
      const idx=steps.findIndex(x=>x.id==='hop'+i);
      assert.ok(idx>=0);assert.equal(steps[idx+1].id,'verify'+i);
    }
  }
});
test('PHP checks cover the starting version, every stop and the target',()=>{
  assert.ok(has(nc,'php'));assert.ok(!has({...nc,php:'8.3'},'php'));
  assert.ok(!has({...nc,to:'34'},'php'));
  assert.ok(has({...nc,php:'8.5'},'php'));assert.ok(has({...nc,php:'unsure'},'php'));
  assert.ok(!has({...nc,from:'33',php:'8.5'},'php'));
  assert.ok(has({...nc,from:'30',php:'8.4'},'php'));
});
test('Nextcloud pending migrations, outdated releases, apps and backups trigger warnings',()=>{
  assert.deepEqual(blocks({...nc,jobs:'pending',backup:'partial'}),['ncBackup','ncJobs','ncApps','php','patch']);
  assert.ok(blocks({...nc,from:'30',to:'32'}).includes('eol'));
  assert.deepEqual(blocks({...nc,from:'33',php:'8.4',apps:'none',patch:'yes'}),[]);
});
test('Invalid, incomplete, same-version and downgrade setups are rejected',()=>{
  for(const input of [null,{},[],{...im,app:'other'},{...im,to:'3'},{...nc,from:'34',to:'32'},{...nc,php:8.3},{...im,more:1},{...im,pg:null},{...im,to:'5'}])
    assert.throws(()=>V.plan(input));
  assert.throws(()=>V.unpack({format:'VersionHop/2'}));
});
test('A checkmark never dismisses an unresolved configuration blocker',()=>{
  const p=V.plan(im),st=V.progress(p,ids(im));assert.equal(st.complete,p.steps.length);
  assert.equal(st.blockers,2);assert.equal(st.status,'Action needed');
  const clean={...im,mobile:'4',backup:'full'};
  assert.equal(V.progress(V.plan(clean),ids(clean)).status,'Checklist reviewed');
});
test('Exports round trip and an old rules date resets reviewed items',()=>{
  const p=V.pack(im,['phones','invented','phones']);
  assert.deepEqual(p.done,['phones']);assert.deepEqual(V.unpack(JSON.parse(JSON.stringify(p))),p);
  assert.deepEqual(V.unpack({...p,reviewed:'old'}).done,[]);
  const md=V.markdown(p);assert.match(md,/\[x\].*mobile apps/);assert.match(md,/https:\/\/immich.app/);
});
test('Every selectable setting produces well-formed instructions with a source',()=>{
  for(const input of [im,v1,v2,V.edit(v2,'to','3'),nc]){
    for(const field of V.fields(input))for(const [value] of field.options){
      const s=V.edit(input,field.key,value),p=V.plan(s);
      assert.ok(p.steps.length);assert.equal(new Set(ids(s)).size,p.steps.length);
      assert.equal(V.labels(s).length,V.fields(s).length+1);
      for(const step of p.steps){
        assert.ok(V.levels[step.level]);assert.ok(step.title&&step.description);
        const url=new URL(V.sources[step.source][1]);assert.equal(url.protocol,'https:');
      }
    }
  }
});
test('CLI accepts its own JSON output and rejects invalid plans',()=>{
  const run=(args,input)=>spawnSync(process.execPath,[path.join(__dirname,'../bin/versionhop.cjs'),...args],{input,encoding:'utf8'});
  const a=run(['--json','--example','nextcloud']);assert.equal(a.status,0);
  assert.deepEqual(JSON.parse(a.stdout).route,[32,33,34,35]);
  const b=run(['-'],a.stdout);assert.equal(b.status,0);assert.match(b.stdout,/Nextcloud upgrade plan/);
  assert.equal(run(['-'],'{}').status,2);
});
