'use client';
import { useSession } from '@/components/SessionProvider';

// Top-right "Log out" for anyone logged in.
export default function LogoutButton() {
  const session = useSession();
  if (!session) return null;
  return (
    <form action="/api/logout" method="post" className="absolute top-3 right-3 md:top-4 md:right-5 z-[60]">
      <button type="submit" title={`Logged in as ${session.name}`}
        className="flex items-center gap-1.5 bg-brand-darker/90 backdrop-blur border border-brand-slate/40 text-brand-muted hover:text-red-400 hover:border-red-400/50 text-xs font-medium px-3 py-1.5 rounded-lg transition-colors">
        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
        </svg>
        Log out
      </button>
    </form>
  );
}
