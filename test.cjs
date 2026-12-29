const test = require('node:test')
const assert = require('node:assert/strict')
const {app,answer} = require('./server.cjs')
test('serve UI and block unrelated origins and private files',async t=>{
  await new Promise(done=>app.listen(0,'127.0.0.1',done))
  t.after(()=>app.close())
  const get=(path,headers={})=>new Promise((resolve,reject)=>{
    require('node:http').get({host:'127.0.0.1',port:app.address().port,path,
      headers:{host:'127.0.0.1:47831',...headers}},res=>{res.resume();resolve(res.statusCode)}).on('error',reject)
  })
  for(const path of ['/','/app.js','/style.css'])assert.equal(await get(path),200)
  assert.equal(await get('/server.cjs'),404)
  assert.equal(await get('/info',{origin:'https://example.com'}),403)
  assert.equal(await get('/info',{host:'example.com'}),403)
})
test('Ollama adapter restricts model selection and counts tokens',async t=>{
  t.mock.method(global,'fetch',async url=>Response.json(url.endsWith('tags')?
    {models:[{name:'offline',size:512},{name:'remote-cloud',size:512},{name:'proxy',size:512}]}:
    url.endsWith('show')?{remote_host:remote}:{message:{content:'OK'},prompt_eval_count:4,eval_count:7}))
  let remote=''
  const input={model:'offline',messages:[],role:'Lead'}
  assert.deepEqual(await answer(input),{content:'OK',tokens:11})
  await assert.rejects(answer({...input,model:'remote-cloud'}),/installed/)
  remote='external'
  await assert.rejects(answer({...input,model:'proxy'}),/disabled/)
})
