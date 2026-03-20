import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';

export default function AddTransaction() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    amount: '',
    type: 'expense',
    category: 'Makanan',
    description: '',
    date: new Date().toISOString().split('T')[0]
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Hilangkan titik pada format uang sebelum disimpan (contoh: 25.000 -> 25000)
      const numericAmount = parseInt(formData.amount.replace(/\./g, ''), 10);

      const { data, error } = await supabase
        .from('transactions')
        .insert([
          {
            amount: numericAmount,
            type: formData.type,
            category: formData.category,
            description: formData.description,
            date: formData.date
          }
        ]);

      if (error) throw error;
      
      alert('Transaksi berhasil disimpan!');
      navigate('/'); // Balik ke halaman utama
    } catch (error) {
      alert('Error: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  // Format angka menjadi Rupiah otomatis saat mengetik
  const handleAmountChange = (e) => {
    let value = e.target.value.replace(/\D/g, ''); // Ambil hanya angka
    if (value) {
      value = parseInt(value, 10).toLocaleString('id-ID'); // Tambahkan titik pemisah ribuan
    }
    setFormData({ ...formData, amount: value });
  };

  return (
    <div className="p-4 bg-slate-50 min-h-screen">
      <h2 className="text-xl font-bold mb-6 text-slate-800">Catat Transaksi</h2>
      
      <form onSubmit={handleSubmit} className="space-y-5 bg-white p-6 rounded-2xl shadow-sm border border-slate-100 mb-6">
        
        {/* Tipe Transaksi */}
        <div className="flex bg-slate-100 p-1 rounded-xl">
          <button 
            type="button" 
            className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-colors ${formData.type === 'expense' ? 'bg-white text-rose-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            onClick={() => setFormData({...formData, type: 'expense', category: 'Makanan'})}
          >
            Pengeluaran
          </button>
          <button 
            type="button" 
            className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-colors ${formData.type === 'income' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            onClick={() => setFormData({...formData, type: 'income', category: 'Gaji'})}
          >
            Pemasukan
          </button>
        </div>

        {/* Nominal */}
        <div>
          <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Jumlah</label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold">Rp</span>
            <input 
              type="text" 
              required
              inputMode="numeric"
              placeholder="0"
              value={formData.amount}
              onChange={handleAmountChange}
              className="w-full pl-12 pr-4 py-3 bg-slate-50 rounded-xl border-none outline-none focus:ring-2 focus:ring-blue-500 text-lg font-bold text-slate-800"
            />
          </div>
        </div>

        {/* Kategori */}
        <div>
          <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Kategori</label>
          <select 
            className="w-full px-4 py-3 bg-slate-50 rounded-xl border-none outline-none focus:ring-2 focus:ring-blue-500 font-medium text-slate-700"
            value={formData.category}
            onChange={(e) => setFormData({...formData, category: e.target.value})}
          >
            {formData.type === 'expense' ? (
              <>
                <option value="Makanan">Makanan & Minuman</option>
                <option value="Transportasi">Transportasi</option>
                <option value="Belanja">Belanja</option>
                <option value="Tagihan">Tagihan & Cicilan</option>
                <option value="Lainnya">Lainnya</option>
              </>
            ) : (
              <>
                <option value="Gaji">Gaji / Upah</option>
                <option value="Bonus">Bonus</option>
                <option value="Investasi">Hasil Investasi</option>
                <option value="Lainnya">Lainnya</option>
              </>
            )}
          </select>
        </div>

        {/* Tanggal */}
        <div>
          <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Tanggal</label>
          <input 
            type="date" 
            required
            value={formData.date}
            onChange={(e) => setFormData({...formData, date: e.target.value})}
            className="w-full px-4 py-3 bg-slate-50 rounded-xl border-none outline-none focus:ring-2 focus:ring-blue-500 font-medium text-slate-700"
          />
        </div>

        {/* Catatan */}
        <div>
          <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Catatan (Opsional)</label>
          <input 
            type="text" 
            placeholder="Tulis keterangan..."
            value={formData.description}
            onChange={(e) => setFormData({...formData, description: e.target.value})}
            className="w-full px-4 py-3 bg-slate-50 rounded-xl border-none outline-none focus:ring-2 focus:ring-blue-500 font-medium text-slate-700"
          />
        </div>

        <button 
          type="submit" 
          disabled={loading}
          className="w-full py-4 bg-blue-600 text-white rounded-xl font-bold text-lg hover:bg-blue-700 transition-colors shadow-lg shadow-blue-200 disabled:opacity-70 flex justify-center items-center"
        >
          {loading ? 'Menyimpan...' : 'Simpan Transaksi'}
        </button>
      </form>
    </div>
  );
}
