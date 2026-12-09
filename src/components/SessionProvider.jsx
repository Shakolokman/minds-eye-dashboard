'use client';
import { createContext, useContext } from 'react';

const SessionContext = createContext(null);

export function SessionProvider({ session, children }) {
  return <SessionContext.Provider value={session}>{children}</SessionContext.Provider>;
}

// { u, name, role: 'admin' | 'setter', memberId } or null when not logged in
export function useSession() {
  return useContext(SessionContext);
}
