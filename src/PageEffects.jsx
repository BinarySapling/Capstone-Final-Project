import React, { Component, useEffect, useRef } from 'react';

export function scrollToSection(id, block = 'start') {
  document.getElementById(id)?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block });
}

export function OrbitLoader({ label = 'Getting UniRise ready', compact = false }) {
  return <div className={'orbit-loader ' + (compact ? 'compact' : '')} role="status"><div className="loader-orbits" aria-hidden="true"><i/><i/><span>✳</span></div><span>{label}<span aria-hidden="true">_</span></span><span className="loader-track" aria-hidden="true"/></div>;
}

export function PageEffects({ route }) {
  const progress = useRef(null);
  useEffect(() => {
    document.getElementById('boot-loader')?.remove();
    const frame = requestAnimationFrame(() => document.getElementById('main')?.focus({ preventScroll: true }));
    return () => cancelAnimationFrame(frame);
  }, [route]);
  useEffect(() => {
    const update = () => {
      const range = document.documentElement.scrollHeight - innerHeight;
      if (progress.current) progress.current.style.transform = `scaleX(${range > 0 ? scrollY / range : 0})`;
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => { window.removeEventListener('scroll', update); window.removeEventListener('resize', update); };
  }, []);
  return <div className="reading-progress" ref={progress} aria-hidden="true"/>;
}

export function usePageReveal(ref, dependency) {
  useEffect(() => {
    const elements = ref.current?.querySelectorAll('[data-reveal]');
    if (!elements || !('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.remove('reveal-pending'); observer.unobserve(entry.target); }
    }), { threshold: .08 });
    elements.forEach(element => { element.classList.add('reveal-pending'); observer.observe(element); });
    return () => { observer.disconnect(); elements.forEach(element => element.classList.remove('reveal-pending')); };
  }, [ref, dependency]);
}

export class AppBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { document.getElementById('boot-loader')?.remove(); }
  render() {
    if (this.state.failed) return <main id="main" className="recovery-screen"><span className="eyebrow">A SMALL DETOUR</span><h1>Let’s get you rising again.</h1><p>A page could not finish loading. Your browser’s saved demo activity is still here.</p><button className="btn primary" onClick={() => location.reload()}>Reload UniRise</button><a href="#/" onClick={() => this.setState({ failed: false })}>Return home</a></main>;
    return this.props.children;
  }
}
