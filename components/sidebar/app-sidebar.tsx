'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

import {
  Home,
  Lightbulb,
  LogOut,
  Megaphone,
  MessageSquare,
  Package,
  TrendingUp
} from 'lucide-react';

import { logout } from '@/app/auth/actions';
import { useUser } from '@/providers/user-provider';

const navItems = [
  { href: '/', label: 'Home', icon: Home },
  { href: '/products', label: 'Products', icon: Package },
  { href: '/trends', label: 'Trends', icon: TrendingUp },
  { href: '/campaigns', label: 'Campaigns', icon: Megaphone },
  { href: '/insights', label: 'Insights', icon: Lightbulb },
  { href: '/reviews', label: 'Reviews', icon: MessageSquare }
];

const AppSidebar = () => {
  const pathname = usePathname();
  const { user, organization } = useUser();

  return (
    <aside className="fixed left-0 top-0 z-40 flex h-screen w-64 flex-col border-r border-sidebar-border bg-sidebar">
      {/* Logo / Brand */}
      <div className="flex items-center gap-3 p-4">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-black">
          <Image src="/logo.png" alt="Rave" width={30} height={30} className="object-contain" />
        </div>
        <div className="flex flex-col">
          <span className="font-display text-sm font-bold tracking-wide text-sidebar-foreground">
            RAVE CI
          </span>
          <span className="text-[10px] font-mono text-muted-foreground tracking-widest">
            AI-powered customer intelligence for products.
          </span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-auto px-3 py-4">
        <p className="mb-3 px-3 text-[10px] font-mono font-medium uppercase tracking-widest text-muted-foreground/70">
          Navigation
        </p>
        <ul className="space-y-0.5">
          {navItems.map((item) => {
            const isActive =
              pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
            const Icon = item.icon;

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={`flex items-center gap-3 rounded-l-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                      : 'text-muted-foreground hover:bg-sidebar-accent/50 hover:text-sidebar-foreground'
                  }`}>
                  <Icon className="h-4 w-4 shrink-0" aria-hidden />
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* User profile */}
      <div className="border-t border-sidebar-border p-3">
        {user ? (
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-medium text-secondary-foreground">
              {user.email?.charAt(0).toUpperCase() ?? 'U'}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-sidebar-foreground">
                {user.email?.split('@')[0] ?? 'User'}
              </p>
              <p className="text-[10px] font-mono text-muted-foreground">
                {organization?.name ?? '—'}
              </p>
            </div>
            <form action={logout}>
              <button
                type="submit"
                className="rounded p-1.5 text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                aria-label="Log out">
                <LogOut className="h-4 w-4" />
              </button>
            </form>
          </div>
        ) : (
          <Link
            href="/auth/login"
            className="flex items-center justify-center gap-2 rounded-lg border border-border bg-secondary/50 px-3 py-2 text-sm font-medium text-foreground hover:bg-secondary">
            Log in
          </Link>
        )}
      </div>
    </aside>
  );
};

export { AppSidebar };
