import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { Phone, MapPin, FileText, CheckCircle2, AlertTriangle, Clock, ShieldCheck } from 'lucide-react';
import HalalMilestones from './HalalMilestones';
import ComparisonColumns from './ComparisonColumns';
import DocumentUploadTasks from './DocumentUploadTasks';
import AuditChecklist from './AuditChecklist';
import ActionBox from './ActionBox';

export default function MemberDetailView({
  member,
  totalMembers = 0,
  isAdmin = false,
  onToggleCriterion,
  onUpdateMemberData,
  onPrintAudit
}) {
  // Trigger celebration confetti if score reaches 100% (respect reduced motion)
  useEffect(() => {
    if (!member) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (member.skor === 100 && !prefersReduced) {
      confetti({
        particleCount: 50,
        spread: 55,
        origin: { y: 0.6 }
      });
    }
  }, [member?.skor]);

  if (!member) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 py-14 px-6 text-center shadow-sm">
        <p className="text-base font-bold text-slate-900">
          {totalMembers === 0
            ? 'Belum ada UMKM terdaftar'
            : 'Belum ada usaha yang dipilih'}
        </p>
        <p className="mt-1.5 text-sm text-slate-600 max-w-md mx-auto">
          {totalMembers === 0
            ? 'Detail progres sertifikasi halal akan tampil di sini setelah pelaku usaha mendaftar.'
            : 'Pilih salah satu pelaku usaha dari daftar di bagian atas untuk melihat progres sertifikasinya.'}
        </p>
      </div>
    );
  }

  const getStatusTheme = (skor) => {
    if (skor >= 80) {
      return {
        badge: 'bg-emerald-50 text-emerald-800 border-emerald-300',
        bar: 'bg-nu-800',
        label: 'Siap Daftar BPJPH',
        icon: CheckCircle2
      };
    }
    if (skor >= 50) {
      return {
        badge: 'bg-amberNu-50 text-amber-800 border-amber-300',
        bar: 'bg-amberNu-600',
        label: 'Perlu Pendampingan',
        icon: AlertTriangle
      };
    }
    return {
      badge: 'bg-rose-50 text-rose-800 border-rose-200',
      bar: 'bg-rose-700',
      label: 'Belum Siap',
      icon: Clock
    };
  };

  const theme = getStatusTheme(member.skor);
  const StatusIcon = theme.icon;

  return (
    <div className="space-y-6">
      {/* 1. Ringkasan Profil & Skor Kesiapan */}
      <section
        aria-label="Ringkasan profil dan skor kesiapan"
        className="bg-white rounded-xl border border-slate-200 border-t-4 border-t-nu-800 p-5 sm:p-7 shadow-nu"
      >
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          {/* Kiri: Identitas Usaha */}
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="font-mono text-xs font-bold bg-slate-100 text-slate-800 px-2.5 py-0.5 rounded border border-slate-200">
                {member.id}
              </span>
              <span className="text-xs font-semibold bg-nu-50 text-nu-800 px-2.5 py-0.5 rounded border border-nu-200">
                {member.kategori}
              </span>
            </div>

            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
              {member.usaha}
            </h1>
            <p className="text-sm font-medium text-slate-600 mt-0.5">
              Pemilik: <span className="font-semibold text-slate-900">{member.nama}</span>
              {' · '}
              Penyelia: <span className="font-semibold text-slate-900">{member.penyelia_nama || member.nama}</span>
            </p>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 mt-4 text-xs sm:text-sm text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <Phone className="w-4 h-4 text-slate-500 shrink-0" aria-hidden="true" />
                <span>{member.formatted_phone || member.kontak || '-'}</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-slate-500 shrink-0" aria-hidden="true" />
                <span>{member.alamat || '-'}</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-slate-500 shrink-0" aria-hidden="true" />
                <span>
                  NIB:{' '}
                  <strong className={member.has_valid_nib ? 'text-nu-800' : 'text-rose-800'}>
                    {member.has_valid_nib ? member.nib : 'Belum ada'}
                  </strong>
                </span>
              </span>
            </div>
          </div>

          {/* Kanan: Ringkasan Skor */}
          <div className="w-full lg:w-72 p-4 rounded-xl bg-slate-50 border border-slate-200 shrink-0">
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-xs font-bold text-slate-600">
                Skor Kesiapan SJPH
              </span>
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-xs font-bold border ${theme.badge}`}
              >
                <StatusIcon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{member.status || theme.label}</span>
              </span>
            </div>

            <div className="flex items-baseline gap-2 mb-3">
              <span className="text-3xl sm:text-4xl font-extrabold text-slate-900 font-mono">
                {member.skor}%
              </span>
              <span className="text-xs text-slate-600">
                dari 100%
              </span>
            </div>

            <div
              className="w-full bg-slate-200 rounded-full h-2 overflow-hidden"
              role="progressbar"
              aria-valuenow={member.skor}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Persentase kesiapan sertifikasi halal"
            >
              <div
                className={`h-full ${theme.bar} rounded-full transition-all duration-300`}
                style={{ width: `${member.skor}%` }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. Tahapan Sertifikasi Halal (5 Tahap Jelas) */}
      <HalalMilestones milestones={member.journey_milestones || []} />

      {/* 3. Matriks 4 Pilar Kriteria (Read-only untuk Pelaku Usaha, Interaktif hanya untuk Admin) */}
      <AuditChecklist
        member={member}
        isAdmin={isAdmin}
        onToggleCriterion={isAdmin ? onToggleCriterion : undefined}
      />

      {/* 4. Unggah Berkas & Unduh Template (Pelaku Usaha tidak bisa centang progres otomatis) */}
      <DocumentUploadTasks
        member={member}
        onUpdateMemberData={onUpdateMemberData}
        onToggleCriterion={isAdmin ? onToggleCriterion : undefined}
      />

      {/* 5. Ringkasan Terpenuhi vs Perlu Dilengkapi */}
      <ComparisonColumns
        completedItems={member.completed_items || []}
        pendingItems={member.pending_items || []}
      />

      {/* 6. Bantuan & Cetak Laporan */}
      <ActionBox
        member={member}
        onPrintAudit={onPrintAudit}
      />
    </div>
  );
}
