import React from 'react';
import { Check, Lock, ShieldCheck } from 'lucide-react';

export default function AuditChecklist({ member, isAdmin = false, onToggleCriterion }) {
  if (!member) return null;

  const canEdit = Boolean(isAdmin && onToggleCriterion);

  const pillars = [
    {
      id: 1,
      number: '01',
      title: 'Legalitas Usaha & Komitmen',
      subtitle: 'Identitas hukum pelaku usaha mikro dan izin edar',
      weight: '25%',
      items: [
        {
          key: 'ktp_pemilik',
          title: 'KTP Pemilik Usaha',
          desc: 'KTP-el warga Desa Mersi terverifikasi aktif.',
          passed: Boolean(member.ktp_pemilik),
          isLocked: true
        },
        {
          key: 'nib',
          title: 'NIB Berbasis OSS-RBA',
          desc: member.has_valid_nib
            ? `Nomor NIB ${member.nib} terdaftar valid.`
            : 'Belum memiliki NIB OSS-RBA (prasyarat wajib).',
          passed: Boolean(member.has_valid_nib),
          isLocked: false
        },
        {
          key: 'kbli',
          title: 'Kode KBLI Sesuai Pangan Olahan',
          desc: member.kbli
            ? 'Kode KBLI sesuai kelompok pangan/kudapan.'
            : 'Kode KBLI belum sesuai bidang pangan olahan.',
          passed: Boolean(member.kbli),
          isLocked: false
        },
        {
          key: 'sihalal',
          title: 'Akun SIHALAL Aktif (ptsp.halal.go.id)',
          desc: member.sihalal
            ? 'Akun BPJPH aktif dan tersinkronisasi.'
            : 'Akun belum dibuat atau belum diverifikasi.',
          passed: Boolean(member.sihalal),
          isLocked: false
        },
        {
          key: 'permohonan',
          title: 'Surat Permohonan Sertifikasi Halal',
          desc: member.permohonan
            ? 'Draf permohonan self-declare telah siap.'
            : 'Formulir permohonan belum dicetak atau ditandatangani.',
          passed: Boolean(member.permohonan),
          isLocked: false
        }
      ]
    },
    {
      id: 2,
      number: '02',
      title: 'Bahan Baku & Bumbu',
      subtitle: 'Kepastian status kehalalan komposisi bahan',
      weight: '35%',
      items: [
        {
          key: 'daftar_bahan',
          title: 'Formulir Rincian Semua Bahan Baku',
          desc: member.daftar_bahan
            ? 'Formula dan komposisi bahan tercatat lengkap.'
            : 'Daftar bahan dan bumbu belum dirinci lengkap.',
          passed: Boolean(member.daftar_bahan),
          isLocked: false
        },
        {
          key: 'bahan_nonkritis',
          title: 'Bahan Non-Kritis Masuk Positive List',
          desc: member.bahan_nonkritis
            ? 'Bahan nabati murni terverifikasi positive list.'
            : 'Status bahan baku non-kritis belum dipastikan.',
          passed: Boolean(member.bahan_nonkritis),
          isLocked: false
        },
        {
          key: 'bahan_kritis_halal',
          title: 'Bukti Sertifikat Halal Bumbu Olahan',
          desc: member.bahan_kritis_halal
            ? 'Foto label dan sertifikat halal bumbu kemasan lengkap.'
            : 'Bukti sertifikat halal bumbu/minyak kemasan belum ada.',
          passed: Boolean(member.bahan_kritis_halal),
          isLocked: false
        },
        {
          key: 'air_bersih',
          title: 'Sumber Air Bersih Standar Pangan',
          desc: member.air_bersih
            ? 'Air jernih tidak berbau dan higienis untuk pangan.'
            : 'Kualitas air dapur belum memenuhi standar pangan.',
          passed: Boolean(member.air_bersih),
          isLocked: false
        }
      ]
    },
    {
      id: 3,
      number: '03',
      title: 'Alur Proses Halal (PPH)',
      subtitle: 'Sanitasi, kebersihan dapur, dan pemisahan alat',
      weight: '25%',
      items: [
        {
          key: 'dapur_bersih',
          title: 'Sanitasi Dapur Produksi',
          desc: member.dapur_bersih
            ? 'Area dapur bersih, bebas najis dan hewan peliharaan.'
            : 'Area dapur masih perlu dibersihkan dan dipisahkan.',
          passed: Boolean(member.dapur_bersih),
          isLocked: false
        },
        {
          key: 'alat_khusus',
          title: 'Pemisahan Alat Masak & Wadah',
          desc: member.alat_khusus
            ? 'Wajan, pisau, dan wadah khusus pengolahan halal.'
            : 'Peralatan masak belum dipisahkan secara khusus.',
          passed: Boolean(member.alat_khusus),
          isLocked: false
        },
        {
          key: 'manual_sjph',
          title: 'Manual SJPH Tertulis (SOP PPH)',
          desc: member.manual_sjph
            ? 'Dokumen komitmen SJPH sederhana telah disusun.'
            : 'Belum menyusun dokumen Manual SJPH tertulis.',
          passed: Boolean(member.manual_sjph),
          isLocked: false
        },
        {
          key: 'kemasan_higienis',
          title: 'Kemasan Rapat Bebas Kontaminasi',
          desc: member.kemasan_higienis
            ? 'Kemasan produk tertutup rapat dan bersih.'
            : 'Kemasan masih terbuka atau rentan tercemar.',
          passed: Boolean(member.kemasan_higienis),
          isLocked: false
        }
      ]
    },
    {
      id: 4,
      number: '04',
      title: 'SDM & Komitmen Halal',
      subtitle: 'Penunjukan penyelia halal dan ikrar bermaterai',
      weight: '15%',
      items: [
        {
          key: 'penyelia_nama',
          title: 'Penyelia Halal Muslim',
          desc: `Penyelia halal ditunjuk: ${member.penyelia_nama || member.nama}.`,
          passed: Boolean(member.penyelia_nama),
          isLocked: true
        },
        {
          key: 'penyelia_ktp',
          title: 'Salinan KTP Penyelia Halal',
          desc: member.penyelia_ktp
            ? 'Fotokopi KTP penyelia sudah terlampir.'
            : 'Salinan KTP penyelia belum dikumpulkan.',
          passed: Boolean(member.penyelia_ktp),
          isLocked: false
        },
        {
          key: 'surat_penyelia',
          title: 'SK Penetapan Penyelia Halal',
          desc: member.surat_penyelia
            ? 'Surat keputusan penetapan telah ditandatangani.'
            : 'SK penetapan internal belum ditandatangani.',
          passed: Boolean(member.surat_penyelia),
          isLocked: false
        },
        {
          key: 'ikrar_materai',
          title: 'Ikrar Halal Bermaterai Rp10.000',
          desc: member.ikrar_materai
            ? 'Pernyataan ikrar bermaterai Rp10.000 sudah sah.'
            : 'Surat ikrar belum bermaterai atau belum ditandatangani.',
          passed: Boolean(member.ikrar_materai),
          isLocked: false
        },
        {
          key: 'nama_layak',
          title: 'Nama Merek Bebas Konotasi Haram',
          desc: member.nama_layak
            ? 'Nama usaha dan produk sesuai kaidah halal.'
            : 'Nama merek perlu disesuaikan agar layak halal.',
          passed: Boolean(member.nama_layak),
          isLocked: false
        }
      ]
    }
  ];

  const totalItems = pillars.reduce((sum, p) => sum + p.items.length, 0);
  const totalPassed = pillars.reduce(
    (sum, p) => sum + p.items.filter((i) => i.passed).length,
    0
  );

  return (
    <section
      aria-labelledby="kriteria-heading"
      className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 shadow-nu"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 mb-6 border-b border-slate-200">
        <div>
          <h2 id="kriteria-heading" className="text-base sm:text-lg font-extrabold text-slate-900">
            Rincian 4 Pilar Persyaratan SJPH ({totalPassed}/{totalItems} Terpenuhi)
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
            {canEdit
              ? 'Mode Pengurus: klik butir kriteria di bawah untuk memverifikasi dan memperbarui skor secara langsung.'
              : 'Status kelengkapan persyaratan usaha Anda. Verifikasi dan centang progres hanya dilakukan oleh pengurus/pendamping.'}
          </p>
        </div>

        {canEdit ? (
          <span className="self-start sm:self-center inline-flex items-center gap-1.5 text-xs font-bold text-nu-800 bg-nu-50 border border-nu-200 px-3 py-1.5 rounded-md shrink-0">
            <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Mode Verifikasi Pengurus</span>
          </span>
        ) : (
          <span className="self-start sm:self-center inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 bg-slate-100 border border-slate-200 px-3 py-1.5 rounded-md shrink-0">
            <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Hanya Baca (Pelaku Usaha)</span>
          </span>
        )}
      </div>

      {/* 4 Pillars Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {pillars.map((pillar) => {
          const passedInPillar = pillar.items.filter((i) => i.passed).length;

          return (
            <div
              key={pillar.id}
              className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 sm:p-5 flex flex-col"
            >
              {/* Pillar Header */}
              <div className="flex items-start justify-between gap-3 pb-3 mb-3 border-b border-slate-200">
                <div className="flex items-start gap-2.5 min-w-0">
                  <span className="font-mono text-xs font-bold text-nu-800 bg-nu-50 border border-nu-200 px-2 py-0.5 rounded shrink-0 mt-0.5">
                    {pillar.number}
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-sm sm:text-base font-bold text-slate-900 leading-snug">
                      {pillar.title}
                    </h3>
                    <p className="text-xs text-slate-600 mt-0.5">{pillar.subtitle}</p>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <p className="font-mono text-xs font-bold text-slate-900">
                    {passedInPillar}/{pillar.items.length}
                  </p>
                  <p className="text-[11px] text-slate-600">Bobot {pillar.weight}</p>
                </div>
              </div>

              {/* Pillar Items */}
              <ul className="space-y-2">
                {pillar.items.map((item) => {
                  const isInteractive = canEdit && !item.isLocked;

                  const innerContent = (
                    <>
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3 min-w-0">
                          <span
                            aria-hidden="true"
                            className={`mt-0.5 w-5 h-5 rounded-full flex items-center justify-center shrink-0 border ${
                              item.passed
                                ? 'bg-nu-800 border-nu-800 text-white'
                                : 'bg-white border-slate-400 text-transparent'
                            }`}
                          >
                            <Check className="w-3 h-3 stroke-[3]" />
                          </span>

                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-slate-900 leading-snug">
                              {item.title}
                            </p>
                            <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                              {item.desc}
                            </p>
                          </div>
                        </div>

                        <span
                          className={`text-xs font-semibold px-2 py-0.5 rounded shrink-0 ${
                            item.passed
                              ? 'bg-emerald-50 text-emerald-800'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {item.passed ? 'Terpenuhi' : 'Belum'}
                        </span>
                      </div>
                    </>
                  );

                  if (isInteractive) {
                    return (
                      <li key={item.key}>
                        <button
                          type="button"
                          aria-pressed={item.passed}
                          onClick={() => onToggleCriterion(item.key)}
                          className={`w-full min-h-[48px] text-left p-3 rounded-lg border transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-nu-800 ${
                            item.passed
                              ? 'bg-white border-nu-200 hover:border-nu-700'
                              : 'bg-white border-slate-200 hover:border-slate-500'
                          }`}
                        >
                          {innerContent}
                        </button>
                      </li>
                    );
                  }

                  return (
                    <li
                      key={item.key}
                      className={`p-3 rounded-lg border ${
                        item.passed
                          ? 'bg-white border-nu-200'
                          : 'bg-white border-slate-200'
                      }`}
                    >
                      {innerContent}
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </div>
    </section>
  );
}
