import React, { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { OrbitLoader } from './PageEffects';

const descriptions = { core: 'Glowing mint energy core inside violet orbital rings', network: 'Connected constellation of violet and mint builder nodes', trophy: 'Floating violet trophy surrounded by mint satellites', cube: 'Layered wireframe code cube with an orbiting mint particle' };

// All objects use local geometry. Three.js loads only when the scene enters view.
export default function TechObject({ variant = 'core', className = '' }) {
  const host = useRef(null);
  const motion = useRef(matchMedia('(prefers-reduced-motion: reduce)').matches);
  const redraw = useRef(() => {});
  const [paused, setPaused] = useState(motion.current);
  const [status, setStatus] = useState('loading');
  useEffect(() => {
    const container = host.current;
    let disposed = false, initialized = false, cleanup = () => {};
    const initialize = async () => {
      if (initialized || disposed) return;
      initialized = true;
      try {
        const T = await import('three');
        if (disposed) return;
        const renderer = new T.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
        renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
        renderer.setClearColor(0x060912, 0);
        renderer.domElement.setAttribute('aria-hidden', 'true');
        container.appendChild(renderer.domElement);
        const scene = new T.Scene();
        const camera = new T.PerspectiveCamera(36, 1, .1, 40);
        camera.position.set(0, .5, 7.8);
        const world = new T.Group(); scene.add(world);
        scene.add(new T.AmbientLight(0xcdb6ff, 2.2));
        const key = new T.DirectionalLight(0xffffff, 4); key.position.set(3, 4, 4); scene.add(key);
        const rim = new T.PointLight(0x79fbb4, 28, 15); rim.position.set(-2, -1, 3); scene.add(rim);
        const geometries = new Set(), materials = new Set();
        const mat = (color, extra = {}) => { const material = new T.MeshStandardMaterial({ color, roughness: .25, metalness: .5, ...extra }); materials.add(material); return material; };
        const violet = mat('#9c72ed'), dark = mat('#302050'), mint = mat('#79fbb4', { emissive: '#54db9b', emissiveIntensity: .6 });
        const add = (geometry, material, parent = world, position = [0, 0, 0]) => { geometries.add(geometry); const mesh = new T.Mesh(geometry, material); mesh.position.set(...position); parent.add(mesh); return mesh; };
        let frame = 0, active = true, last = 0, elapsed = 0;
        const pointer = { x: 0, y: 0 };
        const orbiters = [];
        const render = () => { if (!disposed) renderer.render(scene, camera); };
        const stop = () => { cancelAnimationFrame(frame); frame = 0; last = 0; };
        cleanup = () => {
          stop(); geometries.forEach(value => value.dispose()); materials.forEach(value => value.dispose());
          renderer.dispose(); renderer.domElement.remove();
        };
        if (variant === 'network') {
          const nodes = [[0, 0, 0], [-1.45, .8, .1], [1.45, .8, -.2], [-1.1, -1.15, .1], [1.2, -1, .5], [.1, 1.6, -.4]];
          nodes.forEach((position, index) => add(new T.IcosahedronGeometry(index ? .22 : .58, 1), index ? violet : mint, world, position));
          nodes.slice(1).forEach(position => {
            const end = new T.Vector3(...position), geometry = new T.CylinderGeometry(.016, .016, end.length(), 6);
            const beam = add(geometry, dark); beam.position.copy(end.clone().multiplyScalar(.5)); beam.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), end.normalize());
          });
        } else if (variant === 'trophy') {
          add(new T.CylinderGeometry(.84, .36, 1.05, 32, 1, true), violet, world, [0, .45, 0]);
          add(new T.CylinderGeometry(.12, .15, .8, 16), mint, world, [0, -.5, 0]);
          add(new T.CylinderGeometry(.63, .73, .18, 32), dark, world, [0, -.98, 0]);
          [-1, 1].forEach(side => { const handle = add(new T.TorusGeometry(.48, .07, 8, 32, Math.PI * 1.4), mint, world, [side * .74, .5, 0]); handle.rotation.z = side < 0 ? Math.PI * .3 : Math.PI * 1.3; });
        } else if (variant === 'cube') {
          const wire = mat('#ab8aff', { wireframe: true, emissive: '#674095', emissiveIntensity: .35 });
          const outer = add(new T.BoxGeometry(1.9, 1.9, 1.9), wire); outer.rotation.set(.4, .5, .2);
          const inner = add(new T.OctahedronGeometry(.72), mint); inner.rotation.z = .3;
        } else {
          add(new T.IcosahedronGeometry(.65, 1), mint);
          const knot = add(new T.TorusKnotGeometry(1.05, .18, 100, 12, 2, 3), violet); knot.rotation.x = .4;
        }
        [0, 1].forEach(index => {
          const ring = add(new T.TorusGeometry(1.9 + index * .23, .013, 6, 96), index ? dark : violet);
          ring.rotation.set(.8 + index * .6, .4, index * .7);
        });
        for (let index = 0; index < 5; index++) orbiters.push(add(new T.OctahedronGeometry(index ? .08 : .16), index % 2 ? violet : mint));
        const resize = () => { const { clientWidth: width, clientHeight: height } = container; if (!width || !height) return; renderer.setSize(width, height, false); camera.aspect = width / height; camera.updateProjectionMatrix(); render(); };
        const tick = now => {
          frame = 0;
          if (disposed || document.hidden || !active || motion.current) return;
          if (!last || now - last >= 32) {
            elapsed += last ? Math.min((now - last) / 1000, .08) : 0; last = now;
            world.rotation.y = Math.sin(elapsed * .3) * .35 + pointer.x * .25;
            world.rotation.x = Math.sin(elapsed * .2) * .07 + pointer.y * .12;
            world.position.y = Math.sin(elapsed * .8) * .1;
            orbiters.forEach((mesh, index) => { const angle = elapsed * .45 + index * Math.PI * .4; mesh.position.set(Math.cos(angle) * 2.05, Math.sin(angle) * 1.35, Math.sin(angle + index) * .8); });
            render();
          }
          frame = requestAnimationFrame(tick);
        };
        const resume = () => { stop(); render(); if (active && !document.hidden && !motion.current) frame = requestAnimationFrame(tick); };
        const move = event => { const rect = container.getBoundingClientRect(); pointer.x = (event.clientX - rect.left) / rect.width - .5; pointer.y = (event.clientY - rect.top) / rect.height - .5; };
        const leave = () => { pointer.x = 0; pointer.y = 0; };
        const preference = matchMedia('(prefers-reduced-motion: reduce)');
        const onPreference = event => { motion.current = event.matches; setPaused(event.matches); resume(); };
        const onLost = event => { event.preventDefault(); cleanup(); cleanup = () => {}; if (!disposed) setStatus('fallback'); };
        const resizeObserver = new ResizeObserver(resize); resizeObserver.observe(container);
        const visibility = new IntersectionObserver(([entry]) => { active = entry.isIntersecting; resume(); }); visibility.observe(container);
        container.addEventListener('pointermove', move); container.addEventListener('pointerleave', leave);
        renderer.domElement.addEventListener('webglcontextlost', onLost);
        document.addEventListener('visibilitychange', resume); preference.addEventListener('change', onPreference);
        const release = cleanup;
        cleanup = () => {
          resizeObserver.disconnect(); visibility.disconnect();
          document.removeEventListener('visibilitychange', resume); preference.removeEventListener('change', onPreference);
          container.removeEventListener('pointermove', move); container.removeEventListener('pointerleave', leave);
          renderer.domElement.removeEventListener('webglcontextlost', onLost); release();
        };
        redraw.current = resume;
        // Give paused scenes the same complete composition as animated ones.
        orbiters.forEach((mesh, index) => mesh.position.set(Math.cos(index * 1.3) * 2, Math.sin(index * 1.3) * 1.4, 0));
        resize(); resume(); setStatus('ready');
      } catch { cleanup(); cleanup = () => {}; if (!disposed) setStatus('fallback'); }
    };
    const observer = new IntersectionObserver(entries => { if (entries.some(entry => entry.isIntersecting)) { observer.disconnect(); initialize(); } }, { rootMargin: '100px' });
    observer.observe(container);
    return () => { disposed = true; observer.disconnect(); redraw.current = () => {}; cleanup(); };
  }, [variant]);
  return <div className={'tech-object ' + className} data-scene-state={status}>
    <div ref={host} className="tech-canvas" role="img" aria-label={'3D ' + descriptions[variant]}/>
    {status === 'loading' && <OrbitLoader compact label="Assembling the orbit"/>}
    {status === 'fallback' && <div className="tech-fallback" role="img" aria-label={descriptions[variant]}><i/><i/><span>{variant === 'trophy' ? '♜' : variant === 'cube' ? '⌘' : '✳'}</span></div>}
    {status === 'ready' && <button className="scene-motion-toggle" aria-pressed={paused} onClick={() => { motion.current = !motion.current; setPaused(motion.current); redraw.current(); }}>{paused ? <Play size={13}/> : <Pause size={13}/>} {paused ? 'Resume motion' : 'Pause motion'}</button>}
    <span className="object-caption" aria-hidden="true">{variant === 'network' ? 'BETTER, CONNECTED.' : variant === 'trophy' ? 'BUILT TO STAND OUT.' : variant === 'cube' ? 'A LITTLE CURIOUS CODE.' : 'IDEAS IN MOTION.'}</span>
  </div>;
}
