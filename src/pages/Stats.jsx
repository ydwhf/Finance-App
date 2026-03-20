import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { Home, PieChart as PieChartIcon, Download } from 'lucide-react';
import * as XLSX from 'xlsx';

const COLORS = ['#ef4444', '#f59e0b', '#8b5cf6', '#10b981', '#3b82f6', '#ec4899'];

export default function Stats() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // 'all', 'income', 'expense'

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
    } catch (error) {
      console.error('Error fetching data:', error.message);
    } finally {
      setLoading(false);
    }
  };

  const formatRupiah = (angka) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(angka);
  };

  // Filter transaksi berdasarkan tab yang dipilih
  const filteredTransactions = transactions.filter(trx => {
    if (filter === 'all') return true;
    return trx.type === filter;
  });

  // Siapkan data untuk grafik Pai (Hanya menampilkan kategori Pengeluaran dari semua data)
  const expenseDataMap = {};
  transactions.forEach(trx => {
    if (trx.type === 'expense') {
      if (expenseDataMap[trx.category]) {
        expenseDataMap[trx.category] += Number(trx.amount);
      } else {
        expenseDataMap[trx.category] = Number(trx.amount);
      }
    }
  });

  const pieData = Object.keys(expenseDataMap).map((key) => ({
    name: key,
    value: expenseDataMap[key]
  })).sort((a, b) => b.value - a.value); // Urutkan dari yang terbesar ke terkecil

  const exportToExcel = () => {
    if (transactions.length === 0) return;
    
    // Siapkan data untuk Excel
    const dataToExport = transactions.map(trx => ({
      'Tanggal': new Date(trx.date).toLocaleDateString('id-ID'),
      'Tipe': trx.type === 'income' ? 'Pemasukan' : 'Pengeluaran',
      'Kategori': trx.category,
      'Catatan': trx.description || '-',
      'Jumlah': Number(trx.amount)
    }));

    // Buat worksheet dan workbook
    const ws = XLSX.utils.json_to_sheet(dataToExport);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Riwayat Transaksi");

    // Unduh file
    XLSX.writeFile(wb, "Laporan_Keuangan.xlsx");
  };

  return (
    <div className="p-4 bg-slate-50 min-h-screen">
      <h2 className="text-xl font-bold mb-6 text-slate-800">Statistik Pengeluaran</h2>
      
      {/* Grafik Pengeluaran */}
      <div className="bg-white p-4 rounded-3xl shadow-[0_4px_20px_rgba(0,0,0,0.03)] border border-slate-100 mb-8 flex flex-col items-center">
        <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 w-full text-left">Berdasarkan Kategori</p>
        {pieData.length > 0 ? (
          <div className="w-full h-64 -mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={65}
                  outerRadius={85}
                  paddingAngle={6}
                  dataKey="value"
                  stroke="none"
                  labelLine={false}
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => formatRupiah(value)} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="h-40 flex items-center justify-center text-slate-400 text-sm font-medium">
            Belum ada pengeluaran untuk ditampilkan.
          </div>
        )}
      </div>

      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-bold text-slate-800">Riwayat Lengkap</h3>
        <button 
          onClick={exportToExcel}
          disabled={transactions.length === 0}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-100 text-emerald-700 font-semibold text-xs rounded-lg hover:bg-emerald-200 transition-colors disabled:opacity-50"
        >
          <Download size={14} strokeWidth={2.5} />
          Cetak Excel
        </button>
      </div>

      {/* Tab Filter */}
      <div className="flex bg-slate-200 p-1 mb-5 rounded-xl">
         <button 
           onClick={() => setFilter('all')}
           className={`flex-1 py-2 text-xs font-bold rounded-lg transition-colors ${filter === 'all' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
         >
           Semua
         </button>
         <button 
           onClick={() => setFilter('income')}
           className={`flex-1 py-2 text-xs font-bold rounded-lg transition-colors ${filter === 'income' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
         >
           Pemasukan
         </button>
         <button 
           onClick={() => setFilter('expense')}
           className={`flex-1 py-2 text-xs font-bold rounded-lg transition-colors ${filter === 'expense' ? 'bg-white text-rose-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
         >
           Pengeluaran
         </button>
      </div>

      {loading ? (
        <p className="text-center text-slate-500 py-8 font-medium text-sm">Memuat data riwayat...</p>
      ) : filteredTransactions.length === 0 ? (
        <div className="text-center py-8 bg-slate-100 rounded-2xl border border-slate-200 border-dashed">
          <p className="text-slate-500 font-medium">Tidak ada transaksi ditemukan.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredTransactions.map(trx => (
            <div key={trx.id} className="bg-white p-4 rounded-2xl shadow-[0_2px_10px_rgba(0,0,0,0.02)] flex justify-between items-center border border-slate-100/60 hover:shadow-md transition-shadow">
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 ${trx.type === 'expense' ? 'bg-rose-50 text-rose-500' : 'bg-emerald-50 text-emerald-500'}`}>
                  {trx.type === 'expense' ? <PieChartIcon size={20} /> : <Home size={20} />}
                </div>
                <div className="min-w-0">
                  <p className="font-bold text-slate-800 leading-tight truncate">{trx.category}</p>
                  <p className="text-xs text-slate-500 mt-1 truncate">
                    {new Date(trx.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                    {trx.description && ` • ${trx.description}`}
                  </p>
                </div>
              </div>
              <p className={`font-bold whitespace-nowrap ml-2 ${trx.type === 'expense' ? 'text-slate-800' : 'text-emerald-600'}`}>
                {trx.type === 'expense' ? '-' : '+'}
                {formatRupiah(trx.amount).replace('Rp', '')}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
