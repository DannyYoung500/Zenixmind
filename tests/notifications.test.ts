import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const read = (path: string) => readFileSync(fileURLToPath(new URL(path, import.meta.url)), 'utf8');

test('notifications inbox is protected and uses the per-user notifications table', () => {
  const app = read('../src/App.tsx');
  const page = read('../src/pages/NotificationsPage.tsx');
  assert.match(app, /path="\\/notifications"/);
  assert.match(page, /from\\('notifications'\\)/);
  assert.match(page, /eq\\('recipient_id', user\\.id\\)/);
  assert.match(page, /read_at/);
  assert.match(page, /Mark all as read/);
  assert.match(page, /role="alert"/);
  assert.match(page, /No notifications yet/);
});

test('social navigation exposes the notifications inbox on desktop and mobile', () => {
  const social = read('../src/pages/SocialPage.tsx');
  assert.match(social, /to="\\/notifications"/);
  assert.match(social, /Notifications/);
});
