// Only public Supabase configuration may enter the static output.
export function validateConfig(config) {
  const url = String(config.url || '');
  const local = /^http:\/\/(?:127\.0\.0\.1|localhost):54321$/i.test(url);
  if ((!/^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(url) && !local) || /YOUR_|REPLACE|EXAMPLE/i.test(url)) {
    throw new Error('SUPABASE_URL must be an HTTPS Supabase project URL or the local loopback URL.');
  }
  const key = String(config.publishableKey || '');
  const browserKey = /^sb_publishable_[A-Za-z0-9_-]+$/.test(key);
  const localAnonKey = local && /^eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(key);
  if ((!browserKey && !localAnonKey) || /REPLACE|YOUR_|EXAMPLE|service_role|secret/i.test(key)) {
    throw new Error('Supabase browser publishable key configuration must use a publishable key or local anon key, never a secret/service-role key.');
  }
  return { url, publishableKey: key };
}
export function browserConfig(env, localSource = '') {
  const url = env.SUPABASE_URL?.trim(), key = env.SUPABASE_PUBLISHABLE_KEY?.trim();
  if (url || key) return validateConfig({ url, publishableKey: key });
  if (env.VERCEL === '1') throw new Error('Set SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY in Vercel, then redeploy.');
  if (localSource) {
    const localUrl = localSource.match(/\burl\s*:\s*["']([^"']+)["']/)?.[1];
    const localKey = localSource.match(/\bpublishableKey\s*:\s*["']([^"']+)["']/)?.[1];
    return validateConfig({ url: localUrl, publishableKey: localKey });
  }
  return null;
}

export function browserConfigScript(config) {
  const value = config ?? { url: '', publishableKey: '' };
  return 'window.QB_SUPABASE_CONFIG = Object.freeze(' + JSON.stringify(value) + ');\n';
}
