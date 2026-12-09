import './globals.css';
import { cookies } from 'next/headers';
import Sidebar from '@/components/Sidebar';
import NotificationBell from '@/components/NotificationBell';
import { SessionProvider } from '@/components/SessionProvider';
import { SESSION_COOKIE, verifySession } from '@/lib/session';

export const metadata = {
  title: "Mind's Eye Status",
  description: 'Sales Performance Dashboard',
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#151E24',
};

export default async function RootLayout({ children }) {
  const session = await verifySession(cookies().get(SESSION_COOKIE)?.value);

  return (
    <html lang="en">
      <body className="antialiased">
        <SessionProvider session={session}>
          {session && <Sidebar />}
          {session?.role === 'admin' && <NotificationBell />}
          <main className={session ? 'md:ml-[72px] min-h-screen pb-24 md:pb-0' : 'min-h-screen'}>
            {children}
          </main>
        </SessionProvider>
      </body>
    </html>
  );
}
