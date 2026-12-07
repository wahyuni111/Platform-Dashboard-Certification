import React from 'react';
import { MessageCircle, Printer } from 'lucide-react';
import { openWhatsApp } from '../services/whatsapp';

export default function ActionBox({ member, onPrintAudit }) {
  if (!member) return null;

  return (
    <div className="bg-nu-800 text-white rounded-2xl p-5 sm:p-6 shadow-nu mb-8">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
        <div>
          <h3 className="text-lg sm:text-xl font-bold">
            Cetak &amp; Konsultasi
          </h3>
          <p className="text-xs sm:text-sm text-nu-100 max-w-xl mt-1 leading-relaxed">
            Unduh lembar hasil audit PDF atau hubungi pendamping lewat WhatsApp.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          {/* Button Cetak Lembar Audit (PDF) */}
          <button
            type="button"
            onClick={onPrintAudit}
            className="flex-1 md:flex-initial min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-bold text-sm bg-white text-nu-900 hover:bg-nu-50 transition-colors"
          >
            <Printer className="w-4 h-4 text-nu-800" aria-hidden="true" />
            <span>Cetak PDF</span>
          </button>

          {/* Button WhatsApp Consultation */}
          <button
            type="button"
            onClick={() => openWhatsApp(member)}
            className="flex-1 md:flex-initial min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-bold text-sm bg-emerald-600 hover:bg-emerald-700 text-white transition-colors"
          >
            <MessageCircle className="w-4 h-4" aria-hidden="true" />
            <span>Konsultasi WhatsApp</span>
          </button>
        </div>
      </div>
    </div>
  );
}
