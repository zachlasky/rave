'use client';

import { logout } from '@/app/auth/actions';
import { useUser } from '@/providers/user-provider';

const Header = () => {
  const { user, organization } = useUser();

  return (
    <div className="border-b border-border h-16 flex justify-between items-center px-6 mb-8 bg-card/50 backdrop-blur-sm">
      <span className="grid gap-0.5 text-sm">
        <span className="text-muted-foreground">
          <span className="font-medium text-foreground">Organization:</span> {organization?.name || '—'}
        </span>
        <span className="text-muted-foreground">
          <span className="font-medium text-foreground">User:</span> {user?.email || '—'}
        </span>
      </span>

      {user && (
        <form action={logout}>
          <button
            className="bg-primary text-primary-foreground px-4 py-2 rounded-lg font-medium text-sm hover:opacity-90 transition-opacity focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            type="submit">
            Logout
          </button>
        </form>
      )}
    </div>
  );
};

export { Header };
