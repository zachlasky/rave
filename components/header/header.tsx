import { logout } from '@/app/auth/actions';
import { createClient } from '@/lib/supabase/server';

const Header = async () => {
  const supabase = await createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  return (
    <div className="border-b border-black h-20 flex justify-between items-center px-4 mb-20">
      <h1>Header</h1>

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
