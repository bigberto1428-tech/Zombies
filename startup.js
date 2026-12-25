const http=require('http'),fs=require('fs'),path=require('path');
const root=process.cwd();
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webmanifest':'application/manifest+json','.png':'image/png','.json':'application/json'};
http.createServer((req,res)=>{let url=new URL(req.url,'http://localhost').pathname;let file=path.join(root,url==='/'?'index.html':url.slice(1));if(!file.startsWith(root)||!fs.existsSync(file)){res.statusCode=404;return res.end('Not found');}res.setHeader('Content-Type',types[path.extname(file)]||'application/octet-stream');fs.createReadStream(file).pipe(res);}).listen(process.env.PORT||3000,'0.0.0.0',()=>console.log('DEADLOCK running on port '+(process.env.PORT||3000)));
