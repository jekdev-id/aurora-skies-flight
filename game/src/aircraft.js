// The Aurora Skies jet: an original low-poly aircraft built from primitives.
import * as THREE from 'three';

function wingShape(span, rootChord, tipChord, sweep) {
  const shape = new THREE.Shape();
  shape.moveTo(0, rootChord / 2);
  shape.lineTo(span, sweep + tipChord / 2);
  shape.lineTo(span, sweep - tipChord / 2);
  shape.lineTo(0, -rootChord / 2);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.55, bevelEnabled: true, bevelSize: 0.22, bevelThickness: 0.18 });
  geo.rotateX(Math.PI / 2);
  return geo;
}

export function buildAircraft() {
  const jet = new THREE.Group();
  const pearl = new THREE.MeshStandardMaterial({ color: 0xf4f7fb, roughness: 0.32, metalness: 0.35 });
  const teal = new THREE.MeshStandardMaterial({ color: 0x0e7c9c, roughness: 0.38, metalness: 0.4 });
  const coral = new THREE.MeshStandardMaterial({ color: 0xff6b4a, roughness: 0.42, metalness: 0.3 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x1b2735, roughness: 0.5, metalness: 0.45 });

  // Fuselage: a tapered capsule with a pointed nose cone.
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(2.5, 13, 8, 18), pearl);
  body.rotation.x = Math.PI / 2;
  jet.add(body);
  const nose = new THREE.Mesh(new THREE.ConeGeometry(2.35, 6.5, 18), coral);
  nose.rotation.x = Math.PI / 2;
  nose.position.z = -11.2;
  jet.add(nose);
  const stripe = new THREE.Mesh(new THREE.CylinderGeometry(2.56, 2.56, 3.2, 18, 1, true), teal);
  stripe.rotation.x = Math.PI / 2;
  stripe.position.z = 3.4;
  jet.add(stripe);

  // Glass canopy with a lit instrument glow inside.
  const canopy = new THREE.Mesh(
    new THREE.SphereGeometry(2.15, 20, 14),
    new THREE.MeshStandardMaterial({ color: 0x8fe8ff, roughness: 0.08, metalness: 0.65, transparent: true, opacity: 0.82, emissive: 0x1d7fa8, emissiveIntensity: 0.55 }));
  canopy.scale.set(0.92, 0.72, 2.15);
  canopy.position.set(0, 1.75, -4.6);
  jet.add(canopy);
  const panelGlow = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 0.9, 0.3),
    new THREE.MeshBasicMaterial({ color: 0x63f2ff }));
  panelGlow.position.set(0, 1.55, -6.4);
  panelGlow.rotation.x = -0.5;
  jet.add(panelGlow);

  // Swept main wings with coral tips and navigation lights.
  for (const side of [1, -1]) {
    const wing = new THREE.Mesh(wingShape(13.5, 6.4, 2.6, 3.4), pearl);
    wing.scale.x = side;
    wing.position.set(side * 1.6, -0.55, 0.6);
    jet.add(wing);
    const tip = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.4, 2.8), coral);
    tip.position.set(side * 14.9, 0.45, 4.0);
    tip.rotation.z = side * -0.28;
    jet.add(tip);
    const nav = new THREE.Mesh(
      new THREE.SphereGeometry(0.42, 10, 8),
      new THREE.MeshBasicMaterial({ color: side > 0 ? 0x39ff88 : 0xff4455 }));
    nav.position.set(side * 15.1, 0.2, 3.4);
    nav.userData.navLight = true;
    jet.add(nav);
    const tail = new THREE.Mesh(wingShape(5.6, 3.4, 1.6, 1.7), teal);
    tail.scale.x = side;
    tail.position.set(side * 1.1, 0.7, 8.6);
    jet.add(tail);
  }
  // Vertical fin.
  const finShape = new THREE.Shape();
  finShape.moveTo(0, 0); finShape.lineTo(4.6, 0.6); finShape.lineTo(3.1, 5.4); finShape.lineTo(0.4, 5.0);
  finShape.closePath();
  const fin = new THREE.Mesh(new THREE.ExtrudeGeometry(finShape, { depth: 0.5, bevelEnabled: false }), coral);
  fin.rotation.y = Math.PI / 2;
  fin.position.set(-0.25, 1.4, 10.6);
  jet.add(fin);

  // Twin engines with glowing exhausts.
  const exhausts = [];
  for (const side of [1, -1]) {
    const engine = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.45, 6.4, 14), dark);
    engine.rotation.x = Math.PI / 2;
    engine.position.set(side * 3.1, -0.9, 5.4);
    jet.add(engine);
    const glow = new THREE.Mesh(
      new THREE.CircleGeometry(1.05, 16),
      new THREE.MeshBasicMaterial({ color: 0xffb35c }));
    glow.position.set(side * 3.1, -0.9, 8.65);
    jet.add(glow);
    exhausts.push(glow);
    const flame = new THREE.Mesh(
      new THREE.ConeGeometry(0.95, 5.2, 14),
      new THREE.MeshBasicMaterial({ color: 0x7ce7ff, transparent: true, opacity: 0.34 }));
    flame.rotation.x = -Math.PI / 2;
    flame.position.set(side * 3.1, -0.9, 11.2);
    flame.userData.flame = true;
    jet.add(flame);
    exhausts.push(flame);
  }
  jet.userData.exhausts = exhausts;
  return jet;
}
