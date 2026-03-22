import React from 'react';
import { BrowserRouter, Routes, Route, Link, useLocation } from 'react-router-dom';
import { Home, Plus, PieChart } from 'lucide-react';
import AddTransaction from './pages/AddTransaction';
import Stats from './pages/Stats';
import { AuthProvider } from './contexts/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import UpdatePassword from './pages/UpdatePassword';

// === Komponen Dashboard (Halaman Utama) ===
import { useEffect, useState } from 'react';
import { supabase } from './lib/supabase';

function Dashboard() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState({ income: 0, expense: 0, balance: 0 });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('transactions')
        .select('*')
        .order('date', { ascending: false })
        .order('id', { ascending: false });

      if (error) throw error;

      setTransactions(data || []);

      // Hitung ringkasan
      let income = 0;
      let expense = 0;
      
      data?.forEach(trx => {
        if (trx.type === 'income') income += Number(trx.amount);
        if (trx.type === 'expense') expense += Number(trx.amount);
      });

      setSummary({
        income,
        expense,
        balance: income - expense
      });
    } catch (error) {
      console.error('Error fetching data:', error.message);
    } finally {
      setLoading(false);
    }
  };

  const formatRupiah = (angka) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(angka);
  };

  return (
    <div className="p-4 space-y-6">
      {/* Kartu Saldo Utama */}
      <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-3xl p-6 text-white shadow-xl shadow-blue-200 relative overflow-hidden">
        {/* Dekorasi Glow */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 blur-2xl rounded-full translate-x-10 -translate-y-10"></div>
        <div className="relative z-10">
          <h2 className="text-blue-100 text-sm font-medium">Total Saldo Saat Ini</h2>
          <p className="text-3xl font-bold mt-1 tracking-tight">
            {loading ? 'Menghitung...' : formatRupiah(summary.balance)}
          </p>
          <div className="mt-6 flex justify-between text-sm bg-white/10 p-4 rounded-2xl backdrop-blur-sm">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-emerald-400/20 flex items-center justify-center">
                <span className="text-emerald-300 font-bold">↓</span>
              </div>
              <div>
                <p className="text-blue-100/80 text-xs">Pemasukan</p>
                <p className="font-semibold">{formatRupiah(summary.income)}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-rose-400/20 flex items-center justify-center">
                <span className="text-rose-300 font-bold">↑</span>
              </div>
              <div>
                <p className="text-blue-100/80 text-xs">Pengeluaran</p>
                <p className="font-semibold">{formatRupiah(summary.expense)}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Daftar Transaksi Terakhir (Maksimal 5 Terbaru) */}
      <div>
        <div className="flex justify-between items-end mb-4">
          <h3 className="text-lg font-bold text-slate-800">Transaksi Terakhir</h3>
          <span className="text-sm text-blue-600 font-medium cursor-pointer">Lihat Semua</span>
        </div>
        
        {loading ? (
          <p className="text-center text-slate-500 py-4 font-medium">Memuat data...</p>
        ) : transactions.length === 0 ? (
          <div className="text-center py-6 bg-slate-100 rounded-2xl border border-slate-200 border-dashed">
             <p className="text-slate-500 font-medium">Belum ada transaksi</p>
             <p className="text-xs text-slate-400 mt-1">Coba tambahkan pemasukan atau pengeluaran pertamamu!</p>
          </div>
        ) : (
          <div className="space-y-3">
            {transactions.slice(0, 5).map(trx => (
              <div key={trx.id} className="bg-white p-4 rounded-2xl shadow-[0_2px_10px_rgba(0,0,0,0.02)] flex justify-between items-center border border-slate-100/60 hover:shadow-md transition-shadow">
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center ${trx.type === 'expense' ? 'bg-rose-50 text-rose-500' : 'bg-emerald-50 text-emerald-500'}`}>
                    {trx.type === 'expense' ? <PieChart size={20} /> : <Home size={20} />}
                  </div>
                  <div>
                    <p className="font-bold text-slate-800 leading-tight">{trx.category}</p>
                    <p className="text-xs text-slate-500 mt-1">
                      {new Date(trx.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                      {trx.description && ` • ${trx.description}`}
                    </p>
                  </div>
                </div>
                <p className={`font-bold ${trx.type === 'expense' ? 'text-slate-800' : 'text-emerald-600'}`}>
                  {trx.type === 'expense' ? '-' : '+'}
                  {formatRupiah(trx.amount).replace('Rp', '')}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// === Komponen Layout Khusus Mobile ===
function Layout() {
  const location = useLocation();

  return (
    // Membatasi lebar agar terlihat seperti layar HP walau dibuka di laptop
    <div className="max-w-md mx-auto bg-slate-50 h-[100dvh] relative shadow-2xl flex flex-col overflow-hidden">
      {/* Header Aplikasi */}
      <header className="bg-white px-5 py-4 flex-none z-10 flex justify-between items-center shadow-sm">
        <div>
          <h1 className="text-xl font-extrabold text-slate-800 tracking-tight">MyFinance</h1>
          <p className="text-xs text-slate-500 font-medium">Laporan Keuangan Anda</p>
        </div>
        <button 
          onClick={async () => await supabase.auth.signOut()}
          className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center text-slate-600 font-bold border-2 border-slate-200 hover:bg-rose-100 hover:text-rose-600 hover:border-rose-200 transition-colors"
          title="Keluar (Logout)"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>
        </button>
      </header>

      {/* Area Konten Utama yang berganti-ganti halaman */}
      <main className="flex-1 overflow-y-auto pb-28">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/add" element={<AddTransaction />} />
          <Route path="/stats" element={<Stats />} />
        </Routes>
      </main>

      {/* Navigasi Bawah ala Mobile App */}
      <nav className="absolute bottom-0 w-full bg-white border-t border-slate-100 flex justify-around p-4 pb-6 rounded-t-3xl shadow-[0_-10px_40px_rgba(0,0,0,0.05)]">
        <Link to="/" className={`flex flex-col items-center transition-colors ${location.pathname === '/' ? 'text-blue-600' : 'text-slate-400'}`}>
          <Home size={24} strokeWidth={location.pathname === '/' ? 2.5 : 2} />
          <span className="text-[10px] mt-1.5 font-semibold">Beranda</span>
        </Link>
        
        <Link to="/add" className="relative flex flex-col items-center">
          <div className="absolute -top-10 bg-blue-600 active:bg-blue-700 text-white p-4 rounded-full shadow-lg shadow-blue-200 border-4 border-slate-50 transition-transform active:scale-95">
             <Plus size={28} color="white" strokeWidth={3} />
          </div>
          <span className="text-[10px] mt-8 font-semibold text-slate-400">Tambah</span>
        </Link>

        <Link to="/stats" className={`flex flex-col items-center transition-colors ${location.pathname === '/stats' ? 'text-blue-600' : 'text-slate-400'}`}>
          <PieChart size={24} strokeWidth={location.pathname === '/stats' ? 2.5 : 2} />
          <span className="text-[10px] mt-1.5 font-semibold">Statistik</span>
        </Link>
      </nav>
    </div>
  );
}

// === Komponen Utama ===
export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/update-password" element={<UpdatePassword />} />
          {/* Semua rute lain (/*) dilindungi oleh ProtectedRoute */}
          <Route path="/*" element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          } />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
