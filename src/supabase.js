import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim() ?? '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() ?? '';
const debugEnabled = import.meta.env.VITE_SUPABASE_DEBUG === 'true';

const missingVars = [];
if (!supabaseUrl) missingVars.push('VITE_SUPABASE_URL');
if (!supabaseAnonKey) missingVars.push('VITE_SUPABASE_ANON_KEY');

export const isSupabaseConfigured =
  Boolean(supabaseUrl && supabaseAnonKey) &&
  !supabaseUrl.includes('placeholder') &&
  supabaseUrl.startsWith('https://');

if (!isSupabaseConfigured && import.meta.env.DEV) {
  if (missingVars.length) {
    console.error(
      `[SellerSync] Supabase not configured. Missing env: ${missingVars.join(', ')}. Copy .env.local.example to .env.local and set these variables (do not commit). Restart the dev server.`
    );
  } else if (!supabaseUrl || supabaseUrl.includes('placeholder')) {
    console.error(
      "[SellerSync] Supabase URL looks invalid or placeholder. Ensure VITE_SUPABASE_URL is set to your project's URL (https://<project>.supabase.co)."
    );
  } else {
    console.error('[SellerSync] Supabase configuration invalid. Check environment variables.');
  }
}

const authDebug = (...args) => {
  if (debugEnabled) {
    console.debug('[AUTH DEBUG]', ...args);
  }
};

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        storage: window.localStorage,
        storageKey: 'sellersync-auth',
        flowType: 'pkce',
      },
    })
  : null;

/**
 * Check if the Supabase server is reachable.
 * Returns an object with { reachable: boolean, error: string | null }
 */
export async function checkSupabaseConnectivity() {
  if (!isSupabaseConfigured) {
    return { reachable: false, error: 'Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env.local' };
  }

  // Try a simple fetch to the Supabase URL's auth endpoint
  const healthUrl = `${supabaseUrl.replace(/\/+$/, '')}/auth/v1/health`;
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 8000);

  try {
    const response = await fetch(healthUrl, {
      method: 'HEAD',
      signal: controller.signal,
      mode: 'no-cors', // no-cors lets us detect DNS/network failures without CORS issues
    });
    clearTimeout(timeoutId);

    // With no-cors, we can't read the response but success means reachable
    authDebug('[Connectivity] Supabase server appears reachable');
    return { reachable: true, error: null };
  } catch (err) {
    clearTimeout(timeoutId);

    const message = err.message || String(err);
    authDebug('[Connectivity] Supabase server unreachable:', message);

    if (message.includes('Failed to fetch') || message.includes('NetworkError') || message.includes('abort')) {
      return {
        reachable: false,
        error: `Cannot connect to Supabase at "${supabaseUrl}". This usually means the project is paused or deleted. Go to https://supabase.com/dashboard to restore your project.`,
      };
    }
    if (message.includes('DNS') || message.includes('name not resolved') || message.includes('ENOTFOUND') || message.includes('ERR_NAME_NOT_RESOLVED')) {
      return {
        reachable: false,
        error: `DNS lookup failed for "${supabaseUrl}". Your Supabase project may have been deleted or the URL is incorrect. Verify your project at https://supabase.com/dashboard.`,
      };
    }

    return {
      reachable: false,
      error: `Network error connecting to Supabase: ${message}. Check your connection and ensure your Supabase project is active.`,
    };
  }
}

export { supabaseUrl as getSupabaseUrl };

export async function getCurrentUser() {
  if (!supabase) return null;
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error) {
    authDebug('getCurrentUser error', error.message);
    throw error;
  }
  authDebug('getCurrentUser', user?.id ? `user=${user.id}` : 'no user');
  return user ?? null;
}

export function getAuthRedirectUrl(path = '/dashboard') {
  if (typeof window === 'undefined') return path;
  return `${window.location.origin}${path}`;
}
