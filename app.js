'use strict'
const $=id=>document.getElementById(id)
const dialog=document.querySelector('dialog')
const safe=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const guide='Guided outline'
const questions=[
  'Who will use this, and what should they accomplish first?',
  'What should be on the first screen? Describe the layout and actions, or say if no interface is needed.',
  'Which data, integrations and permissions does this require?',
  'What must work for you to accept the first version? Include a test case.',
  'Review the brief above. Add corrections, export it, or choose Review team to prepare specialist handoffs.'
]
function project(name){return {name,lead:guide,log:[],draft:'',team:[]}}
const data=JSON.parse(localStorage.getItem('nexus-v1')||'null')||{projects:[project('First project')],current:0}
let p=data.projects[data.current], info={models:[]}, busy='', page='chat', update
function save(){
  try{localStorage.setItem('nexus-v1',JSON.stringify(data))}
  catch{$('device').textContent='Storage full — export your brief'}
}
function options(value){
  return [guide,...new Set([...info.models,value])].filter((v,i,a)=>v&&a.indexOf(v)===i)
    .map(v=>'<option '+(value===v?'selected':'')+'>'+safe(v)+'</option>').join('')
}
function brief(){
  return '# '+p.name+'\n\n'+p.log.map(m=>'## '+m.by+'\n\n'+m.content).join('\n\n')
}
async function api(url,opts){
  const res=await fetch(url,opts)
  const result=await res.json()
  if(!res.ok)throw Error(result.error||'Request failed')
  return result
}
function modal(title,body,action,submit){
  $('modal').innerHTML='<h2>'+title+'</h2>'+body+'<div class="row end"><button type="button" id="close">Close</button>'+(action?'<button class="primary">'+action+'</button>':'')+'</div>'
  $('close').onclick=()=>dialog.close()
  $('modal').onsubmit=e=>{e.preventDefault();dialog.close();submit?.()}
  dialog.showModal()
}
function setPage(next){
  page=next
  render()
  $('scroll').scrollTop=next==='chat'?$('scroll').scrollHeight:0
}
function render(){
  $('name').textContent=p.name
  $('projects').replaceChildren(...data.projects.map((item,i)=>{
    const b=document.createElement('button')
    b.textContent='◇　'+item.name
    b.className=item===p?'active':''
    b.disabled=!!busy
    b.onclick=()=>{data.current=i;p=item;$('prompt').value=p.draft;save();setPage('chat')}
    return b
  }))
  for(const id of ['chat','dashboard'])$(id).className=page===id?'active':''
  for(const id of ['create','send','model','team'])$(id).disabled=!!busy
  $('team').disabled=!!busy||!p.log.length
  $('model').innerHTML=options(p.lead)
  $('notice').textContent=busy|| (p.lead===guide?'Offline questionnaire · No AI calls · Shift + Enter for a new line':'Local Ollama · Recent context only · No file access')
  document.querySelector('footer').hidden=page!=='chat'
  if(page==='dashboard')return dashboard()
  $('view').innerHTML=p.log.length?p.log.map(m=>'<article class="'+m.role+'">'+
    (m.role==='user'?'':'<small>'+safe(m.by)+'</small>')+'<div class="message">'+safe(m.content)+'</div></article>').join(''):
    '<div class="hero"><svg width="134" height="94" viewBox="-72 -50 144 100" aria-hidden="true">'+
    Array.from({length:19},(_,i)=>'<ellipse rx="58" ry="23" transform="rotate('+(i*4-36)+')" stroke="#23866c" stroke-opacity=".55" fill="none"/>').join('')+
    '</svg><small>PROJECT STUDIO</small><h1>What are we building?</h1><p>Start with a rough idea. Keep the brief and every specialist proposal in one chat.</p></div>'+
    '<div class="grid">'+['Web app','Desktop tool','Automation'].map((t,i)=>'<button class="card" data-template="'+i+'"><small>0'+(i+1)+'　↗</small><h3>'+t+'</h3>'+['Map screens and actions','Plan a local workspace','Define a repeatable task'][i]+'</button>').join('')+'</div>'
  document.querySelectorAll('[data-template]').forEach(b=>b.onclick=()=>{
    const field=$('prompt')
    field.value+=['I want to build a web app that helps ','I need a desktop tool for ','I want to automate '][b.dataset.template]
    field.oninput();field.focus()
  })
}
function dashboard(){
  const roles=[{name:'Lead',model:p.lead,status:busy==='Lead is thinking…'?'Working':'Ready'},...p.team]
  const tokens=role=>p.log.filter(m=>m.agent===role).reduce((n,m)=>n+(m.tokens||0),0)
  const total=p.log.reduce((n,m)=>n+(m.tokens||0),0)
  $('view').innerHTML='<small>PROJECT DASHBOARD</small><h1>Activity</h1><div class="grid">'+
    [['Messages',p.log.length],['Specialists',p.team.length],['Local tokens',total]].map(([t,n])=>'<div class="card">'+t+'<b>'+n.toLocaleString()+'</b></div>').join('')+
    '</div><p>Input and output tokens reported by Ollama across this project. Bars show each role’s share. No cloud quotas connected.</p>'+
    roles.map(r=>{
      const last=p.log.filter(m=>m.agent===r.name).at(-1)
      return '<article><div class="row"><strong>'+safe(r.name)+'</strong> · '+safe(r.status)+'</div>'+safe(r.model)+' · '+tokens(r.name)+' tokens<div class="track"><div style="width:'+100*tokens(r.name)/Math.max(1,total)+'%"></div></div>'+safe(last?.content.slice(0,150)||'No output yet')+'</article>'
    }).join('')
}
async function turn(agent,model,messages,fallback){
  if(model===guide)return {content:fallback,tokens:0}
  return api('/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({role:agent,model,messages:messages.slice(-12)})})
}
function record(agent,model,result){
  p.log.push({role:'assistant',agent,by:agent+' · '+model,...result})
  save()
}
$('composer').onsubmit=async e=>{
  e.preventDefault()
  const content=$('prompt').value.trim()
  if(!content||busy)return
  p.log.push({role:'user',content,by:'You'})
  $('prompt').value=p.draft=''
  save()
  busy='Lead is thinking…';setPage('chat')
  try{
    const n=p.log.filter(m=>m.by==='Lead · '+guide).length
    record('Lead',p.lead,await turn('Lead',p.lead,p.log,questions[Math.min(n,4)]))
  }catch(e){modal('Message saved','<p>'+safe(e.message)+' Check Settings, then send a follow-up to continue.</p>')}
  finally{busy='';setPage(page)}
}
$('prompt').value=p.draft
$('prompt').oninput=()=>{p.draft=$('prompt').value;save()}
$('prompt').onkeydown=e=>{
  if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();$('composer').requestSubmit()}
}
$('model').onchange=e=>{p.lead=e.target.value;save();render()}
$('chat').onclick=()=>setPage('chat')
$('dashboard').onclick=()=>setPage('dashboard')
$('create').onclick=()=>modal('New project','<label>Project name<input id="title" autofocus required pattern=".*\\S.*" maxlength="70"></label>','Create project',()=>{
  p=project($('title').value.trim());data.current=data.projects.push(p)-1
  $('prompt').value='';save();setPage('chat')
})
const team=[
  ['Interface','Propose the main screen and interactions. Own the markup and styling. List the hooks that behaviour needs.'],
  ['Engineering','Plan data flow and behaviour using the interface hooks. Request markup changes from Interface.'],
  ['Review','Check the plan against requirements. Identify conflicts and propose acceptance tests. Do not edit source files.']
]
$('team').onclick=()=>modal('Review team','<p>Run sequentially in this chat. Guided outline creates prompt templates only. Ollama generates proposals. No files will change.</p>'+
  team.map(([name],i)=>'<label><select id="agent'+i+'">'+options(p.team[i]?.model||p.lead)+'</select>'+name+'</label>').join('')+
  '<label><input style="width:auto" type="checkbox" required> I approve the brief and layout direction.</label>','Prepare handoffs',async()=>{
    p.team=team.map(([name,task],i)=>({name,task,model:$('agent'+i).value,status:'Queued'}))
    const scope=p.log.filter(m=>m.role==='user').map(m=>m.content).join('\n').slice(-3000)
    let prior=''
    for(const r of p.team){
      busy='Preparing '+r.name+'…';r.status='Working';render()
      const prompt=r.task+'\n\nProject: '+p.name+'\n'+scope+'\n\nPrior handoffs: '+(prior||'None')
      try{
        const result=await turn(r.name,r.model,[{role:'user',content:prompt}],prompt)
        record(r.name,r.model,result)
        prior=(prior+'\n'+r.name+' — '+result.content.slice(0,950)).slice(-2100)
        r.status=r.model===guide?'Template ready':'Proposal ready'
      }catch(e){
        r.status='Failed';p.team.filter(x=>x.status==='Queued').forEach(x=>x.status='Paused')
        modal('Team paused','<p>'+safe(e.message)+' Review the team to run again.</p>');break
      }
    }
    busy='';save();setPage(page)
  })
$('export').onclick=()=>{
  const link=document.createElement('a')
  link.href=URL.createObjectURL(new Blob([brief()],{type:'text/markdown'}))
  link.download=p.name.replace(/[^a-z0-9_-]/gi,'_')+'.md';link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),5000)
}
async function refresh(){
  try{
    info=await api('/info')
    $('device').textContent='●  Local host   ·   '+info.ram+' GB   ·   '+info.arch
    render()
  }catch{$('device').textContent='Local host unavailable'}
}
async function check(){
  update=await api('/update').catch(()=>({status:'Check failed. Try again later.'}))
  $('settings').textContent='⚙　Settings'+(update.url?' • Update':'')
  if($('result')){
    $('result').textContent=update.status
    if(update.url){
      const link=document.createElement('a')
      link.href=update.url;link.textContent=' View on GitHub';link.target='_blank';link.rel='noopener'
      $('result').append(link)
    }
  }
}
$('settings').onclick=async()=>{
  await refresh()
  modal('Settings','<p>Nexus '+safe(info.version||'offline')+' · '+safe(info.repo||'')+'</p><h3>Local models</h3><p>'+safe(info.models.join(', ')||'No local models detected. Start Ollama and install a model, then reopen Settings.')+'</p><p>Guided outline works offline. Conversations stay in this browser’s local storage, unencrypted. Export before clearing browser data.</p><h3>Updates</h3><p id="result">'+safe(update?.status||'Check GitHub for a stable release.')+'</p><button type="button" id="check">Check now</button>')
  $('check').onclick=check
  if(update?.url)check()
}
for(const item of data.projects)for(const role of item.team)if(['Working','Queued'].includes(role.status))role.status='Interrupted'
render();refresh();check()
