/* VersionHop | MIT. No browser APIs, network operations or shell commands. */
const VersionHop = (() => {
  'use strict';
  const version = '0.1.0';
  const reviewed = '2026-12-20';
  const available = { immich: 'Immich', nextcloud: 'Nextcloud' };
  const nc = 'https://docs.nextcloud.com/server/stable/admin_manual/';
  const im = 'https://docs.immich.app/';
  const sources = {
    upgrade: ['Immich upgrade guide', im+'install/upgrading/'],
    v3: ['Immich v3 migration', 'https://immich.app/blog/v3-migration'],
    v4: ['Immich v4 migration', 'https://immich.app/blog/v4-migration'],
    backup: ['Immich backups', im+'administration/backup-and-restore/'],
    storage: ['Immich requirements', im+'install/requirements/'],
    integrity: ['Immich integrity report', im+'administration/system-integrity/'],
    legacy: ['Immich legacy upgrades', im+'errors/'],
    next: ['Nextcloud upgrade guide',nc+'maintenance/upgrade.html'],
    ncBackup: ['Nextcloud backups',nc+'maintenance/backup.html'],
    php: ['Nextcloud PHP compatibility','https://github.com/nextcloud/server/wiki/Releases-and-PHP-versions'],
    dates: ['Nextcloud release schedule','https://github.com/nextcloud/server/wiki/Maintenance-and-Release-Schedule'],
    change35: ['Nextcloud 35 changes',nc+'release_notes/upgrade_to_35.html'],
    requirements: ['Nextcloud requirements',nc+'installation/system_requirements.html'],
    updater: ['Nextcloud built-in updater',nc+'maintenance/update.html']
  };
  const levels = {block:'Blocker',check:'Check',step:'Upgrade',option:'Optional',verify:'Verify'};
  const defaults = {
    immich:{app:'immich',from:'3',to:'4',install:'compose',mobile:'2',backup:'db',pg:'16',storage:'local',models:'online'},
    nextcloud:{app:'nextcloud',from:'32',to:'35',install:'archive',php:'8.2',backup:'full',apps:'review',jobs:'ok',patch:'unsure'}
  };
  const phpMatrix = {30:['8.1','8.2','8.3'],31:['8.1','8.2','8.3','8.4'],32:['8.1','8.2','8.3','8.4'],
    33:['8.2','8.3','8.4','8.5'],34:['8.2','8.3','8.4','8.5'],35:['8.3','8.4','8.5']};
  const f = (key,label,options,hint='') => ({key,label,options,hint});
  const opt = (values, prefix = '') => values.map(n=>[String(n),prefix+n]);
  const unsure = ['unsure','Not sure'];
  function fields(s) {
    if(!s || !Object.hasOwn(available,s.app)) throw Error('Choose Immich or Nextcloud.');
    const photo = s.app==='immich';
    const first = photo?2:30, last = photo?4:35;
    const from = Array.from({length:last-first},(_,i)=>i+first);
    const target = from.map(x=>x+1).filter(x=>x>+s.from || !from.includes(+s.from));
    const sel = [
      f('from','Current version',[...(photo?[['1','v1 (legacy)']]:[]),...opt(from,'v'),['other','Other / unsure']]),
      f('to','Target version',opt(target,'v'))
    ];
    if(photo){
      if(s.from==='1')sel.push(f('legacy','Installed v1 release',[['early','Before 1.132.0'],['bridge','1.132.0 to 1.136.0'],['later','After 1.136.0'],unsure]));
      sel.push(f('install','Installation',[['compose','Docker Compose'],['other','Other or managed'],unsure],
        'Use the standard Immich Compose setup with its bundled database. Custom images and NAS app packages need their own instructions.'),
        f('mobile','Oldest mobile app',[...opt([2,3,4],'v'),['none','No mobile clients'],unsure],
        'Choose the oldest Immich app still used by anyone on your server.'),
        f('backup','Backup coverage',[['full','Database and media'],['db','Database only'],['media','Media only'],['none','No current backup'],unsure],
        'Select what you have backed up separately from the live installation.'),
        f('pg','PostgreSQL version',[...opt([14,15,16,17,18,19],'PostgreSQL '),['other','Another version'],unsure]),
        f('storage','Database storage',[['local','Local Linux filesystem'],['volume','Local Docker volume'],['win','Windows drive or WSL host mount'],['share','Network share (NAS, NFS, SMB)'],unsure],
        'Choose where PostgreSQL stores its files. This can be different from your photo library.'));
      if(s.from==='2')sel.push(
        f('vector','Active vector extension',[['vchord','VectorChord'],['vector','pgvector'],['old','pgvecto.rs'],unsure],
          'This is the extension currently in use. A container image may include more than one extension.'),
        f('cpu','Machine learning CPU',[['modern','x86-64-v2 or newer'],['v1','x86-64-v1 only'],['arm','ARM64'],['none','Machine learning disabled'],unsure]));
      if(s.to==='4')sel.push(f('models','Model downloads',[['online','Internet available'],['offline','Offline server'],['none','Machine learning disabled'],unsure]));
    }else{
      sel.push(f('install','Installation',[['archive','Archive / built-in updater'],['other','Docker, AIO, Snap or managed'],unsure],
          'The upgrade steps here cover Nextcloud Server archive installations. Follow your provider for packaged services.'),
        f('php','PHP version',[...opt(['8.1','8.2','8.3','8.4','8.5'],'PHP '),['other','Another version'],unsure],
          'Use the version your web server runs. Check that background tasks use a compatible PHP version too.'),
        f('backup','Backup coverage',[['full','All required data'],['partial','Partial backup'],['none','No current backup'],unsure],
          'Include the database, data, configuration, themes and any custom apps.'),
        f('apps','Third-party apps',[['review','Installed, not reviewed'],['checked','Checked and disabled'],['none','None installed'],unsure]),
        f('jobs','Background migrations',[['ok','Finished'],['pending','Still running'],unsure]),
        f('patch','Current maintenance release',[['yes','Latest in this major'],['no','Behind on updates'],unsure],
          'Check the latest point release for your current major version, including any final release for older versions.'));
    }
    return sel;
  }
  function validate(s){
    if(!s || typeof s!=='object'||Array.isArray(s)||typeof s.app!=='string')throw Error('Invalid setup.');
    const fs=fields(s);
    const allowed=new Set(['app',...fs.map(x=>x.key)]);
    if(Object.keys(s).some(k=>!allowed.has(k)))throw Error('Unexpected setup field. Use a VersionHop export.');
    for(const x of fs) if(!x.options.some(([v])=>v===s[x.key]))throw Error('Check '+x.label.toLowerCase()+'. Choose a supported forward upgrade.');
    return {...s};
  }
  // For the interactive controls only. Never infer settings when importing plans.
  function edit(input,key,value){
    if(key==='app')return validate({...defaults[value]});
    const next={...input,[key]:value};
    // Resolve the destination first. Changing it can reveal new questions.
    if(key==='from'){
      const target=fields(next).find(field=>field.key==='to');
      if(!target.options.some(([v])=>v===next.to))next.to=target.options.at(-1)[0];
    }
    const result={app:input.app};
    for(const field of fields(next)){
      let current=next[field.key];
      if(!field.options.some(([v])=>v===current)){
        if(!Object.hasOwn(next,field.key))current='unsure';
      }
      result[field.key]=current;
    }
    return validate(result);
  }
  function labels(s){
    return [['Application',available[s.app]],...fields(s).map(x=>[x.label,x.options.find(([v])=>v===s[x.key])[1]])];
  }
  function plan(input){
    const s=validate(input), photo=s.app==='immich', steps=[];
    const add=(id,level,title,description,source)=>steps.push({id,level,title,description,source});
    const review=s.from==='1'||s.from==='other'||s.install!==(photo?'compose':'archive');
    if(review){
      if(s.from==='1'){
        if(s.legacy==='early')add('bridge','block','Check the intermediate database upgrade','Before reaching 1.137.0 or later, Immich must have started successfully on a release from 1.132.0 through 1.136.0. Its guide recommends 1.132.3 for this step. Other earlier changes may apply.','legacy');
        if(s.legacy==='bridge')add('bridge','check','Confirm a successful start','Check that the database migrations completed on a version in the 1.132.0 to 1.136.0 range before considering newer releases.','legacy');
        add('legacy','block','Review the archived release notes','A full path from v1 is outside this planner. Check all earlier requirements, compatible backups and extension changes with the official guides. Do not jump directly to the target.','upgrade');
      }
      if(s.from==='other')add('unknown','block','Confirm your installed version',
        photo?'This planner covers v2 and v3 as starting points. Older installations can require intermediate migrations. Verify the actual server version before choosing a path.':'Choose a starting major from 30 through 34. For older or newer releases, follow the documentation for that version.', photo?'legacy':'next');
      if(s.install!==(photo?'compose':'archive'))add('unsupported','block','Use the instructions for your installation',
        photo?'This route covers only standard Docker Compose with the bundled database. Check the documentation for your app package, distributor or custom database before proceeding.':'The checklist covers archive installations. Docker, AIO, Snap, managed servers and appliances have their own update procedures. Follow your distribution’s guide.',photo?'upgrade':'next');
    }else if(photo){
      if(s.backup!=='full'){
        const missing={db:['Back up your photos and videos','A database dump holds metadata. Copy the original media, including external libraries, to separate storage.'],
          media:['Back up the Immich database','Albums, accounts and other metadata depend on the database. Make a matching database backup alongside your files.']};
        const [title,detail]=missing[s.backup]||['Confirm a complete backup','Keep a current copy of both your database and the original media on separate storage. Confirm the copies are usable before upgrading.'];
        add('imBackup','block',title,detail,'backup');
      }
      if(s.storage==='share'||s.storage==='win')add('storage','block','Resolve database storage first',
        s.storage==='win'?'A Windows drive or WSL host mount is unsuitable for the database. Review the supported filesystem requirements before planning a data move.':'PostgreSQL requires local storage for this setup. A network share is unsuitable for the database even if it works for your photos.','storage');
      if(s.storage==='unsure')add('storageCheck','block','Locate the database volume','Confirm that the database uses a local filesystem with Unix ownership and permission support. The media path alone cannot tell you this.','storage');
      if(s.pg==='unsure'||s.pg==='other')add('unknownPg','block','Confirm your database version','Check the installed PostgreSQL major and the matching Immich image. This planner has guidance for versions 14 through 19 only.','upgrade');
      if(s.from==='2'){
        if(s.vector==='old')add('vchord','block','Migrate off pgvecto.rs before v3','Immich v3 dropped pgvecto.rs. Follow the VectorChord migration guide while on a compatible earlier release. Confirm the active extension before continuing.','v3');
        if(s.vector==='unsure')add('vectorUnknown','block','Identify the active vector extension','Immich v3 removed pgvecto.rs. Verify the active extension on your current installation. The image name alone may be misleading.','v3');
        if(s.cpu==='v1'||s.cpu==='unsure')add('cpu','block',s.cpu==='v1'?'Resolve the machine learning CPU requirement':'Check the machine learning CPU','From v3, the x86 machine learning container needs x86-64-v2 or newer. Confirm the CPU features exposed inside your VM, or review the alternatives before upgrading.','storage');
        add('env','check','Review the v3 configuration changes','Check removed machine learning variables, custom integrations and the database extension. Keep a copy of your existing Compose and environment files.','v3');
      }
      if(s.mobile==='unsure')add('phones','block','Check the oldest mobile client','Confirm which phone versions are still in use. Review compatibility at each stage before changing the server.','upgrade');
      if(s.to==='4'&&s.mobile==='2')add('phones','block','Update your mobile apps',s.from==='2'?
        'A v2 mobile app cannot use a v4 server. Check client compatibility at v3 before moving to v4. A v4 phone app cannot connect to a v2 server.':
        'Immich v4 drops support for v2 mobile apps. Update all phones still using v2 to a supported v3 or v4 app before changing the server.','v4');
      if(s.from==='2'&&s.mobile==='4')add('mismatch','block','Verify the reported versions','The v4 mobile app only supports servers on v3 or v4. Confirm your starting server version and plan the transition before proceeding.','v4');
      if(s.from==='2'&&s.to==='3'&&s.mobile==='2')add('client3','check','Review mobile compatibility','Immich recommends updating phones first. Confirm that the chosen phone version works with the current server during the transition.','upgrade');
      if(s.to==='4'&&['offline','unsure'].includes(s.models))add('models','check','Prepare the v4 machine learning models','The default model revision changes in v4. Check whether the new models are already available locally, especially if the server cannot download them.','v4');
      add('restore','check','Check your recovery plan','Keep a matching database and media backup. Rehearse a restore on a separate system where possible. Immich does not support downgrading in place.','backup');
      if(s.to==='4'){
        add('review4','check','Review the v4 migration notes','Compare your Compose configuration with the target release. Check custom scripts, environment settings and API integrations for changes.','v4');
        if(['14','15','16','17','18'].includes(s.pg))add('pg19','option','Plan PostgreSQL 19 separately','Immich recommends PostgreSQL 19 for v4. It is optional for this release. The standard migration guide covers starting majors 14 through 18. Review database support separately.','v4');
        add('cache','option','Consider a dedicated cache folder','A persistent /cache mount on fast local storage can reduce repeated downloads. Keep this separate from the original media.','v4');
      }
      for(let n=+s.from+1;n<=+s.to;n++){
        add('hop'+n,'step','Upgrade Immich to v'+n,
          'After resolving the earlier checks, follow the official release guide for v'+n+'. Review the exact release notes, update the intended version in the Compose configuration and follow the documented restart procedure.'+(n<+s.to?' This plan uses a conservative staged route.':''),
          'v'+n);
        add('verify'+n,'verify','Verify the v'+n+' library','Confirm the reported version, open original photos and videos, check albums and try a mobile sync if applicable. Review the integrity report when available.'+(n<+s.to?' Pause here until checks finish and make a new backup before the next stage.':''),'integrity');
      }
    }else{
      const route=Array.from({length:+s.to-Number(s.from)+1},(_,i)=>+s.from+i);
      if(s.backup!=='full')add('ncBackup','block','Complete your Nextcloud backup','Include configuration, data, themes, any custom apps and a consistent database backup. Verify recovery on a separate installation where practical.','ncBackup');
      if(s.jobs!=='ok')add('ncJobs','block','Wait for background migrations','Confirm all migrations and background jobs from the previous upgrade have finished before starting another major version.','next');
      if(s.apps==='review'||s.apps==='unsure')add('ncApps','block','Review third-party apps','Identify any third-party apps, confirm support at each stop and disable them before upgrading. Re-enable compatible apps only after verification.','next');
      const problem=route.find(n=>!phpMatrix[n].includes(s.php));
      if(problem){
        const common=phpMatrix[route[0]].filter(v=>route.every(n=>phpMatrix[n].includes(v)));
        add('php','block', ['other','unsure'].includes(s.php)?'Confirm your PHP version':'Check PHP before v'+problem,
          (['other','unsure'].includes(s.php)?'The selected PHP version is unknown. ':'PHP '+s.php+' is outside the published range for v'+problem+'. ')+
          'PHP '+common.join(' or ')+' appears in the supported ranges for every release in this path. Check both web and background runtimes.','php');
      }
      if(s.patch!=='yes')add('patch','block','Bring v'+s.from+' up to its latest point release','Install the last maintenance release of the current major first. Confirm completion and take another backup before changing major versions.','next');
      if(+s.from<=32)add('eol',+s.to<=32?'block':'check',+s.to<=32?'Choose a maintained destination':'Review end-of-life releases','Your path includes versions past community maintenance. Confirm the final releases in the schedule and avoid using an old release as a permanent destination.','dates');
      add('window','check','Schedule downtime and verify recovery','Notify users, prepare a fresh backup before every hop and check requirements for each release. Do not use a downgrade as your rollback plan.','next');
      if(s.to==='35')add('db35','check','Check database and OS support for v35','Review supported platforms before the last hop. Nextcloud 35 drops MariaDB 10.6 and MySQL 8.0, and raises several operating system requirements.','change35');
      for(const n of route.slice(1)){
        add('hop'+n,'step','Upgrade to Nextcloud '+n,'From the latest point release of v'+(n-1)+', follow the archive updater guide for the latest available v'+n+' maintenance release. Check the exact version offered before continuing.','updater');
        add('verify'+n,'verify','Finish the v'+n+' migrations','Verify the server version, sign-in and file access. Check that background migrations have completed. '+(n<+s.to?'Take a fresh backup and review compatibility before the next major release.':'Re-enable only compatible apps and confirm file sync.'),'next');
      }
    }
    const route=review?[]:Array.from({length:+s.to-Number(s.from)+1},(_,i)=>Number(s.from)+i);
    const order={block:0,check:1,option:2,step:3,verify:3};
    steps.sort((a,b)=>order[a.level]-order[b.level]);
    return {setup:s,route,review,steps};
  }

  function progress(p,done){
    const pending=p.steps.filter(st=>!done.includes(st.id));
    // Ticking a step acknowledges it. Only a change of setup resolves a blocker.
    const blockers=p.steps.filter(st=>st.level==='block').length;
    return {total:p.steps.length,complete:p.steps.length-pending.length,blockers,
      status:p.review?'Manual review':blockers?'Action needed':pending.length?(done.length?'In progress':'To review'):'Checklist reviewed'};
  }
  function pack(s,checked=[]){
    const p=plan(s);
    return {format:'VersionHop/1',reviewed,setup:p.setup,done:p.review?[]:p.steps.filter(x=>checked.includes(x.id)).map(x=>x.id)};
  }
  function unpack(data){
    if(!data||data.format!=='VersionHop/1'||!Array.isArray(data.done))throw Error('Choose a JSON plan exported by VersionHop.');
    return pack(data.setup,data.reviewed===reviewed?data.done:[]);
  }
  function markdown(data){
    const {setup,done}=unpack(data),p=plan(setup),stats=progress(p,done);
    return ['# '+available[setup.app]+' upgrade plan','',
      (p.review?'Manual review required. No upgrade path generated.':p.route.map(n=>'v'+n).join(' → ')),
      '',stats.status+' · '+stats.blockers+' configuration blocker(s) · '+stats.complete+' of '+stats.total+' reviewed','',
      'Generated with VersionHop '+version+' · Rules reviewed '+reviewed+'.',
      'Planning only. Checked items are acknowledgments only. No server checks or changes were performed. Confirm the release notes for your exact versions.','',
      '## Your setup','',...labels(setup).map(([k,v])=>'- '+k+': '+v),'','## Checklist','',
      ...p.steps.flatMap(x=>['- ['+(done.includes(x.id)?'x':' ')+'] **'+levels[x.level]+' · '+x.title+'**',
        '  '+x.description,'  ['+sources[x.source][0]+']('+sources[x.source][1]+')',''])].join('\n');
  }
  return {version,reviewed,available,levels,sources,defaults,fields,labels,validate,edit,plan,progress,pack,unpack,markdown};
})();
if(typeof module!=='undefined' && module.exports)module.exports=VersionHop;
