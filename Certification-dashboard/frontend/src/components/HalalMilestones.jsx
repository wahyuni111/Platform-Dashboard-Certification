import React from 'react';
import { Check } from 'lucide-react';

export default function HalalMilestones({ milestones = [] }) {
  const completedCount = milestones.filter((m) => m.done).length;
  const currentStepIndex = milestones.findIndex((m) => !m.done);

  return (
    <section
      aria-labelledby="tahapan-heading"
      className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 shadow-nu"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 mb-5 border-b border-slate-200">
        <div>
          <h2 id="tahapan-heading" className="text-base sm:text-lg font-extrabold text-slate-900">
            Tahapan Sertifikasi Halal
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
            Urutan 5 tahap menuju pengajuan Sertifikat Halal BPJPH jalur Self-Declare.
          </p>
        </div>
        <span className="self-start sm:self-center text-xs font-bold text-nu-800 bg-nu-50 border border-nu-200 px-3 py-1 rounded-md shrink-0">
          {completedCount} dari {milestones.length} Tahap Selesai
        </span>
      </div>

      {/* Desktop: 5-column horizontal stepper | Mobile: clean vertical timeline */}
      <ol className="grid grid-cols-1 md:grid-cols-5 gap-4 md:gap-3">
        {milestones.map((m, idx) => {
          const isCurrent = idx === currentStepIndex;
          const isDone = Boolean(m.done);
          const isLast = idx === milestones.length - 1;

          const statusLabel = isDone
            ? 'Selesai'
            : isCurrent
              ? 'Tahap Saat Ini'
              : 'Menunggu';

          return (
            <li
              key={m.step}
              aria-current={isCurrent ? 'step' : undefined}
              className="relative flex md:flex-col gap-3.5 md:gap-3"
            >
              {/* Mobile vertical connector line */}
              {!isLast && (
                <span
                  aria-hidden="true"
                  className={`md:hidden absolute left-[15px] top-9 bottom-[-16px] w-0.5 ${
                    isDone ? 'bg-nu-700' : 'bg-slate-200'
                  }`}
                />
              )}

              {/* Step indicator row */}
              <div className="flex items-center md:w-full shrink-0">
                <div
                  className={`relative z-10 w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border-2 shrink-0 ${
                    isDone
                      ? 'bg-nu-800 border-nu-800 text-white'
                      : isCurrent
                        ? 'bg-amberNu-50 border-amberNu-600 text-amber-800'
                        : 'bg-white border-slate-300 text-slate-600'
                  }`}
                >
                  {isDone ? (
                    <Check className="w-4 h-4 stroke-[2.5]" aria-hidden="true" />
                  ) : (
                    <span>{m.step}</span>
                  )}
                </div>

                {/* Desktop horizontal connector line */}
                {!isLast && (
                  <span
                    aria-hidden="true"
                    className={`hidden md:block flex-1 h-0.5 ml-2 ${
                      isDone ? 'bg-nu-700' : 'bg-slate-200'
                    }`}
                  />
                )}
              </div>

              {/* Step content */}
              <div
                className={`flex-1 rounded-lg border p-3.5 ${
                  isDone
                    ? 'bg-nu-50/60 border-nu-200'
                    : isCurrent
                      ? 'bg-amberNu-50/70 border-amber-300'
                      : 'bg-slate-50/70 border-slate-200'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="text-[11px] font-bold text-slate-600">
                    Tahap {m.step}
                  </span>
                  <span
                    className={`text-[11px] font-bold px-2 py-0.5 rounded ${
                      isDone
                        ? 'bg-emerald-50 text-emerald-800'
                        : isCurrent
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {statusLabel}
                  </span>
                </div>

                <h3 className="text-sm font-bold text-slate-900 leading-snug">
                  {m.title}
                </h3>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  {m.desc}
                </p>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
