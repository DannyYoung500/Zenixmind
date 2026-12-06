import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const read = (path: string) => readFileSync(fileURLToPath(new URL(path, import.meta.url)), 'utf8');

test('reels page uses a vertical immersive player with creator and action overlays', () => {
  const social = read('../src/pages/SocialPage.tsx');
  const reels = social.slice(social.indexOf('export function VideosPage()'), social.indexOf('export function SocialProfilePage()'));
  assert.match(reels, /aspect-\[9\s*\/\s*16\]/);
  assert.match(reels, /playsInline/);
  assert.match(reels, /aria-label="Like video"/);
  assert.match(reels, /aria-label="Open comments"/);
  assert.match(reels, /aria-label="Share video"/);
  assert.match(reels, /Follow/);
  assert.match(reels, /progress/);
  assert.match(reels, /Short videos shared by the community/);
});

test('reels page provides a mobile-first reels header and bottom navigation', () => {
  const social = read('../src/pages/SocialPage.tsx');
  const reels = social.slice(social.indexOf('export function VideosPage()'), social.indexOf('export function SocialProfilePage()'));
  assert.match(reels, />Reels</);
  assert.match(reels, /aria-label="Reels navigation"/);
  assert.match(reels, /to="\/social"/);
  assert.match(reels, /to="\/discover"/);
  assert.match(reels, /to="\/videos"/);
});

test('home landing presents real social destinations rather than AI-first messaging', () => {
  const home = read('../src/pages/HomePage.tsx');
  assert.match(home, /Watch Reels/);
  assert.match(home, /Explore the community/);
  assert.match(home, /Stories/);
  assert.match(home, /Creators/);
  assert.match(home, /to="\/videos"/);
  assert.match(home, /to="\/social"/);
});
