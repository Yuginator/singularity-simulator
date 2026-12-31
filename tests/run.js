// No browser dependencies needed for "node tests/run.js node".
// Browser runs always use an isolated, loopback-only static server.
const {spawn}=require('node:child_process')
const fs=require('node:fs'),path=require('node:path'),http=require('node:http')
const root=path.join(__dirname,'../site')
const mode=process.argv[2]||'all'
if(!['node','browser','all'].includes(mode))throw Error('Use node, browser or all')
const server=http.createServer((req,res)=>{
 const name=new URL(req.url,'http://localhost').pathname.slice(1)||'index.html'
 const file=path.resolve(root,name)
 const type={'.js':'text/javascript','.html':'text/html','.css':'text/css','.png':'image/png'}[path.extname(name)]
 if(!file.startsWith(root+path.sep)||!type){res.writeHead(404);return res.end()}
 fs.readFile(file,(err,data)=>{
  res.writeHead(err?404:200,{'Content-Type':type})
  res.end(err?'':data)
 })
})
async function run(){
 const jobs=[],failed=[]
 for(const dir of mode==='node'?['']:mode==='browser'?['browser']:['browser','']){
  const folder=path.join(__dirname,dir)
  for(const file of fs.readdirSync(folder).filter(f=>f.endsWith('.cjs')).sort())jobs.push(path.join(folder,file))
 }
 const total=jobs.length
 if(mode!=='node'){
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
  process.env.GAME_URL='http://127.0.0.1:'+server.address().port+'/'
 }
 async function worker(){
  while(jobs.length){
   const file=jobs.shift()
   const child=spawn(process.execPath,[file],{cwd:path.dirname(__dirname),timeout:180000})
   let log=''
   for(const stream of [child.stdout,child.stderr])stream.on('data',s=>log+=s)
   const code=await new Promise(resolve=>child.on('close',resolve))
   const label=path.relative(__dirname,file)
   console.log(code===0?'PASS':'FAIL',label)
   if(code!==0){failed.push(label);console.error(log)}
  }
 }
 await Promise.all([worker(),worker()])
 console.log(total-failed.length+'/'+total,'passed',failed.join(', '))
 if(failed.length)process.exitCode=1
}
run().finally(()=>server.close())
