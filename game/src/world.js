// Coral Bay: a hand-shaped island, ocean, runway, town lights and aurora rings.
import * as THREE from 'three';

export const WORLD = { size: 2400, runway: new THREE.Vector3(0, 2, 420), runwayHeading: Math.PI };

function ridge(x, z, cx, cz, h, r) {
  const d2 = ((x - cx) ** 2 + (z - cz) ** 2) / (r * r);
  return h * Math.exp(-d2 * 2.2);
}

export function terrainHeight(x, z) {
  const island = Math.exp(-(((x / 820) ** 2) + ((z / 980) ** 2)) * 1.35);
  let h = island * 46 - 14;
  h += ridge(x, z, -430, -520, 150, 330);
  h += ridge(x, z, 360, -650, 118, 300);
  h += ridge(x, z, -620, 120, 82, 280);
  h += ridge(x, z, 560, 260, 66, 260);
  h += Math.sin(x * 0.012) * Math.cos(z * 0.01) * 7 * island;
  // Flatten the airfield plateau around the runway.
  const airfield = Math.exp(-(((x / 190) ** 2) + (((z - 420) / 430) ** 2)));
  return h * (1 - airfield * 0.985) + 2 * airfield;
}

function terrainMesh() {
  const geo = new THREE.PlaneGeometry(WORLD.size, WORLD.size, 150, 150);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const sand = new THREE.Color(0xe8d29a), grass = new THREE.Color(0x4da35e),
    forest = new THREE.Color(0x256b45), rock = new THREE.Color(0x7d7f8a),
    snow = new THREE.Color(0xf4f8ff), deep = new THREE.Color(0x1d6f77);
  const c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i), h = terrainHeight(x, z);
    pos.setY(i, h);
    if (h < 1) c.copy(deep).lerp(sand, THREE.MathUtils.clamp((h + 12) / 13, 0, 1));
    else if (h < 7) c.copy(sand).lerp(grass, (h - 1) / 6);
    else if (h < 48) c.copy(grass).lerp(forest, (h - 7) / 41);
    else if (h < 105) c.copy(forest).lerp(rock, (h - 48) / 57);
    else c.copy(rock).lerp(snow, Math.min(1, (h - 105) / 55));
    const patch = Math.sin(x * 0.018 + 2.0) * Math.cos(z * 0.015);
    if (h > 6 && h < 42 && patch > 0.55) c.lerp(new THREE.Color(0x9fbf57), 0.45);
    const shade = 0.93 + 0.07 * Math.sin(x * 0.11 + z * 0.07);
    colors.set([c.r * shade, c.g * shade, c.b * shade], i * 3);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  return new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0 }));
}

function oceanMesh() {
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    uniforms: { uTime: { value: 0 } },
    vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
    fragmentShader: `
      varying vec2 vUv; uniform float uTime;
      void main(){
        float wave = sin((vUv.x*220.0)+(uTime*0.7)) * sin((vUv.y*190.0)-(uTime*0.55));
        float sparkle = smoothstep(0.93,1.0,wave)*0.16;
        vec3 deep=vec3(0.015,0.28,0.45); vec3 shallow=vec3(0.05,0.62,0.72);
        vec3 col=mix(deep,shallow,vUv.y*0.55+wave*0.08)+sparkle;
        gl_FragColor=vec4(col,0.93);
      }`,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(7000, 7000), mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = -1.5;
  mesh.userData.material = mat;
  return mesh;
}

function skyDome() {
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false,
    uniforms: { uTime: { value: 0 } },
    vertexShader: `varying vec3 vPos; void main(){ vPos=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
    fragmentShader: `
      varying vec3 vPos; uniform float uTime;
      void main(){
        float h=normalize(vPos).y;
        vec3 horizon=vec3(1.0,0.72,0.45); vec3 mid=vec3(0.45,0.72,0.98); vec3 top=vec3(0.10,0.32,0.78);
        vec3 col=mix(horizon,mid,smoothstep(-0.02,0.28,h));
        col=mix(col,top,smoothstep(0.25,0.85,h));
        float aurora=smoothstep(0.35,0.75,h)*smoothstep(0.95,0.55,h)*(0.5+0.5*sin(vPos.x*0.004+uTime*0.25));
        col+=vec3(0.05,0.55,0.38)*aurora*0.28;
        gl_FragColor=vec4(col,1.0);
      }`,
  });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(4200, 32, 18), mat);
  mesh.userData.material = mat;
  return mesh;
}

function runwayGroup() {
  const g = new THREE.Group();
  const asphalt = new THREE.Mesh(
    new THREE.BoxGeometry(34, 1.2, 430),
    new THREE.MeshStandardMaterial({ color: 0x232936, roughness: 0.9 }));
  asphalt.position.set(0, 2.4, 420);
  g.add(asphalt);
  const paint = new THREE.MeshBasicMaterial({ color: 0xffffff });
  for (let i = 0; i < 11; i++) {
    const dash = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.16, 18), paint);
    dash.position.set(0, 3.1, 245 + i * 36);
    g.add(dash);
  }
  for (const sx of [-15.4, 15.4]) {
    const edge = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.16, 424), paint);
    edge.position.set(sx, 3.1, 420);
    g.add(edge);
  }
  const lightGeo = new THREE.SphereGeometry(0.85, 10, 8);
  const lightMat = new THREE.MeshBasicMaterial({ color: 0xffd98a });
  const lights = new THREE.InstancedMesh(lightGeo, lightMat, 44);
  const m = new THREE.Matrix4();
  let n = 0;
  for (let i = 0; i < 22; i++) for (const sx of [-19, 19]) {
    m.setPosition(sx, 4.2, 215 + i * 19.5);
    lights.setMatrixAt(n++, m);
  }
  g.add(lights);
  // Threshold chevrons + hangars + tower.
  for (let i = -2; i <= 2; i++) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.16, 22), paint);
    bar.position.set(i * 6.2, 3.12, 625);
    g.add(bar);
  }
  const hangarMat = new THREE.MeshStandardMaterial({ color: 0xdfe8f2, roughness: 0.55, metalness: 0.25 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x2e7fb8, roughness: 0.45, metalness: 0.3 });
  [[-78, 330], [-82, 450], [80, 520]].forEach(([x, z]) => {
    const hangar = new THREE.Mesh(new THREE.BoxGeometry(52, 18, 64), hangarMat);
    hangar.position.set(x, 11, z);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(56, 5, 68), roofMat);
    roof.position.set(x, 21.5, z);
    g.add(hangar, roof);
  });
  const tower = new THREE.Mesh(new THREE.CylinderGeometry(5, 7, 42, 12),
    new THREE.MeshStandardMaterial({ color: 0xf2f5f8, roughness: 0.6 }));
  tower.position.set(66, 23, 350);
  const cab = new THREE.Mesh(new THREE.CylinderGeometry(10, 8, 9, 8),
    new THREE.MeshStandardMaterial({ color: 0x173a55, roughness: 0.2, metalness: 0.5, emissive: 0x1d6f8f, emissiveIntensity: 0.7 }));
  cab.position.set(66, 48, 350);
  g.add(tower, cab);
  return g;
}

function scatterNature(scene) {
  const treeGeo = new THREE.ConeGeometry(4.2, 15, 7);
  const treeMat = new THREE.MeshStandardMaterial({ color: 0x1f6b3d, roughness: 0.9 });
  const trees = new THREE.InstancedMesh(treeGeo, treeMat, 560);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3();
  let placed = 0, guard = 0;
  while (placed < 560 && guard++ < 20000) {
    const x = (Math.random() - 0.5) * 1900, z = (Math.random() - 0.5) * 2100;
    const h = terrainHeight(x, z);
    if (h < 5 || h > 78 || (Math.abs(x) < 120 && z > 160 && z < 680)) continue;
    const scale = 0.7 + Math.random() * 1.15;
    q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.random() * Math.PI);
    s.set(scale, scale, scale);
    m.compose(new THREE.Vector3(x, h + 6 * scale, z), q, s);
    trees.setMatrixAt(placed++, m);
  }
  trees.count = placed;
  scene.add(trees);

  const cloudGeo = new THREE.SphereGeometry(1, 14, 10);
  const cloudMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, transparent: true, opacity: 0.58, emissive: 0xffe2c4, emissiveIntensity: 0.18 });
  const clouds = new THREE.InstancedMesh(cloudGeo, cloudMat, 130);
  for (let i = 0; i < 130; i++) {
    const cx = (Math.random() - 0.5) * 3400, cz = (Math.random() - 0.5) * 3400;
    const cy = 340 + Math.random() * 190;
    const cluster = Math.floor(i / 5);
    const ox = ((cluster * 37) % 90) - 45, oz = ((cluster * 53) % 70) - 35;
    s.set(18 + Math.random() * 30, 9 + Math.random() * 8, 13 + Math.random() * 18);
    q.identity();
    m.compose(new THREE.Vector3(cx + ox, cy + Math.random() * 8, cz + oz), q, s);
    clouds.setMatrixAt(i, m);
  }
  clouds.userData.isClouds = true;
  scene.add(clouds);
  return clouds;
}

export const RING_COURSE = [
  [0, 150, -80], [-190, 185, -330], [-430, 230, -560], [-180, 275, -820],
  [190, 250, -760], [470, 205, -470], [390, 160, -140], [120, 118, 150],
];

export function buildWorld(scene) {
  const sky = skyDome();
  const ocean = oceanMesh();
  scene.add(sky, ocean, terrainMesh(), runwayGroup());
  const clouds = scatterNature(scene);
  scene.fog = new THREE.Fog(0xa8cdea, 900, 3600);

  const sun = new THREE.DirectionalLight(0xffe3b3, 2.7);
  sun.position.set(-900, 850, -500);
  scene.add(sun, new THREE.HemisphereLight(0xbfe3ff, 0x3d6b4f, 1.15));

  const rings = RING_COURSE.map(([x, y, z], i) => {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(27, 2.7, 14, 64),
      new THREE.MeshBasicMaterial({ color: i === 0 ? 0xffc857 : 0x63f2ff, transparent: true, opacity: i === 0 ? 1 : 0.55, fog: false }));
    ring.position.set(x, y, z);
    const next = RING_COURSE[i + 1] || [0, 40, 420];
    ring.lookAt(next[0], next[1], next[2]);
    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(32, 0.8, 8, 64),
      new THREE.MeshBasicMaterial({ color: 0x9ff6ff, transparent: true, opacity: 0.65, fog: false }));
    ring.add(halo);
    scene.add(ring);
    return ring;
  });

  // Beacon pillar on the active ring, repositioned by the game loop.
  const beacon = new THREE.Mesh(
    new THREE.CylinderGeometry(2.2, 5, 420, 12, 1, true),
    new THREE.MeshBasicMaterial({ color: 0xffc857, transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false, fog: false }));
  scene.add(beacon);
  return { sky, ocean, clouds, rings, beacon };
}
