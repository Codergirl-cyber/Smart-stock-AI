import { Link, useSearchParams } from 'react-router-dom';

export default function SupabaseConfigScreen() {
  const [searchParams] = useSearchParams();
  const reason = searchParams.get('reason') || 'missing';

  const isUnreachable = reason === 'unreachable';

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px',
        background: 'linear-gradient(180deg, var(--bg-secondary, #f5efe8), var(--background, #f5f3ed) 58%)',
        color: 'var(--text-primary, #1f2119)',
      }}>
       <div
        style={{
          maxWidth: '520px',
          padding: '32px',
          borderRadius: '12px',
          border: '1px solid var(--border, #ded6c7)',
          background: 'var(--card, #fffdf7)',
          boxShadow: '0 10px 30px rgba(31, 33, 25, 0.08)',
        }}
      >
        {isUnreachable ? (
          <>
            <h1 style={{ fontSize: '22px', fontWeight: 800, marginBottom: '12px' }}>
              Supabase server unreachable
            </h1>
            <p style={{ fontSize: '14px', color: 'var(--text-secondary, #626052)', lineHeight: 1.6, marginBottom: '16px' }}>
              Your Supabase project at <code style={{ fontSize: '12px', background: '#f0ede6', padding: '2px 6px', borderRadius: '4px' }}>{import.meta.env.VITE_SUPABASE_URL || 'unknown'}</code> cannot be reached.
              This typically happens when:
            </p>
            <ul style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: 1.7, paddingLeft: '20px', marginBottom: '20px' }}>
              <li><strong>Your Supabase project is paused</strong> — Free-tier projects auto-pause after 1 week of inactivity</li>
              <li><strong>Your Supabase project was deleted</strong> — You may need to create a new one</li>
              <li><strong>The URL is incorrect</strong> — Verify it matches your Supabase project settings</li>
            </ul>
            <div style={{ background: '#fef6ee', border: '1px solid #fde6c8', borderRadius: '8px', padding: '14px', marginBottom: '20px' }}>
              <p style={{ fontSize: '13px', fontWeight: 700, color: '#9a6b2e', marginBottom: '8px' }}>
                How to fix
              </p>
              <ol style={{ fontSize: '13px', color: '#7a5a2e', lineHeight: 1.7, paddingLeft: '20px', margin: 0 }}>
                <li>Go to <strong>https://supabase.com/dashboard</strong> and log in</li>
                <li>Find your project <code style={{ fontSize: '12px' }}>uudtyasnrxtgbyqtrfcn</code></li>
                <li>If <strong>paused</strong>: Click "Restore project" (takes ~1 minute)</li>
                <li>If <strong>missing</strong>: Create a new project and update <code style={{ fontSize: '12px' }}>.env.local</code> with the new URL and anon key</li>
                <li>Restart the dev server: <code style={{ fontSize: '12px' }}>npm run dev</code></li>
              </ol>
            </div>
          </>
        ) : (
          <>
            <h1 style={{ fontSize: '22px', fontWeight: 800, marginBottom: '12px' }}>
              Supabase not configured
            </h1>
            <p style={{ fontSize: '14px', color: 'var(--text-secondary, #626052)', lineHeight: 1.6, marginBottom: '16px' }}>
              Authentication cannot run without valid environment variables.
            </p>
            <ol style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: 1.7, paddingLeft: '20px', marginBottom: '20px' }}>
              <li>Copy <code>.env.local.example</code> to <code>.env.local</code> (do NOT commit)</li>
              <li>Add your <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code></li>
              <li>Restart <code>npm run dev</code></li>
              <li>For hosting (Vercel/Netlify), set the same variables in Project Settings → Environment Variables</li>
            </ol>
          </>
        )}

        <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
          <Link to="/" style={{ color: 'var(--accent, #5f6f3f)', fontWeight: 600 }}>
            ← Back to home
          </Link>
        </p>
      </div>
    </div>
  );
}
