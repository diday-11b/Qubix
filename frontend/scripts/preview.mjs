import http from 'node:http';
import { stat, readFile, realpath } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root=await realpath(path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../dist'));
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.woff2':'font/woff2','.mp3':'audio/mpeg','.mp4':'video/mp4'};
const port=Number(process.env.PORT||8002);
const routing=JSON.parse(await readFile(new URL('../../vercel.json',import.meta.url),'utf8'));
function routeTarget(rules,pathname){
 for(const rule of rules||[]){
  if(rule.source.endsWith('/:path*')){
   const prefix=rule.source.slice(0,-7);
   if(pathname===prefix||pathname.startsWith(prefix+'/')){
    return rule.destination.replace('/:path*',pathname.slice(prefix.length));
   }
  }else if(rule.source===pathname){
   return rule.destination;
  }
 }
 return null;
}
http.createServer(async(req,res)=>{
 try{
  const url=new URL(req.url,'http://127.0.0.1');
  const redirect=routeTarget(routing.redirects,url.pathname);
  if(redirect){res.writeHead(308,{Location:redirect+url.search});res.end();return;}
  const pathname=routeTarget(routing.rewrites,url.pathname)||url.pathname;
  let file=path.resolve(root,'.'+decodeURIComponent(pathname));
  if(!file.startsWith(root+path.sep)&&file!==root)throw Error('Outside output');
  const info=await stat(file);
  if(info.isDirectory()){if(!url.pathname.endsWith('/')){res.writeHead(308,{Location:url.pathname+'/'+url.search});res.end();return;}file=path.join(file,'index.html');}
  file=await realpath(file);if(!file.startsWith(root+path.sep))throw Error('Outside output');
  res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(await readFile(file));
 }catch{res.writeHead(404,{'Content-Type':'text/plain'});res.end('Not found');}
}).listen(port,'127.0.0.1',()=>console.log(`Built-site preview: http://127.0.0.1:${port}`));
