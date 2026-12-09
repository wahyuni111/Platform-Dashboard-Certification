import React from 'react';
import { AlertCircle } from 'lucide-react';

export default function BottleneckList({ bottlenecks = [] }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm flex flex-col">
      <div className="flex items-center gap-2 mb-4 pb-3 border-b border-slate-100">
        <div className="p-2 bg-amber-50 rounded-xl text-amber-700">
          <AlertCircle className="w-5 h-5" aria-hidden="true" />
        </div>
        <div>
          <h2 className="text-base sm:text-lg font-bold text-slate-900">
            Kendala Terbanyak
          </h2>
          <p className="text-xs text-slate-600">
            Dokumen yang paling sering belum lengkap
          </p>
        </div>
      </div>

      {bottlenecks.length === 0 ? (
        <div className="my-auto py-12 px-4 text-center rounded-xl bg-slate-50 border border-dashed border-slate-300">
          <p className="text-sm font-bold text-slate-800">Belum ada data kendala</p>
          <p className="mt-1 text-xs text-slate-600 leading-relaxed max-w-xs mx-auto">
            Ringkasan dokumen yang belum lengkap akan muncul setelah ada UMKM yang terdaftar.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {bottlenecks.map((item, idx) => (
            <div key={idx} className="group">
              <div className="flex items-center justify-between gap-2 text-xs sm:text-sm font-semibold mb-1">
                <div className="flex items-center gap-2 text-slate-800 min-w-0">
                  <span className={`w-2 h-2 rounded-full shrink-0 ${item.dot}`} aria-hidden="true" />
                  <span className="truncate">{item.label}</span>
                </div>
                <span className="font-mono text-slate-700 shrink-0">
                  {item.count} Usaha ({item.percent}%)
                </span>
              </div>

              <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                <div
                  className={`h-full bg-gradient-to-r ${item.color} rounded-full transition-all duration-500`}
                  style={{ width: `${item.percent}%` }}
                />
              </div>

              <p className="text-xs text-slate-600 mt-1">
                Rekomendasi: {item.note}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
