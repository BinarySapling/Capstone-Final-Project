import React, { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';

// The geometry is built locally; there are no remote models or texture requests.
export default function CodingScene() {
  const host = useRef(null);
  const pausedRef = useRef(matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [paused, setPaused] = useState(pausedRef.current);
  const [status, setStatus] = useState('loading');

  useEffect(() => {
    const container = host.current;
    let disposed = false;
    let teardown = () => {};

    async function initialize() {
      try {
        const [T, { RoundedBoxGeometry }] = await Promise.all([
          import('three'),
          import('three/addons/geometries/RoundedBoxGeometry.js'),
        ]);
        if (disposed) return;

        const renderer = new T.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
        renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
        renderer.setClearColor(0x060912, 0);
        renderer.outputColorSpace = T.SRGBColorSpace;
        renderer.toneMapping = T.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.35;
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = T.PCFShadowMap;
        renderer.domElement.setAttribute('aria-hidden', 'true');
        renderer.domElement.addEventListener('webglcontextlost', onContextLost);
        container.appendChild(renderer.domElement);

        const scene = new T.Scene();
        const camera = new T.PerspectiveCamera(35, 1, 0.1, 50);
        camera.position.set(-3.8, 3.2, 6.8);
        camera.lookAt(0, 1.3, 0);
        const world = new T.Group();
        scene.add(world);
        const textures = [];
        teardown = () => {
          const geometries = new Set(), materials = new Set();
          scene.traverse(object => {
            if (object.geometry) geometries.add(object.geometry);
            if (object.material) (Array.isArray(object.material) ? object.material : [object.material]).forEach(m => materials.add(m));
            object.shadow?.map?.dispose();
          });
          geometries.forEach(g => g.dispose()); materials.forEach(m => m.dispose()); textures.forEach(t => t.dispose());
          renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
          renderer.dispose(); renderer.domElement.remove();
        };
        const material = (color, options = {}) => new T.MeshStandardMaterial({ color, roughness: 0.38, metalness: 0.12, ...options });
        const purple = material('#7653c9');
        const lavender = material('#ba95ed');
        const deep = material('#191b32', { roughness: 0.48 });
        const dark = material('#121523');
        const skin = material('#cf9276', { roughness: 0.7 });
        const hair = material('#211d2d', { roughness: 0.8 });
        const mint = material('#79fbb4', { emissive: '#47dc96', emissiveIntensity: 0.75 });
        const white = material('#e5e5f3');

        function mesh(geometry, mat, parent = world, position = [0, 0, 0]) {
          const object = new T.Mesh(geometry, mat);
          object.position.set(...position);
          object.castShadow = true;
          object.receiveShadow = true;
          parent.add(object);
          return object;
        }
        function box(size, position, mat, parent = world, radius = 0.05) {
          return mesh(new RoundedBoxGeometry(...size, 2, radius), mat, parent, position);
        }
        function sphere(size, position, mat, parent = world) {
          const object = mesh(new T.SphereGeometry(1, 24, 16), mat, parent, position);
          object.scale.set(...size);
          return object;
        }
        function limb(start, end, radius, mat, parent) {
          const a = new T.Vector3(...start), b = new T.Vector3(...end);
          const object = mesh(new T.CapsuleGeometry(radius, Math.max(0.001, a.distanceTo(b) - radius * 2), 5, 12), mat, parent);
          object.position.copy(a.clone().add(b).multiplyScalar(0.5));
          object.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), b.sub(a).normalize());
          return object;
        }
        function texture(draw, width = 512, height = 384) {
          const canvas = document.createElement('canvas');
          canvas.width = width; canvas.height = height;
          draw(canvas.getContext('2d'), width, height);
          const result = new T.CanvasTexture(canvas);
          result.colorSpace = T.SRGBColorSpace;
          textures.push(result);
          return result;
        }

        scene.add(new T.HemisphereLight('#d5d6ff', '#302047', 2.1));
        const key = new T.DirectionalLight('#e8dcff', 4.5);
        key.position.set(-3, 6, 5);
        key.castShadow = true;
        key.shadow.mapSize.set(1024, 1024);
        key.shadow.camera.left = -4; key.shadow.camera.right = 4;
        key.shadow.camera.top = 4; key.shadow.camera.bottom = -4;
        key.shadow.normalBias = 0.04;
        scene.add(key);
        const rim = new T.PointLight('#a66aff', 16, 8, 2);
        rim.position.set(2, 3, -2); scene.add(rim);
        const greenLight = new T.PointLight('#79fbb4', 6, 5, 2);
        greenLight.position.set(-1, 2, 3); scene.add(greenLight);

        // A floating circular maker's island, grounded by a violet light ring.
        mesh(new T.CylinderGeometry(2.02, 2.08, 0.16, 72), dark, world, [0, -0.1, 0]);
        const baseRing = mesh(new T.TorusGeometry(2.04, 0.018, 8, 96), lavender, world, [0, -0.06, 0]);
        baseRing.rotation.x = Math.PI / 2;
        const floor = mesh(new T.CircleGeometry(1.98, 72), material('#272139', { roughness: 0.9 }), world, [0, -0.009, 0]);
        floor.rotation.x = -Math.PI / 2;
        floor.castShadow = false;

        // Desk, drawers, tiny plant, mug, and a real illuminated laptop display.
        box([2.25, 0.13, 1.04], [0.1, 1.03, 0.37], lavender, world, 0.055);
        for (const x of [-0.83, 1.03]) {
          box([0.09, 0.98, 0.09], [x, 0.5, 0.02], deep, world, 0.02);
          box([0.09, 0.98, 0.09], [x, 0.5, 0.76], deep, world, 0.02);
        }
        box([1.8, 0.035, 0.035], [0.1, 0.97, 0.86], mint, world, 0.01);
        const laptop = new T.Group();
        laptop.position.set(0.13, 1.12, 0.4);
        laptop.rotation.y = -0.85;
        world.add(laptop);
        box([0.88, 0.045, 0.63], [0, 0, 0], deep, laptop, 0.025);
        const screen = new T.Group();
        screen.position.set(0, 0.035, -0.28);
        screen.rotation.x = -0.18;
        laptop.add(screen);
        box([0.9, 0.61, 0.045], [0, 0.29, 0], deep, screen, 0.025);
        const codeTexture = texture((ctx, w, h) => {
          ctx.fillStyle = '#0b1420'; ctx.fillRect(0, 0, w, h);
          ctx.fillStyle = '#172333'; ctx.fillRect(0, 0, w, 38);
          ['#ab8aff', '#79fbb4', '#e1b5a1'].forEach((color, i) => { ctx.fillStyle = color; ctx.beginPath(); ctx.arc(22 + i * 19, 19, 5, 0, Math.PI * 2); ctx.fill(); });
          ctx.font = '19px monospace';
          const lines = [['#ab8aff', 'const nextBigThing = {'], ['#c3c8d8', '  idea: "what if?",'], ['#79fbb4', '  team: findYourPeople(),'], ['#c3c8d8', '  coffee: true,'], ['#ab8aff', '};'], ['#79fbb4', 'build(nextBigThing);']];
          lines.forEach(([color, text], i) => { ctx.fillStyle = '#506075'; ctx.fillText(String(i + 1), 18, 86 + i * 40); ctx.fillStyle = color; ctx.fillText(text, 52, 86 + i * 40); });
          ctx.fillStyle = '#79fbb4'; ctx.fillRect(51, 325, 12, 22);
        });
        const display = mesh(new T.PlaneGeometry(0.81, 0.51), new T.MeshBasicMaterial({ map: codeTexture }), screen, [0, 0.29, 0.026]);
        display.castShadow = false;
        const keyboardKey = material('#55596f');
        for (let row = 0; row < 4; row++) for (let col = 0; col < 9; col++) {
          box([0.06, 0.008, 0.05], [-0.31 + col * 0.076, 0.027, -0.18 + row * 0.069], row === 0 ? lavender : keyboardKey, laptop, 0.007);
        }
        box([0.23, 0.008, 0.1], [0, 0.027, 0.2], material('#44475d'), laptop, 0.015);
        mesh(new T.CylinderGeometry(0.095, 0.075, 0.17, 24), mint, world, [0.95, 1.18, 0.34]);
        mesh(new T.TorusGeometry(0.066, 0.021, 8, 20), mint, world, [1.045, 1.2, 0.34]);
        mesh(new T.CylinderGeometry(0.074, 0.074, 0.006, 24), material('#2b1c24'), world, [0.95, 1.269, 0.34]);
        mesh(new T.CylinderGeometry(0.11, 0.08, 0.16, 16), deep, world, [0.99, 1.18, -0.02]);
        for (let i = 0; i < 5; i++) {
          const leaf = sphere([0.045, 0.14, 0.025], [0.99 + Math.sin(i * 1.5) * 0.06, 1.35, -0.02 + Math.cos(i * 1.5) * 0.05], mint);
          leaf.rotation.z = (i - 2) * 0.28;
        }

        // A stylized seated student, assembled from rounded geometry.
        const coder = new T.Group();
        coder.position.set(-0.78, 0, -0.38);
        coder.rotation.y = 0.35;
        world.add(coder);
        box([0.73, 0.15, 0.65], [0, 0.65, 0], deep, coder, 0.08);
        box([0.69, 0.79, 0.14], [0, 1.12, -0.3], purple, coder, 0.1);
        limb([0, 0.1, 0], [0, 0.59, 0], 0.05, deep, coder);
        for (let i = 0; i < 5; i++) {
          const angle = i * Math.PI * 2 / 5;
          limb([0, 0.12, 0], [Math.cos(angle) * 0.47, 0.07, Math.sin(angle) * 0.47], 0.035, deep, coder);
          sphere([0.055, 0.055, 0.055], [Math.cos(angle) * 0.47, 0.055, Math.sin(angle) * 0.47], lavender, coder);
        }
        for (const x of [-0.18, 0.18]) {
          limb([x, 0.76, 0.02], [x, 0.65, 0.45], 0.12, dark, coder);
          limb([x, 0.65, 0.45], [x, 0.2, 0.51], 0.09, dark, coder);
          box([0.23, 0.14, 0.36], [x, 0.12, 0.62], white, coder, 0.055);
          box([0.24, 0.035, 0.37], [x, 0.065, 0.62], mint, coder, 0.015);
        }
        mesh(new T.CapsuleGeometry(0.28, 0.35, 7, 20), purple, coder, [0, 1.2, -0.015]);
        sphere([0.27, 0.18, 0.24], [0, 1.57, -0.08], lavender, coder);
        const head = new T.Group();
        head.position.set(0, 1.89, 0.025);
        head.rotation.x = 0.13;
        coder.add(head);
        sphere([0.25, 0.29, 0.25], [0, 0, 0], skin, head);
        mesh(new T.SphereGeometry(0.265, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.56), hair, head, [0, 0.08, -0.015]);
        for (let i = 0; i < 6; i++) sphere([0.09, 0.08, 0.085], [-0.18 + i * 0.066, 0.19 + Math.sin(i) * 0.03, 0.13], hair, head);
        const band = mesh(new T.TorusGeometry(0.28, 0.035, 8, 32, Math.PI), deep, head, [0, 0.015, 0]);
        band.rotation.z = 0;
        for (const x of [-0.27, 0.27]) {
          sphere([0.06, 0.105, 0.09], [x, 0.015, 0], deep, head);
          sphere([0.016, 0.07, 0.065], [x * 1.18, 0.015, 0], mint, head);
        }
        for (const x of [-0.085, 0.085]) {
          mesh(new T.TorusGeometry(0.066, 0.009, 6, 20), deep, head, [x, 0.025, 0.231]);
          sphere([0.012, 0.021, 0.01], [x, 0.02, 0.25], hair, head);
        }
        box([0.05, 0.012, 0.01], [0, 0.025, 0.247], deep, head, 0.003);
        sphere([0.035, 0.04, 0.04], [0, -0.04, 0.255], skin, head);
        const hands = [];
        for (const side of [-1, 1]) {
          const shoulder = [side * 0.28, 1.42, 0];
          const elbow = [side * 0.35, 1.14, 0.24];
          const wrist = [side * 0.16 + 0.17, 1.12, 0.59];
          limb(shoulder, elbow, 0.095, purple, coder);
          limb(elbow, wrist, 0.085, purple, coder);
          hands.push(sphere([0.075, 0.045, 0.09], [wrist[0], 1.12, 0.66], skin, coder));
        }
        // Hoodie drawstrings and a tiny mint makers' badge.
        for (const x of [-0.055, 0.055]) limb([x, 1.48, 0.23], [x, 1.28, 0.265], 0.009, white, coder);
        box([0.09, 0.09, 0.018], [-0.16, 1.29, 0.249], mint, coder, 0.02);

        const floating = [];
        function card(symbol, position, color, angle) {
          const group = new T.Group(); group.position.set(...position); group.rotation.set(0.05, angle, -0.1);
          world.add(group);
          box([0.7, 0.68, 0.12], [0, 0, 0], material('#29213f', { metalness: 0.25 }), group, 0.1);
          const map = texture((ctx, w, h) => {
            ctx.clearRect(0, 0, w, h); ctx.fillStyle = color;
            ctx.font = 'bold 140px monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(symbol, w / 2, h / 2);
          }, 256, 256);
          mesh(new T.PlaneGeometry(0.57, 0.57), new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false }), group, [0, 0, 0.066]);
          floating.push({ group, y: position[1], phase: floating.length * 2 });
        }
        card('</>', [-1.47, 2.52, 0], '#79fbb4', -0.2);
        card('{ }', [1.22, 2.33, -0.2], '#bd9aff', -0.5);
        card('✳', [1.6, 1.31, 0.83], '#79fbb4', -0.3);
        const orbit = mesh(new T.TorusGeometry(2.22, 0.009, 6, 120), material('#8f67d4', { emissive: '#573989', emissiveIntensity: 0.7 }), world, [0, 1.3, 0]);
        orbit.rotation.set(Math.PI / 2.8, 0.2, -0.25);
        const satellite = sphere([0.055, 0.055, 0.055], [0, 0, 0], mint);

        let frame = 0, previousTime = 0, time = 0, inView = true;
        const pointer = { x: 0, y: 0 };
        function resize() {
          const width = container.clientWidth, height = container.clientHeight;
          if (!width || !height) return;
          renderer.setSize(width, height, false);
          camera.aspect = width / height;
          camera.updateProjectionMatrix();
          render();
        }
        function render() { renderer.render(scene, camera); }
        function tick(now) {
          frame = requestAnimationFrame(tick);
          const delta = previousTime ? Math.min((now - previousTime) / 1000, 0.05) : 0;
          previousTime = now;
          if (document.hidden || !inView || pausedRef.current) return;
          time += delta;
          world.rotation.y += ((pointer.x * 0.13 + Math.sin(time * 0.25) * 0.035) - world.rotation.y) * 0.035;
          world.rotation.x += (pointer.y * 0.025 - world.rotation.x) * 0.035;
          world.position.y = Math.sin(time * 0.8) * 0.025;
          floating.forEach(({ group, y, phase }) => { group.position.y = y + Math.sin(time * 0.9 + phase) * 0.1; group.rotation.z = -0.1 + Math.sin(time * 0.65 + phase) * 0.07; });
          hands.forEach((hand, index) => { hand.position.y = 1.12 + Math.max(0, Math.sin(time * 8 + index * Math.PI)) * 0.018; });
          head.rotation.z = Math.sin(time * 0.7) * 0.025;
          satellite.position.set(Math.cos(time * 0.5) * 2.2, 1.3 + Math.sin(time * 0.5) * 0.7, Math.sin(time * 0.5) * 1.8);
          render();
        }
        function move(event) { const rect = container.getBoundingClientRect(); pointer.x = (event.clientX - rect.left) / rect.width - 0.5; pointer.y = (event.clientY - rect.top) / rect.height - 0.5; }
        function leave() { pointer.x = 0; pointer.y = 0; }
        function onContextLost(event) { event.preventDefault(); teardown(); if (!disposed) setStatus('fallback'); }
        const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
        function motionPreference(event) { pausedRef.current = event.matches; setPaused(event.matches); }
        reducedMotion.addEventListener('change', motionPreference);
        const observer = new ResizeObserver(resize); observer.observe(container);
        const visibility = new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; previousTime = 0; }); visibility.observe(container);
        container.addEventListener('pointermove', move); container.addEventListener('pointerleave', leave);
        resize(); tick(0); setStatus('ready');
        const releaseResources = teardown;
        teardown = () => {
          cancelAnimationFrame(frame); observer.disconnect(); visibility.disconnect();
          reducedMotion.removeEventListener('change', motionPreference);
          container.removeEventListener('pointermove', move); container.removeEventListener('pointerleave', leave);
          releaseResources();
        };
      } catch {
        teardown();
        teardown = () => {};
        if (!disposed) setStatus('fallback');
      }
    }
    initialize();
    return () => { disposed = true; teardown(); };
  }, []);

  return <div className={'coding-scene ' + status}>
    <div className="coding-canvas" ref={host} role="img" aria-label="Animated 3D student in a violet hoodie coding at a laptop, surrounded by orbiting code symbols" />
    {status === 'fallback' && <img className="scene-fallback" src="/images/orbit-hero.png" alt="Floating violet code tiles and a glowing mint lightning bolt" />}
    {status === 'loading' && <span className="scene-loading" role="status">Setting up the creative space<span>✳</span></span>}
    {status === 'ready' && <><div className="scene-caption"><span className="live-dot"/>IN THE ZONE. OUT OF THE ORDINARY.</div><button className="scene-motion-toggle" aria-label={paused ? 'Resume scene animation' : 'Pause scene animation'} aria-pressed={paused} onClick={() => { pausedRef.current = !pausedRef.current; setPaused(pausedRef.current); }}>{paused ? <Play size={13}/> : <Pause size={13}/>}<span>{paused ? 'Resume motion' : 'Pause motion'}</span></button></>}
  </div>;
}
