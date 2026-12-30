import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));
const ease = (value) => value * value * (3 - 2 * value);

export default function PipeScene() {
  const canvasRef = useRef(null);
  const sectionRef = useRef(null);
  const [supported, setSupported] = useState(true);
  const [stage, setStage] = useState(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    const section = sectionRef.current;
    if (!canvas || !section) return undefined;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
    } catch {
      setSupported(false);
      return undefined;
    }
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x102629, 0.035);
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
    camera.position.set(9.5, 6.5, 14);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const pmrem = new THREE.PMREMGenerator(renderer);
    const room = new RoomEnvironment();
    const environment = pmrem.fromScene(room, 0.04).texture;
    scene.environment = environment;
    room.dispose?.();
    pmrem.dispose();

    scene.add(new THREE.HemisphereLight(0xdde8e2, 0x172b2c, 1.4));
    const key = new THREE.DirectionalLight(0xfff1dc, 3.2);
    key.position.set(4, 8, 6);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.left = -8; key.shadow.camera.right = 8;
    key.shadow.camera.top = 8; key.shadow.camera.bottom = -8;
    scene.add(key);
    const rim = new THREE.DirectionalLight(0x8eb7b0, 1.5);
    rim.position.set(-6, 3, -4);
    scene.add(rim);

    const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.MeshStandardMaterial({ color: 0x172c2e, roughness: 0.88, metalness: 0.08 }));
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -1.25;
    floor.receiveShadow = true;
    scene.add(floor);
    const grid = new THREE.GridHelper(20, 20, 0x36504f, 0x263d3e);
    grid.position.y = -1.23;
    grid.material.opacity = 0.22;
    grid.material.transparent = true;
    scene.add(grid);

    const steel = new THREE.MeshStandardMaterial({ color: 0x9aa9a5, metalness: 0.82, roughness: 0.26 });
    const darkSteel = new THREE.MeshStandardMaterial({ color: 0x526b69, metalness: 0.75, roughness: 0.32 });
    const copper = new THREE.MeshStandardMaterial({ color: 0xa86f4e, metalness: 0.72, roughness: 0.3 });
    const rubber = new THREE.MeshStandardMaterial({ color: 0x263b3b, metalness: 0.05, roughness: 0.8 });
    const assembly = new THREE.Group();
    scene.add(assembly);
    const components = [];
    const connections = [];
    const yAxis = new THREE.Vector3(0, 1, 0);

    function register(mesh, finalPosition, startPosition, finalRotation = new THREE.Euler()) {
      mesh.position.copy(startPosition);
      mesh.rotation.copy(finalRotation);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.userData.finalPosition = finalPosition.clone();
      mesh.userData.startPosition = startPosition.clone();
      mesh.userData.finalRotation = finalRotation.clone();
      assembly.add(mesh);
      components.push(mesh);
      return mesh;
    }
    function pipe(a, b, radius, material, start) {
      const startVector = new THREE.Vector3(...a);
      const endVector = new THREE.Vector3(...b);
      const direction = endVector.clone().sub(startVector);
      const length = direction.length();
      const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, length, 32, 1, false), material);
      const midpoint = startVector.clone().add(endVector).multiplyScalar(0.5);
      const quaternion = new THREE.Quaternion().setFromUnitVectors(yAxis, direction.clone().normalize());
      const euler = new THREE.Euler().setFromQuaternion(quaternion);
      return register(mesh, midpoint, new THREE.Vector3(...start), euler);
    }
    function flange(position, axis = 'x', material = darkSteel, start = [0, 4, 0]) {
      const mesh = new THREE.Mesh(new THREE.CylinderGeometry(0.53, 0.53, 0.16, 32), material);
      const rotation = axis === 'x' ? new THREE.Euler(0, 0, Math.PI / 2) : axis === 'z' ? new THREE.Euler(Math.PI / 2, 0, 0) : new THREE.Euler();
      const meshRegistered = register(mesh, new THREE.Vector3(...position), new THREE.Vector3(...start), rotation);
      connections.push(meshRegistered);
      return meshRegistered;
    }
    function torus(position, rotation, material, start = [0, 4, 0], connection = false) {
      const mesh = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.34, 16, 40, Math.PI / 2), material);
      const registered = register(mesh, new THREE.Vector3(...position), new THREE.Vector3(...start), new THREE.Euler(...rotation));
      if (connection) connections.push(registered);
      return registered;
    }

    pipe([-3.2, 0, 0], [3.1, 0, 0], 0.34, steel, [-6, -0.5, 2]);
    pipe([-2.25, 0, 0], [-2.25, 2.03, 0], 0.34, copper, [-5, 3, -2]);
    pipe([-1.63, 2.65, 0], [1.03, 2.65, 0], 0.34, copper, [4, 5, 1]);
    pipe([1.65, 2.03, 0], [1.65, 0.35, 0], 0.34, steel, [5, 1, -3]);
    pipe([-3.2, 0, 0], [-3.2, 0, 2.1], 0.34, darkSteel, [-2, -3, 4]);
    pipe([1.65, 0.35, 0], [1.65, 0.35, -2.1], 0.34, darkSteel, [3, -2, -4]);
    torus([-1.63, 2.03, 0], [0, 0, Math.PI / 2], copper, [-4, 4, 0], true);
    torus([1.03, 2.03, 0], [0, 0, 0], steel, [5, 4, 0], true);
    torus([-3.2, 0, 1.05], [Math.PI / 2, 0, 0], darkSteel, [-5, -1, 4], true);
    torus([1.65, 0.35, -1.05], [Math.PI / 2, 0, 0], darkSteel, [4, -1, -4], true);
    flange([-3.35, 0, 0], 'x', darkSteel, [-6, 2, 0]);
    flange([3.25, 0, 0], 'x', darkSteel, [6, 2, 0]);
    flange([-1.63, 2.65, 0], 'x', copper, [-3, 6, 0]);
    flange([-2.25, 0, 0], 'y', darkSteel, [-3, -2, 0]);
    flange([1.65, 0.2, 0], 'y', darkSteel, [4, -2, 0]);
    flange([-3.2, 0, 2.2], 'z', darkSteel, [-4, 1, 6]);
    flange([1.65, 0.35, -2.2], 'z', darkSteel, [4, 1, -6]);

    const valve = new THREE.Group();
    const valveBody = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.75, 24), copper);
    valveBody.rotation.z = Math.PI / 2;
    valve.add(valveBody);
    const valveStem = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.65, 16), darkSteel);
    valveStem.position.y = 0.55;
    valve.add(valveStem);
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.065, 10, 32), rubber);
    wheel.rotation.x = Math.PI / 2;
    wheel.position.y = 0.9;
    valve.add(wheel);
    for (let index = 0; index < 3; index += 1) {
      const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.055, 0.055), rubber);
      spoke.rotation.y = index * Math.PI / 3;
      spoke.position.y = 0.9;
      valve.add(spoke);
    }
    valve.position.set(-0.4, 2.65, 0);
    valve.userData.finalPosition = new THREE.Vector3(-0.4, 2.65, 0);
    valve.userData.startPosition = new THREE.Vector3(1, 6, 3);
    valve.traverse((child) => { if (child.isMesh) { child.castShadow = true; child.receiveShadow = true; } });
    assembly.add(valve);
    components.push(valve);
    connections.push(valve);

    let frame = 0;
    let animationId = 0;
    let disposed = false;
    let visible = true;
    let progress = reducedMotion ? 1 : 0;
    let lastStage = -1;
    const observer = new IntersectionObserver((entries) => { visible = entries[0]?.isIntersecting ?? true; }, { rootMargin: '100px' });
    observer.observe(section);
    function updateProgress() {
      if (!reducedMotion) {
        const rect = section.getBoundingClientRect();
        const distance = Math.max(1, rect.height - window.innerHeight);
        progress = clamp(-rect.top / distance);
      }
      const nextStage = Math.min(3, Math.floor(progress * 4));
      if (nextStage !== lastStage) { lastStage = nextStage; setStage(nextStage); }
      const assemblyProgress = ease(clamp(progress * 1.18));
      components.forEach((component, index) => {
        const delay = index * 0.018;
        const local = ease(clamp((assemblyProgress - delay) / (1 - delay)));
        component.position.lerpVectors(component.userData.startPosition, component.userData.finalPosition, local);
        if (component.userData.finalRotation) {
          component.rotation.x = THREE.MathUtils.lerp(component.userData.finalRotation.x - 0.8, component.userData.finalRotation.x, local);
          component.rotation.y = THREE.MathUtils.lerp(component.userData.finalRotation.y + 0.5, component.userData.finalRotation.y, local);
          component.rotation.z = THREE.MathUtils.lerp(component.userData.finalRotation.z - 0.5, component.userData.finalRotation.z, local);
        }
      });
      connections.forEach((connection, index) => {
        const connectionProgress = ease(clamp((progress - 0.58 - index * 0.018) / 0.28));
        connection.scale.setScalar(Math.max(0.001, connectionProgress));
      });
      valve.rotation.y = (1 - progress) * 1.8;
      wheel.rotation.z = progress * Math.PI * 2;
      camera.position.x = THREE.MathUtils.lerp(9.5, 8.5, progress);
      camera.position.y = THREE.MathUtils.lerp(6.5, 5.0, progress);
      camera.position.z = THREE.MathUtils.lerp(14, 12.5, progress);
      camera.lookAt(0, 1.0, 0);
      section.style.setProperty('--assembly-progress', progress.toFixed(3));
    }
    function resize() {
      const width = section.clientWidth;
      const height = section.querySelector('.pipe-canvas-wrap')?.clientHeight || 600;
      renderer.setSize(width, height, false);
      camera.aspect = width / Math.max(1, height);
      camera.updateProjectionMatrix();
    }
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(section);
    resize();
    function onScroll() { if (!frame) frame = requestAnimationFrame(() => { frame = 0; updateProgress(); }); }
    window.addEventListener('scroll', onScroll, { passive: true });
    updateProgress();
    function animate() {
      if (disposed) return;
      animationId = requestAnimationFrame(animate);
      if (!visible) return;
      updateProgress();
      renderer.render(scene, camera);
    }
    if (reducedMotion) {
      updateProgress();
      renderer.render(scene, camera);
    } else {
      animate();
    }
    return () => {
      disposed = true;
      cancelAnimationFrame(animationId);
      cancelAnimationFrame(frame);
      observer.disconnect();
      resizeObserver.disconnect();
      window.removeEventListener('scroll', onScroll);
      scene.traverse((object) => {
        object.geometry?.dispose?.();
        if (object.material) {
          const materials = Array.isArray(object.material) ? object.material : [object.material];
          materials.forEach((material) => material.dispose?.());
        }
      });
      environment.dispose();
      renderer.dispose();
    };
  }, []);

  const stages = [
    ['01', 'Individual components', 'Pipe sections, fittings and valves enter the scene.'],
    ['02', 'Align the system', 'Components move into their correct positions.'],
    ['03', 'Form connections', 'Fittings and joints resolve into a connected arrangement.'],
    ['04', 'A complete system', 'The assembly becomes a product-focused infrastructure visual.']
  ];
  return (
    <section ref={sectionRef} className="pipe-experience" aria-label="Scroll-driven plumbing system assembly">
      <div className="pipe-sticky">
        <div className="pipe-canvas-wrap">
          {supported ? <canvas ref={canvasRef} role="img" aria-label="Realistic steel and copper pipes, fittings and a valve assembling into a connected plumbing system as you scroll" /> : <img className="pipe-fallback" src="/images/valves-fittings.jpg" alt="Illustrative plumbing pipes and fittings" />}
          <div className="pipe-vignette" />
          <div className="pipe-copy container">
            <p className="eyebrow eyebrow-light">SYSTEMS, NOT JUST SUPPLIES</p>
            <h2>See how separate<br />components come together.</h2>
            <p>Scroll to assemble a plumbing system. The scene is an illustrative visualisation, not a depiction of confirmed inventory.</p>
          </div>
          <div className="pipe-stage-indicator" aria-live="polite"><span>{stages[stage][0]}</span><div><strong>{stages[stage][1]}</strong><small>{stages[stage][2]}</small></div></div>
          <div className="pipe-scroll-cue"><span /> SCROLL TO ASSEMBLE</div>
        </div>
      </div>
      <div className="pipe-stage-narrative container">
        {stages.map(([number, title, description], index) => <div key={number} className={index === stage ? 'active' : ''}><span>{number}</span><div><h3>{title}</h3><p>{description}</p></div></div>)}
      </div>
    </section>
  );
}
