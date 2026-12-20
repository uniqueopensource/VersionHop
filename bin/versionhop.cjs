#!/usr/bin/env node
'use strict';
const fs=require('node:fs');
const V=require('../src/engine.js');
const help='Run node bin/versionhop.cjs [--json] (--example immich | --example nextcloud | PLAN.json | -)\nUse - to read exported JSON from standard input. The default output is Markdown.';
const args=process.argv.slice(2);
if(args.includes('--help')||!args.length){console.log(help);process.exit(0)}
const json=args.includes('--json'),pos=args.filter(x=>x!=='--json');
try{
  let data;
  if(pos[0]==='--example'&&pos.length===2&&Object.hasOwn(V.defaults,pos[1])){
    data=V.pack(V.defaults[pos[1]]);
  }else if(pos.length===1&&(!pos[0].startsWith('-')||pos[0]==='-')){
    const raw=fs.readFileSync(pos[0]==='-'?0:pos[0],'utf8');
    if(Buffer.byteLength(raw)>65536)throw Error('Expected a plan under 64 KB.');
    const input=JSON.parse(raw);
    data=input.format?V.unpack(input):V.pack(input);
    if(input.format&&input.reviewed!==V.reviewed)console.error('Rules changed. Review progress was cleared.');
  }else throw Error(help);
  const plan=V.plan(data.setup);
  const report={...data,route:plan.route,manualReview:plan.review,progress:V.progress(plan,data.done),
    steps:plan.steps.map(step=>({...step,guide:V.sources[step.source][1]}))};
  console.log(json?JSON.stringify(report,null,2):V.markdown(data));
}catch(err){console.error('VersionHop: '+err.message);process.exitCode=2}
