(() => {
  'use strict';
  const V=VersionHop, $=id=>document.getElementById(id);
  const paths={
    layout:'M3 4h18v16H3zM10 4v16M10 10h11',
    bookmark:'M6 4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17l-6-4-6 4Z',
    book:'M12 6q-3-3-10-2v15q6-1 10 2 4-3 10-2V4q-7-1-10 2v15',
    moon:'M21 14a9 9 0 0 1-11-11 9.1 9.1 0 1 0 11 11Z',
    sun:'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0',
    download:'M12 3v12m-5-5 5 5 5-5M4 15v4q0 2 2 2h12q2 0 2-2v-4',
    upload:'M12 16V3m-5 5 5-5 5 5M4 15v4q0 2 2 2h12q2 0 2-2v-4',
    down:'m6 9 6 6 6-6', close:'M6 6l12 12M6 18 18 6',plus:'M12 4v16M4 12h16',
    reset:'M3 5v5h5M3 10a9 9 0 1 1 .7 6',
    copy:'M8 8h13v13H8zM4 16H3V3h13v1',
    file:'M6 2h8l5 5v15H5V2Zm8 0v6h5M9 12h6m-6 4h5',
    braces:'M9 3Q5 3 6 8q0 4-3 4 3 0 3 4-1 5 3 5m6-18q4 0 3 5 0 4 3 4-3 0-3 4 1 5-3 5',
    print:'M6 8V3h12v5M6 18H3V9h18v9h-3M6 14h12v7H6zM17 11h1',
    sliders:'M3 7h4m4 0h10M3 17h10m4 0h4M11 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0m6 10a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
    shield:'M12 2q4 3 9 3v6q-.5 7-9 11-8.5-4-9-11V5q5 0 9-3zm-4 10 3 3 5-6',
    route:'M8 18a3 3 0 1 1-6 0 3 3 0 1 1 6 0ZM22 6a3 3 0 1 1-6 0 3 3 0 1 1 6 0ZM8 18h9a3 3 0 0 0 0-6H7a3 3 0 0 1 0-6h9',
    info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 11v5m0-9v.4',
    alert:'M10.5 4q1.5-3 3 0l8 14q1.4 3-1.8 3H4.3q-3.2 0-1.8-3ZM12 9v4m0 3v.4',
    expand:'M6 10l6-6 6 6M6 14l6 6 6-6',collapse:'M6 4l6 6 6-6M6 20l6-6 6 6',
    trash:'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
    done:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM8 12l3 3 5-6',
    clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 7v5l4 2'
  };
  function svg(name){return document.createElementNS('http://www.w3.org/2000/svg',name)}
  function icon(name){
    const i=svg('svg'),path=svg('path');
    i.setAttribute('aria-hidden','true');i.setAttribute('viewBox','0 0 24 24');i.setAttribute('class','icon');
    path.setAttribute('d',paths[name]);i.append(path);return i;
  }
  function el(tag,cls='',text=''){
    const n=document.createElement(tag);
    if(cls)n.className=cls;if(text)n.textContent=text;return n;
  }
  function btn(text,cls,fn){
    const b=el('button',cls,text);b.type='button';b.onclick=fn;return b;
  }
  function ref(id,full=false){
    const [title,url]=V.sources[id];
    const a=el('a',full?'linkrow':'',title);
    a.href=url;a.target='_blank';a.rel='noopener noreferrer';a.referrerPolicy='no-referrer';
    if(full)a.append(icon('book'));else a.prepend(icon('book'));return a;
  }
  function local(key,fallback=''){try{return localStorage.getItem('vh-'+key)||fallback}catch{return fallback}}
  function store(key,value){try{localStorage.setItem('vh-'+key,value);return true}catch{return false}}
  const modal=$('dialog'), body=$('dialogBody');
  function show(title,...nodes){
    $('dialogTitle').textContent=title;body.replaceChildren(...nodes);modal.showModal();
  }
  const close=()=>modal.close();
  $('close').onclick=close;
  modal.addEventListener('click',e=>{if(e.target===modal){
    const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close();
  }});
  let timer;
  function toast(text){
    clearTimeout(timer);$('toast').textContent=text;$('toast').hidden=false;
    timer=setTimeout(()=>{$('toast').hidden=true},3500);
  }
  function theme(mode){
    document.documentElement.dataset.theme=mode;
    const dark=mode==='dark';
    $('theme').replaceChildren(icon(dark?'sun':'moon'));$('theme').title=dark?'Light mode':'Dark mode';
    $('theme').setAttribute('aria-label','Switch to '+$('theme').title.toLowerCase());
  }
  theme(local('theme','light'));
  $('theme').onclick=()=>{const mode=document.documentElement.dataset.theme==='dark'?'light':'dark';theme(mode);store('theme',mode)};
  document.querySelectorAll('i[data-i]').forEach(x=>x.replaceWith(icon(x.dataset.i)));
  for(let i=0;i<26;i++){
    const wave=svg('path');
    wave.setAttribute('d','M '+(170-i*7)+' 218 C '+(375+i*5)+' '+(85+i*7)+' '+(552-i*4)+' '+(282-i*4)+' '+(607-i*6)+' '+(108-i*3)+' S '+(741-i*4)+' '+(-65+i*5)+' 795 '+(12+i*5));
    $('waves').append(wave);
  }
  $('version').textContent='v'+V.version;
  $('offline').hidden=!/^https?:$/.test(location.protocol);
  let setup={...V.defaults.immich}, current=V.plan(setup), checked=[], openSteps=new Set(), active=null, example=true;
  let plans=[];
  try{
    const stored=JSON.parse(local('plans','[]'));
    if(Array.isArray(stored))for(const p of stored){
      try{if(typeof p.name==='string'&&Number.isSafeInteger(p.id))plans.push({id:p.id,name:p.name.slice(0,80),data:V.unpack(p.data)})}catch{}
    }
  }catch{}
  function count(){ $('count').textContent=plans.length?String(plans.length):'' }
  function commit(next){
    if(!store('plans',JSON.stringify(next))){
      show('Storage unavailable',el('p','','Your browser could not save this change. Export a JSON file to keep your plan.'));return false;
    }
    plans=next;count();return true;
  }
  function tabs(saved){
    $('planner').hidden=saved;$('saved').hidden=!saved;
    $(saved?'savedTab':'plannerTab').setAttribute('aria-current','page');
    $(saved?'plannerTab':'savedTab').removeAttribute('aria-current');
    if(saved)library();window.scrollTo(0,0);
  }
  $('savedTab').onclick=()=>tabs(true);$('plannerTab').onclick=()=>tabs(false);
  function load(data,id=null,isExample=false){
    const p=V.unpack(data);setup=p.setup;checked=p.done;active=id;example=isExample;
    render();tabs(false);
  }
  const start=(app)=>load(V.pack({...V.defaults[app]}),null,true);
  $('new').onclick=()=>start('immich');
  function library(){
    const list=$('collection');list.replaceChildren();
    if(!plans.length){
      const card=el('div','paper empty');
      card.append(icon('bookmark'),el('h2','','No saved plans yet'),el('p','','Save a setup in the planner or import an exported JSON file.'),btn('Open planner','button muted',()=>tabs(false)));
      list.append(card);
    }
    for(const p of [...plans].reverse()){
      const card=el('article','paper item'),meta=el('div'), row=el('div','savedActions');
      const path=V.plan(p.data.setup);
      meta.append(el('h2','',p.name),el('p','',V.available[p.data.setup.app]+' · '+(path.review?'Manual review':path.route.map(x=>'v'+x).join(' → '))+' · '+p.data.done.length+' of '+path.steps.length+' reviewed'));
      const remove=btn('','iconbtn',()=>{
        const actions=el('div','dialogActions');
        actions.append(btn('Cancel','button muted',close),btn('Delete plan','button strong',()=>{
          close();if(commit(plans.filter(x=>x.id!==p.id))){if(active===p.id)active=null;library();toast('Plan deleted')}
        }));
        show('Delete saved plan?',el('p','','Remove “'+p.name+'” from this browser? This will not affect exported files.'),actions);
      });
      remove.append(icon('trash'));remove.setAttribute('aria-label','Delete '+p.name);
      row.append(btn('Open','button muted',()=>load(p.data,p.id)),remove);
      card.append(meta,row);list.append(card);
    }
  }
  $('save').onclick=()=>{
    const existing=plans.find(x=>x.id===active);
    const form=el('form'),label=el('label','','Plan name'),input=el('input'),actions=el('div','dialogActions');
    input.type='text';input.required=true;input.maxLength=80;input.pattern='.*\\S.*';
    input.value=existing?.name||V.available[setup.app]+' · '+(current.review?'Manual review':current.route.map(n=>'v'+n).join(' to '));
    function save(id){
      if(!form.reportValidity()||!input.value.trim())return;
      const data=V.pack(setup,checked),record={id,data,name:input.value.trim()};
      close();
      if(commit([...plans.filter(x=>x.id!==id),record])){active=id;toast('Plan saved in this browser')}
    }
    form.onsubmit=e=>{e.preventDefault();save(existing?.id||Date.now())};
    label.append(input);form.append(label,el('p','','Your selections and reviewed steps are saved only in this browser. Save again to update them.'));
    actions.append(btn('Cancel','button muted',close));
    if(existing)actions.append(btn('Save a copy','button muted',()=>save(Date.now())));
    const submit=el('button','button strong',existing?'Update plan':'Save plan');submit.type='submit';
    actions.append(submit);form.append(actions);show('Save plan',form);input.select();
  };
  $('import').onclick=()=>$('importFile').click();
  $('importFile').onchange=async e=>{
    const file=e.target.files[0];if(!file)return;
    e.target.value='';
    try{
      if(file.size>65536)throw Error('Select a VersionHop JSON file under 64 KB.');
      const data=JSON.parse(await file.text());load(data);
      toast(data.reviewed===V.reviewed?'Plan opened. Save it to keep a local copy.':'Rules were updated. Review the checklist again.');
    }catch(err){show('Could not import plan',el('p','',err instanceof SyntaxError?'Choose a JSON file exported by VersionHop.':err.message))}
  };
  function controls(){
    $('example').hidden=!example;
    document.querySelectorAll('[data-app]').forEach(b=>b.setAttribute('aria-pressed',String(setup.app===b.dataset.app)));
    const fields=$('fields');fields.replaceChildren();
    for(const f of V.fields(setup)){
      const field=el('div','field'+(['from','to'].includes(f.key)?' half':'')),t=el('div','inputTitle'),l=el('label','',f.label);
      l.htmlFor='f-'+f.key;t.append(l);
      if(f.hint){
        const info=btn('','hint',()=>show(f.label,el('p','',f.hint)));info.append(icon('info'));info.setAttribute('aria-label','About '+f.label);info.title=f.hint;t.append(info);
      }
      const holder=el('div','select'),select=el('select');
      select.id=l.htmlFor;
      for(const [value,label] of f.options)select.add(new Option(label,value));
      select.value=setup[f.key];
      select.onchange=()=>{
        change(V.edit(setup,f.key,select.value));
        $(l.htmlFor)?.focus({preventScroll:true});
      };
      holder.append(select,icon('down'));field.append(t,holder);fields.append(field);
    }
  }
  function change(next,isExample=false){
    const changed=checked.length>0;
    setup=next;checked=[];example=isExample;render();
    if(changed)toast('Setup changed. Review the new checklist from the beginning.');
  }
  document.querySelectorAll('[data-app]').forEach(b=>b.onclick=()=>{
    if(setup.app!==b.dataset.app){active=null;change(V.edit(setup,'app',b.dataset.app),true)}
  });
  $('reset').onclick=()=>{active=null;change({...V.defaults[setup.app]},true);toast('Example settings restored')};
  $('jump').onclick=()=>{$('results').scrollIntoView({block:'start'});$('routeTitle').tabIndex=-1;$('routeTitle').focus({preventScroll:true})};
  function status(){
    const stats=V.progress(current,checked);
    $('meter').max=stats.total;$('meter').value=stats.complete;
    $('reviewed').textContent=stats.complete+' of '+stats.total+' reviewed';
    const b=$('status');b.dataset.state=stats.blockers?'block':stats.status==='Checklist reviewed'?'ready':'check';
    b.replaceChildren(icon(stats.blockers?'alert':b.dataset.state==='ready'?'done':'clock'),current.review?'Manual review':stats.blockers?stats.blockers+' blocker'+(stats.blockers===1?'':'s'):stats.status);
    $('note').textContent='Rules reviewed 20 Dec 2026. '+(current.review?'A full plan requires a supported setup.':'Only setup changes clear blockers. Confirm exact release notes before upgrading.');
  }
  function expandText(){
    const all=openSteps.size===current.steps.length;
    $('expand').replaceChildren(icon(all?'collapse':'expand'),all?'Collapse all':'Expand all');
  }
  function tasks(){
    $('steps').replaceChildren();
    for(const step of current.steps){
      const task=el('article','task'),row=el('div','taskline');
      const detail=el('div','taskbody');detail.id='details-'+step.id;
      detail.append(el('p','',step.description),ref(step.source));
      if(!current.review){
        const cb=el('input');cb.type='checkbox';cb.checked=checked.includes(step.id);
        cb.setAttribute('aria-label','Reviewed: '+step.title);
        cb.onchange=()=>{checked=cb.checked?[...checked,step.id]:checked.filter(x=>x!==step.id);status();if(cb.checked&&step.level==='block')toast('Reviewed. Update your setup to clear the blocker.')};
        row.append(cb);
      }else detail.style.paddingLeft='0';
      const disclosure=btn('','',()=>{
        if(openSteps.has(step.id))openSteps.delete(step.id);else openSteps.add(step.id);
        update();expandText();
      });
      disclosure.append(el('span','',step.title),el('span','badge '+step.level,V.levels[step.level]),icon('down'));
      disclosure.setAttribute('aria-controls',detail.id);
      function update(){disclosure.setAttribute('aria-expanded',String(openSteps.has(step.id)));detail.hidden=!openSteps.has(step.id)}
      update();row.append(disclosure);task.append(row,detail);$('steps').append(task);
    }
    $('meter').parentElement.hidden=current.review;expandText();status();
  }
  $('expand').onclick=()=>{openSteps=openSteps.size===current.steps.length?new Set():new Set(current.steps.map(x=>x.id));tasks()};
  function render(){
    current=V.plan(setup);controls();
    const path=$('path');path.replaceChildren();path.dataset.len=String(current.route.length);
    if(current.review)path.append(el('p','','This setup needs installation-specific guidance. No upgrade path has been generated.'));
    current.route.forEach((n,index)=>{
      const item=el('div','stop'),rail=el('div','rail');rail.append(el('span','pin'));
      const text=(current.route.length===2?V.available[setup.app]+' ':'')+'v'+n;
      item.append(rail,el('strong','',text),el('small','',index===0?'Current':index===current.route.length-1?'Target':'Stop'));
      path.append(item);
    });
    openSteps=new Set([(current.steps.find(x=>!checked.includes(x.id))||current.steps[0]).id]);
    tasks();
  }
  count();render();
  $('guides').onclick=()=>{
    const nodes=[el('p','','These official references informed the checklist on 20 December 2026. Opening a link requires an internet connection.')];
    for(const [key] of Object.entries(V.sources)){
      if(key==='upgrade'||key==='next')nodes.push(el('h3','group',key==='upgrade'?'Immich':'Nextcloud'));
      nodes.push(ref(key,true));
    }
    show('Upgrade guides',...nodes);
  };
  $('about').onclick=()=>{
    const license=el('details'),font=el('details');license.append(el('summary','','MIT license'),el('p','','%%MIT%%'));font.append(el('summary','','Inter font license'),el('p','','%%OFL%%'));
    show('About VersionHop',el('p','','VersionHop '+V.version+' is an independent open source tool by UniqueOSS. It builds a checklist from your answers, without inspecting your server or running updates.'),
      el('p','','Legacy v1 setups get limited guidance. Full plans cover standard Immich Compose upgrades from v2 or v3 up to v4, and Nextcloud archive installations from v30 through v35. The stages for Immich are a conservative planning choice. Nextcloud requires each major release in order.'),
      el('p','','Use the exact release notes for your installation. Example values are for illustration. Progress is self-reported and cannot certify an upgrade or a backup.'),
      el('p','','Local saves are specific to this browser. Export JSON to reopen a plan elsewhere. Updating a setup resets its reviewed steps.'),license,font);
  };
  function menu(open){$('menu').hidden=!open;$('export').setAttribute('aria-expanded',String(open))}
  $('export').onclick=()=>menu($('menu').hidden);
  document.addEventListener('click',e=>{if(!e.target.closest('.menuholder')||e.target.closest('#menu button'))menu(false)});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('menu').hidden){menu(false);$('export').focus()}});
  document.addEventListener('focusin',e=>{if(!e.target.closest('.menuholder'))menu(false)});
  function download(ext,data,type){
    const blob=new Blob([data],{type:type+';charset=utf-8'}),a=el('a');
    a.href=URL.createObjectURL(blob);a.download='VersionHop_'+V.available[setup.app]+'.'+ext;
    document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
  }
  const exported=()=>V.pack(setup,checked);
  $('download').onclick=()=>download('md',V.markdown(exported()),'text/markdown');
  $('json').onclick=()=>download('json',JSON.stringify(exported(),null,2)+'\n','application/json');
  $('copy').onclick=async()=>{
    const txt=V.markdown(exported());
    try{await navigator.clipboard.writeText(txt);toast('Checklist copied')}
    catch{const area=el('textarea');area.readOnly=true;area.value=txt;area.setAttribute('aria-label','Checklist text');show('Copy checklist',el('p','','Select and copy the checklist below.'),area);area.select()}
  };
  function printable(){
    const p=$('printout');p.replaceChildren(el('h1','',V.available[setup.app]+' upgrade plan'),
      el('p','',current.review?'Manual review required. No path generated.':current.route.map(x=>'v'+x).join(' → ')),
      el('p','','VersionHop '+V.version+' · Rules reviewed '+V.reviewed+'. Checkmarks record review only. No server checks performed. Confirm the official instructions.'),
      el('h2','','Your setup'),el('p','',V.labels(setup).map(([l,x])=>l+': '+x).join(' · ')),el('h2','','Checklist'));
    for(const step of current.steps){
      const d=el('div'),a=ref(step.source);
      a.textContent=V.sources[step.source][1];
      d.append(el('h3','',(checked.includes(step.id)?'[x] ':'[ ] ')+V.levels[step.level]+' · '+step.title),el('p','',step.description),a);p.append(d);
    }
  }
  window.addEventListener('beforeprint',printable);
  $('print').onclick=()=>{menu(false);printable();window.print()};
})();
