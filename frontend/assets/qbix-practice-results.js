/* Bot-practice summaries are separate from verified classroom progress and rewards. */
(function (global) {
  'use strict';
  const GAME_SLUGS = new Set([
    'alien-spelling',
    'ship-battle',
    'rabbit-racing',
    'claw-machine-toy-drop',
    'potion-lab-alchemy',
    'balloon-pop-math-sprint'
  ]);
  let loadingClient;
  function sessionOwner() {
    const ref = /^https:\/\/([a-z0-9-]+)\.supabase\.co$/i.exec(
      global.QB_SUPABASE_CONFIG?.url || ''
    )?.[1];
    if (!ref) return null;
    try {
      const user = JSON.parse(
        global.localStorage.getItem('sb-' + ref + '-auth-token') || 'null'
      )?.user;
      return !user?.is_anonymous && /^[0-9a-f-]{36}$/i.test(user?.id || '') ? user.id : null;
    } catch {
      return null;
    }
  }
  function record(summary) {
    if (!GAME_SLUGS.has(summary.game)) throw Error('Unknown practice game.');
    return Object.freeze({
      ...summary,
      id: global.crypto.randomUUID(),
      difficulty: summary.difficulty === 'advanced' ? 'hard' : summary.difficulty,
      completedAt: new Date().toISOString()
    });
  }
  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const script = global.document.createElement('script');
      const timer = global.setTimeout(() => {
        script.remove();
        reject(Error('Account sync timed out.'));
      }, 10000);
      script.src = src;
      script.onload = () => {
        global.clearTimeout(timer);
        resolve();
      };
      script.onerror = () => {
        global.clearTimeout(timer);
        script.remove();
        reject(Error('Account sync unavailable.'));
      };
      global.document.head.append(script);
    });
  }
  async function client() {
    if (global.QBSupabase?.configured) return global.QBSupabase;
    loadingClient ??= (async () => {
      if (!global.supabase?.createClient)
        await loadScript(
          'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.118.0/dist/umd/supabase.js'
        );
      if (!global.QBSupabase) await loadScript('/assets/qbix-supabase.js');
      if (!global.QBSupabase?.configured) throw Error('Account sync is not configured.');
      return global.QBSupabase;
    })().catch((error) => {
      loadingClient = null;
      throw error;
    });
    return loadingClient;
  }
  function attachStatus(container, result, owner, localSaved) {
    const status = global.document.createElement('p');
    status.className = 'practice-source';
    status.setAttribute('role', 'status');
    const retry = global.document.createElement('button');
    retry.type = 'button';
    retry.className = 'qb-button';
    retry.textContent = 'Retry account save';
    retry.hidden = true;
    container.append(status, retry);
    let pending = false;
    async function save() {
      if (pending) return;
      if (!owner) {
        status.textContent = localSaved
          ? 'Practice result saved on this device.'
          : 'Your browser could not save this practice result.';
        return;
      }
      pending = true;
      retry.hidden = true;
      status.textContent = 'Saving your bot-practice result to your account…';
      try {
        const api = await client();
        await api.savePracticeResult(result, owner);
        status.textContent = 'Bot-practice result saved to your account.';
      } catch {
        status.textContent = localSaved
          ? 'Saved on this device. Account saving is unavailable; you can retry.'
          : 'This result could not be saved. You can retry account saving.';
        retry.hidden = false;
      } finally {
        pending = false;
      }
    }
    retry.addEventListener('click', save);
    void save();
    return status;
  }
  global.QBPracticeResults = Object.freeze({ sessionOwner, record, attachStatus });
  if (typeof module !== 'undefined') module.exports = global.QBPracticeResults;
})(typeof window !== 'undefined' ? window : globalThis);
