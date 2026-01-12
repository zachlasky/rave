import { logout } from '@/app/auth/actions';
import { createClient } from '@/lib/supabase/server';

const Header = async () => {
  const supabase = await createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  const { data, error } = await supabase
    .from('organization_members')
    .select('*, organizations(name)')
    .eq('user_id', user?.id);
  if (error) {
    console.error('Error fetching organization members: ', error);
  }

  return (
    <div className="border-b border-black h-20 flex justify-between items-center px-4 mb-20">
      <span className="grid">
        <span>
          <b>Organization:</b> {data?.[0]?.organizations?.name || ''}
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
