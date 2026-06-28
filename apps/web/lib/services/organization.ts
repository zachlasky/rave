import { createClient } from '@/lib/supabase/server';

export async function getOrganizationForCurrentUser(): Promise<{ id: string; name: string } | null> {
  const supabase = await createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data, error } = await supabase
    .from('organization_members')
    .select('*, organizations(name)')
    .eq('user_id', user.id);

  if (error || !data?.length) {
    if (error) console.error('Error fetching organization:', error);
    return null;
  }

  const member = data[0];
  return {
    id: member.organization_id,
    name: member.organizations?.name ?? '—'
  };
}
