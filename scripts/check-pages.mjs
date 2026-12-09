import assert from 'node:assert/strict';
import { createServer } from 'vite';
import React from 'react';
import { renderToString } from 'react-dom/server';

// Static rendering catches route/component contract failures without requiring a
// browser or GPU. Browser interaction and responsive checks remain separate.
globalThis.matchMedia = () => ({ matches: true });
globalThis.location = { hash: '#/events' };
const stored = new Map();
globalThis.localStorage = { getItem: key => stored.get(key) ?? null, setItem: (key, value) => stored.set(key, value) };
const server = await createServer({ server: { middlewareMode: true }, appType: 'custom' });
try {
  const { default: PublicPages } = await server.ssrLoadModule('/src/PublicPages.jsx');
  const { AppBoundary, OrbitLoader } = await server.ssrLoadModule('/src/PageEffects.jsx');
  const event = { id: 1, title: 'Campus Test Build', subtitle: 'A small idea.', category: 'Web & App', description: 'An illustrative build.', scope: 'Within LPU', club: 'Campus Club', date: '2026-12-20', place: 'Campus', prize: '₹10,000', duration: '24 hours', team: '2–4', tag: 'Registration open' };
  const Card = ({ event }) => React.createElement('article', null, event.title);
  const cases = [
    ['/events', 'Campus Test Build'], ['/events/1', 'Your event at a glance.'],
    ['/community', 'The Midnight Merge'], ['/resources', 'Your first hackathon, decoded.'],
    ['/resources/first-hackathon', 'Find a problem worth a weekend'],
    ['/resources/build-a-prototype', 'Build one vertical slice'],
    ['/resources/pitch-your-project', 'Show the useful moment'],
    ['/resources/find-your-team', 'Say what you bring'],
    ['/resources/design-for-everyone', 'Try the keyboard'],
    ['/resources/open-source-basics', 'Read before changing'],
    ['/leaderboard', 'Campus Compass'], ['/about', 'Is this an official LPU platform?'],
    ['/contact', 'Preview submission'], ['/missing', '404'],
    ['/events/999', '404'], ['/resources/missing', '404']
  ];
  for (const [route, expected] of cases) {
    location.hash = '#' + route;
    const html = renderToString(React.createElement(PublicPages, { route, events: [event], saved: [], registered: [], Card, go() {}, save() {}, setToast() {}, setModal() {} }));
    assert.ok(html.includes(expected), route + ': expected page content missing');
    assert.equal((html.match(/id="main"/g) || []).length, 1, route + ': exactly one main landmark required');
    assert.ok(html.includes('Main navigation'), route + ': navigation missing');
    assert.ok(!html.includes('undefined'), route + ': undefined value rendered');
  }
  stored.set('ho-crews-v1', '{invalid json');
  stored.set('ho-resources-v1', '{"unexpected":"object"}');
  for (const route of ['/community', '/resources']) {
    assert.doesNotThrow(() => renderToString(React.createElement(PublicPages, { route, events: [], saved: [], registered: [], Card })));
  }
  assert.ok(renderToString(React.createElement(OrbitLoader)).includes('role="status"'));
  assert.ok(renderToString(React.createElement(AppBoundary, null, React.createElement('span', null, 'ok'))).includes('ok'));
  console.log(`Passed ${cases.length} route renders, malformed-storage checks, and loading/boundary checks.`);
} finally { await server.close(); }
