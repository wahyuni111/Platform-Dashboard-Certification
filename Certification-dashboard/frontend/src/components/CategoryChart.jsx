import React from 'react';
import { PieChart as PieIcon } from 'lucide-react';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Doughnut } from 'react-chartjs-2';

ChartJS.register(ArcElement, Tooltip, Legend);

export default function CategoryChart({ categories }) {
  const labels = Array.isArray(categories?.labels) ? categories.labels : [];
  const dataValues = Array.isArray(categories?.data) ? categories.data : [];
  const percentages = Array.isArray(categories?.percentages) ? categories.percentages : [];
  const colors = Array.isArray(categories?.colors) ? categories.colors : [];
  const totalCount = dataValues.reduce((a, b) => a + b, 0);

  const chartData = {
    labels,
    datasets: [
      {
        data: dataValues,
        backgroundColor: colors,
        borderColor: '#ffffff',
        borderWidth: 2,
        hoverOffset: 6
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          boxWidth: 12,
          padding: 12,
          color: '#334155',
          font: {
            family: "'Plus Jakarta Sans', sans-serif",
            size: 11
          }
        }
      },
      tooltip: {
        callbacks: {
          label: function (context) {
            const count = context.raw || 0;
            const pct = percentages[context.dataIndex] || 0;
            return ` ${context.label}: ${count} Usaha (${pct}%)`;
          }
        }
      }
    },
    cutout: '68%'
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm flex flex-col justify-between">
      <div className="flex items-center gap-2 mb-4 pb-3 border-b border-slate-100">
        <div className="p-2 bg-nu-50 rounded-xl text-nu-700">
          <PieIcon className="w-5 h-5" aria-hidden="true" />
        </div>
        <div>
          <h2 className="text-base sm:text-lg font-bold text-slate-900">
            Kategori Produk
          </h2>
          <p className="text-xs text-slate-600">
            Distribusi kategori UMKM termasuk kategori lainnya
          </p>
        </div>
      </div>

      {totalCount === 0 || labels.length === 0 ? (
        <div className="my-auto py-12 px-4 text-center rounded-xl bg-slate-50 border border-dashed border-slate-300">
          <p className="text-sm font-bold text-slate-800">Belum ada data kategori</p>
          <p className="mt-1 text-xs text-slate-600 leading-relaxed max-w-xs mx-auto">
            Grafik kategori produk akan muncul otomatis setelah pelaku usaha mulai mendaftar.
          </p>
        </div>
      ) : (
        <>
          <div className="relative h-56 sm:h-64 my-auto">
            <Doughnut data={chartData} options={chartOptions} />
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none pb-8">
              <span className="text-2xl font-extrabold text-nu-900">
                {totalCount}
              </span>
              <span className="text-[11px] font-semibold text-slate-600">Total UMKM</span>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 grid grid-cols-2 sm:grid-cols-3 gap-2 text-center">
            {labels.map((lbl, idx) => (
              <div key={lbl} className="bg-slate-50 border border-slate-200/80 rounded-xl p-2.5">
                <div className="flex items-center justify-center gap-1.5 mb-0.5">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: colors[idx] || '#1E4D2B' }}
                    aria-hidden="true"
                  />
                  <span className="text-xs text-slate-700 font-semibold truncate" title={lbl}>
                    {lbl}
                  </span>
                </div>
                <span className="text-sm font-bold text-slate-900 font-mono">
                  {dataValues[idx]} ({percentages[idx]}%)
                </span>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
