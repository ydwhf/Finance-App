import React, { useState } from 'react';
import { supabase } from '../lib/supabase';
import { useNavigate } from 'react-router-dom';

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (isLogin) {
        // Proses Masuk
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password
        });
        if (error) throw error;
        
        navigate('/'); // Sukses masuk, lempar ke dashboard
      } else {
        // Proses Daftar
        const { error } = await supabase.auth.signUp({
          email,
          password
        });
        if (error) throw error;
        
        alert('Berhasil daftar! Silakan masuk (login) sekarang.');
        setIsLogin(true); // Ganti mode ke halaman login
      }
    } catch (error) {
      alert('Wah, ada error: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center items-center p-4">
      {/* Kartu Login */}
      <div className="w-full max-w-sm bg-white rounded-[2rem] p-8 shadow-2xl shadow-blue-100">
        
        <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center text-blue-600 font-bold mb-6 mx-auto">
          M
        </div>

        <h2 className="text-3xl font-extrabold text-center text-slate-800 mb-2">MyFinance</h2>
        <p className="text-center text-slate-500 text-sm mb-8 font-medium">
          {isLogin ? 'Masuk ke brankas Anda' : 'Buat brankas baru gratis'}
        </p>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Alamat Email</label>
            <input 
              type="email" 
              required
              placeholder="email@anda.com"
              className="w-full px-4 py-3 bg-slate-50 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 font-medium text-slate-700 transition-shadow"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Kata Sandi</label>
            <input 
              type="password" 
              required
              placeholder="Minimal 6 karakter"
              className="w-full px-4 py-3 bg-slate-50 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 font-medium text-slate-700 transition-shadow"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full py-4 mt-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold transition-all transform active:scale-95 disabled:opacity-70 shadow-lg shadow-blue-200"
          >
            {loading ? 'Memproses...' : (isLogin ? 'Masuk' : 'Buat Akun')}
          </button>
        </form>

        <p className="text-center text-sm text-slate-500 mt-8 font-medium">
          {isLogin ? 'Pendatang baru? ' : 'Sudah punya kunci? '}
          <button 
            type="button" 
            className="text-blue-600 font-bold hover:underline"
            onClick={() => setIsLogin(!isLogin)}
          >
            {isLogin ? 'Daftar di sini' : 'Masuk di sini'}
          </button>
        </p>

        {isLogin && (
          <div className="mt-5 text-center">
            <button 
              type="button"
              onClick={async () => {
                if (!email) return alert('Silakan ketik alamat email Anda ke dalam kotak Email di atas terlebih dahulu, barulah menekan tombol Lupa Sandi.');
                const { error } = await supabase.auth.resetPasswordForEmail(email, {
                  redirectTo: 'http://localhost:5173/update-password', // Redirect custom ke app
                });
                if (error) alert('Error: ' + error.message);
                else alert('Tautan reset kata sandi telah sukses dikirim ke: ' + email);
              }}
              className="text-xs text-slate-400 hover:text-blue-600 font-semibold transition"
            >
              Lupa Sandi Anda?
            </button>
          </div>
        )}
      </div>

      {/* Ilustrasi Dekoratif Bawah */}
      <div className="absolute bottom-0 w-full h-32 bg-gradient-to-t from-blue-50 to-transparent -z-10"></div>
    </div>
  );
}
