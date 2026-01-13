'use client';

import { logout } from '@/app/auth/actions';
import { useUser } from '@/providers/user-provider';

const Header = () => {
  const { user, organization } = useUser();

  return (
    <div className="border-b border-black h-20 flex justify-between items-center px-4 mb-20">
      <span className="grid">
        <span>
          <b>Organization:</b> {organization?.name || ''}
        </span>
        <span>
          <b>User:</b> {user?.email}
        </span>
      </span>

      {user && (
        <form action={logout}>
          <button className="bg-black text-white px-4 py-2 rounded-md cursor-pointer" type="submit">
            Logout
          </button>
        </form>
      )}
    </div>
  );
};

export { Header };
