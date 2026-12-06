import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeUsername, isValidUsername, validatePostText } from '../src/lib/social.ts';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const read = (path: string) => readFileSync(fileURLToPath(new URL(path, import.meta.url)), 'utf8');

test('username normalization creates safe lowercase handles', () => {
  assert.equal(normalizeUsername('  @Danny Young!  '), 'danny-young');
  assert.equal(normalizeUsername('A__B.C'), 'a__bc');
  assert.equal(normalizeUsername(''), '');
});

test('username validation enforces public handle constraints', () => {
  assert.equal(isValidUsername('danny_young'), true);
  assert.equal(isValidUsername('ab'), false);
  assert.equal(isValidUsername('two words'), false);
  assert.equal(isValidUsername('UpperCase'), false);
  assert.equal(isValidUsername('a'.repeat(25)), false);
});

test('post validation trims content and rejects empty or oversized posts', () => {
  assert.equal(validatePostText('  Hello ZenixMind  '), 'Hello ZenixMind');
  assert.throws(() => validatePostText('   '), /write something/i);
  assert.throws(() => validatePostText('x'.repeat(5001)), /5000/);
});

test('social foundation migration protects profiles, posts, follows, likes and replies with RLS', () => {
  const migration = read('../supabase/migrations/20261206200000_create_social_foundation.sql');
  for (const table of ['profiles', 'posts', 'follows', 'post_likes', 'post_comments', 'user_blocks', 'content_reports']) {
    assert.match(migration, new RegExp(`create table public\\.${table}\\b`));
    assert.match(migration, new RegExp(`alter table public\\.${table} enable row level security`));
  }
  assert.match(migration, /auth\.uid\(\)/);
  assert.match(migration, /create policy/i);
  assert.match(migration, /unique index profiles_username_lower_uidx/i);
  assert.match(migration, /prevent_self_follow/i);
  assert.match(migration, /prevent_self_block/i);
  assert.match(migration, /Users submit content reports/i);
  assert.match(migration, /blocked_id = posts\.author_id/i);
  assert.match(migration, /social_post_feed with \(security_invoker = true\)/i);
  assert.match(migration, /social-media/);
  assert.match(migration, /storage\.foldername\(name\)/);
});

test('social pages are public to browse while posting and interactions require authentication', () => {
  const app = read('../src/App.tsx');
  const social = read('../src/pages/SocialPage.tsx');
  const prompt = read('../api/_lib/zenix-system-prompt.ts');
  assert.match(app, /path="\/social" element=\{<SocialPage \/>\}/);
  assert.match(app, /path="\/videos" element=\{<VideosPage \/>\}/);
  assert.match(social, /export function VideosPage\(\)/);
  assert.match(social, /Short videos shared by the community/);
  assert.match(social, /new IntersectionObserver/);
  assert.match(social, /video\.play\(\)/);
  assert.match(social, /muted loop playsInline/);
  assert.match(social, /AutoPlaySocialVideo src/);
  assert.match(app, /path="\/u\/:username" element=\{<SocialProfilePage \/>\}/);
  assert.match(social, /if \(!user\).*Sign in/i);
  assert.match(social, /\.from\('posts'\)/);
  assert.match(social, /\.from\('post_likes'\)/);
  assert.match(social, /\.from\('follows'\)/);
  assert.match(social, /\.from\('post_comments'\)/);
  assert.match(social, /\.from\('user_blocks'\)/);
  assert.match(social, /\.from\('content_reports'\)/);
  assert.match(social, /Report post/);
  assert.match(social, /MAX_MEDIA_FILES = 4/);
  assert.match(social, /MAX_MEDIA_BYTES = 25 \* 1024 \* 1024/);
  assert.match(social, /\.storage\.from\('social-media'\)/);
  assert.match(prompt, /public Community social feed/i);
  assert.match(prompt, /Do not claim that direct messages, Stories, reposts/);
});

test('AI workspace remains available alongside social routes', () => {
  const app = read('../src/App.tsx');
  assert.match(app, /path="\/assistant"/);
  assert.match(app, /path="\/assistant\/voice"/);
  assert.match(app, /path="\/social"/);
  assert.match(read('../src/components/workspace-shell.tsx'), /label: 'Community'/);
});

test('Zexilla authentication forms use accessible mobile-friendly autofill semantics', () => {
  const auth = read('../src/pages/LoginPage.tsx');
  assert.match(auth, /htmlFor="login-email"/);
  assert.match(auth, /id="login-email"/);
  assert.match(auth, /autoComplete="email"/);
  assert.match(auth, /current-password/);
  assert.match(auth, /new-password/);
  assert.match(auth, /autoComplete="name"/);
  assert.match(auth, /min-h-\[48px\]/);
  assert.match(auth, /Show password/);
});

test('Zexilla is the social-first product identity while AI remains available', () => {
  const home = read('../src/pages/HomePage.tsx');
  const social = read('../src/pages/SocialPage.tsx');
  const app = read('../src/App.tsx');
  const manifest = read('../public/manifest.webmanifest');
  assert.match(home, /Zexilla/);
  assert.match(home, /Navigate to="\/social"/);
  assert.match(home, /to="\/videos"/);
  assert.match(home, /share everyday moments/);
  assert.match(home, /Professional network/);
  assert.match(home, /Discover videos/);
  assert.match(home, /Discover people/);
  assert.match(home, /Create your free account/);
  assert.match(home, /aria-label="Mobile navigation"/);
  assert.match(home, /aria-label="Mobile navigation"/);
  assert.match(home, /overflow-x-auto/);
  assert.match(social, /Zexilla/);
  assert.match(social, /aria-hidden="true" className="h-28 bg-\[radial-gradient/);
  assert.match(app, /path="\/assistant"/);
  assert.match(manifest, /"name": "Zexilla"/);
  const document = read('../index.html');
  assert.match(document, /<title>Zexilla \| Connect\. Share\. Grow\.<\/title>/);
  assert.match(document, /property="og:description" content="Connect with friends, share moments, discover videos and build your professional network on Zexilla\."/);
  assert.match(document, /name="twitter:description" content="Connect with friends, share moments, discover videos and build your professional network on Zexilla\."/);
  assert.match(document, /property="og:url" content="https:\/\/zexilla\.vercel\.app"/);
});


test('public product pages use Zexilla social-network positioning consistently', () => {
  const pricing = read('../src/pages/PricingPage.tsx');
  const status = read('../src/pages/StatusPage.tsx');
  const home = read('../src/pages/HomePage.tsx');
  const app = read('../src/App.tsx');
  const discover = read('../src/pages/DiscoverPage.tsx');
  assert.match(pricing, /Zexilla/);
  assert.doesNotMatch(pricing, /ZenixMind|AI Models|Free Workspace/);
  assert.match(pricing, /Community/);
  assert.match(status, /Zexilla/);
  assert.doesNotMatch(status, /ZenixMind Status/);
  assert.match(home, /Discover people/);
  assert.match(home, /Build your presence/);
  assert.ok(app.includes('path="/discover" element={<DiscoverPage />}'));
  assert.ok(discover.includes('Search names or usernames'));
  assert.ok(discover.includes("from('profiles')"));
});
