import React, { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Ambil info user yang sedang login saat pertama dirender
    const fetchUser = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      setUser(session?.user ?? null);
      setLoading(false);
    };

    fetchUser();

    // Dengarkan event login/logout secara real-time
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      setUser(session?.user ?? null);
      setLoading(false);
      
      // Deteksi jika user datang dari link "Reset Password" di email
      if (event === 'PASSWORD_RECOVERY') {
        localStorage.setItem('recovery_mode', 'true');
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading }}>
        {!loading && children}
    </AuthContext.Provider>
  );
}

// Hook kustom untuk memudahkan pengambilan data user di sembarang komponen
export const useAuth = () => {
    return useContext(AuthContext);
};
