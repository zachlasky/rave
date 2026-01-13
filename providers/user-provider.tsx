'use client';

import { createContext, useContext } from 'react';
import { User } from '@supabase/supabase-js';

export type Organization = {
  id: string;
  name: string;
} | null;

type UserContextType = {
  user: User | null;
  organization: Organization;
};

const UserContext = createContext<UserContextType>({
  user: null,
  organization: null
});

export const UserProvider = ({
  children,
  user,
  organization
}: {
  children: React.ReactNode;
  user: User | null;
  organization: Organization;
}) => {
  return <UserContext.Provider value={{ user, organization }}>{children}</UserContext.Provider>;
};

export const useUser = () => useContext(UserContext);
