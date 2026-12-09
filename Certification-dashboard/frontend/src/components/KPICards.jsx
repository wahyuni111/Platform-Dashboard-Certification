import React from 'react';
import { CheckCircle2, AlertTriangle, XCircle, Users, ArrowUpRight } from 'lucide-react';

export default function KPICards({ stats, onCardClick }) {
  const cards = [
    {
      type: 'Siap Daftar',
      title: 'Siap Daftar',
      sub: 'Skor ≥ 80%',
      count: stats?.siap_daftar ?? 0,
      pct: stats?.siap_daftar_pct ?? 0,
      icon: CheckCircle2,
      border: 'border-emerald-200 hover:border-emerald-500',
      text: 'text-emerald-800',
      badge: 'bg-emerald-100 text-emerald-800',
      desc: 'Lihat daftar & cetak'
    },
    {
      type: 'Perlu Pendampingan',
      title: 'Perlu Pendampingan',
      sub: 'Skor 50–79%',
      count: stats?.pendampingan ?? 0,
      pct: stats?.pendampingan_pct ?? 0,
      icon: AlertTriangle,
      border: 'border-amber-200 hover:border-amber-500',
      text: 'text-amber-800',
      badge: 'bg-amber-100 text-amber-800',
      desc: 'Lihat daftar & cetak'
    },
    {
      type: 'Belum Siap',
      title: 'Belum Siap',
      sub: 'Skor < 50%',
      count: stats?.belum_siap ?? 0,
      pct: stats?.belum_siap_pct ?? 0,
      icon: XCircle,
      border: 'border-rose-200 hover:border-rose-500',
      text: 'text-rose-800',
      badge: 'bg-rose-100 text-rose-800',
      desc: 'Lihat daftar & cetak'
    },
    {
      type: 'ALL',
      title: 'Total Terdata',
      sub: 'Semua pelaku usaha',
      count: stats?.total ?? 0,
      pct: stats?.total > 0 ? 100 : 0,
      icon: Users,
      border: 'border-nu-200 hover:border-nu-600',
      text: 'text-nu-900',
      badge: 'bg-nu-100 text-nu-800',
      desc: 'Lihat rekapitulasi'
    }
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 mb-8">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <button
            type="button"
            key={card.type}
            onClick={() => onCardClick(card.type)}
            className={`group relative w-full text-left p-5 rounded-2xl bg-white border ${card.border} shadow-sm hover:shadow-md transition-all duration-200 cursor-pointer overflow-hidden flex flex-col justify-between focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nu-800`}
          >
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold ${card.badge}`}>
                  <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                  {card.title}
                </span>
                <span className="text-slate-500 group-hover:text-slate-700 transition-colors" aria-hidden="true">
                  <ArrowUpRight className="w-4 h-4" />
                </span>
              </div>

              <div className="flex items-baseline gap-2 mb-1">
                <span className={`text-3xl sm:text-4xl font-extrabold ${card.text}`}>
                  {card.count}
                </span>
                <span className="text-sm font-semibold text-slate-600">
                  Usaha ({card.pct}%)
                </span>
              </div>

              <p className="text-xs text-slate-600 font-medium">
                {card.sub}
              </p>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600 group-hover:text-nu-800 font-medium transition-colors w-full">
              <span>{card.desc}</span>
            </div>
          </button>
        );
      })}
    </div>
  );
}
