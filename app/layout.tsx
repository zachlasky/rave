import type { Metadata } from 'next';

import { AppSidebar } from '@/components/sidebar/app-sidebar';
import { createClient } from '@/lib/supabase/server';
import { UserProvider } from '@/providers/user-provider';

import './globals.css';

export const metadata: Metadata = {
  title: 'Rave',
  description: 'AI-powered customer intelligence for products.',
  icons: {
    icon: '/logo.png'
  }
};

export default async function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  const supabase = await createClient();

  const {
    data: { user }
  } = await supabase.auth.getUser();

  let organization = null;
  if (user) {
    const { data, error } = await supabase
      .from('organization_members')
      .select('*, organizations(name)')
      .eq('user_id', user.id);

    if (data && data.length > 0) {
      const member = data[0];
      organization = {
        id: member.organization_id,
        name: member.organizations?.name
      };
    }
    if (error) {
      console.error('Error fetching organization members:', error);
    }
  }

  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&family=Outfit:wght@300;400;500;600;700&family=Syne:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-sans antialiased">
        <UserProvider user={user} organization={organization}>
          {user && <AppSidebar />}
          <div
            className={`flex min-h-screen flex-col ${user ? 'ml-64' : ''}`}>
            <header className="flex h-12 shrink-0 items-center justify-end border-b border-border/40 px-4">
              <span className="font-mono text-xs text-muted-foreground tracking-widest">
                RAVE CI
              </span>
            </header>
            <main id="main-content" className="flex-1 overflow-auto">
              {children}
            </main>
          </div>
        </UserProvider>
      </body>
    </html>
  );
}
