import React, { useState } from 'react';
import { supabase } from '../lib/supabase';
import { useNavigate } from 'react-router-dom';

export default function UpdatePassword() {
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { error } = await supabase.auth.updateUser({
        password: password
      });

      if (error) throw error;
      
      alert('Kata sandi berhasil diperbarui dengan yang baru!');
      
      // Hapus status recovery agar aplikasi bisa dipakai normal lagi (kembali ke dashboard)
      localStorage.removeItem('recovery_mode');
      
      // Arahkan ke dashboard tanpa henti
      navigate('/', { replace: true });
    } catch (error) {
      alert('Gagal mereset sandi: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center items-center p-4">
      <div className="w-full max-w-sm bg-white rounded-[2rem] p-8 shadow-2xl shadow-blue-100 border border-slate-100">
        
        <div className="w-16 h-16 bg-emerald-100 rounded-2xl flex items-center justify-center text-emerald-600 mb-6 mx-auto">
          <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
        </div>

        <h2 className="text-2xl font-extrabold text-center text-slate-800 mb-2">Buat Sandi Baru</h2>
        <p className="text-center text-slate-500 text-sm mb-8 font-medium">
          Masukkan kata sandi rahasia baru untuk akun Anda. Setelah ini Anda akan langsung masuk ke beranda.
        </p>

        <form onSubmit={handleUpdate} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Kata Sandi Baru</label>
            <input 
              type="password" 
              required
              minLength={6}
              placeholder="Minimal 6 karakter..."
              className="w-full p-4 bg-slate-50 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 font-bold text-slate-800"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full py-4 mt-4 bg-emerald-600 text-white rounded-xl font-bold disabled:opacity-70 hover:bg-emerald-700 transition transform active:scale-95 shadow-lg shadow-emerald-200"
          >
            {loading ? 'Menyimpan...' : 'Simpan Sandi Baru'}
          </button>
        </form>
      </div>
    </div>
  );
}
