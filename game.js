// --- 1. 基本セットアップ ---
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87ceeb);
scene.fog = new THREE.Fog(0x87ceeb, 24, 70);

const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 100);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
document.body.appendChild(renderer.domElement);

// --- 2. ライト設定 ---
const ambientLight = new THREE.AmbientLight(0xffffff, 0.65);
scene.add(ambientLight);

const dirLight = new THREE.DirectionalLight(0xffffff, 0.95);
dirLight.position.set(15, 28, 15);
dirLight.castShadow = true;
dirLight.shadow.mapSize.set(1024, 1024);
const d = 30;
dirLight.shadow.camera.left = -d;
dirLight.shadow.camera.right = d;
dirLight.shadow.camera.top = d;
dirLight.shadow.camera.bottom = -d;
scene.add(dirLight);

// --- 3. ステージ作成 ---
const groundGeo = new THREE.PlaneGeometry(64, 64);
const groundMat = new THREE.MeshStandardMaterial({ color: 0x4ea84e });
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

// ステージの飾り（木）
function createTree(x, z) {
  const tree = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.35, 1.8, 8), new THREE.MeshStandardMaterial({ color: 0x6b4226 }));
  trunk.position.y = 0.9;
  const leaf1 = new THREE.Mesh(new THREE.ConeGeometry(1.4, 2.2, 8), new THREE.MeshStandardMaterial({ color: 0x2d7a32 }));
  leaf1.position.y = 2.4;
  const leaf2 = new THREE.Mesh(new THREE.ConeGeometry(1.0, 1.8, 8), new THREE.MeshStandardMaterial({ color: 0x368f3c }));
  leaf2.position.y = 3.5;
  tree.add(trunk, leaf1, leaf2);
  tree.position.set(x, 0, z);
  tree.traverse(o => { if (o.isMesh) o.castShadow = true; });
  scene.add(tree);
}
[[-15, -15], [16, -14], [-18, 12], [17, 15], [-22, -2], [21, 3]].forEach(p => createTree(p[0], p[1]));

// --- 4. プレイヤーキャラクター（詳細勇者モデル） ---
const player = new THREE.Group();
scene.add(player);

const tunicMat = new THREE.MeshStandardMaterial({ color: 0x2563eb });
const armorMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.5, roughness: 0.3 });
const skinMat  = new THREE.MeshStandardMaterial({ color: 0xffcfa3 });
const hairMat  = new THREE.MeshStandardMaterial({ color: 0x4a2c11 });
const bootMat  = new THREE.MeshStandardMaterial({ color: 0x3b2314 });
const goldMat  = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.6, roughness: 0.25 });
const darkMat  = new THREE.MeshStandardMaterial({ color: 0x1e293b });
const whiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff });
const capeMat  = new THREE.MeshStandardMaterial({ color: 0xdc2626, side: THREE.DoubleSide });

// 胴体＋胸当て＋ベルト＋バックル
const torso = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.92, 0.52), tunicMat);
torso.position.y = 1.06;
const chestPlate = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.45, 0.58), armorMat);
chestPlate.position.y = 1.24;
const belt = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.14, 0.56), bootMat);
belt.position.y = 0.68;
const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.18, 0.06), goldMat);
buckle.position.set(0, 0.68, 0.28);
player.add(torso, chestPlate, belt, buckle);

// 背中のマント
const cape = new THREE.Mesh(new THREE.BoxGeometry(0.76, 1.05, 0.06), capeMat);
cape.position.set(0, 1.0, -0.32);
cape.rotation.x = 0.18;
player.add(cape);

// 頭部（顔・髪・眉・白目・黒目）
const headGroup = new THREE.Group();
headGroup.position.y = 1.92;
const head = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.72, 0.72), skinMat);
const hairTop = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.24, 0.78), hairMat);
hairTop.position.y = 0.34;
const hairBack = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.55, 0.2), hairMat);
hairBack.position.set(0, 0.08, -0.32);
const hairFrontL = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.18, 0.14), hairMat);
hairFrontL.position.set(-0.24, 0.22, 0.34);
const hairFrontR = hairFrontL.clone(); hairFrontR.position.x = 0.24;

// 目と眉
const eyeWhiteL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 0.04), whiteMat);
eyeWhiteL.position.set(-0.17, 0.02, 0.36);
const eyePupilL = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.11, 0.05), darkMat);
eyePupilL.position.set(-0.16, 0.01, 0.37);

const eyeWhiteR = eyeWhiteL.clone(); eyeWhiteR.position.x = 0.17;
const eyePupilR = eyePupilL.clone(); eyePupilR.position.x = 0.16;

const browL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.05, 0.05), hairMat);
browL.position.set(-0.17, 0.13, 0.37);
browL.rotation.z = -0.12;
const browR = browL.clone(); browR.position.x = 0.17; browR.rotation.z = 0.12;

headGroup.add(head, hairTop, hairBack, hairFrontL, hairFrontR, eyeWhiteL, eyePupilL, eyeWhiteR, eyePupilR, browL, browR);
player.add(headGroup);

// 腕（肩当て＋腕＋手袋）
function createArm(x) {
  const pivot = new THREE.Group();
  pivot.position.set(x, 1.46, 0);
  const shoulder = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.28, 0.36), armorMat);
  shoulder.position.y = -0.06;
  const sleeve = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.42, 0.26), tunicMat);
  sleeve.position.y = -0.32;
  const glove = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.28, 0.28), bootMat);
  glove.position.y = -0.62;
  pivot.add(shoulder, sleeve, glove);
  player.add(pivot);
  return pivot;
}
const armL = createArm(-0.6);
const armR = createArm(0.6);

// 脚（ズボン＋ブーツ）
function createLeg(x) {
  const pivot = new THREE.Group();
  pivot.position.set(x, 0.62, 0);
  const pants = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.34, 0.3), darkMat);
  pants.position.y = -0.17;
  const boot = new THREE.Mesh(new THREE.BoxGeometry(0.33, 0.3, 0.38), bootMat);
  boot.position.set(0, -0.47, 0.04);
  pivot.add(pants, boot);
  player.add(pivot);
  return pivot;
}
const legL = createLeg(-0.22);
const legR = createLeg(0.22);

// 装飾つきの勇者の剣
const swordGroup = new THREE.Group();
swordGroup.position.set(0, -0.66, 0.16);
const pommel = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), goldMat);
pommel.position.z = -0.18;
const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.28, 8), bootMat);
grip.rotation.x = Math.PI / 2;
const guard = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.12, 0.12), goldMat);
guard.position.z = 0.14;
const blade = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.05, 1.15), armorMat);
blade.position.z = 0.72;
const bladeTip = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.25, 4), armorMat);
bladeTip.rotation.x = Math.PI / 2;
bladeTip.rotation.y = Math.PI / 4;
bladeTip.position.z = 1.4;
swordGroup.add(pommel, grip, guard, blade, bladeTip);
armR.add(swordGroup);

player.traverse(o => { if (o.isMesh) o.castShadow = true; });

// 斬撃エフェクト
const slashGeo = new THREE.RingGeometry(1.1, 2.3, 20, 1, -Math.PI * 0.4, Math.PI * 0.8);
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
const coinMat = new THREE.MeshStandardMaterial({ color: 0xffd700, metalness: 0.5, roughness: 0.25 });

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
// --- 6. 10種類のモンスター生成（前半：1〜5体目） ---
const MONSTER_TYPES = [
  { id: 'slime',    name: 'スライム',     hp: 20, speed: 2.2, radius: 0.8, reward: 10, color: 0x33ccff },
  { id: 'goblin',   name: 'ゴブリン',     hp: 30, speed: 3.6, radius: 0.8, reward: 20, color: 0x44aa33 },
  { id: 'skeleton', name: 'スケルトン',   hp: 35, speed: 3.0, radius: 0.8, reward: 25, color: 0xeeeeee },
  { id: 'ghost',    name: 'ゴースト',     hp: 25, speed: 2.6, radius: 0.8, reward: 20, color: 0xaa66ff },
  { id: 'wolf',     name: 'ウルフ',       hp: 30, speed: 4.5, radius: 0.9, reward: 25, color: 0x7c4d25 },
  { id: 'spider',   name: 'スパイダー',   hp: 25, speed: 3.8, radius: 0.9, reward: 20, color: 0x222222 },
  { id: 'mimic',    name: 'ミミック',     hp: 45, speed: 2.8, radius: 0.9, reward: 40, color: 0xb86b24 },
  { id: 'bat',      name: 'バット',       hp: 20, speed: 4.2, radius: 0.7, reward: 15, color: 0x4b2e5e },
  { id: 'golem',    name: 'ゴーレム',     hp: 80, speed: 1.5, radius: 1.3, reward: 60, color: 0x6b7280 },
  { id: 'dragon',   name: 'ドラゴン',     hp: 100, speed: 2.7, radius: 1.5, reward: 100, color: 0xdc2626 }
];

const monsters = [];

function buildMonsterMesh(type) {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    color: type.color,
    transparent: type.id === 'ghost' || type.id === 'slime',
    opacity: type.id === 'ghost' ? 0.75 : (type.id === 'slime' ? 0.88 : 1.0),
    roughness: 0.4
  });
  const eyeRedM = new THREE.MeshBasicMaterial({ color: 0xff2222 });
  const cheekM  = new THREE.MeshBasicMaterial({ color: 0xff7799 });
  const boneM   = new THREE.MeshStandardMaterial({ color: 0xf1f5f9 });
  const woodM   = new THREE.MeshStandardMaterial({ color: 0x5c3a18 });

  if (type.id === 'slime') {
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.68, 20, 16), mat);
    body.scale.set(1.15, 0.85, 1.15);
    body.position.y = 0.56;
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 12), new THREE.MeshBasicMaterial({ color: 0x0077cc }));
    core.position.set(0, 0.58, 0.05);
    const e1 = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), darkMat);
    e1.position.set(-0.22, 0.68, 0.65);
    const e2 = e1.clone(); e2.position.x = 0.22;
    const c1 = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), cheekM);
    c1.scale.set(1.3, 0.7, 0.5);
    c1.position.set(-0.36, 0.55, 0.6);
    const c2 = c1.clone(); c2.position.x = 0.36;
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.18, 0.2, 6), goldMat);
    crown.position.y = 1.18;
    g.add(body, core, e1, e2, c1, c2, crown);

  } else if (type.id === 'goblin') {
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.7, 0.42), mat);
    body.position.y = 0.78;
    const loincloth = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.26, 0.46), woodM);
    loincloth.position.y = 0.46;
    const hd = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.56, 0.56), mat);
    hd.position.y = 1.42;
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.28, 6), mat);
    nose.rotation.x = Math.PI / 2; nose.position.set(0, 1.38, 0.36);
    const earL = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.45, 5), mat);
    earL.rotation.z = Math.PI / 2.3; earL.position.set(-0.48, 1.46, 0);
    const earR = earL.clone(); earR.rotation.z = -Math.PI / 2.3; earR.position.x = 0.48;
    const e1 = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.09, 0.06), eyeRedM);
    e1.position.set(-0.15, 1.48, 0.29);
    const e2 = e1.clone(); e2.position.x = 0.15;
    const fang1 = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.12, 4), whiteMat);
    fang1.position.set(-0.12, 1.24, 0.29);
    const fang2 = fang1.clone(); fang2.position.x = 0.12;
    const club = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.06, 0.9, 7), woodM);
    club.rotation.x = Math.PI / 3;
    club.position.set(0.46, 0.75, 0.35);
    g.add(body, loincloth, hd, nose, earL, earR, e1, e2, fang1, fang2, club);

  } else if (type.id === 'skeleton') {
    const spine = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.85, 8), boneM);
    spine.position.y = 0.95;
    g.add(spine);
    for (let i = 0; i < 3; i++) {
      const rib = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.09, 0.34), boneM);
      rib.position.y = 0.82 + i * 0.18;
      g.add(rib);
    }
    const pelvis = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.16, 0.3), boneM);
    pelvis.position.y = 0.56;
    const leg1 = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.06, 0.55, 6), boneM);
    leg1.position.set(-0.16, 0.28, 0);
    const leg2 = leg1.clone(); leg2.position.x = 0.16;
    const arm1 = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.65, 6), boneM);
    arm1.position.set(-0.42, 0.98, 0.1); arm1.rotation.x = -0.3;
    const arm2 = arm1.clone(); arm2.position.x = 0.42;
    const skull = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.48, 0.54), boneM);
    skull.position.y = 1.66;
    const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.16, 0.42), boneM);
    jaw.position.set(0, 1.38, 0.04);
    const e1 = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.13, 0.08), darkMat);
    e1.position.set(-0.14, 1.68, 0.27);
    const e2 = e1.clone(); e2.position.x = 0.14;
    const dot1 = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.09), eyeRedM);
    dot1.position.set(-0.14, 1.68, 0.28);
    const dot2 = dot1.clone(); dot2.position.x = 0.14;
    g.add(pelvis, leg1, leg2, arm1, arm2, skull, jaw, e1, e2, dot1, dot2);

  } else if (type.id === 'ghost') {
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.72, 1.2, 14), mat);
    body.position.y = 1.1;
    const hd = new THREE.Mesh(new THREE.SphereGeometry(0.48, 16, 14), mat);
    hd.position.y = 1.68;
    const handL = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.55, 8), mat);
    handL.rotation.z = 0.8; handL.rotation.x = -0.4; handL.position.set(-0.62, 1.35, 0.2);
    const handR = handL.clone(); handR.rotation.z = -0.8; handR.position.x = 0.62;
    const e1 = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 8), eyeRedM);
    e1.position.set(-0.17, 1.75, 0.42);
    const e2 = e1.clone(); e2.position.x = 0.17;
    const mouth = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), darkMat);
    mouth.scale.set(1.1, 1.3, 0.5);
    mouth.position.set(0, 1.52, 0.44);
    const tongue = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.05, 0.25), cheekM);
    tongue.rotation.x = 0.4; tongue.position.set(0, 1.44, 0.54);
    g.add(body, hd, handL, handR, e1, e2, mouth, tongue);

  } else if (type.id === 'wolf') {
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.58, 1.32), mat);
    body.position.y = 0.68;
    const mane = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.66, 0.52), woodM);
    mane.position.set(0, 0.74, 0.42);
    const hd = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.5, 0.58), mat);
    hd.position.set(0, 1.02, 0.78);
    const snout = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.24, 0.38), mat);
    snout.position.set(0, 0.92, 1.18);
    const nose = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.1, 0.08), darkMat);
    nose.position.set(0, 1.0, 1.36);
    const earL = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.32, 4), mat);
    earL.position.set(-0.18, 1.4, 0.72);
    const earR = earL.clone(); earR.position.x = 0.18;
    const e1 = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.09, 0.06), eyeRedM);
    e1.position.set(-0.18, 1.12, 1.06);
    const e2 = e1.clone(); e2.position.x = 0.18;
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.2, 0.65), woodM);
    tail.rotation.x = 0.5; tail.position.set(0, 0.85, -0.85);
    g.add(body, mane, hd, snout, nose, earL, earR, e1, e2, tail);
    [[-0.22, 0.45], [0.22, 0.45], [-0.22, -0.45], [0.22, -0.45]].forEach(p => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.46, 0.18), mat);
      leg.position.set(p[0], 0.23, p[1]);
      g.add(leg);
    });
  }
  if (type.id === 'spider') {
    const abdomen = new THREE.Mesh(new THREE.SphereGeometry(0.55, 14, 12), mat);
    abdomen.scale.set(1.1, 0.85, 1.35);
    abdomen.position.set(0, 0.56, -0.35);
    const mark = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.06, 0.36), eyeRedM);
    mark.position.set(0, 0.98, -0.35);
    const cephalothorax = new THREE.Mesh(new THREE.SphereGeometry(0.36, 12, 10), mat);
    cephalothorax.position.set(0, 0.48, 0.42);
    const fangL = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.22, 5), boneM);
    fangL.rotation.x = Math.PI * 0.85; fangL.position.set(-0.1, 0.34, 0.76);
    const fangR = fangL.clone(); fangR.position.x = 0.1;
    g.add(abdomen, mark, cephalothorax, fangL, fangR);

    // 6つの赤い目
    [[-0.14, 0.56], [-0.05, 0.58], [0.05, 0.58], [0.14, 0.56], [-0.1, 0.48], [0.1, 0.48]].forEach(ep => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.035, 6, 6), eyeRedM);
      eye.position.set(ep[0], ep[1], 0.74);
      g.add(eye);
    });

    // 関節つきの8本の脚
    for (let i = 0; i < 4; i++) {
      const zOff = 0.35 - i * 0.24;
      [-1, 1].forEach(side => {
        const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.65, 6), mat);
        upper.position.set(side * 0.52, 0.56, zOff);
        upper.rotation.z = side * -0.9;
        const lower = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.025, 0.65, 6), mat);
        lower.position.set(side * 0.88, 0.28, zOff);
        lower.rotation.z = side * 0.25;
        g.add(upper, lower);
      });
    }

  } else if (type.id === 'mimic') {
    const box = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.72, 0.82), mat);
    box.position.y = 0.38;
    const trimBottom = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.14, 0.88), goldMat);
    trimBottom.position.y = 0.72;
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 1.04, 10, 1, false, 0, Math.PI), mat);
    lid.rotation.z = Math.PI / 2;
    lid.rotation.x = -0.35;
    lid.position.set(0, 0.86, -0.08);
    const lock = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.22, 0.08), goldMat);
    lock.position.set(0, 0.68, 0.43);
    const mouthDark = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.26, 0.72), darkMat);
    mouthDark.position.set(0, 0.8, 0.04);
    const tongue = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.07, 0.65), cheekM);
    tongue.rotation.x = 0.28;
    tongue.position.set(0, 0.74, 0.48);
    const eye1 = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), eyeRedM);
    eye1.position.set(-0.22, 0.86, 0.34);
    const eye2 = eye1.clone(); eye2.position.x = 0.22;
    g.add(box, trimBottom, lid, lock, mouthDark, tongue, eye1, eye2);

    // 上下の牙
    for (let i = -2; i <= 2; i++) {
      const tTop = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.15, 4), boneM);
      tTop.rotation.x = Math.PI;
      tTop.position.set(i * 0.18, 0.94, 0.36);
      const tBot = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.15, 4), boneM);
      tBot.position.set(i * 0.18, 0.78, 0.38);
      g.add(tTop, tBot);
    }

  } else if (type.id === 'bat') {
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.36, 12, 12), mat);
    body.scale.set(0.95, 1.2, 0.9);
    body.position.y = 1.55;
    const earL = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.36, 4), mat);
    earL.position.set(-0.18, 2.02, 0); earL.rotation.z = 0.2;
    const earR = earL.clone(); earR.position.x = 0.18; earR.rotation.z = -0.2;
    const e1 = new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 6), eyeRedM);
    e1.position.set(-0.12, 1.65, 0.31);
    const e2 = e1.clone(); e2.position.x = 0.12;
    const f1 = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.1, 4), boneM);
    f1.rotation.x = Math.PI; f1.position.set(-0.08, 1.48, 0.32);
    const f2 = f1.clone(); f2.position.x = 0.08;
    const wingMemL = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.04, 0.45), mat);
    wingMemL.position.set(-0.75, 1.62, -0.04);
    const wingBarL = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.98, 6), darkMat);
    wingBarL.rotation.z = Math.PI / 2; wingBarL.position.set(-0.75, 1.65, 0.18);
    const wingMemR = wingMemL.clone(); wingMemR.position.x = 0.75;
    const wingBarR = wingBarL.clone(); wingBarR.position.x = 0.75;
    g.add(body, earL, earR, e1, e2, f1, f2, wingMemL, wingBarL, wingMemR, wingBarR);

  } else if (type.id === 'golem') {
    const runeM = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    const mossM = new THREE.MeshStandardMaterial({ color: 0x3f7d3a });
    const torsoG = new THREE.Mesh(new THREE.BoxGeometry(1.55, 1.45, 1.05), mat);
    torsoG.position.y = 1.45;
    const waist = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.4, 0.8), mat);
    waist.position.y = 0.65;
    const moss = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.16, 0.85), mossM);
    moss.position.set(-0.1, 2.2, 0);
    const coreRune = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), runeM);
    coreRune.position.set(0, 1.5, 0.55);
    const hd = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.65, 0.75), mat);
    hd.position.y = 2.48;
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.12, 0.08), runeM);
    visor.position.set(0, 2.52, 0.38);
    const arm1 = new THREE.Mesh(new THREE.BoxGeometry(0.48, 1.55, 0.52), mat);
    arm1.position.set(-1.12, 1.25, 0.15);
    const fist1 = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.45, 0.58), mat);
    fist1.position.set(-1.12, 0.45, 0.2);
    const arm2 = arm1.clone(); arm2.position.x = 1.12;
    const fist2 = fist1.clone(); fist2.position.x = 1.12;
    const leg1 = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.55, 0.52), mat);
    leg1.position.set(-0.42, 0.28, 0);
    const leg2 = leg1.clone(); leg2.position.x = 0.42;
    g.add(torsoG, waist, moss, coreRune, hd, visor, arm1, fist1, arm2, fist2, leg1, leg2);

  } else if (type.id === 'dragon') {
    const bellyM = new THREE.MeshStandardMaterial({ color: 0xfbbf24 });
    const wingM  = new THREE.MeshStandardMaterial({ color: 0x991b1b, side: THREE.DoubleSide });
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.35, 1.15, 2.1), mat);
    body.position.y = 1.25;
    const belly = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.2, 1.85), bellyM);
    belly.position.set(0, 0.68, 0.05);
    const neck = new THREE.Mesh(new THREE.BoxGeometry(0.66, 1.15, 0.68), mat);
    neck.rotation.x = 0.25; neck.position.set(0, 2.05, 0.95);
    const headD = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.58, 0.95), mat);
    headD.position.set(0, 2.65, 1.28);
    const jawD = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.2, 0.85), bellyM);
    jawD.position.set(0, 2.32, 1.3);
    const hornL = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.72, 6), boneM);
    hornL.rotation.x = -0.45; hornL.position.set(-0.24, 3.12, 0.92);
    const hornR = hornL.clone(); hornR.position.x = 0.24;
    const e1 = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.1, 0.08), bellyM);
    e1.position.set(-0.36, 2.72, 1.52);
    const e2 = e1.clone(); e2.position.x = 0.36;
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.42, 1.8, 6), mat);
    tail.rotation.x = -Math.PI / 2.2; tail.position.set(0, 1.05, -1.75);
    const wingL = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.08, 1.25), wingM);
    wingL.rotation.z = 0.18; wingL.position.set(-1.52, 1.85, -0.1);
    const wingR = wingL.clone(); wingR.rotation.z = -0.18; wingR.position.x = 1.52;
    g.add(body, belly, neck, headD, jawD, hornL, hornR, e1, e2, tail, wingL, wingR);

    // 背びれ（3つのトゲ）
    for (let i = 0; i < 3; i++) {
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.42, 4), bellyM);
      spike.position.set(0, 1.98, 0.35 - i * 0.55);
      g.add(spike);
    }
    // 4本の脚
    [[-0.48, 0.65], [0.48, 0.65], [-0.48, -0.65], [0.48, -0.65]].forEach(lp => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.68, 0.38), mat);
      leg.position.set(lp[0], 0.34, lp[1]);
      g.add(leg);
    });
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
  player.position.x = Math.max(-29, Math.min(29, player.position.x + moveX * speed * dt));
  player.position.z = Math.max(-29, Math.min(29, player.position.z + moveZ * speed * dt));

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
    cape.rotation.x = 0.38 + Math.sin(walkTime * 1.5) * 0.12;
  } else {
    legL.rotation.x *= 0.8;
    legR.rotation.x *= 0.8;
    armL.rotation.x *= 0.8;
    if (attackTimer <= 0) armR.rotation.x *= 0.8;
    cape.rotation.x += (0.18 - cape.rotation.x) * 8 * dt;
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
