const fs=require('fs');const path=require('path');
const root=process.cwd(),dist=path.join(root,'dist');
fs.rmSync(dist,{recursive:true,force:true});fs.mkdirSync(dist,{recursive:true});
for(const name of ['index.html','style.css','game.js','manifest.webmanifest','sw.js','icons']){
  const src=path.join(root,name),dest=path.join(dist,name);
  if(!fs.existsSync(src))continue;
  fs.cpSync(src,dest,{recursive:true});
}
console.log('Built dist web app for PWA/Capacitor');
