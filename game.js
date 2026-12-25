// --- 1. 基本セットアップ ---
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87ceeb);
scene.fog = new THREE.Fog(0x87ceeb, 22, 65);

const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 100);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
document.body.appendChild(renderer.domElement);

// --- 2. ライト設定 ---
const ambientLight = new THREE.AmbientLight(0xffffff, 0.65);
scene.add(ambientLight);

const dirLight = new THREE.DirectionalLight(0xffffff, 0.9);
dirLight.position.set(15, 25, 15);
dirLight.castShadow = true;
dirLight.shadow.mapSize.set(1024, 1024);
const d = 28;
dirLight.shadow.camera.left = -d;
dirLight.shadow.camera.right = d;
dirLight.shadow.camera.top = d;
dirLight.shadow.camera.bottom = -d;
scene.add(dirLight);

// --- 3. ステージ作成 ---
const groundGeo = new THREE.PlaneGeometry(60, 60);
const groundMat = new THREE.MeshStandardMaterial({ color: 0x55aa55 });
const ground = new THREE.Mesh(groundGeo, groundMat);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

const platforms = [];
function createPlatform(x, y, z, w, h, d, color = 0x8b5a2b) {
  const geo = new THREE.BoxGeometry(w, h, d);
  const mat = new THREE.MeshStandardMaterial({ color });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  scene.add(mesh);
  platforms.push({ mesh, minX: x - w/2, maxX: x + w/2, topY: y + h/2, minZ: z - d/2, maxZ: z + d/2 });
}
createPlatform(0, 0.5, -6, 4, 1, 4);
createPlatform(6, 1.2, -11, 4, 2.4, 4);
createPlatform(-6, 0.8, -8, 3, 1.6, 5);
createPlatform(0, 1.8, -16, 5, 3.6, 4, 0x778899);

// --- 4. プレイヤーキャラクター（剣つき） ---
const player = new THREE.Group();
scene.add(player);

const bodyMat = new THREE.MeshStandardMaterial({ color: 0x3377ff });
const skinMat = new THREE.MeshStandardMaterial({ color: 0xffcc99 });
const darkMat = new THREE.MeshStandardMaterial({ color: 0x222222 });

const torso = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.9, 0.5), bodyMat);
torso.position.y = 1.05;
torso.castShadow = true;
player.add(torso);

const head = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.7, 0.7), skinMat);
head.position.y = 1.9;
head.castShadow = true;
player.add(head);

const eyeGeo = new THREE.BoxGeometry(0.1, 0.12, 0.05);
const eyeL = new THREE.Mesh(eyeGeo, darkMat);
eyeL.position.set(-0.16, 1.95, 0.36);
const eyeR = new THREE.Mesh(eyeGeo, darkMat);
eyeR.position.set(0.16, 1.95, 0.36);
player.add(eyeL, eyeR);

function createLimb(w, h, d, mat, x, y) {
  const pivot = new THREE.Group();
  pivot.position.set(x, y, 0);
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  mesh.position.y = -h / 2;
  mesh.castShadow = true;
  pivot.add(mesh);
  player.add(pivot);
  return pivot;
}
const armL = createLimb(0.25, 0.75, 0.25, skinMat, -0.58, 1.45);
const armR = createLimb(0.25, 0.75, 0.25, skinMat,  0.58, 1.45);
const legL = createLimb(0.3,  0.65, 0.3,  darkMat, -0.22, 0.65);
const legR = createLimb(0.3,  0.65, 0.3,  darkMat,  0.22, 0.65);

const swordGroup = new THREE.Group();
swordGroup.position.set(0, -0.65, 0.15);
const hilt = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.1, 0.1), new THREE.MeshStandardMaterial({ color: 0x8b4513 }));
const blade = new THREE.Mesh(
  new THREE.BoxGeometry(0.12, 0.16, 1.25),
  new THREE.MeshStandardMaterial({ color: 0xeef6ff, metalness: 0.7, roughness: 0.2 })
);
blade.position.z = 0.65;
blade.castShadow = true;
swordGroup.add(hilt, blade);
armR.add(swordGroup);

const slashGeo = new THREE.RingGeometry(1.1, 2.2, 20, 1, -Math.PI * 0.4, Math.PI * 0.8);
slashGeo.rotateX(-Math.PI / 2);
slashGeo.rotateY(Math.PI / 2);
const slashMat = new THREE.MeshBasicMaterial({ color: 0x66ffff, side: THREE.DoubleSide, transparent: true, opacity: 0 });
const slashEffect = new THREE.Mesh(slashGeo, slashMat);
slashEffect.position.set(0, 1.1, 0.6);
player.add(slashEffect);

// --- 5. コイン配置 ---
const coins = [];
const coinGeo = new THREE.CylinderGeometry(0.45, 0.45, 0.15, 16);
coinGeo.rotateX(Math.PI / 2);
const coinMat = new THREE.MeshStandardMaterial({ color: 0xffd700, metalness: 0.4, roughness: 0.3 });

function spawnCoin(x, y, z) {
  const coin = new THREE.Mesh(coinGeo, coinMat);
  coin.position.set(x, y, z);
  coin.castShadow = true;
  scene.add(coin);
  coins.push(coin);
}
[
  [0, 0.8, -3], [0, 1.8, -6], [6, 3.2, -11], [-6, 2.4, -8],
  [0, 4.4, -16], [8, 0.8, 4], [-8, 0.8, 5], [5, 0.8, 9]
].forEach(p => spawnCoin(p[0], p[1], p[2]));
// --- 6. 10種類のモンスター生成 ---
const MONSTER_TYPES = [
  { id: 'slime',    name: 'スライム',     hp: 20, speed: 2.2, radius: 0.8, reward: 10, color: 0x33ccff },
  { id: 'goblin',   name: 'ゴブリン',     hp: 30, speed: 3.6, radius: 0.8, reward: 20, color: 0x44aa33 },
  { id: 'skeleton', name: 'スケルトン',   hp: 35, speed: 3.0, radius: 0.8, reward: 25, color: 0xeeeeee },
  { id: 'ghost',    name: 'ゴースト',     hp: 25, speed: 2.6, radius: 0.8, reward: 20, color: 0xaa66ff },
  { id: 'wolf',     name: 'ウルフ',       hp: 30, speed: 4.5, radius: 0.9, reward: 25, color: 0x8b5a2b },
  { id: 'spider',   name: 'スパイダー',   hp: 25, speed: 3.8, radius: 0.9, reward: 20, color: 0x222222 },
  { id: 'mimic',    name: 'ミミック',     hp: 45, speed: 2.8, radius: 0.9, reward: 40, color: 0xc87d32 },
  { id: 'bat',      name: 'バット',       hp: 20, speed: 4.2, radius: 0.7, reward: 15, color: 0x4b2e5e },
  { id: 'golem',    name: 'ゴーレム',     hp: 80, speed: 1.5, radius: 1.3, reward: 60, color: 0x777788 },
  { id: 'dragon',   name: 'ドラゴン',     hp: 100, speed: 2.7, radius: 1.5, reward: 100, color: 0xdd2222 }
];

const monsters = [];

function buildMonsterMesh(type) {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    color: type.color,
    transparent: type.id === 'ghost',
    opacity: type.id === 'ghost' ? 0.75 : 1.0
  });
  const eyeM = new THREE.MeshBasicMaterial({ color: 0xff2222 });
  const whiteM = new THREE.MeshStandardMaterial({ color: 0xffffff });

  if (type.id === 'slime') {
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.65, 16, 12), mat);
    body.scale.set(1.1, 0.85, 1.1);
    body.position.y = 0.55;
    const e1 = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.15, 0.1), darkMat);
    e1.position.set(-0.2, 0.65, 0.58);
    const e2 = e1.clone(); e2.position.x = 0.2;
    g.add(body, e1, e2);

  } else if (type.id === 'goblin') {
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.75, 0.45), mat);
    body.position.y = 0.7;
    const hd = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.55, 0.55), mat);
    hd.position.y = 1.35;
    const earL = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.4, 4), mat);
    earL.rotation.z = Math.PI / 2; earL.position.set(-0.45, 1.4, 0);
    const earR = earL.clone(); earR.rotation.z = -Math.PI / 2; earR.position.x = 0.45;
    g.add(body, hd, earL, earR);

  } else if (type.id === 'skeleton') {
    const ribs = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.8, 0.3), mat);
    ribs.position.y = 0.95;
    const skull = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.55, 0.55), mat);
    skull.position.y = 1.65;
    const e1 = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.08), darkMat);
    e1.position.set(-0.14, 1.68, 0.28);
    const e2 = e1.clone(); e2.position.x = 0.14;
    g.add(ribs, skull, e1, e2);

  } else if (type.id === 'ghost') {
    const body = new THREE.Mesh(new THREE.ConeGeometry(0.65, 1.5, 14), mat);
    body.position.y = 1.2;
    const hd = new THREE.Mesh(new THREE.SphereGeometry(0.5, 14, 12), mat);
    hd.position.y = 1.75;
    const e1 = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), eyeM);
    e1.position.set(-0.18, 1.8, 0.42);
    const e2 = e1.clone(); e2.position.x = 0.18;
    g.add(body, hd, e1, e2);

  } else if (type.id === 'wolf') {
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.55, 1.3), mat);
    body.position.y = 0.65;
    const hd = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.5, 0.6), mat);
    hd.position.set(0, 0.95, 0.75);
    const snout = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.25, 0.35), mat);
    snout.position.set(0, 0.85, 1.15);
    g.add(body, hd, snout);

  } else if (type.id === 'spider') {
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.55, 12, 10), mat);
    body.scale.set(1.1, 0.7, 1.3);
    body.position.y = 0.45;
    g.add(body);
    for (let i = -1; i <= 1; i++) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.1, 0.1), mat);
      leg.position.set(0, 0.35, i * 0.35);
      g.add(leg);
    }

  } else if (type.id === 'mimic') {
    const box = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.85, 0.8), mat);
    box.position.y = 0.45;
    const lid = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.25, 0.84), new THREE.MeshStandardMaterial({ color: 0xffd700 }));
    lid.position.set(0, 0.95, -0.05);
    lid.rotation.x = -0.25;
    const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.12, 0.1), whiteM);
    tooth.position.set(0, 0.82, 0.4);
    g.add(box, lid, tooth);

  } else if (type.id === 'bat') {
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.38, 10, 10), mat);
    body.position.y = 1.6;
    const wingL = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.08, 0.4), mat);
    wingL.position.set(-0.65, 1.65, 0);
    const wingR = wingL.clone(); wingR.position.x = 0.65;
    g.add(body, wingL, wingR);

  } else if (type.id === 'golem') {
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.6, 1.0), mat);
    body.position.y = 1.3;
    const hd = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.7, 0.8), mat);
    hd.position.y = 2.4;
    const arm1 = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.5, 0.45), mat);
    arm1.position.set(-1.05, 1.2, 0.2);
    const arm2 = arm1.clone(); arm2.position.x = 1.05;
    g.add(body, hd, arm1, arm2);

  } else if (type.id === 'dragon') {
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.2, 2.0), mat);
    body.position.y = 1.2;
    const neck = new THREE.Mesh(new THREE.BoxGeometry(0.65, 1.1, 0.65), mat);
    neck.position.set(0, 2.1, 0.9);
    const hornL = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.6, 6), whiteM);
    hornL.position.set(-0.22, 2.8, 0.85);
    const hornR = hornL.clone(); hornR.position.x = 0.22;
    const wingL = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.1, 1.1), mat);
    wingL.position.set(-1.4, 1.7, 0);
    const wingR = wingL.clone(); wingR.position.x = 1.4;
    g.add(body, neck, hornL, hornR, wingL, wingR);
  }

  g.traverse(obj => { if (obj.isMesh) obj.castShadow = true; });
  return g;
}

function spawnMonster(typeIndex, x, z) {
  const type = MONSTER_TYPES[typeIndex % MONSTER_TYPES.length];
  const mesh = buildMonsterMesh(type);
  mesh.position.set(x, 0, z);
  scene.add(mesh);
  monsters.push({
    type,
    mesh,
    hp: type.hp,
    maxHp: type.hp,
    phase: Math.random() * Math.PI * 2,
    hitFlash: 0
  });
}

for (let i = 0; i < 10; i++) {
  const angle = (i / 10) * Math.PI * 2;
  const dist = 12 + (i % 3) * 5;
  spawnMonster(i, Math.cos(angle) * dist, Math.sin(angle) * dist);
}
// --- 7. 攻撃システム（斬撃 ＋ エネルギー弾） ---
const projectiles = [];
const projGeo = new THREE.SphereGeometry(0.28, 10, 10);
const projMat = new THREE.MeshBasicMaterial({ color: 0x00ffff });

let attackTimer = 0;
let attackCooldown = 0;
const logEl = document.getElementById('log');
const scoreEl = document.getElementById('score');
const killsEl = document.getElementById('kills');
const hpEl = document.getElementById('hp-bar');

let score = 0;
let kills = 0;
let playerHp = 100;
let invincibleTimer = 0;

function triggerAttack() {
  if (attackCooldown > 0) return;
  attackTimer = 0.25;
  attackCooldown = 0.35;

  const dir = new THREE.Vector3(Math.sin(player.rotation.y), 0, Math.cos(player.rotation.y));
  const bullet = new THREE.Mesh(projGeo, projMat);
  bullet.position.set(player.position.x + dir.x * 1.1, player.position.y + 1.1, player.position.z + dir.z * 1.1);
  scene.add(bullet);
  projectiles.push({ mesh: bullet, dir, life: 1.2 });

  for (let i = monsters.length - 1; i >= 0; i--) {
    const m = monsters[i];
    const toEnemy = new THREE.Vector3().subVectors(m.mesh.position, player.position);
    toEnemy.y = 0;
    const dist = toEnemy.length();
    if (dist < 3.4 + m.type.radius) {
      toEnemy.normalize();
      if (dir.dot(toEnemy) > 0.15 || dist < 1.8) {
        damageMonster(i, 25, dir);
      }
    }
  }
}

function damageMonster(index, dmg, knockDir) {
  const m = monsters[index];
  m.hp -= dmg;
  m.hitFlash = 0.15;
  m.mesh.position.x += knockDir.x * 1.2;
  m.mesh.position.z += knockDir.z * 1.2;

  if (m.hp <= 0) {
    logEl.textContent = `${m.type.name} を倒した！ (+${m.type.reward} COIN)`;
    score += m.type.reward;
    kills += 1;
    scoreEl.textContent = `COIN: ${score}`;
    killsEl.textContent = `討伐: ${kills}`;
    spawnCoin(m.mesh.position.x, 0.8, m.mesh.position.z);
    scene.remove(m.mesh);
    monsters.splice(index, 1);

    const nextType = Math.floor(Math.random() * MONSTER_TYPES.length);
    const angle = Math.random() * Math.PI * 2;
    spawnMonster(nextType, Math.cos(angle) * 22, Math.sin(angle) * 22);
  } else {
    logEl.textContent = `${m.type.name} に ${dmg} ダメージ！ (残りHP: ${m.hp})`;
  }
}

// --- 8. 入力操作 ---
const keys = {};
window.addEventListener('keydown', e => {
  keys[e.code] = true;
  if (e.code === 'Space') triggerJump();
  if (e.code === 'KeyJ' || e.code === 'Enter') triggerAttack();
});
window.addEventListener('keyup', e => keys[e.code] = false);

const stickArea = document.getElementById('stick-area');
const stickKnob = document.getElementById('stick-knob');
let stickVec = { x: 0, y: 0 };
let stickTouchId = null;

stickArea.addEventListener('touchstart', e => {
  e.preventDefault();
  const touch = e.changedTouches[0];
  stickTouchId = touch.identifier;
  updateStick(touch);
}, { passive: false });

stickArea.addEventListener('touchmove', e => {
  e.preventDefault();
  for (const touch of e.changedTouches) {
    if (touch.identifier === stickTouchId) updateStick(touch);
  }
}, { passive: false });

function resetStick() {
  stickTouchId = null;
  stickVec = { x: 0, y: 0 };
  stickKnob.style.transform = `translate(0px, 0px)`;
}
stickArea.addEventListener('touchend', resetStick);
stickArea.addEventListener('touchcancel', resetStick);

function updateStick(touch) {
  const rect = stickArea.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  const maxR = 35;
  let dx = touch.clientX - cx;
  let dy = touch.clientY - cy;
  const dist = Math.hypot(dx, dy);
  if (dist > maxR) { dx = (dx / dist) * maxR; dy = (dy / dist) * maxR; }
  stickKnob.style.transform = `translate(${dx}px, ${dy}px)`;
  stickVec.x = dx / maxR;
  stickVec.y = dy / maxR;
}

document.getElementById('jump-btn').addEventListener('touchstart', e => { e.preventDefault(); triggerJump(); }, { passive: false });
document.getElementById('jump-btn').addEventListener('mousedown', triggerJump);
document.getElementById('atk-btn').addEventListener('touchstart', e => { e.preventDefault(); triggerAttack(); }, { passive: false });
document.getElementById('atk-btn').addEventListener('mousedown', triggerAttack);

// --- 9. メインループ ---
let velocityY = 0;
let isGrounded = false;
let walkTime = 0;

function triggerJump() {
  if (isGrounded) { velocityY = 11.5; isGrounded = false; }
}

const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);

  if (attackCooldown > 0) attackCooldown -= dt;
  if (invincibleTimer > 0) invincibleTimer -= dt;

  if (attackTimer > 0) {
    attackTimer -= dt;
    armR.rotation.x = -1.8 + (0.25 - attackTimer) * 10;
    slashMat.opacity = (attackTimer / 0.25) * 0.85;
  } else {
    slashMat.opacity = 0;
  }

  let moveX = stickVec.x;
  let moveZ = stickVec.y;
  if (keys['ArrowLeft'] || keys['KeyA']) moveX -= 1;
  if (keys['ArrowRight'] || keys['KeyD']) moveX += 1;
  if (keys['ArrowUp'] || keys['KeyW']) moveZ -= 1;
  if (keys['ArrowDown'] || keys['KeyS']) moveZ += 1;

  const len = Math.hypot(moveX, moveZ);
  if (len > 1) { moveX /= len; moveZ /= len; }

  const speed = 7.8;
  player.position.x = Math.max(-28, Math.min(28, player.position.x + moveX * speed * dt));
  player.position.z = Math.max(-28, Math.min(28, player.position.z + moveZ * speed * dt));

  if (len > 0.05) {
    const targetAngle = Math.atan2(moveX, moveZ);
    let diff = targetAngle - player.rotation.y;
    while (diff < -Math.PI) diff += Math.PI * 2;
    while (diff > Math.PI) diff -= Math.PI * 2;
    player.rotation.y += diff * 12 * dt;

    walkTime += dt * 12;
    const swing = Math.sin(walkTime) * 0.7;
    legL.rotation.x = swing;
    legR.rotation.x = -swing;
    armL.rotation.x = -swing * 0.8;
    if (attackTimer <= 0) armR.rotation.x = swing * 0.8;
  } else {
    legL.rotation.x *= 0.8;
    legR.rotation.x *= 0.8;
    armL.rotation.x *= 0.8;
    if (attackTimer <= 0) armR.rotation.x *= 0.8;
  }

  velocityY -= 28 * dt;
  player.position.y += velocityY * dt;

  let groundHeight = 0;
  for (const p of platforms) {
    if (
      player.position.x > p.minX - 0.3 && player.position.x < p.maxX + 0.3 &&
      player.position.z > p.minZ - 0.3 && player.position.z < p.maxZ + 0.3 &&
      player.position.y >= p.topY - 0.25 && velocityY <= 0
    ) {
      groundHeight = Math.max(groundHeight, p.topY);
    }
  }
  if (player.position.y <= groundHeight) {
    player.position.y = groundHeight;
    velocityY = 0;
    isGrounded = true;
  } else {
    isGrounded = false;
  }

  for (let i = projectiles.length - 1; i >= 0; i--) {
    const p = projectiles[i];
    p.life -= dt;
    p.mesh.position.addScaledVector(p.dir, 18 * dt);
    let hit = false;
    for (let j = monsters.length - 1; j >= 0; j--) {
      const m = monsters[j];
      const dx = p.mesh.position.x - m.mesh.position.x;
      const dz = p.mesh.position.z - m.mesh.position.z;
      if (Math.hypot(dx, dz) < m.type.radius + 0.5) {
        damageMonster(j, 15, p.dir);
        hit = true;
        break;
      }
    }
    if (hit || p.life <= 0) {
      scene.remove(p.mesh);
      projectiles.splice(i, 1);
    }
  }

  for (let i = 0; i < monsters.length; i++) {
    const m = monsters[i];
    m.phase += dt * 5;

    const toPlayer = new THREE.Vector3().subVectors(player.position, m.mesh.position);
    toPlayer.y = 0;
    const dist = toPlayer.length();

    if (dist > 0.1) {
      toPlayer.normalize();
      m.mesh.rotation.y = Math.atan2(toPlayer.x, toPlayer.z);
      const moveSpd = dist < 18 ? m.type.speed : m.type.speed * 0.35;
      m.mesh.position.x += toPlayer.x * moveSpd * dt;
      m.mesh.position.z += toPlayer.z * moveSpd * dt;
    }

    if (m.type.id === 'slime') {
      m.mesh.position.y = Math.abs(Math.sin(m.phase)) * 0.6;
    } else if (m.type.id === 'ghost' || m.type.id === 'bat') {
      m.mesh.position.y = 0.4 + Math.sin(m.phase) * 0.35;
    } else {
      m.mesh.position.y = Math.abs(Math.sin(m.phase * 1.5)) * 0.15;
    }

    if (m.hitFlash > 0) {
      m.hitFlash -= dt;
      m.mesh.scale.set(1.2, 0.85, 1.2);
    } else {
      m.mesh.scale.set(1, 1, 1);
    }

    if (dist < m.type.radius + 0.55 && Math.abs(player.position.y - m.mesh.position.y) < 1.3 && invincibleTimer <= 0) {
      playerHp = Math.max(0, playerHp - 10);
      invincibleTimer = 1.0;
      hpEl.textContent = `HP: ${playerHp}`;
      hpEl.style.color = playerHp <= 30 ? '#ff5555' : '#7fff7f';
      logEl.textContent = `${m.type.name} にぶつかった！ (-10 HP)`;
      if (playerHp <= 0) {
        logEl.textContent = `HPが0になった！リスタートします`;
        playerHp = 100;
        hpEl.textContent = `HP: 100`;
        hpEl.style.color = '#7fff7f';
        player.position.set(0, 2, 0);
      }
    }
  }

  for (let i = coins.length - 1; i >= 0; i--) {
    const c = coins[i];
    c.rotation.y += 3 * dt;
    if (player.position.distanceTo(c.position) < 1.4) {
      scene.remove(c);
      coins.splice(i, 1);
      score += 10;
      scoreEl.textContent = `COIN: ${score}`;
      spawnCoin((Math.random() - 0.5) * 40, 0.8, (Math.random() - 0.5) * 40);
    }
  }

  camera.position.lerp(
    new THREE.Vector3(player.position.x, player.position.y + 6.0, player.position.z + 10.5),
    6 * dt
  );
  camera.lookAt(player.position.x, player.position.y + 1.2, player.position.z);

  renderer.render(scene, camera);
}

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

animate();
