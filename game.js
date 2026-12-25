const CDN_HOST = 'cdn.' + 'jsdelivr.net';
const THREE_PATH = '/npm/three@0.170.0/build/three.module.js';
const THREE = await import('https://' + CDN_HOST + THREE_PATH);

// --- 1. 基本セットアップ ---
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87ceeb);
scene.fog = new THREE.Fog(0x87ceeb, 20, 60);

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
const d = 25;
dirLight.shadow.camera.left = -d;
dirLight.shadow.camera.right = d;
dirLight.shadow.camera.top = d;
dirLight.shadow.camera.bottom = -d;
scene.add(dirLight);

// --- 3. ステージ作成（床と障害物） ---
const groundGeo = new THREE.PlaneGeometry(50, 50);
const groundMat = new THREE.MeshStandardMaterial({ color: 0x55aa55 });
const ground = new THREE.Mesh(groundGeo, groundMat);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

// ステージ上のブロック（足場）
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
createPlatform(5, 1.2, -10, 4, 2.4, 4);
createPlatform(-6, 0.8, -8, 3, 1.6, 5);
createPlatform(0, 1.8, -15, 5, 3.6, 4, 0x778899);

// --- 4. 3Dキャラクターをコード（図形の組み合わせ）で組み立てる ---
const player = new THREE.Group();
scene.add(player);

const bodyMat = new THREE.MeshStandardMaterial({ color: 0x3377ff });
const skinMat = new THREE.MeshStandardMaterial({ color: 0xffcc99 });
const darkMat = new THREE.MeshStandardMaterial({ color: 0x222222 });

// 胴体
const torso = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.9, 0.5), bodyMat);
torso.position.y = 1.05;
torso.castShadow = true;
player.add(torso);

// 頭
const head = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.7, 0.7), skinMat);
head.position.y = 1.9;
head.castShadow = true;
player.add(head);

// 目（前向きの目印）
const eyeGeo = new THREE.BoxGeometry(0.1, 0.12, 0.05);
const eyeL = new THREE.Mesh(eyeGeo, darkMat);
eyeL.position.set(-0.16, 1.95, 0.36);
const eyeR = new THREE.Mesh(eyeGeo, darkMat);
eyeR.position.set(0.16, 1.95, 0.36);
player.add(eyeL, eyeR);

// 手足（回転の軸を根元にするためGroup化）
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

// --- 5. コインの配置 ---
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

const coinSpots = [
  [0, 0.8, -3], [0, 1.8, -6], [5, 3.2, -10], [-6, 2.4, -8],
  [0, 4.4, -15], [7, 0.8, 2], [-7, 0.8, 3], [4, 0.8, 7], [-4, 0.8, -14], [10, 0.8, -5]
];
coinSpots.forEach(p => spawnCoin(p[0], p[1], p[2]));

// --- 6. 入力操作（キーボード ＆ スマホタッチ） ---
const keys = {};
window.addEventListener('keydown', e => {
  keys[e.code] = true;
  if (e.code === 'Space') triggerJump();
});
window.addEventListener('keyup', e => keys[e.code] = false);

// スマホ用スティック制御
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
  if (dist > maxR) {
    dx = (dx / dist) * maxR;
    dy = (dy / dist) * maxR;
  }
  stickKnob.style.transform = `translate(${dx}px, ${dy}px)`;
  stickVec.x = dx / maxR;
  stickVec.y = dy / maxR;
}

document.getElementById('jump-btn').addEventListener('touchstart', e => {
  e.preventDefault();
  triggerJump();
}, { passive: false });
document.getElementById('jump-btn').addEventListener('mousedown', triggerJump);

// --- 7. ゲームループと物理・アニメーション ---
let velocityY = 0;
let isGrounded = false;
let score = 0;
let walkTime = 0;
const scoreEl = document.getElementById('score');

function triggerJump() {
  if (isGrounded) {
    velocityY = 11.5;
    isGrounded = false;
  }
}

const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);

  // 移動入力の集計
  let moveX = stickVec.x;
  let moveZ = stickVec.y;
  if (keys['ArrowLeft'] || keys['KeyA']) moveX -= 1;
  if (keys['ArrowRight'] || keys['KeyD']) moveX += 1;
  if (keys['ArrowUp'] || keys['KeyW']) moveZ -= 1;
  if (keys['ArrowDown'] || keys['KeyS']) moveZ += 1;

  const len = Math.hypot(moveX, moveZ);
  if (len > 1) { moveX /= len; moveZ /= len; }

  // 水平移動とキャラの向き
  const speed = 7.5;
  player.position.x += moveX * speed * dt;
  player.position.z += moveZ * speed * dt;

  // ステージ端の制限
  player.position.x = Math.max(-24, Math.min(24, player.position.x));
  player.position.z = Math.max(-24, Math.min(24, player.position.z));

  if (len > 0.05) {
    const targetAngle = Math.atan2(moveX, moveZ);
    let diff = targetAngle - player.rotation.y;
    while (diff < -Math.PI) diff += Math.PI * 2;
    while (diff > Math.PI) diff -= Math.PI * 2;
    player.rotation.y += diff * 12 * dt;

    // 歩行アニメーション（手足を振る）
    walkTime += dt * 12;
    const swing = Math.sin(walkTime) * 0.7;
    legL.rotation.x = swing;
    legR.rotation.x = -swing;
    armL.rotation.x = -swing * 0.8;
    armR.rotation.x = swing * 0.8;
  } else {
    legL.rotation.x *= 0.8;
    legR.rotation.x *= 0.8;
    armL.rotation.x *= 0.8;
    armR.rotation.x *= 0.8;
  }

  // 重力と床・足場との当たり判定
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

  // コインの回転と取得判定
  for (let i = coins.length - 1; i >= 0; i--) {
    const c = coins[i];
    c.rotation.y += 3 * dt;
    if (player.position.distanceTo(c.position) < 1.4) {
      scene.remove(c);
      coins.splice(i, 1);
      score += 10;
      scoreEl.textContent = `COIN: ${score}`;
      spawnCoin((Math.random() - 0.5) * 36, 0.8, (Math.random() - 0.5) * 36);
    }
  }

  // カメラ追従
  const camTargetX = player.position.x;
  const camTargetY = player.position.y + 5.5;
  const camTargetZ = player.position.z + 9.5;
  camera.position.lerp(new THREE.Vector3(camTargetX, camTargetY, camTargetZ), 6 * dt);
  camera.lookAt(player.position.x, player.position.y + 1.2, player.position.z);

  renderer.render(scene, camera);
}

// 画面リサイズ対応
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

animate();
