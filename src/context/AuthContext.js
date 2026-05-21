import { createContext, useContext, useEffect, useMemo, useState } from "react";
import * as AuthSession from "expo-auth-session";
import * as WebBrowser from "expo-web-browser";

import { isSupabaseConfigured, supabase } from "../lib/supabase";
import { loadJson, removeJson, saveJson } from "../lib/localStore";

WebBrowser.maybeCompleteAuthSession();

const AuthContext = createContext(null);

const demoSession = {
  user: {
    id: "demo-user",
    email: "demo@12th-travel.local",
    user_metadata: { full_name: "Demo Traveler" }
  }
};

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let subscription;

    async function hydrate() {
      if (isSupabaseConfigured) {
        const { data } = await supabase.auth.getSession();
        setSession(data.session);
        const listener = supabase.auth.onAuthStateChange((_event, nextSession) => {
          setSession(nextSession);
        });
        subscription = listener.data.subscription;
      } else {
        const storedDemo = await loadJson("demoSession", null);
        setSession(storedDemo);
      }
      setLoading(false);
    }

    hydrate();
    return () => subscription?.unsubscribe?.();
  }, []);

  async function signIn(email, password) {
    if (!isSupabaseConfigured) {
      await saveJson("demoSession", demoSession);
      setSession(demoSession);
      return;
    }
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      throw error;
    }
  }

  async function signUp(email, password) {
    if (!isSupabaseConfigured) {
      await saveJson("demoSession", demoSession);
      setSession(demoSession);
      return;
    }
    const { error } = await supabase.auth.signUp({ email, password });
    if (error) {
      throw error;
    }
  }

  async function signInWithGoogle() {
    if (!isSupabaseConfigured) {
      await saveJson("demoSession", demoSession);
      setSession(demoSession);
      return;
    }

    const redirectTo = AuthSession.makeRedirectUri({ scheme: "twelfthtravel" });
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo,
        skipBrowserRedirect: true
      }
    });

    if (error) {
      throw error;
    }

    const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
    if (result.type === "success") {
      const parsed = new URL(result.url);
      const code = parsed.searchParams.get("code");
      if (code) {
        const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);
        if (exchangeError) {
          throw exchangeError;
        }
      }
    }
  }

  async function continueDemo() {
    await saveJson("demoSession", demoSession);
    setSession(demoSession);
  }

  async function signOut() {
    if (isSupabaseConfigured) {
      await supabase.auth.signOut();
    }
    await removeJson("demoSession");
    setSession(null);
  }

  const value = useMemo(
    () => ({
      session,
      user: session?.user || null,
      loading,
      isDemo: !isSupabaseConfigured || session?.user?.id === "demo-user",
      signIn,
      signUp,
      signInWithGoogle,
      continueDemo,
      signOut
    }),
    [loading, session]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return value;
}
