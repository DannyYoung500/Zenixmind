import type { VercelRequest, VercelResponse } from '@vercel/node';

export function handleStatusRequest(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });
  const checks: Array<{ name: string; ok: boolean; detail?: string; required?: boolean }> = [];
  checks.push({ name: 'api', ok: true, detail: 'status endpoint' });
  checks.push({ name: 'service', ok: true, detail: 'ZenixMind' });
  checks.push({ name: 'groq', ok: Boolean(process.env.GROQ_API_KEY?.trim()), detail: process.env.GROQ_API_KEY?.trim() ? 'configured' : 'GROQ_API_KEY missing' });
  checks.push({ name: 'image_generation', ok: true, detail: process.env.POLLINATIONS_API_KEY?.trim() ? 'Pollinations configured' : 'Optional: add POLLINATIONS_API_KEY to enable image generation' });
  checks.push({
    name: 'supabase',
    ok: Boolean(process.env.VITE_SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL),
    detail: 'url configured'
  });
  checks.push({
    name: 'service_role',
    ok: Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY),
    detail: process.env.SUPABASE_SERVICE_ROLE_KEY ? 'configured' : 'SUPABASE_SERVICE_ROLE_KEY missing'
  });
  const githubOAuthReady = Boolean(
    process.env.GITHUB_OAUTH_CLIENT_ID?.trim() &&
    process.env.GITHUB_OAUTH_CLIENT_SECRET?.trim() &&
    process.env.INTEGRATION_TOKEN_ENCRYPTION_KEY?.trim() &&
    process.env.INTEGRATION_TOKEN_ENCRYPTION_KEY.length >= 32
  );
  checks.push({
    name: 'github_oauth',
    ok: githubOAuthReady,
    required: false,
    detail: githubOAuthReady
      ? 'GitHub OAuth configured'
      : 'Optional: configure GITHUB_OAUTH_CLIENT_ID, GITHUB_OAUTH_CLIENT_SECRET and a 32+ character INTEGRATION_TOKEN_ENCRYPTION_KEY to enable GitHub connections'
  });
  checks.push({ name: 'chat_route', ok: true, detail: 'standalone /api/chat' });
  const allOk = checks.filter((check) => check.required !== false).every((check) => check.ok);
  res.setHeader('Cache-Control', 'no-store');
  return res.status(allOk ? 200 : 503).json({
    ok: allOk,
    service: 'ZenixMind',
    time: new Date().toISOString(),
    commit: process.env.VERCEL_GIT_COMMIT_SHA || process.env.GIT_COMMIT || null,
    region: process.env.VERCEL_REGION || null,
    checks
  });
}
