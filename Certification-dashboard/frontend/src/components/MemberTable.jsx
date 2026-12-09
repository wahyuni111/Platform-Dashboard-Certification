import React from 'react';
import { ExternalLink, MessageCircle, FileSpreadsheet } from 'lucide-react';
import { openWhatsApp } from '../services/whatsapp';

export default function MemberTable({
  members = [],
  hasActiveFilters = false,
  onResetFilters,
  onSelectMember
}) {
  const getStatusBadge = (skor) => {
    if (skor >= 80) {
      return {
        badge: 'bg-emerald-100 text-emerald-800 border-emerald-300',
        bar: 'bg-gradient-to-r from-emerald-500 to-nu-700',
        text: 'Siap Daftar'
      };
    }
    if (skor >= 50) {
      return {
        badge: 'bg-amber-100 text-amber-800 border-amber-300',
        bar: 'bg-gradient-to-r from-amber-500 to-amber-600',
        text: 'Perlu Pendampingan'
      };
    }
    return {
      badge: 'bg-rose-100 text-rose-800 border-rose-300',
      bar: 'bg-gradient-to-r from-rose-500 to-red-600',
      text: 'Belum Siap'
    };
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden mb-12">
      <div className="p-4 sm:p-5 border-b border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-slate-50/50">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-nu-100 rounded-xl text-nu-800">
            <FileSpreadsheet className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900">
              Daftar UMKM
            </h2>
            <p className="text-xs text-slate-600">
              {members.length} usaha ditampilkan
            </p>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs sm:text-sm">
          <thead className="bg-slate-50 text-slate-700 font-semibold border-b border-slate-200 uppercase tracking-wider text-[11px]">
            <tr>
              <th className="py-3 px-3 sm:px-4 text-center w-12">No</th>
              <th className="py-3 px-3 sm:px-4">Pelaku Usaha</th>
              <th className="py-3 px-3 sm:px-4">Kategori &amp; Alamat</th>
              <th className="py-3 px-3 sm:px-4">NIB</th>
              <th className="py-3 px-3 sm:px-4">Skor Kesiapan</th>
              <th className="py-3 px-3 sm:px-4 text-center">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {members.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-10 px-4 text-center">
                  {hasActiveFilters ? (
                    <div className="space-y-3">
                      <p className="text-sm font-semibold text-slate-700">
                        Tidak ada usaha yang sesuai filter saat ini.
                      </p>
                      {onResetFilters && (
                        <button
                          type="button"
                          onClick={onResetFilters}
                          className="min-h-[44px] px-4 py-2 rounded-xl text-xs font-bold bg-nu-50 text-nu-800 border border-nu-200 hover:bg-nu-100 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-nu-800"
                        >
                          Reset Filter
                        </button>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-1">
                      <p className="text-sm font-bold text-slate-800">
                        Belum ada UMKM terdaftar
                      </p>
                      <p className="text-xs text-slate-600">
                        Data pelaku usaha akan tampil di sini setelah pendaftaran dilakukan melalui halaman Daftar UMKM Baru.
                      </p>
                    </div>
                  )}
                </td>
              </tr>
            ) : (
              members.map((m, idx) => {
                const badge = getStatusBadge(m.skor);
                return (
                  <tr key={m.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-3 sm:px-4 text-center font-mono text-slate-600">
                      {idx + 1}
                    </td>

                    <td className="py-3.5 px-3 sm:px-4">
                      <div className="font-bold text-slate-900">{m.nama}</div>
                      <div className="text-xs text-nu-800 font-semibold">{m.usaha}</div>
                      <div className="text-[11px] font-mono text-slate-600">{m.id}</div>
                    </td>

                    <td className="py-3.5 px-3 sm:px-4">
                      <span className="inline-flex px-2 py-0.5 rounded text-[11px] font-semibold bg-slate-100 text-slate-800">
                        {m.kategori}
                      </span>
                      <div className="text-xs text-slate-600 mt-1 truncate max-w-[180px]">
                        {m.alamat}
                      </div>
                    </td>

                    <td className="py-3.5 px-3 sm:px-4 font-mono text-xs">
                      {m.has_valid_nib ? (
                        <span className="text-emerald-800 font-semibold">{m.nib}</span>
                      ) : (
                        <span className="text-rose-700 font-semibold">Belum Ada</span>
                      )}
                    </td>

                    <td className="py-3.5 px-3 sm:px-4 min-w-[180px]">
                      <div className="flex items-center justify-between mb-1.5">
                        <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold border ${badge.badge}`}>
                          {badge.text}
                        </span>
                        <span className="font-mono font-bold text-slate-800 text-xs">
                          {m.skor}%
                        </span>
                      </div>
                      <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                        <div
                          className={`h-full ${badge.bar} rounded-full`}
                          style={{ width: `${m.skor}%` }}
                        />
                      </div>
                    </td>

                    <td className="py-3.5 px-3 sm:px-4 text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onSelectMember(m.id)}
                          className="min-h-[40px] inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-nu-800 hover:bg-nu-900 text-white shadow-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-nu-800"
                          title="Buka Dashboard Mandiri dan Simulasi Audit"
                        >
                          <span>Audit</span>
                          <ExternalLink className="w-3 h-3" aria-hidden="true" />
                        </button>

                        <button
                          type="button"
                          onClick={() => openWhatsApp(m)}
                          aria-label={`Kirim hasil audit ${m.nama} lewat WhatsApp`}
                          className="min-w-[40px] min-h-[40px] p-2 rounded-lg text-emerald-800 bg-emerald-50 hover:bg-emerald-100 transition-colors inline-flex items-center justify-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-nu-800"
                          title="Kirim Lembar Hasil ke WhatsApp"
                        >
                          <MessageCircle className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
