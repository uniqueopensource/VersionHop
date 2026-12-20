'use strict';
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=(name,format='utf8')=>fs.readFileSync(path.join(root,name),format);
const asString=name=>JSON.stringify(read(name)).replaceAll('<','\\u003c');
const style=read('src/styles.css').replace('%%REGULAR%%',read('assets/Inter400.woff','base64'))
  .replace('%%BOLD%%',read('assets/Inter700.woff','base64'));
const view=read('src/view.js').replace("'%%MIT%%'",()=>asString('LICENSE')).replace("'%%OFL%%'",()=>asString('assets/InterLicense.txt'));
const html=read('src/index.html').replace('/* STYLE */',()=>style)
  .replace('/* ENGINE */',()=>read('src/engine.js')).replace('/* VIEW */',()=>view);
fs.mkdirSync(path.join(root,'dist'),{recursive:true});
fs.writeFileSync(path.join(root,'dist/index.html'),html);
console.log('Built dist/index.html ('+Buffer.byteLength(html)+' bytes)');
