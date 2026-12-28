const domains=['Code','Medicine']
let domain='Code'
const definitions={
 Reliability:[15,'Can you start the simulator and keep using it without errors?','Loads as one file, reaches a playable scene, handles controls and recovers after a resize.'],
 Visuals:[15,'How convincing is the rendered world at normal viewing distance and up close?','City and coast detail, construction props, materials, daylight, shadows, motion and night lighting.'],
 Mechanics:[10,'Does the crane look and move like a connected machine?','The mast, jib, trolley, cabin, cables and hook stay aligned. Each drive accelerates, brakes and stops at realistic limits.'],
 Physics:[20,'Does the suspended load respond naturally to movement and gravity?','Swing in two axes, damping, cable length, release momentum, wind, lifting limits and consistent motion at different frame rates.'],
 Collisions:[10,'Do cargo and surfaces interact correctly?','Ground, buildings, elevated decks and other loads stop the cargo. Pickup distance, release height, mass and stable stacking also matter.'],
 Gameplay:[10,'Can the operator finish meaningful missions?','Three deliveries, visible targets, automatic placement checks, scoring, penalties, progression, sandbox, pause and reset.'],
 Cameras:[5,'Can the operator keep the crane and load in view?','Orbit, zoom, pan, cabin, hook and cinematic views, plus smooth tracking during movement.'],
 Interface:[5,'How easily can the operator read and control the simulator?','Readable menus and instructions, accurate live telemetry, safety warnings and a working map.'],
 Performance:[5,'How smoothly does the simulator render and how efficiently does it use resources?','Frame times, reuse of geometry and materials, cleanup after restarting and efficient updates. Model generation speed is separate.'],
 Completeness:[5,'How fully does the implementation meet the technical requirements?','A self-contained file with permitted dependencies, maintainable code, error handling, projected landing, F3 diagnostics and mechanical audio.']
}
function changeDomain(next){
 domain=next;bench='';skill=''
 try{localStorage.setItem(key+'.domain',domain)}catch{}
 render()
}
function domainOf(r){return r.domain||'Code'}
function hydrate(r){
 const original=(window.initial||[]).find(x=>x.seed&&x.seed===r.seed)
 const updated={domain:'Code',tps:original?.tps??null,minutes:original?.minutes??null,...r}
 if(original?.ide){
  updated.ide=original.ide
  if(updated.minutes==null&&!r.ide&&original.ide==='Devin IDE')updated.minutes=original.minutes
  if(updated.minutes!=null)updated.timeSource='Operator estimate'
 }
 return updated
}
function initFeatures(){
 db=db.map(hydrate)
 try{
  let last=localStorage.getItem(key+'.domain')
  if(domains.includes(last))domain=last
  inbox=JSON.parse(localStorage.getItem(key+'.requests')||'[]')
  if(!Array.isArray(inbox))inbox=[]
 }catch{inbox=[]}
}
function isMeasured(r){
 return !!(r.seed&&r.tps===26.81&&window.initial.some(x=>x.seed===r.seed&&x.speedSource==='Bionic'&&x.model===r.model&&x.bench===r.bench))
}
function fieldLine(x,i){
 return '<button type="button" class="skillRow" data-skill="'+esc(x.k)+'" data-action="explain"><span class="row"><span>'+esc(x.k)+' <span class="info">i</span></span><span class="push num">'+range(x.v,x.u)+'</span></span>'+bar(x.v,x.u,i)+'</button>'
}
function explain(k){
 const parts=rows.map(r=>({...aggregate(r.a,k),m:r.m})).filter(r=>r.v!=null).sort((a,b)=>b.v-a.v)
 const def=domain==='Code'&&Object.hasOwn(definitions,k)&&view.some(r=>window.craneReviews?.[r.seed])?definitions[k]:null
 const score=range(avg(parts,r=>r.v),avg(parts,r=>r.u))
 show(k,(def?'<div class="k green">Crane Five · '+def[0]+' points out of 100</div><h2 class="prompt">'+esc(def[1])+'</h2><p>'+esc(def[2])+'</p>':'<p>This custom skill is recorded as a percentage for each run. A higher percentage means stronger performance.</p>')+
 '<div class="metric row"><b>Field average</b><span class="num push">'+score+' / 100</span></div><p>Each of the '+parts.length+' models with this skill counts once. A range includes any unverified points.</p>'+
 parts.map((r,i)=>line(r.m,r.v,r.u,i)).join('')+'<br><button class="cta" id="rankSkill">Rank by this skill</button>')
 $('rankSkill').onclick=()=>{skill=k;tab=0;modal.close();render()}
}
function metric(a,k){
 let b=a.filter(r=>r[k]!=null)
 if(!b.length)return '<span class="muted" aria-label="Unavailable">—</span>'
 let value=avg(b,r=>r[k]),verified=k==='tps'&&b.every(isMeasured)
 let label=verified?'Bionic logs':k==='tps'?'Estimated speed':'Estimated completion time'
 let text=verified?value.toFixed(2):(k==='minutes'?'':'≈')+Number(value.toFixed(2))
 return '<span class="num '+(verified?'green':'')+'" title="'+label+' · '+b.length+' of '+a.length+' runs">'+text+(k==='minutes'?' min':'')+'</span>'
}
function metricCells(a){return '<td>'+metric(a,'tps')+'</td><td>'+metric(a,'minutes')+'</td>'}
function metricsSummary(a){
 if(!a.some(r=>r.tps!=null||r.minutes!=null))return ''
 return '<div class="metric row"><div><p>Tokens / second</p>'+metric(a,'tps')+'</div><div><p>Time to finish</p>'+metric(a,'minutes')+'</div></div>'
}
function timingNotes(){
 let crane=view.some(r=>window.craneReviews?.[r.seed])
 return (crane?'<p class="runNote">Crane Five · Evaluated and scored with <b>Astra 6.3 High</b>. Times cover the first request only. Scores include the follow-up review and fixes.</p>':'')+'<details class="timing"><summary>≈ Estimated speed &nbsp; · &nbsp; — Unavailable'+(crane?' &nbsp; · &nbsp; <span class="green">26.81 verified in Bionic</span>':'')+' &nbsp; · &nbsp; How to read timings</summary>'+
 '<p>Tokens per second measures decoding. Time to finish is an approximate wall-clock duration. Both are shown for context and add no quality points. For multiple runs we show the mean of available values for each column.</p>'+
 (crane?'<p>Crane Five times are estimates for the initial request. Each model then got a separate request to check every requirement and fix bugs. That review time is excluded. MXFP4 speed was measured. The other listed speeds are estimates. Sonnet 5 ran in Devin IDE. Its token rate is unknown.</p>':'')+'</details>'
}
function extraFields(r){
 return '<div class="row"><label>Category<select id="category">'+options(domains,r.domain||domain)+'</select></label><label>Tokens / second<input type="number" min="0.001" step="any" id="tps" placeholder="Optional" value="'+esc(r.tps??'')+'"></label><label>Time to finish (min)<input type="number" min="0.001" step="any" id="minutes" placeholder="Optional" value="'+esc(r.minutes??'')+'"></label></div>'
}
let inbox=[]
function requestPage(){
 let here=inbox.map((r,i)=>({...r,i})).filter(r=>r.domain===domain)
 return '<section class="panel"><div class="row"><div><h2>Local inbox</h2><p>'+here.filter(x=>!x.done).length+' open · '+here.length+' total · '+domain+'</p></div><button id="exportRequests" class="push" '+(!here.length?'disabled':'')+' data-action="exportRequests">Export JSON</button><button class="cta" data-action="requestForm">＋ New request</button></div><p class="hint">Requests stay in this browser. Nothing is sent to an external service.</p></section>'+
 (here.length?here.map(r=>'<article class="panel"><div class="row"><span class="tag">'+esc(r.type)+'</span><span class="k '+(r.done?'':'green')+'">'+(r.done?'Completed':'Open')+'</span><small class="push">'+esc(r.date)+'</small></div><h2 class="prompt">'+esc(r.title)+'</h2><p class="requestBody">'+esc(r.details)+'</p><br><div class="row"><button data-action="requestForm" data-index="'+r.i+'">Edit</button><button data-action="toggleRequest" data-index="'+r.i+'">'+(r.done?'Reopen':'Mark complete')+'</button><button class="plain push" data-action="removeRequest" data-index="'+r.i+'">Delete</button></div></article>').join(''):'<div class="panel empty"><h2>No '+domain.toLowerCase()+' requests yet</h2><p>Suggest a prompt or ask for an evaluation of another model.</p></div>')
}
function exportRequests(){download(JSON.stringify(inbox.filter(x=>x.domain===domain),null,2),'json',domain+'-requests')}
function saveInbox(next){
 try{localStorage.setItem(key+'.requests',JSON.stringify(next))}
 catch{flash('Unable to save requests. Check browser storage.');$('msg').textContent='Unable to save requests. Check browser storage.';return false}
 inbox=next;return true
}
function toggleRequest(i){if(saveInbox(inbox.map((x,j)=>j===i?{...x,done:!x.done}:x)))render()}
function removeRequest(i){if(confirm('Delete this local request?')&&saveInbox(inbox.filter((x,j)=>i!==j)))render()}
function requestForm(i=-1){
 const r=inbox[i]||{domain,title:'',details:'',done:false,date:new Date().toLocaleDateString('sv-SE')}
 show(i<0?'New request':'Edit request','<form id="requestEntry"><div class="row"><label>Request type<select id="requestType">'+options(['Prompt','Model evaluation'],r.type)+'</select></label><label>Category<select id="requestDomain">'+options(domains,r.domain)+'</select></label></div><label id="requestLabel"></label><input aria-labelledby="requestLabel" id="requestTitle" value="'+esc(r.title)+'" maxlength="160" required><label>Details<textarea rows="6" id="requestDetails" maxlength="20000">'+esc(r.details)+'</textarea></label><p>Saved to your local inbox only. Leave out personal and patient information.</p><br><button class="cta">'+(i<0?'Submit locally':'Save changes')+'</button></form>')
 function hint(){
  const model=$('requestType').value==='Model evaluation'
  $('requestLabel').textContent=model?'Model name and version':'Prompt title'
  $('requestTitle').placeholder=model?'Model and quantization':'What should the benchmark test?'
  $('requestDetails').placeholder=model?'Which benchmark and settings should we use?':'Paste a prompt or describe the task and scoring criteria.'
 }
 $('requestType').onchange=hint;hint()
 $('requestEntry').onsubmit=e=>{
  e.preventDefault()
  const x={...r,type:$('requestType').value,domain:$('requestDomain').value,title:$('requestTitle').value.trim(),details:$('requestDetails').value.trim()}
  if(!x.title){$('msg').textContent='Enter a title or model name.';return}
  let next=inbox.slice();if(i<0)next.unshift(x);else next[i]=x
  if(!saveInbox(next))return
  modal.close();tab=3;changeDomain(x.domain);flash('Saved in your local inbox')
 }
}

function countText(n,label){return n+' '+label+(n===1?'':'s')}
function skillTags(r) {
 const skills=strength(r).slice(0,2)
 return skills.length?'<span class="skillTags">'+skills.map((s,i)=>'<span class="tag" title="'+range(s.v,s.u)+' / 100"><b>'+(i+1)+'.</b> '+esc(s.k)+'</span>').join('')+'</span>'+standoutBadge(r):'—'
}
function filmed(r){return r.a.find(x=>window.craneReviews?.[x.seed]?.clip)}
function modelLabel(r){
 const x=filmed(r)
 return r.m+(x&&['qwen4-q8','nemochonk-gufo'].includes(window.craneReviews[x.seed].clip)?' · Unsloth':'')
}
function setupLink(x){
 const clip=window.craneReviews[x.seed].clip
 const level=['muse-glimmer','qwen4-q8'].includes(clip)?'XHigh':'High'
 return '<a class="ide" target="_blank" rel="noopener" href="settings.html#'+clip+'" aria-label="'+esc(x.model)+' settings">'+esc(x.ide)+' · '+level+' · Settings ↗</a>'
}
function gameLink(x,download=false){
 const game='games/'+window.craneReviews[x.seed].clip+'.html'
 return '<a class="gameLink" href="'+game+'" '+(download?'download':'target="_blank" rel="noopener noreferrer"')+' aria-label="'+(download?'Download ':'Play ')+esc(x.model)+' game">'+(download?'Download game ↓':'Play game ↗')+'</a>'
}
function modelCell(r,i,link){
 let build=filmed(r)
 if(!build)return link
 let clip=window.craneReviews[build.seed].clip
 return '<div class="modelCell"><button class="play" aria-label="Watch '+esc(r.m)+' gameplay" title="Watch 5 seconds" data-action="playClip" data-index="'+i+'"><img src="videos/'+clip+'.jpg" alt=""><span>▶</span></button><div>'+link+'<div class="gameActions">'+gameLink(build)+setupLink(build)+'</div></div></div>'
}
function playClip(i){
 const r=rows[i],x=filmed(r),src='videos/'+window.craneReviews[x.seed].clip
 const list=rows.map((r,j)=>filmed(r)?j:null).filter(j=>j!=null)
 const pos=list.indexOf(i)
 show(r.m,'<div class="k green">Crane Five · Gameplay · 5 seconds'+(x.ide?' · '+esc(x.ide):'')+'</div><video controls autoplay muted loop playsinline poster="'+src+'.jpg" src="'+src+'.mp4"></video><div class="row">'+gameLink(x)+'<a href="'+src+'.mp4" download>Download MP4 ↓</a><button class="plain" data-action="profile" data-index="'+i+'">Model profile</button>'+(list.length>1?'<div class="push row"><button aria-label="Previous video" data-action="playClip" data-index="'+list[(pos+list.length-1)%list.length]+'">←</button><small>'+(pos+1)+' / '+list.length+'</small><button aria-label="Next video" data-action="playClip" data-index="'+list[(pos+1)%list.length]+'">→</button></div>':'')+'</div>')
 modal.classList.add('cinema')
}
function filmProfile(r,i){
 const x=filmed(r)
 return x?'<div class="row filmProfile">'+gameLink(x)+'<button data-action="playClip" data-index="'+i+'">▶ Watch 5 s gameplay</button>'+gameLink(x,true)+setupLink(x)+'</div><p>Opens in a new tab. Use a keyboard and mouse. The downloaded HTML runs offline with WebGL.</p>':''
}
function stopVideo(){
 const player=modal.querySelector('video')
 if(player){player.pause();player.removeAttribute('src');player.load()}
 modal.classList.remove('cinema')
}

function compareSkills(models){
 const fields=new Map()
 for(const model of models){
  model.standouts=[]
  for(const score of strength(model)){
   if(!fields.has(score.k))fields.set(score.k,[])
   fields.get(score.k).push({...score,model})
  }
 }
 for(const field of fields.values()){
  field.sort((a,b)=>b.v-a.v)
  const equal=(a,b)=>Math.abs(a.v-b.v)<1e-8
  if(equal(field[0],field.at(-1)))continue
  const mean=avg(field,x=>x.v)
  for(let i=0,j;i<field.length;i=j){
   j=i+1
   while(j<field.length&&equal(field[i],field[j]))j++
   for(const {k,v,model} of field.slice(i,j)){
    model.standouts.push({k,v,rank:i+1,tied:j>i+1,count:field.length,
     lead:i===0?v-field[j].v:0,delta:v-mean})
   }
  }
 }
 for(const model of models){
  const a=model.standouts
  a.sort((x,y)=>x.rank-y.rank||Number(x.tied)-Number(y.tied)||y.lead-x.lead||y.delta-x.delta||x.k.localeCompare(y.k))
  model.standouts=a.filter(s=>s.rank===1||s===a[0])
 }
}
function fieldLabel(s){
 if(s.rank===1)return s.tied?'Joint best':'Best'
 return (s.tied?'Tied ':'')+'#'+s.rank
}
function standoutBadge(r){
 const [s,...others]=r.standouts
 if(!s)return ''
 const label=fieldLabel(s)+' · '+esc(s.k)
 const title=r.standouts.map(t=>fieldLabel(t)+' · '+t.k+' ('+fmt(t.v)+'/100)').join('\n')
 return '<button class="standout '+(s.rank===1?'winner':'')+'" data-action="profile" data-index="'+rows.indexOf(r)+'" title="'+esc(title)+'" aria-label="'+esc(r.m)+' · '+label+' · Compare skills">'+label+(others.length?' <b>+'+others.length+'</b>':'')+'</button>'
}
function skillComparison(r){
 if(!r.standouts.length)return ''
 return '<section class="comparison"><h2>How this model compares</h2><p>Ranked by confirmed score. Select a skill to compare all scores.</p>'+
 r.standouts.map(s=>'<button class="skillRow" data-skill="'+esc(s.k)+'" data-action="explain"><span class="row"><strong>'+esc(s.k)+'</strong><span class="push num">'+fmt(s.v)+' / 100</span></span><small>'+(s.tied?'Tied for ':'')+'#'+s.rank+' of '+s.count+' models'+(s.rank===1&&!s.tied?' · '+(s.lead<.05?'Less than 0.1':fmt(s.lead))+' percentage point'+(fmt(s.lead)==='1.0'?'':'s')+' ahead of second place':'')+'</small></button>').join('')+'</section>'
}
