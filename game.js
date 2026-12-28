import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const canvas=document.querySelector('#view');
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene();scene.background=new THREE.Color(0x91b9d1);scene.fog=new THREE.Fog(0x91b9d1,48,125);
const camera=new THREE.PerspectiveCamera(54,innerWidth/innerHeight,.1,220);
scene.add(new THREE.HemisphereLight(0xdcecff,0x51402f,2));
const sun=new THREE.DirectionalLight(0xffe2b2,3.0);sun.position.set(-25,45,20);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);scene.add(sun);
const mat=(c,r=.85,m=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m});
const ground= new THREE.Mesh(new THREE.PlaneGeometry(180,180),mat(0x64745b));ground.rotation.x=-Math.PI/2;ground.position.y=-.12;ground.receiveShadow=true;scene.add(ground);
const road=new THREE.Mesh(new THREE.PlaneGeometry(17,150),mat(0x343a42));road.rotation.x=-Math.PI/2;road.position.y=-.08;road.receiveShadow=true;scene.add(road);
for(let z=-68;z<75;z+=9){const line=new THREE.Mesh(new THREE.BoxGeometry(.18,.025,4),mat(0xe5d6a5));line.position.set(0,.01,z);scene.add(line)}
for(const x of [-8.9,8.9]){const curb=new THREE.Mesh(new THREE.BoxGeometry(.5,.3,150),mat(0xb9b3a5));curb.position.set(x,.05,0);scene.add(curb)}
const buildings=[];
const fallingBuildings=[];
const facade=[0x9a7461,0xb0a18a,0x687d89,0xc0ad91,0x8c7774,0x777d78];
function building(x,z,w,d,h,color){const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);
const body=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(color,.92));body.position.y=h/2;body.castShadow=true;body.receiveShadow=true;g.add(body);
const roof=new THREE.Mesh(new THREE.BoxGeometry(w+.18,.28,d+.18),mat(0x343b43));roof.position.y=h+.1;g.add(roof);
const frontZ=-d/2-.012;for(let y=2;y<h-1;y+=2.45)for(let xx=-w/2+1;xx<w/2-.4;xx+=1.9){const win=new THREE.Mesh(new THREE.BoxGeometry(.92,1.25,.06),mat(0x345665,.28,.18));win.position.set(xx,y,frontZ);g.add(win);const frame=new THREE.Mesh(new THREE.BoxGeometry(1.02,1.35,.08),mat(0x51483e));frame.position.set(xx,y,frontZ-.025);g.add(frame)}
const cracks=[];for(let k=0;k<3;k++){const pts=[new THREE.Vector3(-w*.18,h*.72,-d/2-.07),new THREE.Vector3(-w*.05,h*.58,-d/2-.075),new THREE.Vector3(w*.02,h*.48,-d/2-.08),new THREE.Vector3(w*.18,h*.31,-d/2-.075)];const geo=new THREE.BufferGeometry().setFromPoints(pts);const line=new THREE.Line(geo,new THREE.LineBasicMaterial({color:0x28232a,transparent:true,opacity:.9}));line.visible=false;g.add(line);cracks.push(line)}const hit={group:g,body,health:1000,max:h,cracks,damage:0,falling:false};buildings.push(hit);return hit}
for(let side of [-1,1])for(let row=0;row<7;row++){let h=12+((row*7+(side>0?3:0))%5)*3.2;building(side*(15+(row%2)*2),-48+row*16,9+(row%3),11+(row%2)*2,h,facade[(row+(side>0?2:0))%facade.length])}
const treeMat=mat(0x315c36),trunkMat=mat(0x60432d);
for(let z=-58;z<65;z+=12)for(let x of [-10.2,10.2]){const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.22,.32,2.4,8),trunkMat);trunk.position.set(x,1.1,z);trunk.castShadow=true;scene.add(trunk);const crown=new THREE.Mesh(new THREE.SphereGeometry(1.6,10,8),treeMat);crown.position.set(x,3,z);crown.castShadow=true;scene.add(crown)}
const cars=[];for(let i=0;i<9;i++){let x=i%2?4.7:-4.7,z=-43+i*10;const group=new THREE.Group();const body=new THREE.Mesh(new THREE.BoxGeometry(2.1,.85,4),mat([0x9b2824,0x2d5f8c,0xb6b8b2][i%3],.38,.25));body.position.y=.7;group.add(body);const cabin=new THREE.Mesh(new THREE.BoxGeometry(1.65,.72,1.9),mat(0x536d78,.25,.3));cabin.position.set(0,1.35,-.2);group.add(cabin);const wheels=[];for(const wx of [-.95,.95])for(const wz of [-1.25,1.25]){const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.34,.34,.2,12),mat(0x17191d));wheel.rotation.z=Math.PI/2;wheel.position.set(wx,.35,wz);group.add(wheel);wheels.push(wheel)}group.position.set(x,0,z);group.traverse(o=>{if(o.isMesh)o.castShadow=true});scene.add(group);cars.push({group,body,cabin,wheels,hp:180,maxHp:180,damage:0,destroyed:false})}
// Stylized original purple furry beast built from rounded forms; independent original design.
const monster=new THREE.Group();scene.add(monster);monster.position.set(0,0,-12);
const purple=mat(0x63349a,.92),deep=mat(0x2d1b40),muzzle=mat(0x9b82a9),eye=mat(0xffe6bd,.25);
function blob(parent,geo,material,pos,scale){const o=new THREE.Mesh(geo,material);o.position.set(...pos);o.scale.set(...scale);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o}
blob(monster,new THREE.CapsuleGeometry(.78,.9,6,12),purple,[0,1.65,0],[1,1.15,.72]);
blob(monster,new THREE.SphereGeometry(.72,16,12),purple,[0,3.15,.18],[1,1,.9]);
blob(monster,new THREE.SphereGeometry(.42,12,10),muzzle,[0,2.92,.88],[1.2,.62,.65]);
blob(monster,new THREE.SphereGeometry(.18,12,8),deep,[0,3.03,1.39],[1.2,.7,.5]);
const arms=[];for(let s of [-1,1]){blob(monster,new THREE.SphereGeometry(.12,12,8),eye,[s*.28,3.34,.83],[1,1,.7]);blob(monster,new THREE.CapsuleGeometry(.17,.6,4,8),deep,[s*.62,3.72,.1],[1,1,.7]);const arm=new THREE.Group();arm.position.set(s*.78,2.2,.12);monster.add(arm);blob(arm,new THREE.CapsuleGeometry(.24,.9,5,9),purple,[s*.18,-.25,.05],[1,1,.85]);blob(arm,new THREE.SphereGeometry(.25,10,8),muzzle,[s*.18,-.82,.15],[1.15,.85,1]);arms.push({arm,side:s});blob(monster,new THREE.CapsuleGeometry(.29,.72,5,9),purple,[s*.43,.58,0],[1,1,.9]);blob(monster,new THREE.SphereGeometry(.3,10,8),deep,[s*.45,.18,.28],[1.3,.55,1.6])}
for(let i=0;i<8;i++){const tuft=blob(monster,new THREE.ConeGeometry(.22,.68,7),purple,[(i-3.5)*.16,3.92+Math.random()*.18,-.08],[1,1,1]);tuft.rotation.z=(i-3.5)*-.16}


const keys={};addEventListener('keydown',e=>keys[e.key.toLowerCase()]=true);addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
let joy={x:0,y:0},score=0,cash=300,time=220,attack=0,attackPower=0,jumpVelocity=0,onGround=true,walkPhase=0;let combo=0,comboTimer=0,comboMultiplier=1;const gear={gloves:false,boots:false};
const gloveMeshes=[],bootMeshes=[];
for(const a of arms){const glove=new THREE.Mesh(new THREE.SphereGeometry(.34,12,10),mat(0xc73542,.48));glove.position.set(a.side*.18,-.82,.2);glove.scale.set(1.05,.82,1.15);a.arm.add(glove);gloveMeshes.push(glove);const cuff=new THREE.Mesh(new THREE.CylinderGeometry(.2,.2,.2,10),mat(0xf0c66b,.5));cuff.rotation.z=Math.PI/2;cuff.position.set(a.side*.18,-.58,.16);a.arm.add(cuff);gloveMeshes.push(cuff)}
for(const side of [-1,1]){const boot=new THREE.Mesh(new THREE.BoxGeometry(.62,.34,.82),mat(0x252d35,.5,.1));boot.position.set(side*.45,.13,.38);boot.castShadow=true;monster.add(boot);bootMeshes.push(boot)}
function syncGearVisuals(){gloveMeshes.forEach(mesh=>mesh.visible=gear.gloves);bootMeshes.forEach(mesh=>mesh.visible=gear.boots)}

const stick=document.querySelector('#stick'),nub=document.querySelector('#nub');let active=false,origin={x:0,y:0};
function joyStart(e){active=true;const r=stick.getBoundingClientRect();origin={x:r.left+r.width/2,y:r.top+r.height/2};joyMove(e)}
function joyMove(e){if(!active)return;const p=e.touches?e.touches[0]:e;let dx=p.clientX-origin.x,dy=p.clientY-origin.y,len=Math.hypot(dx,dy),max=34;if(len>max){dx=dx/len*max;dy=dy/len*max}joy.x=dx/max;joy.y=-dy/max;nub.style.transform=`translate(${dx}px,${dy}px)`}
function joyEnd(){active=false;joy={x:0,y:0};nub.style.transform='translate(0,0)'}
stick.addEventListener('pointerdown',e=>{stick.setPointerCapture(e.pointerId);joyStart(e)});stick.addEventListener('pointermove',joyMove);stick.addEventListener('pointerup',joyEnd);stick.addEventListener('pointercancel',joyEnd);
function award(points){combo=comboTimer>0?combo+1:1;comboTimer=4;comboMultiplier=Math.min(5,1+Math.floor((combo-1)/2));score+=Math.round(points*comboMultiplier);const el=document.querySelector('#combo');el.textContent=combo>1?'COMBO x'+comboMultiplier+'  ('+combo+')':'';el.classList.toggle('active',combo>1)}
function burst(position,count,color){for(let n=0;n<count;n++){const particle=new THREE.Mesh(new THREE.IcosahedronGeometry(.12+Math.random()*.2,0),mat(color,.55));particle.position.copy(position);scene.add(particle);const velocity=new THREE.Vector3((Math.random()-.5)*9,Math.random()*8+1,(Math.random()-.5)*9);let life=1.1+Math.random()*.6;const tick=()=>{if(life<=0){scene.remove(particle);particle.geometry.dispose();particle.material.dispose();return}const step=.035;life-=step;particle.position.addScaledVector(velocity,step);velocity.y-=.24;particle.rotation.x+=.12;particle.rotation.y+=.08;requestAnimationFrame(tick)};tick()}}
function smash(){if(attack>0)return;attack=.72;attackPower=1;let p=monster.position;for(const b of buildings){if(b.health<=0)continue;const q=b.group.position;if(Math.hypot(p.x-q.x,p.z-q.z)<13){b.health-=gear.gloves?900:gear.boots?650:440;b.damage++;b.cracks.slice(0,Math.min(b.damage,3)).forEach(line=>line.visible=true);b.body.material.color.lerp(new THREE.Color(0x453b43),.22);if(b.health<=0){award(Math.round(1000+b.max*60));cash+=Math.round(100+b.max*8);b.health=0;b.falling=true;fallingBuildings.push({item:b,velocity:new THREE.Vector3((q.x>=0?1:-1)*.7,0,0),age:0});for(let n=0;n<22;n++){const bit=new THREE.Mesh(new THREE.BoxGeometry(.45+Math.random()*.5,.45+Math.random()*.5,.45+Math.random()*.5),b.body.material.clone());bit.position.set(q.x+(Math.random()-.5)*b.body.geometry.parameters.width,q.y+Math.random()*b.max,q.z+(Math.random()-.5)*8);scene.add(bit);const v=new THREE.Vector3((Math.random()-.5)*13,Math.random()*11,(Math.random()-.5)*13);let life=3.2;const tick=()=>{if(life<=0){scene.remove(bit);bit.geometry.dispose();bit.material.dispose();return}life-=.04;bit.position.addScaledVector(v,.04);v.y-=.38;bit.rotation.x+=.04;bit.rotation.z+=.03;requestAnimationFrame(tick)};tick()}}else{score+=110}}}
for(const c of cars){if(!c.destroyed&&monster.position.distanceTo(c.group.position)<5.5){c.hp=Math.max(0,c.hp-(gear.boots?180:90));c.damage++;c.body.material.color.lerp(new THREE.Color(0x242126),.18);c.cabin.material.color.lerp(new THREE.Color(0x303038),.12);c.group.rotation.z+=(Math.random()-.5)*.09;burst(c.group.position.clone().add(new THREE.Vector3(0,1,0)),8,0xffb347);if(c.hp<=0){c.destroyed=true;award(220);cash+=25;burst(c.group.position.clone().add(new THREE.Vector3(0,1,0)),26,0xff642e);c.group.rotation.x=.16;for(const w of c.wheels)w.rotation.x+=.8;scene.remove(c.group)}else{score+=35}}}
document.querySelector('#score').textContent=String(score).padStart(7,'0');document.querySelector('#cash').textContent='$'+cash.toLocaleString()}
function refreshShop(){syncGearVisuals();document.querySelector('#cash').textContent='$'+cash.toLocaleString();document.querySelector('#shop-cash').textContent='$'+cash.toLocaleString();for(const id of ['gloves','boots']){const owned=gear[id];const btn=document.querySelector('#buy-'+id);btn.textContent=owned?'PURCHASED ✓':'BUY · $'+(id==='gloves'?150:250);btn.disabled=owned;btn.classList.toggle('owned',owned)}}
function buyGear(id){if(gear[id])return;const price=id==='gloves'?150:250;if(cash<price){document.querySelector('#shop-message').textContent='NOT ENOUGH CASH — DESTROY MORE CARS AND BUILDINGS';return}cash-=price;gear[id]=true;document.querySelector('#shop-message').textContent=id==='gloves'?'BOXING GLOVES EQUIPPED! BUILDING DAMAGE INCREASED.':'RUBBER BOOTS EQUIPPED! STOMP DAMAGE INCREASED.';refreshShop()}
document.querySelector('#shop-open').addEventListener('click',()=>{document.querySelector('#shop').classList.add('visible');document.querySelector('#shop-message').textContent='Choose your gear.';refreshShop()});
document.querySelector('#shop-close').addEventListener('click',()=>document.querySelector('#shop').classList.remove('visible'));
document.querySelector('#buy-gloves').addEventListener('click',()=>buyGear('gloves'));
document.querySelector('#buy-boots').addEventListener('click',()=>buyGear('boots'));
refreshShop();
document.querySelector('#smash').addEventListener('pointerdown',e=>{e.preventDefault();smash()});
function jump(){if(!onGround)return;jumpVelocity=10.5;onGround=false;monster.userData.airborne=true}
document.querySelector('#jump').addEventListener('pointerdown',e=>{e.preventDefault();jump()});
addEventListener('keydown',e=>{if(e.code==='Space'){e.preventDefault();jump()}});
let last=performance.now();function animate(now){requestAnimationFrame(animate);const dt=Math.min((now-last)/1000,.04);last=now;for(let i=fallingBuildings.length-1;i>=0;i--){const f=fallingBuildings[i];f.age+=dt;f.item.group.rotation.z+=f.velocity.x*dt;f.item.group.position.y-=dt*1.5;if(f.age>1.5){scene.remove(f.item.group);f.item.group.traverse(o=>{if(o.isMesh){o.geometry.dispose();if(Array.isArray(o.material))o.material.forEach(m=>m.dispose());else o.material.dispose()}});fallingBuildings.splice(i,1)}}time=Math.max(0,time-dt);comboTimer=Math.max(0,comboTimer-dt);if(comboTimer===0){combo=0;comboMultiplier=1;const comboEl=document.querySelector('#combo');comboEl.textContent='';comboEl.classList.remove('active')}attack=Math.max(0,attack-dt);attackPower=Math.max(0,attackPower-dt*2.2);
let x=0,z=0,len=0;{x=joy.x+(keys.a||keys.arrowleft?-1:0)+(keys.d||keys.arrowright?1:0);z=joy.y+(keys.w||keys.arrowup?1:0)+(keys.s||keys.arrowdown?-1:0);len=Math.hypot(x,z);if(len>1){x/=len;z/=len}monster.position.x=THREE.MathUtils.clamp(monster.position.x+x*dt*9,-12,12);monster.position.z=THREE.MathUtils.clamp(monster.position.z-z*dt*9,-62,65);
}

if(!onGround){jumpVelocity-=24*dt;monster.position.y=Math.max(0,monster.position.y+jumpVelocity*dt);if(monster.position.y===0){onGround=true;jumpVelocity=0;monster.userData.airborne=false}}else if(onGround){monster.position.y=0}
if(len>.08){monster.rotation.y=Math.atan2(x,-z);walkPhase+=dt*10*len}else{walkPhase+=dt*1.5}
const stride=len>.08?Math.sin(walkPhase)*.12:Math.sin(now*.003)*.025;monster.scale.y=(1+Math.sin(now*.012)*.012)+(onGround?Math.abs(stride)*.35:0);monster.rotation.z=onGround?Math.sin(walkPhase*2)*len*.035:0;for(const a of arms){a.arm.rotation.x=attack>0?-Math.sin((.72-attack)/.72*Math.PI)*1.25:(len>.08?Math.sin(walkPhase+a.side*Math.PI)*.42:Math.sin(now*.004+a.side)*.09);a.arm.rotation.z=attack>0?a.side*-.45:(onGround?0:a.side*-.18)}
const target=new THREE.Vector3(monster.position.x,monster.position.y+2.1,monster.position.z);const camPos=new THREE.Vector3(monster.position.x,9,monster.position.z-15);camera.position.lerp(camPos,1-Math.pow(.001,dt));camera.lookAt(target.x,target.y,target.z+5);
document.querySelector('#time').textContent=String(Math.floor(time/60)).padStart(2,'0')+':'+String(Math.floor(time%60)).padStart(2,'0');document.querySelector('#height').textContent=Math.round(12+monster.position.y*5)+' FT';if(attack>0){camera.position.x+=(Math.random()-.5)*attackPower*.22;camera.position.y+=(Math.random()-.5)*attackPower*.16}renderer.render(scene,camera)}

requestAnimationFrame(animate);
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});+cash.toLocaleString();refreshShop() }
document.querySelector('#smash').addEventListener('pointerdown',e=>{e.preventDefault();smash()});
function jump(){if(!onGround)return;jumpVelocity=10.5;onGround=false;monster.userData.airborne=true}
document.querySelector('#jump').addEventListener('pointerdown',e=>{e.preventDefault();jump()});
addEventListener('keydown',e=>{if(e.code==='Space'){e.preventDefault();jump()}});
let last=performance.now();function animate(now){requestAnimationFrame(animate);const dt=Math.min((now-last)/1000,.04);last=now;for(let i=fallingBuildings.length-1;i>=0;i--){const f=fallingBuildings[i];f.age+=dt;f.item.group.rotation.z+=f.velocity.x*dt;f.item.group.position.y-=dt*1.5;if(f.age>1.5){scene.remove(f.item.group);f.item.group.traverse(o=>{if(o.isMesh){o.geometry.dispose();if(Array.isArray(o.material))o.material.forEach(m=>m.dispose());else o.material.dispose()}});fallingBuildings.splice(i,1)}}time=Math.max(0,time-dt);comboTimer=Math.max(0,comboTimer-dt);if(comboTimer===0){combo=0;comboMultiplier=1;const comboEl=document.querySelector('#combo');comboEl.textContent='';comboEl.classList.remove('active')}attack=Math.max(0,attack-dt);attackPower=Math.max(0,attackPower-dt*2.2);
let x=0,z=0,len=0;{x=joy.x+(keys.a||keys.arrowleft?-1:0)+(keys.d||keys.arrowright?1:0);z=joy.y+(keys.w||keys.arrowup?1:0)+(keys.s||keys.arrowdown?-1:0);len=Math.hypot(x,z);if(len>1){x/=len;z/=len}monster.position.x=THREE.MathUtils.clamp(monster.position.x+x*dt*9,-12,12);monster.position.z=THREE.MathUtils.clamp(monster.position.z-z*dt*9,-62,65);
}

if(!onGround){jumpVelocity-=24*dt;monster.position.y=Math.max(0,monster.position.y+jumpVelocity*dt);if(monster.position.y===0){onGround=true;jumpVelocity=0;monster.userData.airborne=false}}else if(onGround){monster.position.y=0}
if(len>.08){monster.rotation.y=Math.atan2(x,-z);walkPhase+=dt*10*len}else{walkPhase+=dt*1.5}
const stride=len>.08?Math.sin(walkPhase)*.12:Math.sin(now*.003)*.025;monster.scale.y=(1+Math.sin(now*.012)*.012)+(onGround?Math.abs(stride)*.35:0);monster.rotation.z=onGround?Math.sin(walkPhase*2)*len*.035:0;for(const a of arms){a.arm.rotation.x=attack>0?-Math.sin((.72-attack)/.72*Math.PI)*1.25:(len>.08?Math.sin(walkPhase+a.side*Math.PI)*.42:Math.sin(now*.004+a.side)*.09);a.arm.rotation.z=attack>0?a.side*-.45:(onGround?0:a.side*-.18)}
const target=new THREE.Vector3(monster.position.x,monster.position.y+2.1,monster.position.z);const camPos=new THREE.Vector3(monster.position.x,9,monster.position.z-15);camera.position.lerp(camPos,1-Math.pow(.001,dt));camera.lookAt(target.x,target.y,target.z+5);
document.querySelector('#time').textContent=String(Math.floor(time/60)).padStart(2,'0')+':'+String(Math.floor(time%60)).padStart(2,'0');document.querySelector('#height').textContent=Math.round(12+monster.position.y*5)+' FT';if(attack>0){camera.position.x+=(Math.random()-.5)*attackPower*.22;camera.position.y+=(Math.random()-.5)*attackPower*.16}renderer.render(scene,camera)}

requestAnimationFrame(animate);
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});+cash.toLocaleString();for(const id of ['gloves','boots']){const owned=gear[id];const btn=document.querySelector('#buy-'+id);btn.textContent=owned?'PURCHASED ✓':'BUY · 
function jump(){if(!onGround)return;jumpVelocity=10.5;onGround=false;monster.userData.airborne=true}
document.querySelector('#jump').addEventListener('pointerdown',e=>{e.preventDefault();jump()});
addEventListener('keydown',e=>{if(e.code==='Space'){e.preventDefault();jump()}});
let last=performance.now();function animate(now){requestAnimationFrame(animate);const dt=Math.min((now-last)/1000,.04);last=now;for(let i=fallingBuildings.length-1;i>=0;i--){const f=fallingBuildings[i];f.age+=dt;f.item.group.rotation.z+=f.velocity.x*dt;f.item.group.position.y-=dt*1.5;if(f.age>1.5){scene.remove(f.item.group);f.item.group.traverse(o=>{if(o.isMesh){o.geometry.dispose();if(Array.isArray(o.material))o.material.forEach(m=>m.dispose());else o.material.dispose()}});fallingBuildings.splice(i,1)}}time=Math.max(0,time-dt);comboTimer=Math.max(0,comboTimer-dt);if(comboTimer===0){combo=0;comboMultiplier=1;const comboEl=document.querySelector('#combo');comboEl.textContent='';comboEl.classList.remove('active')}attack=Math.max(0,attack-dt);attackPower=Math.max(0,attackPower-dt*2.2);
let x=0,z=0,len=0;{x=joy.x+(keys.a||keys.arrowleft?-1:0)+(keys.d||keys.arrowright?1:0);z=joy.y+(keys.w||keys.arrowup?1:0)+(keys.s||keys.arrowdown?-1:0);len=Math.hypot(x,z);if(len>1){x/=len;z/=len}monster.position.x=THREE.MathUtils.clamp(monster.position.x+x*dt*9,-12,12);monster.position.z=THREE.MathUtils.clamp(monster.position.z-z*dt*9,-62,65);
}

if(!onGround){jumpVelocity-=24*dt;monster.position.y=Math.max(0,monster.position.y+jumpVelocity*dt);if(monster.position.y===0){onGround=true;jumpVelocity=0;monster.userData.airborne=false}}else if(onGround){monster.position.y=0}
if(len>.08){monster.rotation.y=Math.atan2(x,-z);walkPhase+=dt*10*len}else{walkPhase+=dt*1.5}
const stride=len>.08?Math.sin(walkPhase)*.12:Math.sin(now*.003)*.025;monster.scale.y=(1+Math.sin(now*.012)*.012)+(onGround?Math.abs(stride)*.35:0);monster.rotation.z=onGround?Math.sin(walkPhase*2)*len*.035:0;for(const a of arms){a.arm.rotation.x=attack>0?-Math.sin((.72-attack)/.72*Math.PI)*1.25:(len>.08?Math.sin(walkPhase+a.side*Math.PI)*.42:Math.sin(now*.004+a.side)*.09);a.arm.rotation.z=attack>0?a.side*-.45:(onGround?0:a.side*-.18)}
const target=new THREE.Vector3(monster.position.x,monster.position.y+2.1,monster.position.z);const camPos=new THREE.Vector3(monster.position.x,9,monster.position.z-15);camera.position.lerp(camPos,1-Math.pow(.001,dt));camera.lookAt(target.x,target.y,target.z+5);
document.querySelector('#time').textContent=String(Math.floor(time/60)).padStart(2,'0')+':'+String(Math.floor(time%60)).padStart(2,'0');document.querySelector('#height').textContent=Math.round(12+monster.position.y*5)+' FT';if(attack>0){camera.position.x+=(Math.random()-.5)*attackPower*.22;camera.position.y+=(Math.random()-.5)*attackPower*.16}renderer.render(scene,camera)}

requestAnimationFrame(animate);
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});+cash.toLocaleString();refreshShop() }
document.querySelector('#smash').addEventListener('pointerdown',e=>{e.preventDefault();smash()});
function jump(){if(!onGround)return;jumpVelocity=10.5;onGround=false;monster.userData.airborne=true}
document.querySelector('#jump').addEventListener('pointerdown',e=>{e.preventDefault();jump()});
addEventListener('keydown',e=>{if(e.code==='Space'){e.preventDefault();jump()}});
let last=performance.now();function animate(now){requestAnimationFrame(animate);const dt=Math.min((now-last)/1000,.04);last=now;for(let i=fallingBuildings.length-1;i>=0;i--){const f=fallingBuildings[i];f.age+=dt;f.item.group.rotation.z+=f.velocity.x*dt;f.item.group.position.y-=dt*1.5;if(f.age>1.5){scene.remove(f.item.group);f.item.group.traverse(o=>{if(o.isMesh){o.geometry.dispose();if(Array.isArray(o.material))o.material.forEach(m=>m.dispose());else o.material.dispose()}});fallingBuildings.splice(i,1)}}time=Math.max(0,time-dt);comboTimer=Math.max(0,comboTimer-dt);if(comboTimer===0){combo=0;comboMultiplier=1;const comboEl=document.querySelector('#combo');comboEl.textContent='';comboEl.classList.remove('active')}attack=Math.max(0,attack-dt);attackPower=Math.max(0,attackPower-dt*2.2);
let x=0,z=0,len=0;{x=joy.x+(keys.a||keys.arrowleft?-1:0)+(keys.d||keys.arrowright?1:0);z=joy.y+(keys.w||keys.arrowup?1:0)+(keys.s||keys.arrowdown?-1:0);len=Math.hypot(x,z);if(len>1){x/=len;z/=len}monster.position.x=THREE.MathUtils.clamp(monster.position.x+x*dt*9,-12,12);monster.position.z=THREE.MathUtils.clamp(monster.position.z-z*dt*9,-62,65);
}

if(!onGround){jumpVelocity-=24*dt;monster.position.y=Math.max(0,monster.position.y+jumpVelocity*dt);if(monster.position.y===0){onGround=true;jumpVelocity=0;monster.userData.airborne=false}}else if(onGround){monster.position.y=0}
if(len>.08){monster.rotation.y=Math.atan2(x,-z);walkPhase+=dt*10*len}else{walkPhase+=dt*1.5}
const stride=len>.08?Math.sin(walkPhase)*.12:Math.sin(now*.003)*.025;monster.scale.y=(1+Math.sin(now*.012)*.012)+(onGround?Math.abs(stride)*.35:0);monster.rotation.z=onGround?Math.sin(walkPhase*2)*len*.035:0;for(const a of arms){a.arm.rotation.x=attack>0?-Math.sin((.72-attack)/.72*Math.PI)*1.25:(len>.08?Math.sin(walkPhase+a.side*Math.PI)*.42:Math.sin(now*.004+a.side)*.09);a.arm.rotation.z=attack>0?a.side*-.45:(onGround?0:a.side*-.18)}
const target=new THREE.Vector3(monster.position.x,monster.position.y+2.1,monster.position.z);const camPos=new THREE.Vector3(monster.position.x,9,monster.position.z-15);camera.position.lerp(camPos,1-Math.pow(.001,dt));camera.lookAt(target.x,target.y,target.z+5);
document.querySelector('#time').textContent=String(Math.floor(time/60)).padStart(2,'0')+':'+String(Math.floor(time%60)).padStart(2,'0');document.querySelector('#height').textContent=Math.round(12+monster.position.y*5)+' FT';if(attack>0){camera.position.x+=(Math.random()-.5)*attackPower*.22;camera.position.y+=(Math.random()-.5)*attackPower*.16}renderer.render(scene,camera)}

requestAnimationFrame(animate);
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});+(id==='gloves'?150:250);btn.disabled=owned;btn.classList.toggle('owned',owned)}}
function buyGear(id){if(gear[id])return;const price=id==='gloves'?150:250;if(cash<price){document.querySelector('#shop-message').textContent='NOT ENOUGH CASH — DESTROY MORE CARS AND BUILDINGS';return}cash-=price;gear[id]=true;document.querySelector('#shop-message').textContent=id==='gloves'?'BOXING GLOVES EQUIPPED! BUILDING DAMAGE INCREASED.':'RUBBER BOOTS EQUIPPED! STOMP DAMAGE INCREASED.';refreshShop()}
document.querySelector('#shop-open').addEventListener('click',()=>{document.querySelector('#shop').classList.add('visible');document.querySelector('#shop-message').textContent='Choose your gear.';refreshShop()});
document.querySelector('#shop-close').addEventListener('click',()=>document.querySelector('#shop').classList.remove('visible'));
document.querySelector('#buy-gloves').addEventListener('click',()=>buyGear('gloves'));
document.querySelector('#buy-boots').addEventListener('click',()=>buyGear('boots'));
refreshShop();

document.querySelector('#smash').addEventListener('pointerdown',e=>{e.preventDefault();smash()});
function jump(){if(!onGround)return;jumpVelocity=10.5;onGround=false;monster.userData.airborne=true}
document.querySelector('#jump').addEventListener('pointerdown',e=>{e.preventDefault();jump()});
addEventListener('keydown',e=>{if(e.code==='Space'){e.preventDefault();jump()}});
let last=performance.now();function animate(now){requestAnimationFrame(animate);const dt=Math.min((now-last)/1000,.04);last=now;for(let i=fallingBuildings.length-1;i>=0;i--){const f=fallingBuildings[i];f.age+=dt;f.item.group.rotation.z+=f.velocity.x*dt;f.item.group.position.y-=dt*1.5;if(f.age>1.5){scene.remove(f.item.group);f.item.group.traverse(o=>{if(o.isMesh){o.geometry.dispose();if(Array.isArray(o.material))o.material.forEach(m=>m.dispose());else o.material.dispose()}});fallingBuildings.splice(i,1)}}time=Math.max(0,time-dt);comboTimer=Math.max(0,comboTimer-dt);if(comboTimer===0){combo=0;comboMultiplier=1;const comboEl=document.querySelector('#combo');comboEl.textContent='';comboEl.classList.remove('active')}attack=Math.max(0,attack-dt);attackPower=Math.max(0,attackPower-dt*2.2);
let x=0,z=0,len=0;{x=joy.x+(keys.a||keys.arrowleft?-1:0)+(keys.d||keys.arrowright?1:0);z=joy.y+(keys.w||keys.arrowup?1:0)+(keys.s||keys.arrowdown?-1:0);len=Math.hypot(x,z);if(len>1){x/=len;z/=len}monster.position.x=THREE.MathUtils.clamp(monster.position.x+x*dt*9,-12,12);monster.position.z=THREE.MathUtils.clamp(monster.position.z-z*dt*9,-62,65);
}

if(!onGround){jumpVelocity-=24*dt;monster.position.y=Math.max(0,monster.position.y+jumpVelocity*dt);if(monster.position.y===0){onGround=true;jumpVelocity=0;monster.userData.airborne=false}}else if(onGround){monster.position.y=0}
if(len>.08){monster.rotation.y=Math.atan2(x,-z);walkPhase+=dt*10*len}else{walkPhase+=dt*1.5}
const stride=len>.08?Math.sin(walkPhase)*.12:Math.sin(now*.003)*.025;monster.scale.y=(1+Math.sin(now*.012)*.012)+(onGround?Math.abs(stride)*.35:0);monster.rotation.z=onGround?Math.sin(walkPhase*2)*len*.035:0;for(const a of arms){a.arm.rotation.x=attack>0?-Math.sin((.72-attack)/.72*Math.PI)*1.25:(len>.08?Math.sin(walkPhase+a.side*Math.PI)*.42:Math.sin(now*.004+a.side)*.09);a.arm.rotation.z=attack>0?a.side*-.45:(onGround?0:a.side*-.18)}
const target=new THREE.Vector3(monster.position.x,monster.position.y+2.1,monster.position.z);const camPos=new THREE.Vector3(monster.position.x,9,monster.position.z-15);camera.position.lerp(camPos,1-Math.pow(.001,dt));camera.lookAt(target.x,target.y,target.z+5);
document.querySelector('#time').textContent=String(Math.floor(time/60)).padStart(2,'0')+':'+String(Math.floor(time%60)).padStart(2,'0');document.querySelector('#height').textContent=Math.round(12+monster.position.y*5)+' FT';if(attack>0){camera.position.x+=(Math.random()-.5)*attackPower*.22;camera.position.y+=(Math.random()-.5)*attackPower*.16}renderer.render(scene,camera)}

requestAnimationFrame(animate);
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});+cash.toLocaleString();refreshShop() }
document.querySelector('#smash').addEventListener('pointerdown',e=>{e.preventDefault();smash()});
function jump(){if(!onGround)return;jumpVelocity=10.5;onGround=false;monster.userData.airborne=true}
document.querySelector('#jump').addEventListener('pointerdown',e=>{e.preventDefault();jump()});
addEventListener('keydown',e=>{if(e.code==='Space'){e.preventDefault();jump()}});
let last=performance.now();function animate(now){requestAnimationFrame(animate);const dt=Math.min((now-last)/1000,.04);last=now;for(let i=fallingBuildings.length-1;i>=0;i--){const f=fallingBuildings[i];f.age+=dt;f.item.group.rotation.z+=f.velocity.x*dt;f.item.group.position.y-=dt*1.5;if(f.age>1.5){scene.remove(f.item.group);f.item.group.traverse(o=>{if(o.isMesh){o.geometry.dispose();if(Array.isArray(o.material))o.material.forEach(m=>m.dispose());else o.material.dispose()}});fallingBuildings.splice(i,1)}}time=Math.max(0,time-dt);comboTimer=Math.max(0,comboTimer-dt);if(comboTimer===0){combo=0;comboMultiplier=1;const comboEl=document.querySelector('#combo');comboEl.textContent='';comboEl.classList.remove('active')}attack=Math.max(0,attack-dt);attackPower=Math.max(0,attackPower-dt*2.2);
let x=0,z=0,len=0;{x=joy.x+(keys.a||keys.arrowleft?-1:0)+(keys.d||keys.arrowright?1:0);z=joy.y+(keys.w||keys.arrowup?1:0)+(keys.s||keys.arrowdown?-1:0);len=Math.hypot(x,z);if(len>1){x/=len;z/=len}monster.position.x=THREE.MathUtils.clamp(monster.position.x+x*dt*9,-12,12);monster.position.z=THREE.MathUtils.clamp(monster.position.z-z*dt*9,-62,65);
}

if(!onGround){jumpVelocity-=24*dt;monster.position.y=Math.max(0,monster.position.y+jumpVelocity*dt);if(monster.position.y===0){onGround=true;jumpVelocity=0;monster.userData.airborne=false}}else if(onGround){monster.position.y=0}
if(len>.08){monster.rotation.y=Math.atan2(x,-z);walkPhase+=dt*10*len}else{walkPhase+=dt*1.5}
const stride=len>.08?Math.sin(walkPhase)*.12:Math.sin(now*.003)*.025;monster.scale.y=(1+Math.sin(now*.012)*.012)+(onGround?Math.abs(stride)*.35:0);monster.rotation.z=onGround?Math.sin(walkPhase*2)*len*.035:0;for(const a of arms){a.arm.rotation.x=attack>0?-Math.sin((.72-attack)/.72*Math.PI)*1.25:(len>.08?Math.sin(walkPhase+a.side*Math.PI)*.42:Math.sin(now*.004+a.side)*.09);a.arm.rotation.z=attack>0?a.side*-.45:(onGround?0:a.side*-.18)}
const target=new THREE.Vector3(monster.position.x,monster.position.y+2.1,monster.position.z);const camPos=new THREE.Vector3(monster.position.x,9,monster.position.z-15);camera.position.lerp(camPos,1-Math.pow(.001,dt));camera.lookAt(target.x,target.y,target.z+5);
document.querySelector('#time').textContent=String(Math.floor(time/60)).padStart(2,'0')+':'+String(Math.floor(time%60)).padStart(2,'0');document.querySelector('#height').textContent=Math.round(12+monster.position.y*5)+' FT';if(attack>0){camera.position.x+=(Math.random()-.5)*attackPower*.22;camera.position.y+=(Math.random()-.5)*attackPower*.16}renderer.render(scene,camera)}

requestAnimationFrame(animate);
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});