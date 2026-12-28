import * as THREE from './vendor/three.module.js';

const canvas = document.querySelector('#view');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x91b9d1);
scene.fog = new THREE.Fog(0x91b9d1, 55, 145);
const camera = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, 0.1, 240);
scene.add(new THREE.HemisphereLight(0xdcecff, 0x51402f, 2));
const sun = new THREE.DirectionalLight(0xffe2b2, 2.7);
sun.position.set(-25, 45, 20);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
scene.add(sun);

const material = (color, roughness = 0.85, metalness = 0) =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness });
const ground = new THREE.Mesh(new THREE.PlaneGeometry(190, 190), material(0x64745b));
ground.rotation.x = -Math.PI / 2;
ground.position.y = -0.15;
ground.receiveShadow = true;
scene.add(ground);

const road = new THREE.Mesh(new THREE.PlaneGeometry(18, 160), material(0x343a42));
road.rotation.x = -Math.PI / 2;
road.position.y = -0.08;
road.receiveShadow = true;
scene.add(road);
for (let z = -72; z < 82; z += 9) {
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.025, 4), material(0xe5d6a5));
  stripe.position.set(0, 0.01, z);
  scene.add(stripe);
}
for (const x of [-9.2, 9.2]) {
  const curb = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.3, 160), material(0xb9b3a5));
  curb.position.set(x, 0.05, 0);
  scene.add(curb);
}

const buildings = [];
const fallingBuildings = [];
const facade = [0x9a7461, 0xb0a18a, 0x687d89, 0xc0ad91, 0x8c7774, 0x777d78];
function makeBuilding(x, z, w, d, h, color) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  scene.add(group);
  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material(color));
  body.position.y = h / 2;
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(w + 0.18, 0.28, d + 0.18), material(0x343b43));
  roof.position.y = h + 0.1;
  group.add(roof);
  const frontZ = -d / 2 - 0.045;
  for (let y = 2; y < h - 1; y += 2.45) {
    for (let xx = -w / 2 + 1; xx < w / 2 - 0.4; xx += 1.9) {
      const windowMesh = new THREE.Mesh(new THREE.BoxGeometry(0.92, 1.25, 0.06), material(0x345665, 0.28, 0.18));
      windowMesh.position.set(xx, y, frontZ);
      group.add(windowMesh);
      const frame = new THREE.Mesh(new THREE.BoxGeometry(1.02, 1.35, 0.08), material(0x51483e));
      frame.position.set(xx, y, frontZ - 0.025);
      group.add(frame);
    }
  }
  const cracks = [];
  for (let k = 0; k < 3; k++) {
    const points = [
      new THREE.Vector3(-w * 0.18, h * 0.72, -d / 2 - 0.07),
      new THREE.Vector3(-w * 0.05, h * 0.58, -d / 2 - 0.075),
      new THREE.Vector3(w * 0.02, h * 0.48, -d / 2 - 0.08),
      new THREE.Vector3(w * 0.18, h * 0.31, -d / 2 - 0.075)
    ];
    const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(points),
      new THREE.LineBasicMaterial({ color: 0x28232a, transparent: true, opacity: 0.9 }));
    line.visible = false;
    group.add(line);
    cracks.push(line);
  }
  const item = { group, body, health: 1000, max: h, cracks, damage: 0, falling: false };
  buildings.push(item);
}
for (const side of [-1, 1]) {
  for (let i = 0; i < 7; i++) {
    const h = 12 + ((i * 7 + (side > 0 ? 3 : 0)) % 5) * 3.2;
    makeBuilding(side * (15 + (i % 2) * 2), -48 + i * 16,
      9 + (i % 3), 11 + (i % 2) * 2, h, facade[(i + (side > 0 ? 2 : 0)) % facade.length]);
  }
}

const treeMat = material(0x315c36);
const trunkMat = material(0x60432d);
for (let z = -58; z < 70; z += 12) {
  for (const x of [-10.5, 10.5]) {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.32, 2.4, 8), trunkMat);
    trunk.position.set(x, 1.1, z);
    trunk.castShadow = true;
    scene.add(trunk);
    const crown = new THREE.Mesh(new THREE.SphereGeometry(1.6, 10, 8), treeMat);
    crown.position.set(x, 3, z);
    crown.castShadow = true;
    scene.add(crown);
  }
}

const cars = [];
for (let i = 0; i < 9; i++) {
  const group = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.85, 4),
    material([0x9b2824, 0x2d5f8c, 0xb6b8b2][i % 3], 0.38, 0.25));
  body.position.y = 0.7;
  group.add(body);
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.72, 1.9), material(0x536d78, 0.25, 0.3));
  cabin.position.set(0, 1.35, -0.2);
  group.add(cabin);
  for (const wx of [-0.95, 0.95]) {
    for (const wz of [-1.25, 1.25]) {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.2, 12), material(0x17191d));
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(wx, 0.35, wz);
      group.add(wheel);
    }
  }
  group.position.set(i % 2 ? 4.7 : -4.7, 0, -43 + i * 10);
  group.traverse(o => { if (o.isMesh) o.castShadow = true; });
  scene.add(group);
  cars.push({ group, hp: 180, destroyed: false });
}

// Original stylized purple monster assembled from 3D meshes.
const monster = new THREE.Group();
scene.add(monster);
monster.position.set(0, 0, -12);
const purple = material(0x63349a);
const dark = material(0x2d1b40);
const muzzle = material(0x9b82a9);
const eye = material(0xffe6bd, 0.25);
function blob(parent, geometry, mat, pos, scale) {
  const mesh = new THREE.Mesh(geometry, mat);
  mesh.position.set(...pos);
  mesh.scale.set(...scale);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}
blob(monster, new THREE.CapsuleGeometry(0.78, 0.9, 6, 12), purple, [0, 1.65, 0], [1, 1.15, 0.72]);
blob(monster, new THREE.SphereGeometry(0.72, 16, 12), purple, [0, 3.15, 0.18], [1, 1, 0.9]);
blob(monster, new THREE.SphereGeometry(0.42, 12, 10), muzzle, [0, 2.92, 0.88], [1.2, 0.62, 0.65]);
blob(monster, new THREE.SphereGeometry(0.18, 12, 8), dark, [0, 3.03, 1.39], [1.2, 0.7, 0.5]);
const arms = [];
for (const side of [-1, 1]) {
  blob(monster, new THREE.SphereGeometry(0.12, 12, 8), eye, [side * 0.28, 3.34, 0.83], [1, 1, 0.7]);
  blob(monster, new THREE.CapsuleGeometry(0.17, 0.6, 4, 8), dark, [side * 0.62, 3.72, 0.1], [1, 1, 0.7]);
  const arm = new THREE.Group();
  arm.position.set(side * 0.78, 2.2, 0.12);
  monster.add(arm);
  blob(arm, new THREE.CapsuleGeometry(0.24, 0.9, 5, 9), purple, [side * 0.18, -0.25, 0.05], [1, 1, 0.85]);
  blob(arm, new THREE.SphereGeometry(0.25, 10, 8), muzzle, [side * 0.18, -0.82, 0.15], [1.15, 0.85, 1]);
  arms.push({ arm, side });
  blob(monster, new THREE.CapsuleGeometry(0.29, 0.72, 5, 9), purple, [side * 0.43, 0.58, 0], [1, 1, 0.9]);
  blob(monster, new THREE.SphereGeometry(0.3, 10, 8), dark, [side * 0.45, 0.18, 0.28], [1.3, 0.55, 1.6]);
}
for (let i = 0; i < 8; i++) {
  const tuft = blob(monster, new THREE.ConeGeometry(0.22, 0.68, 7), purple,
    [(i - 3.5) * 0.16, 3.95, -0.08], [1, 1, 1]);
  tuft.rotation.z = (i - 3.5) * -0.16;
}

let score = 0;
let cash = 300;
let time = 220;
let attack = 0;
let stompCooldown = 0;
let stompRemaining = 0;
let stompTick = 0;
let jumpVelocity = 0;
let onGround = true;
let walkPhase = 0;
let combo = 0;
let comboTimer = 0;
let comboMultiplier = 1;
const gear = { gloves: false, boots: false };
const gloveMeshes = [];
const bootMeshes = [];
for (const { arm, side } of arms) {
  const glove = new THREE.Mesh(new THREE.SphereGeometry(0.34, 12, 10), material(0xc73542, 0.48));
  glove.position.set(side * 0.18, -0.82, 0.2);
  glove.scale.set(1.05, 0.82, 1.15);
  arm.add(glove);
  gloveMeshes.push(glove);
}
for (const side of [-1, 1]) {
  const boot = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.34, 0.82), material(0x252d35, 0.5, 0.1));
  boot.position.set(side * 0.45, 0.13, 0.38);
  monster.add(boot);
  bootMeshes.push(boot);
}
function syncGear() {
  gloveMeshes.forEach(mesh => { mesh.visible = gear.gloves; });
  bootMeshes.forEach(mesh => { mesh.visible = gear.boots; });
}

const keys = {};
addEventListener('keydown', e => { keys[e.key.toLowerCase()] = true; });
addEventListener('keyup', e => { keys[e.key.toLowerCase()] = false; });
let joy = { x: 0, y: 0 };
const stick = document.querySelector('#stick');
const nub = document.querySelector('#nub');
let active = false;
let origin = { x: 0, y: 0 };
function joyStart(e) {
  active = true;
  const rect = stick.getBoundingClientRect();
  origin = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
  joyMove(e);
}
function joyMove(e) {
  if (!active) return;
  const p = e.touches ? e.touches[0] : e;
  let dx = p.clientX - origin.x;
  let dy = p.clientY - origin.y;
  const length = Math.hypot(dx, dy);
  if (length > 34) { dx = dx / length * 34; dy = dy / length * 34; }
  joy.x = dx / 34;
  joy.y = -dy / 34;
  nub.style.transform = `translate(${dx}px,${dy}px)`;
}
function joyEnd() {
  active = false;
  joy = { x: 0, y: 0 };
  nub.style.transform = 'translate(0,0)';
}
stick.addEventListener('pointerdown', e => { stick.setPointerCapture(e.pointerId); joyStart(e); });
stick.addEventListener('pointermove', joyMove);
stick.addEventListener('pointerup', joyEnd);
stick.addEventListener('pointercancel', joyEnd);

function updateStats() {
  document.querySelector('#score').textContent = String(score).padStart(7, '0');
  document.querySelector('#cash').textContent = '$' + cash.toLocaleString();
}
function award(points) {
  combo = comboTimer > 0 ? combo + 1 : 1;
  comboTimer = 4;
  comboMultiplier = Math.min(5, 1 + Math.floor((combo - 1) / 2));
  score += Math.round(points * comboMultiplier);
  const el = document.querySelector('#combo');
  el.textContent = combo > 1 ? 'COMBO x' + comboMultiplier + ' (' + combo + ')' : '';
  el.classList.toggle('active', combo > 1);
  updateStats();
}
function burst(position, count, color) {
  for (let n = 0; n < count; n++) {
    const particle = new THREE.Mesh(new THREE.IcosahedronGeometry(0.12 + Math.random() * 0.2, 0), material(color, 0.55));
    particle.position.copy(position);
    scene.add(particle);
    const velocity = new THREE.Vector3((Math.random() - 0.5) * 9, Math.random() * 8 + 1, (Math.random() - 0.5) * 9);
    let life = 1.1;
    const tick = () => {
      if (life <= 0) {
        scene.remove(particle);
        particle.geometry.dispose();
        particle.material.dispose();
        return;
      }
      const step = 0.035;
      life -= step;
      particle.position.addScaledVector(velocity, step);
      velocity.y -= 0.24;
      particle.rotation.x += 0.12;
      particle.rotation.y += 0.08;
      requestAnimationFrame(tick);
    };
    tick();
  }
}
function smash() {
  if (attack > 0) return;
  attack = 0.72;
  const p = monster.position;
  for (const b of buildings) {
    if (b.health <= 0) continue;
    const q = b.group.position;
    if (Math.hypot(p.x - q.x, p.z - q.z) < 13) {
      const damage = gear.gloves ? 900 : 440;
      b.health = Math.max(0, b.health - damage);
      b.damage++;
      b.cracks.slice(0, Math.min(b.damage, 3)).forEach(line => { line.visible = true; });
      b.body.material.color.lerp(new THREE.Color(0x453b43), 0.22);
      if (b.health <= 0) {
        award(Math.round(1000 + b.max * 60));
        cash += Math.round(100 + b.max * 8);
        b.falling = true;
        fallingBuildings.push({ item: b, age: 0 });
        burst(new THREE.Vector3(q.x, b.max / 2, q.z), 22, 0xb7a18d);
      } else {
        award(110);
      }
    }
  }
  for (const car of cars) {
    if (!car.destroyed && monster.position.distanceTo(car.group.position) < 5.5) {
      car.hp = Math.max(0, car.hp - 90);
      if (car.hp === 0) {
        car.destroyed = true;
        award(250);
        cash += 25;
        burst(car.group.position.clone().add(new THREE.Vector3(0, 1, 0)), 12, 0x777777);
        scene.remove(car.group);
      } else {
        award(60);
      }
    }
  }
  updateStats();
}
function stomp() {
  if (stompCooldown > 0 || !onGround || attack > 0) return;
  stompCooldown = gear.boots ? 0.8 : 2.8;
  stompRemaining = gear.boots ? 0.12 : 2.4;
  stompTick = 0;
  monster.scale.y = 0.78;
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.55, 0.85, 32), new THREE.MeshBasicMaterial({ color: gear.boots ? 0x8be9ff : 0xe7c27a, transparent: true, opacity: 0.85, side: THREE.DoubleSide }));
  ring.rotation.x = -Math.PI / 2;
  ring.position.set(monster.position.x, 0.04, monster.position.z);
  scene.add(ring);
  let ringLife = 0.45;
  const expand = () => {
    ringLife -= 0.035;
    ring.scale.multiplyScalar(1.16);
    ring.material.opacity = Math.max(0, ringLife / 0.45);
    if (ringLife <= 0) { scene.remove(ring); ring.geometry.dispose(); ring.material.dispose(); }
    else requestAnimationFrame(expand);
  };
  expand();
}
function applyStompDamage() {
  const instant = gear.boots;
  for (const b of buildings) {
    if (b.health <= 0) continue;
    const q = b.group.position;
    if (Math.hypot(monster.position.x - q.x, monster.position.z - q.z) < 8.5) {
      const damage = instant ? 1200 : 210;
      b.health = Math.max(0, b.health - damage);
      b.damage++;
      b.cracks.slice(0, Math.min(b.damage, 3)).forEach(line => { line.visible = true; });
      b.body.material.color.lerp(new THREE.Color(0x453b43), 0.18);
      if (b.health <= 0) {
        award(Math.round(1000 + b.max * 60));
        cash += Math.round(100 + b.max * 8);
        b.falling = true;
        fallingBuildings.push({ item: b, age: 0 });
        burst(new THREE.Vector3(q.x, b.max / 2, q.z), 24, 0xb7a18d);
      } else award(75);
    }
  }
  for (const car of cars) {
    if (!car.destroyed && monster.position.distanceTo(car.group.position) < 5.5) {
      car.hp = Math.max(0, car.hp - (instant ? 999 : 45));
      if (car.hp === 0) {
        car.destroyed = true;
        award(250);
        cash += 25;
        burst(car.group.position.clone().add(new THREE.Vector3(0, 1, 0)), 14, 0x777777);
        scene.remove(car.group);
      } else award(35);
    }
  }
  updateStats();
}
function jump() {
  if (!onGround) return;
  jumpVelocity = 10.5;
  onGround = false;
}
function refreshShop() {
  document.querySelector('#shop-cash').textContent = '$' + cash.toLocaleString();
  for (const id of ['gloves', 'boots']) {
    const owned = gear[id];
    const btn = document.querySelector('#buy-' + id);
    btn.textContent = owned ? 'PURCHASED ✓' : 'BUY · $' + (id === 'gloves' ? 150 : 250);
    btn.disabled = owned;
    btn.classList.toggle('owned', owned);
  }
}
function buyGear(id) {
  if (gear[id]) return;
  const price = id === 'gloves' ? 150 : 250;
  if (cash < price) {
    document.querySelector('#shop-message').textContent = 'NOT ENOUGH CASH — DESTROY MORE CARS AND BUILDINGS';
    return;
  }
  cash -= price;
  gear[id] = true;
  syncGear();
  document.querySelector('#shop-message').textContent = id === 'gloves'
    ? 'BOXING GLOVES EQUIPPED! BUILDING DAMAGE INCREASED.'
    : 'RUBBER BOOTS EQUIPPED! ONE STOMP CAN CRUSH NEARBY OBJECTS.';
  updateStats();
  refreshShop();
}

document.querySelector('#jump').addEventListener('pointerdown', e => { e.preventDefault(); jump(); });
document.querySelector('#smash').addEventListener('pointerdown', e => { e.preventDefault(); smash(); });
document.querySelector('#stomp').addEventListener('pointerdown', e => { e.preventDefault(); stomp(); });
addEventListener('keydown', e => { if (e.code === 'Space') { e.preventDefault(); jump(); } });
document.querySelector('#shop-open').addEventListener('click', () => {
  document.querySelector('#shop').classList.add('visible');
  document.querySelector('#shop-message').textContent = 'Choose your gear.';
  refreshShop();
});
document.querySelector('#shop-close').addEventListener('click', () => document.querySelector('#shop').classList.remove('visible'));
document.querySelector('#buy-gloves').addEventListener('click', () => buyGear('gloves'));
document.querySelector('#buy-boots').addEventListener('click', () => buyGear('boots'));
updateStats();
refreshShop();
syncGear();

let last = performance.now();
function animate(now) {
  requestAnimationFrame(animate);
  const dt = Math.min((now - last) / 1000, 0.04);
  last = now;

  for (let i = fallingBuildings.length - 1; i >= 0; i--) {
    const f = fallingBuildings[i];
    f.age += dt;
    f.item.group.rotation.z += dt * 0.7;
    f.item.group.position.y -= dt * 1.5;
    if (f.age > 1.5) {
      scene.remove(f.item.group);
      fallingBuildings.splice(i, 1);
    }
  }

  time = Math.max(0, time - dt);
  comboTimer = Math.max(0, comboTimer - dt);
  if (comboTimer === 0) {
    combo = 0;
    comboMultiplier = 1;
    const el = document.querySelector('#combo');
    el.textContent = '';
    el.classList.remove('active');
  }

  let x = joy.x + (keys.a || keys.arrowleft ? -1 : 0) + (keys.d || keys.arrowright ? 1 : 0);
  let z = joy.y + (keys.w || keys.arrowup ? 1 : 0) + (keys.s || keys.arrowdown ? -1 : 0);
  const length = Math.hypot(x, z);
  if (length > 1) { x /= length; z /= length; }
  monster.position.x = THREE.MathUtils.clamp(monster.position.x + x * dt * 9, -12, 12);
  monster.position.z = THREE.MathUtils.clamp(monster.position.z - z * dt * 9, -70, 75);

  if (!onGround) {
    jumpVelocity -= 24 * dt;
    monster.position.y = Math.max(0, monster.position.y + jumpVelocity * dt);
    if (monster.position.y === 0) { onGround = true; jumpVelocity = 0; }
  } else {
    monster.position.y = 0;
  }
  if (length > 0.08) {
    monster.rotation.y = Math.atan2(x, -z);
    walkPhase += dt * 10 * length;
  } else {
    walkPhase += dt * 1.5;
  }
  monster.scale.y = 1 + Math.sin(now * 0.012) * 0.012 + (onGround ? Math.abs(Math.sin(walkPhase)) * 0.04 : 0);
  monster.rotation.z = onGround ? Math.sin(walkPhase * 2) * length * 0.035 : 0;
  for (const a of arms) {
    a.arm.rotation.x = attack > 0 ? -Math.sin((0.72 - attack) / 0.72 * Math.PI) * 1.25
      : (length > 0.08 ? Math.sin(walkPhase + a.side * Math.PI) * 0.42 : Math.sin(now * 0.004 + a.side) * 0.09);
  }
  attack = Math.max(0, attack - dt);
  stompCooldown = Math.max(0, stompCooldown - dt);
  if (stompRemaining > 0) {
    stompRemaining = Math.max(0, stompRemaining - dt);
    stompTick -= dt;
    if (stompTick <= 0) {
      applyStompDamage();
      stompTick = gear.boots ? 0.12 : 0.48;
    }
  }

  const target = new THREE.Vector3(monster.position.x, monster.position.y + 2.1, monster.position.z);
  const camPos = new THREE.Vector3(monster.position.x, 9, monster.position.z - 15);
  camera.position.lerp(camPos, 1 - Math.pow(0.001, dt));
  camera.lookAt(target.x, target.y, target.z + 5);
  document.querySelector('#time').textContent =
    String(Math.floor(time / 60)).padStart(2, '0') + ':' + String(Math.floor(time % 60)).padStart(2, '0');
  document.querySelector('#height').textContent = Math.round(12 + monster.position.y * 5) + ' FT';
  renderer.render(scene, camera);
}
requestAnimationFrame(animate);

addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}
