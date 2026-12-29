const http = require('node:http'), fs = require('node:fs'), os = require('node:os')
const path = require('node:path'), {execFile} = require('node:child_process')
const {version} = require('./package.json')
const origin = 'http://127.0.0.1:47831'
const repo = fs.existsSync(path.join(__dirname,'repository.txt')) ?
  fs.readFileSync(path.join(__dirname,'repository.txt'),'utf8').trim() : ''
const ollama = 'http://127.0.0.1:11434/api/'
async function local(route, body) {
  const response = await fetch(ollama+route, {
    method:body?'POST':'GET',redirect:'error',signal:AbortSignal.timeout(body?180000:2500),
    headers:{'Content-Type':'application/json'},body:body && JSON.stringify(body)
  })
  if (!response.ok) throw Error('Ollama rejected this request. Check available memory and the selected model.')
  return response.json()
}
async function models() {
  return (await local('tags')).models.filter(m=>m.size>0 && !m.remote_host && !/cloud/i.test(m.name)).map(m=>m.name)
}
async function answer({model,messages,role}) {
  if(!(await models()).includes(model)) throw Error('Choose an installed local model.')
  const info=await local('show',{model})
  if(info.remote_host || info.remote_model) throw Error('Remote models are disabled.')
  const system=role==='Lead'?
    'You lead one project conversation. Ask focused questions about goals, users, constraints and design. Keep answers short. Never claim to search, edit files, or execute tools. Flag assumptions and claims needing verification.':
    'You are the '+role+' specialist. Produce a concrete implementation proposal for this brief. Respect prior decisions and file ownership. Include tests, coordination needs and a short handoff. You have no tools. Never claim to have modified files.'
  const data=await local('chat',{model,stream:false,options:{num_ctx:4096,num_predict:850},
    messages:[{role:'system',content:system},...messages.slice(-12).map(m=>({
      role:m.role==='user'?'user':'assistant',content:String(m.content).slice(-6000)
    }))]})
  if(!data.message?.content)throw Error('Empty model response. Try a shorter brief.')
  return {content:data.message.content,tokens:(data.prompt_eval_count||0)+(data.eval_count||0)}
}
async function update(){
  if(!/^[\w.-]+\/[\w.-]+$/.test(repo))return {status:'No release repository linked yet.'}
  const res=await fetch('https://api.github.com/repos/'+repo+'/releases/latest',{signal:AbortSignal.timeout(6000)})
  if(!res.ok) return {status:res.status===404?'No public release yet.':'GitHub is unavailable.'}
  const tag=(await res.json()).tag_name
  if(!/^v\d+\.\d+\.\d+$/.test(tag))return {status:'No stable version found.'}
  return tag.slice(1).localeCompare(version,'en',{numeric:true})>0?
    {status:'Version '+tag+' available',url:'https://github.com/'+repo+'/releases/tag/'+tag}:
    {status:'Up to date'}
}
const app=http.createServer(async(req,res)=>{
  const json=data=>{res.setHeader('Content-Type','application/json');res.end(JSON.stringify(data))}
  res.setHeader('Cache-Control','no-store')
  res.setHeader('X-Content-Type-Options','nosniff')
  res.setHeader('Content-Security-Policy',"default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; frame-ancestors 'none'; object-src 'none'; base-uri 'none'")
  if('http://'+req.headers.host!==origin || (req.headers.origin && req.headers.origin!==origin) ||
     (req.headers['sec-fetch-site'] && !['none','same-origin'].includes(req.headers['sec-fetch-site']))){
    res.writeHead(403);return res.end()
  }
  try{
    if(req.method==='GET'){
      const mime={'/':'text/html','/app.js':'text/javascript','/style.css':'text/css'}[req.url]
      if(mime){
        res.setHeader('Content-Type',mime+'; charset=utf-8')
        return res.end(fs.readFileSync(path.join(__dirname,req.url==='/'?'index.html':req.url.slice(1))))
      }
      if(req.url==='/info')return json({version,repo,ram:Math.round(os.totalmem()/2**30),arch:os.arch(),models:await models().catch(()=>[])})
      if(req.url==='/update')return json(await update())
    }
    if(req.method==='POST' && req.headers.origin===origin && req.url==='/chat' && req.headers['content-type']==='application/json'){
      let body=''
      req.setEncoding('utf8')
      for await(const chunk of req){body+=chunk;if(body.length>250000)throw Error('Please shorten the brief.')}
      return json(await answer(JSON.parse(body)))
    }
    res.writeHead(404);res.end()
  }catch(e){res.statusCode=400;json({error:e.message==='fetch failed'?'Local service unavailable.':e.message})}
})
if(require.main===module)app.listen(47831,'127.0.0.1',()=>{
  console.log('Nexus '+version+'  '+origin+'  •  Ctrl+C to stop')
  if(!process.env.NO_OPEN)execFile(process.platform==='darwin'?'open':process.platform==='win32'?'explorer':'xdg-open',[origin],()=>{})
})
module.exports={app,answer}
