import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const $ = (id) => document.getElementById(id);
const canvas = $('game-canvas');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x101a22);
scene.fog = new THREE.FogExp2(0x101a22, 0.018);

const camera = new THREE.PerspectiveCamera(72, innerWidth / innerHeight, 0.08, 180);
camera.position.set(0, 1.72, 5);
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.8));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;

const mat = (color, roughness = .7, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
const mats = {
  ground: mat(0x30383a), concrete: mat(0x424b4d), dark: mat(0x101a20,.5,.45),
  steel: mat(0x283941,.35,.7), rust: mat(0x754b38), trim: mat(0xff6937,.3,.35),
  cyan: new THREE.MeshStandardMaterial({ color:0x64eee1, emissive:0x1d9d94, emissiveIntensity:2 }),
  window: new THREE.MeshStandardMaterial({ color:0xffb36b, emissive:0xff5e2a, emissiveIntensity:2.2 }),
  rock: mat(0x282e32), bone: mat(0xb4a995), zombie: mat(0x718279), zombieDark: mat(0x34443e),
  gun: mat(0x20272b,.28,.7), gunBlack: mat(0x080d10,.3,.55), gold: mat(0xb9894c,.3,.8)
};

scene.add(new THREE.HemisphereLight(0xb5d5db, 0x252323, 1.55));
const moon = new THREE.DirectionalLight(0xb1d0de, 2.5); moon.position.set(-15,27,9); moon.castShadow=true; scene.add(moon);
const orangeLight = new THREE.PointLight(0xff6634,27,24,2); orangeLight.position.set(3,4,-10); scene.add(orangeLight);
const sky = new THREE.Mesh(new THREE.SphereGeometry(110,24,16), new THREE.MeshBasicMaterial({color:0x131f29, side:THREE.BackSide})); scene.add(sky);

const ground = new THREE.Mesh(new THREE.CircleGeometry(50,64), mats.ground); ground.rotation.x=-Math.PI/2; ground.receiveShadow=true; scene.add(ground);
const grid = new THREE.GridHelper(100,50,0x445052,0x343f42); grid.position.y=.015; grid.material.transparent=true; grid.material.opacity=.2; scene.add(grid);
const rand=(a,b)=>a+Math.random()*(b-a);
function box(parent,x,y,z,w,h,d,material,rotation=0){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);m.position.set(x,y,z);m.rotation.y=rotation;m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
function cylinder(parent,x,y,z,rt,rb,h,material,seg=8){const m=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,seg),material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}

const building=new THREE.Group(); scene.add(building);
box(building,0,3.4,-23,28,7,12,mats.dark); box(building,-9,7.4,-22,8,1.1,10,mats.steel); box(building,5,7.4,-22,12,1.1,10,mats.concrete);
box(building,0,1.5,-16.8,10,3,1.2,mats.steel); box(building,0,3.5,-16.25,10,.22,.3,mats.trim);
for(let i=-4;i<=4;i+=2){box(building,i,4.6,-16.76,1.35,1.1,.12,mats.window);box(building,i,4.6,-16.66,.08,1.4,.08,mats.dark);}
for(const side of [-1,1]){for(let i=0;i<4;i++){const z=-14+i*8,x=side*(14+rand(0,3));box(scene,x,rand(1.5,2.6),z,rand(4,7),rand(3,5),rand(5,8),i%2?mats.concrete:mats.steel,rand(-.2,.2));}for(let i=0;i<5;i++){const z=12-i*8,p=new THREE.Group();p.position.set(side*15,0,z);scene.add(p);cylinder(p,0,2.6,0,.12,.16,5.2,mats.dark,8);const light=new THREE.PointLight(i%2?0x77d9d1:0xff713d,10,13,2);light.position.set(-side*2,4.9,0);p.add(light);}}
for(let i=0;i<34;i++){const angle=rand(0,Math.PI*2),r=rand(23,46),rock=new THREE.Mesh(new THREE.DodecahedronGeometry(rand(.5,2),0),i%4===0?mats.rust:mats.rock);rock.position.set(Math.cos(angle)*r,rand(.2,.8),Math.sin(angle)*r);rock.scale.set(rand(.7,1.6),rand(.5,1.3),rand(.8,1.8));rock.castShadow=true;scene.add(rock);}

const terminal=new THREE.Group();terminal.position.set(0,0,-5.5);scene.add(terminal);box(terminal,0,1.05,0,1.15,2.1,.85,mats.dark);box(terminal,0,1.8,.46,.86,.56,.05,mats.cyan);box(terminal,0,.2,.47,.9,.12,.06,mats.trim);
const terminalGlow=new THREE.PointLight(0x44dcd1,8,7);terminalGlow.position.set(0,2,-5.5);scene.add(terminalGlow);

const weapons={pulse:{name:'PULSE RIFLE',type:'FULL-AUTO · ENERGY',damage:24,rate:110,mag:30,range:75,color:0x75f3dd},scatter:{name:'SCATTER GUN',type:'SEMI-AUTO · BALLISTIC',damage:45,rate:300,mag:12,range:45,color:0xff9a62}};
let selectedHero='soldier';
const heroStats={soldier:{health:100,armor:50,speed:5.8,name:'SOLDIER: 76',initial:'S',ability:'BIOTIC FIELD',mobility:'SPRINT'},tracer:{health:75,armor:25,speed:7.2,name:'TRACER',initial:'T',ability:'BLINK',mobility:'DASH'},reinhardt:{health:140,armor:100,speed:4.8,name:'REINHARDT',initial:'R',ability:'BARRIER FIELD',mobility:'CHARGE'}};
const player={health:100,armor:50,moveSpeed:5.8,credits:500,wave:1,kills:0,weapon:'pulse',ammo:30,reserve:180,magBonus:0,damageBonus:0,reloading:false,reloadEnd:0,fireAt:0,sprint:0};
let zombies=[],started=false,paused=false,dead=false,firing=false,yaw=0,pitch=0,keys={},spawnQueue=0,spawnTimer=0,waitingWave=false,waveDelay=0,jumpY=0,jumpVelocity=0,stepClock=0,lastTime=performance.now(),armoryOpen=false,abilityVisuals=[];

function makeWeapon(){const g=new THREE.Group();g.position.set(.46,-.48,-.78);camera.add(g);scene.add(camera);
box(g,0,0,0,.16,.16,.72,mats.gun);box(g,0,.11,-.18,.1,.12,.38,mats.gunBlack);box(g,.08,.02,-.55,.035,.035,.28,mats.cyan);box(g,-.11,-.04,-.15,.08,.2,.12,mats.gold);return g;}
const weaponModel=makeWeapon();

function makeZombie(x,z){
  const g=new THREE.Group();
  const skin=new THREE.MeshStandardMaterial({color:0x718279,roughness:.82,metalness:.02});
  const sickSkin=new THREE.MeshStandardMaterial({color:0x91a174,roughness:.9});
  const wound=new THREE.MeshStandardMaterial({color:0x3b1715,roughness:.65});
  const cloth=new THREE.MeshStandardMaterial({color:rand(0,1)>.5?0x263238:0x4b4438,roughness:.95});
  const clothDark=new THREE.MeshStandardMaterial({color:0x15191a,roughness:.95});
  const eye=new THREE.MeshStandardMaterial({color:0xffd27a,emissive:0xff4a17,emissiveIntensity:2.8});

  // Torso and torn field clothing.
  box(g,0,1.12,0,.82,1.18,.48,cloth);
  box(g,0,1.12,.27,.9,.22,.09,clothDark);
  box(g,-.26,1.1,.29,.22,.64,.08,wound);
  box(g,.25,1.26,.31,.16,.38,.1,clothDark);

  // Long, weathered head with a heavy jaw and infected glow.
  const head=new THREE.Mesh(new THREE.SphereGeometry(.36,12,9),sickSkin);head.scale.set(.82,1.12,.9);head.position.set(0,1.98,rand(-.05,.05));head.castShadow=true;g.add(head);
  const jaw=new THREE.Mesh(new THREE.BoxGeometry(.42,.17,.32),sickSkin);jaw.position.set(.04,1.72,.12);jaw.rotation.z=.08;jaw.castShadow=true;g.add(jaw);
  for(const side of [-1,1]){const eyeMesh=new THREE.Mesh(new THREE.SphereGeometry(.055,8,6),eye);eyeMesh.position.set(side*.13,2.02,.32);g.add(eyeMesh);}
  // Split lip, cheek wounds and exposed neck tissue.
  box(g,.12,1.78,.34,.16,.035,.025,wound,-.15);
  cylinder(g,-.12,1.54,.18,.035,.055,.42,wound,7);

  // Uneven shoulders and elongated grabbing arms.
  for(const side of [-1,1]){
    const shoulder=rand(-.06,.08);
    cylinder(g,side*.55,1.43+shoulder,0,.22,.18,.38,cloth,8);
    cylinder(g,side*(.68+rand(0,.08)),.88,side*.05,.13,.1,.78,skin,8).rotation.z=side*(.18+rand(0,.12));
    cylinder(g,side*(.75+rand(0,.1)),.36,side*.09,.09,.07,.48,sickSkin,8).rotation.z=side*.1;
    box(g,side*.76,.11,side*.09,.23,.12,.38,wound,side*.2);
  }

  // Ragged trousers, boots and staggered legs.
  for(const side of [-1,1]){const leg=new THREE.Mesh(new THREE.CylinderGeometry(.17,.21,.78,8),clothDark);leg.position.set(side*.24,.57,0);leg.rotation.z=side*rand(.03,.11);leg.castShadow=true;g.add(leg);box(g,side*.24,.09,.11,.32,.18,.58,clothDark,side*.08);}

  // Military-style helmet or headwrap, straps and torn plates.
  if(rand(0,1)>.45){const helmet=new THREE.Mesh(new THREE.SphereGeometry(.39,12,8,0,Math.PI*2,0,Math.PI*.55),clothDark);helmet.position.set(0,2.05,0);helmet.castShadow=true;g.add(helmet);box(g,.06,2.12,.38,.48,.09,.08,clothDark,.05);}
  box(g,-.42,1.02,.31,.12,.72,.08,clothDark,.12);
  box(g,.42,1.04,.31,.12,.68,.08,clothDark,-.12);

  g.position.set(x,0,z);g.rotation.y=rand(-Math.PI,Math.PI);scene.add(g);
  zombies.push({group:g,hp:55+player.wave*8,speed:rand(.95,1.48),phase:rand(0,6),attack:.7,hit:0});
}
function spawnWave(){player.wave++;spawnQueue=5+player.wave*3;spawnTimer=.2;waitingWave=false;toast(`WAVE ${String(player.wave).padStart(2,'0')} INBOUND`);updateHud();}

function updateHud(){if(!started)return; $('health-text').textContent=`${Math.max(0,Math.ceil(player.health))} / ${Math.ceil(heroStats[selectedHero].health)}`;$('health-fill').style.width=`${Math.max(0,player.health/heroStats[selectedHero].health*100)}%`; $('armor-text').textContent=Math.max(0,Math.ceil(player.armor));$('credits').textContent=player.credits;$('shop-credits').textContent=player.credits;$('ammo-mag').textContent=player.ammo;$('ammo-reserve').textContent=player.reserve;$('wave-label').textContent=`WAVE ${String(player.wave).padStart(2,'0')}`;$('wave-number').textContent=String(player.wave).padStart(2,'0');$('enemy-count').textContent=String(zombies.length).padStart(2,'0');$('wave-progress').style.width=`${Math.min(100,(player.kills%12)*8.33)}%`;}
function toast(text){const t=$('toast');t.textContent=text;t.classList.add('show');clearTimeout(t._timer);t._timer=setTimeout(()=>t.classList.remove('show'),2200);}

function shoot(){const w=weapons[player.weapon],now=performance.now();if(player.reloading||paused||dead||now<player.fireAt)return;if(player.ammo<=0){reload();return;}player.ammo--;player.fireAt=now+w.rate;updateHud();
const origin=camera.position.clone(),dir=new THREE.Vector3();camera.getWorldDirection(dir);const ray=new THREE.Raycaster(origin,dir,0,w.range);const targets=[];zombies.forEach(z=>z.group.traverse(o=>{if(o.isMesh){o.userData.zombie=z;targets.push(o)}}));const hit=ray.intersectObjects(targets,false)[0];
if(hit){const z=hit.object.userData.zombie,zombie=z||null;if(zombie){zombie.hp-=w.damage+player.damageBonus;zombie.hit=.09;$('hitmarker').classList.add('show');setTimeout(()=>$('hitmarker').classList.remove('show'),90);if(zombie.hp<=0){scene.remove(zombie.group);zombies.splice(zombies.indexOf(zombie),1);player.kills++;player.credits+=25+player.wave*3;updateHud();}}}
weaponModel.position.z+=.09;setTimeout(()=>weaponModel.position.z-=.09,55);
}
function reload(){if(player.reloading||player.ammo>=weapons[player.weapon].mag+player.magBonus||player.reserve<=0)return;player.reloading=true;player.reloadEnd=performance.now()+1500;$('reload-state').classList.add('show');}

function useAbility(){if(!started||paused||dead)return;const hero=heroStats[selectedHero];if(selectedHero==='soldier'){player.health=Math.min(hero.health,player.health+35);abilityVisual(player,'heal');toast('BIOTIC FIELD DEPLOYED');}else if(selectedHero==='tracer'){const dir=new THREE.Vector3();camera.getWorldDirection(dir);camera.position.addScaledVector(dir,5);abilityVisual(player,'blink');toast('BLINK');}else{player.armor=Math.min(hero.armor,player.armor+45);abilityVisual(player,'shield');toast('BARRIER FIELD REINFORCED');}updateHud();}
function abilityVisual(){const ring=new THREE.Mesh(new THREE.RingGeometry(1,1.25,32),new THREE.MeshBasicMaterial({color:selectedHero==='soldier'?0x64eee1:0xff7951,transparent:true,opacity:.7,side:THREE.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.set(camera.position.x,.06,camera.position.z);scene.add(ring);abilityVisuals.push({mesh:ring,life:1.4});}

const heroes=['soldier','tracer','reinhardt'];document.querySelectorAll('.hero-card').forEach(card=>card.addEventListener('click',()=>{document.querySelectorAll('.hero-card').forEach(c=>c.classList.remove('selected'));card.classList.add('selected');selectedHero=card.dataset.hero;}));
$('deploy').addEventListener('click',()=>{const h=heroStats[selectedHero];player.health=h.health;player.armor=h.armor;player.moveSpeed=h.speed;started=true;$('start-screen').classList.add('hidden');$('hud').classList.remove('hidden');$('hero-name').textContent=h.name;$('hero-initial').textContent=h.initial;$('ability-name').textContent=h.ability;$('mobility-name').textContent=h.mobility;spawnQueue=8;spawnTimer=.5;updateHud();canvas.requestPointerLock?.();});

$('restart').addEventListener('click',()=>location.reload());
$('resume').addEventListener('click',()=>{paused=false;$('pause-modal').classList.add('hidden');canvas.requestPointerLock?.();});
document.addEventListener('pointerlockchange',()=>{if(started&&!dead&&document.pointerLockElement!==canvas&&!armoryOpen&&!$('pause-modal').classList.contains('hidden')===false)paused=true;$('pause-modal').classList.toggle('hidden',!paused||armoryOpen||dead);});
canvas.addEventListener('mousedown',e=>{if(e.button===0){firing=true;shoot();}});document.addEventListener('mouseup',()=>firing=false);canvas.addEventListener('mousemove',e=>{if(document.pointerLockElement===canvas&&!paused&&!dead){yaw-=e.movementX*.0022;pitch-=e.movementY*.0020;pitch=Math.max(-1.25,Math.min(1.25,pitch));camera.rotation.set(pitch,yaw,0,'YXZ');}});
document.addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=true;if(e.key==='Escape'){if(armoryOpen){armoryOpen=false;$('armory-modal').classList.add('hidden');paused=false;}else if(started&&!dead){paused=!paused;$('pause-modal').classList.toggle('hidden',!paused);if(!paused)canvas.requestPointerLock?.();} }if(e.key.toLowerCase()==='r')reload();if(e.key.toLowerCase()==='q')useAbility();if(e.key===' ')e.preventDefault();if(e.key.toLowerCase()==='shift')player.sprint=2;});
document.addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=false;});

// Mobile joystick and right-side touch aiming.
const coarsePointer=matchMedia('(pointer: coarse)').matches||navigator.maxTouchPoints>0;
if(coarsePointer)document.body.classList.add('coarse-pointer');
let movePointer=null,moveX=0,moveY=0;
const moveStick=$('move-stick'),moveKnob=$('move-knob');
function updateStick(e){const r=moveStick.getBoundingRect?.();}
function resetStick(){movePointer=null;moveX=0;moveY=0;moveKnob.style.transform='translate(0,0)';}
moveStick.addEventListener('pointerdown',e=>{e.preventDefault();movePointer=e.pointerId;moveStick.setPointerCapture(e.pointerId);});
moveStick.addEventListener('pointermove',e=>{if(e.pointerId!==movePointer)return;e.preventDefault();const r=moveStick.getBoundingClientRect(),dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2),limit=r.width*.32,len=Math.hypot(dx,dy)||1,scale=Math.min(1,limit/len);moveX=(dx*scale)/limit;moveY=(dy*scale)/limit;moveKnob.style.transform=`translate(${dx*scale}px,${dy*scale}px)`;});
moveStick.addEventListener('pointerup',resetStick);moveStick.addEventListener('pointercancel',resetStick);

let aimPointer=null,lastAimX=0,lastAimY=0;
canvas.addEventListener('pointerdown',e=>{if(!coarsePointer||e.pointerType==='mouse')return;if(e.target!==canvas)return;aimPointer=e.pointerId;lastAimX=e.clientX;lastAimY=e.clientY;canvas.setPointerCapture(e.pointerId);});
canvas.addEventListener('pointermove',e=>{if(e.pointerId!==aimPointer)return;const dx=e.clientX-lastAimX,dy=e.clientY-lastAimY;lastAimX=e.clientX;lastAimY=e.clientY;if(!paused&&!dead){yaw-=dx*.004;pitch-=dy*.004;pitch=Math.max(-1.25,Math.min(1.25,pitch));camera.rotation.set(pitch,yaw,0,'YXZ');}});
canvas.addEventListener('pointerup',e=>{if(e.pointerId===aimPointer)aimPointer=null;});canvas.addEventListener('pointercancel',()=>{aimPointer=null;});

function bindHold(id,onStart,onEnd){const el=$(id);el.addEventListener('pointerdown',e=>{e.preventDefault();onStart();});el.addEventListener('pointerup',onEnd);el.addEventListener('pointercancel',onEnd);el.addEventListener('pointerleave',onEnd);}
bindHold('touch-fire',()=>{firing=true;shoot();},()=>{firing=false;});
$('touch-reload').addEventListener('pointerdown',e=>{e.preventDefault();reload();});
$('touch-jump').addEventListener('pointerdown',e=>{e.preventDefault();if(jumpY<=.001)jumpVelocity=5.2;});
$('touch-ability').addEventListener('pointerdown',e=>{e.preventDefault();useAbility();});

const upgrades=[{id:'damage',name:'AMPLIFIED ROUNDS',desc:'+12 weapon damage',cost:180},{id:'mag',name:'EXPANDED MAG',desc:'+10 magazine size',cost:220},{id:'armor',name:'NANO WEAVE',desc:'+50 maximum armor',cost:250},{id:'speed',name:'KINESTHETIC BOOST',desc:'+12% movement speed',cost:200}];
function renderShop(){const gridEl=$('upgrade-grid');gridEl.innerHTML='';upgrades.forEach(u=>{const b=document.createElement('button');b.className='upgrade-card';b.innerHTML=`<span>UPGRADE</span><b>${u.name}</b><small>${u.desc}</small><strong>✦ ${u.cost}</strong>`;b.onclick=()=>{if(player.credits>=u.cost){player.credits-=u.cost;if(u.id==='damage')player.damageBonus+=12;if(u.id==='mag'){player.magBonus+=10;player.ammo+=10;}if(u.id==='armor'){heroStats[selectedHero].armor+=50;player.armor+=50;}if(u.id==='speed')player.moveSpeed*=1.12;renderShop();updateHud();toast('UPGRADE INSTALLED');}};gridEl.appendChild(b);});}
renderShop();
function nearTerminal(){return Math.hypot(camera.position.x-terminal.position.x,camera.position.z-terminal.position.z)<3.2;}
$('interaction').addEventListener?.('click',()=>{});

window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});

function update(dt){if(started&&!paused&&!dead){let forward=(keys.w||keys.arrowup?1:0)-(keys.s||keys.arrowdown?1:0)-moveY,strafe=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0)+moveX;const len=Math.hypot(forward,strafe);if(len){forward/=len;strafe/=len;const speed=player.moveSpeed*(player.sprint>0?1.75:1);camera.position.x=THREE.MathUtils.clamp(camera.position.x+((-Math.sin(yaw)*forward+Math.cos(yaw)*strafe)*speed*dt),-21,21);camera.position.z=THREE.MathUtils.clamp(camera.position.z+((-Math.cos(yaw)*forward-Math.sin(yaw)*strafe)*speed*dt),-31,24);stepClock+=dt*12;}if(keys[' ']&&jumpY<=.001)jumpVelocity=5.2;jumpVelocity-=14*dt;jumpY=Math.max(0,jumpY+jumpVelocity*dt);if(jumpY===0)jumpVelocity=0;camera.position.y=1.72+jumpY;if(player.sprint>0)player.sprint-=dt;weaponModel.position.y=Math.sin(stepClock)*.018-(player.sprint>0?.025:0);
for(const z of zombies){z.phase+=dt*4;const dx=camera.position.x-z.group.position.x,dz=camera.position.z-z.group.position.z,dist=Math.hypot(dx,dz);if(dist>1.15){z.group.position.x+=dx/(dist||1)*z.speed*dt;z.group.position.z+=dz/(dist||1)*z.speed*dt;z.group.rotation.y=Math.atan2(dx,dz);}else{z.attack-=dt;if(z.attack<=0){z.attack=.9;let damage=rand(6,11)+player.wave*.6;if(player.armor>0){const absorb=Math.min(player.armor,damage*.65);player.armor-=absorb;damage-=absorb;}player.health-=damage;updateHud();$('hud').classList.add('taking-hit');setTimeout(()=>$('hud').classList.remove('taking-hit'),180);if(player.health<=0){dead=true;paused=true;document.exitPointerLock?.();$('final-stats').textContent=`Reached wave ${player.wave} · ${player.kills} infected eliminated · ${player.credits} scrap recovered.`;$('gameover-modal').classList.remove('hidden');}}}}
for(let i=spawnQueue>0?1:0;i>0;i--){};
if(spawnQueue>0){spawnTimer-=dt;if(spawnTimer<=0){const a=rand(0,Math.PI*2),r=rand(15,22);makeZombie(camera.position.x+Math.cos(a)*r,camera.position.z+Math.sin(a)*r);spawnQueue--;spawnTimer=rand(.45,.85);updateHud();}}if(spawnQueue===0&&zombies.length===0&&!waitingWave){waitingWave=true;waveDelay=3.5;toast('AREA CLEAR — RELOAD AND RESUPPLY');}if(waitingWave){waveDelay-=dt;if(waveDelay<=0)spawnWave();}
if(player.reloading&&performance.now()>player.reloadEnd){player.reloading=false;const w=weapons[player.weapon],need=w.mag+player.magBonus-player.ammo,load=Math.min(need,player.reserve);player.ammo+=load;player.reserve-=load;$('reload-state').classList.remove('show');updateHud();}if(firing&&performance.now()>player.fireAt)shoot();}
for(let i=abilityVisuals.length-1;i>=0;i--){const a=abilityVisuals[i];a.life-=dt;a.mesh.material.opacity=Math.max(0,a.life/.7);a.mesh.scale.setScalar(1+(1.4-a.life)*1.7);if(a.life<=0){scene.remove(a.mesh);abilityVisuals.splice(i,1);}}$('interaction').classList.toggle('hidden',!(started&&!paused&&!dead&&nearTerminal()));orangeLight.intensity=25+Math.sin(performance.now*.002)*3;}

window.addEventListener('keydown',e=>{if(e.key.toLower?.() === 'f'&&nearTerminal()&&started&&!dead){armoryOpen=!armoryOpen;$('armory-modal').classList.toggle('hidden',!armoryOpen);paused=armoryOpen;if(!armoryOpen)canvas.requestPointerLock?.();}});

function animate(){requestAnimationFrame(animate);const now=performance.now(),dt=Math.min((now-lastTime)/1000,.05);lastTime=now;update(dt);renderer.render(scene,camera);} 
$('loading').classList.add('done');
animate();
