import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const read = (path: string) => readFileSync(fileURLToPath(new URL(path, import.meta.url)), 'utf8');

test('public home hero uses a real community photo with accessible text', () => {
  const home = read('../src/pages/HomePage.tsx');
  assert.match(home, /pexels-photo-36729918\.jpeg/);
  assert.match(home, /alt="Zexilla community friends sharing a moment together"/);
  assert.match(home, /loading="eager"/);
});

test('videos discovery page has a visual introduction and preserves the real community video feed', () => {
  const social = read('../src/pages/SocialPage.tsx');
  assert.match(social, /Discover videos from your community/);
  assert.match(social, /pexels-photo-36729918\.jpeg/);
  assert.match(social, /export function VideosPage\(\)/);
  assert.match(social, /from\('social_post_feed'\)/);
  assert.match(social, /AutoPlaySocialVideo src/);
  assert.match(social, /Short videos shared by the community/);
});
