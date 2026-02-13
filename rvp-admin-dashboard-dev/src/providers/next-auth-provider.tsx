"use client";

// next-auth's session provider doesn't update the session passed from auth()
// in client side, it only happens upon page refresh

// so we need to create our own session provider that utilizes getSession()
// instead of auth() and passing it as a state onto next-auth's SessionProvider:

import { Session } from "next-auth";
import {
  SessionProvider as NextSessionProvider,
  getSession,
} from "next-auth/react";
import { usePathname } from "next/navigation";
import { ReactNode, useCallback, useEffect, useState, useRef } from "react";

export default function SessionProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const pathName = usePathname();
  const prevPathNameRef = useRef<string | null>(null);
  const isFetchingRef = useRef<boolean>(false);

  const fetchSession = useCallback(async () => {
    // Prevent concurrent fetches
    if (isFetchingRef.current) {
      return;
    }

    isFetchingRef.current = true;
    try {
      const sessionData = await getSession();
      setSession(sessionData);
    } catch (error) {
      setSession(null);

      if (process.env.NODE_ENV === "development") {
        console.error(error);
      }
    } finally {
      isFetchingRef.current = false;
    }
  }, []);

  // Only fetch session on mount and when pathname actually changes
  useEffect(() => {
    // Initial fetch on mount
    if (prevPathNameRef.current === null) {
      fetchSession();
      prevPathNameRef.current = pathName;
      return;
    }

    // Only fetch if pathname actually changed
    if (prevPathNameRef.current !== pathName) {
      prevPathNameRef.current = pathName;
      fetchSession();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathName]);

  return (
    <NextSessionProvider session={session}>{children}</NextSessionProvider>
  );
}
