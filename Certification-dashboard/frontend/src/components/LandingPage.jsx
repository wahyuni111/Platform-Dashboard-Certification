import React from 'react';
import SimHalalLogo from './SimHalalLogo';

const PILLAR_OVERVIEW = [
  {
    num: '01',
    title: 'Legalitas usaha',
    desc: 'KTP pemilik, Nomor Induk Berusaha (NIB), kode KBLI pangan olahan, akun SIHALAL, dan surat permohonan.'
  },
  {
    num: '02',
    title: 'Bahan baku dan bumbu',
    desc: 'Daftar komposisi bahan, verifikasi bahan non-kritis, bukti halal bumbu kemasan, dan sumber air bersih.'
  },
  {
    num: '03',
    title: 'Dapur dan proses produksi',
    desc: 'Kebersihan area dapur, pemisahan alat masak khusus, catatan Manual SJPH, dan kemasan tertutup rapat.'
  },
  {
    num: '04',
    title: 'Penyelia dan komitmen',
    desc: 'Penunjukan penyelia halal muslim, salinan KTP penyelia, SK penetapan, ikrar bermaterai, serta kelayakan nama merek.'
  }
];

export default function LandingPage({ onNavigate }) {
  const handleNav = (e, target) => {
    e.preventDefault();
    if (onNavigate) onNavigate(target);
  };

  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col">
      {/* Header & Navigasi */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-[72px] flex items-center justify-between gap-2 sm:gap-3">
          <a
            href="/"
            onClick={(e) => handleNav(e, 'landing')}
            className="min-h-[44px] min-w-0 inline-flex items-center gap-2 sm:gap-2.5 rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nu-800"
          >
            <SimHalalLogo size="sm" decorative />
            <div className="min-w-0">
              <span className="block text-sm sm:text-base font-extrabold text-nu-900 leading-tight tracking-tight truncate">
                SIM-HALAL
              </span>
              <span className="hidden sm:block text-[11px] text-slate-600 font-medium leading-tight truncate">
                PR Fatayat NU Desa Mersi
              </span>
            </div>
          </a>

          <nav aria-label="Navigasi utama" className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
            <a
              href="#tentang"
              className="hidden md:inline-flex min-h-[44px] items-center px-3 text-sm font-semibold text-slate-700 hover:text-nu-900 rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nu-800 whitespace-nowrap"
            >
              Tentang
            </a>
            <a
              href="#persyaratan"
              className="hidden md:inline-flex min-h-[44px] items-center px-3 text-sm font-semibold text-slate-700 hover:text-nu-900 rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nu-800 whitespace-nowrap"
            >
              Yang Dicek
            </a>
            <a
              href="/masuk"
              onClick={(e) => handleNav(e, 'member')}
              className="min-h-[44px] inline-flex items-center justify-center px-3.5 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-bold border border-slate-300 bg-white text-slate-900 hover:bg-slate-50 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nu-800 whitespace-nowrap"
            >
              Masuk
            </a>
            <a
              href="/daftar"
              onClick={(e) => handleNav(e, 'register')}
              className="min-h-[44px] inline-flex items-center justify-center px-3.5 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-bold bg-nu-800 hover:bg-nu-900 text-white transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nu-800 whitespace-nowrap"
            >
              Daftar UMKM
            </a>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Full-Screen: Penjelasan Utama SIM-HALAL */}
        <section
          id="tentang"
          className="bg-[#0E2915] text-[#F0F7F2] min-h-[calc(100dvh-4rem)] sm:min-h-[calc(100dvh-72px)] flex flex-col justify-between"
        >
          <div className="max-w-7xl mx-auto w-full flex-1 px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-10 flex flex-col justify-between">
            <div className="my-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              <div className="lg:col-span-6 xl:col-span-7">
                <p className="text-xs sm:text-sm font-semibold text-[#FBBF24] mb-3 sm:mb-4">
                  Pendampingan Halal · PR Fatayat NU Desa Mersi
                </p>

                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#F0F7F2] tracking-tight leading-[1.12]">
                  Pendampingan sertifikasi halal untuk pelaku usaha Desa Mersi.
                </h1>

                <p className="mt-4 sm:mt-6 text-base sm:text-lg text-[#D0E1D4] leading-relaxed max-w-xl">
                  SIM-HALAL membantu pemilik usaha makanan dan minuman binaan Fatayat NU mengecek kelengkapan dokumen, bahan baku, dan dapur sebelum mendaftar sertifikasi halal jalur Self-Declare BPJPH.
                </p>

                <div className="mt-7 sm:mt-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5">
                  <a
                    href="/masuk"
                    onClick={(e) => handleNav(e, 'member')}
                    className="min-h-[48px] inline-flex items-center justify-center px-6 py-3 rounded-xl text-sm sm:text-base font-extrabold bg-[#FBBF24] hover:bg-[#F59E0B] text-[#0E2915] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FBBF24]"
                  >
                    Masuk ke Akun
                  </a>
                  <a
                    href="/daftar"
                    onClick={(e) => handleNav(e, 'register')}
                    className="min-h-[48px] inline-flex items-center justify-center px-6 py-3 rounded-xl text-sm sm:text-base font-bold border border-[#53A16A] bg-[#143D1F] hover:bg-[#1E4D2B] text-[#F0F7F2] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FBBF24]"
                  >
                    Daftar UMKM Baru
                  </a>
                </div>

                <div className="mt-4">
                  <a
                    href="/admin"
                    onClick={(e) => handleNav(e, 'admin')}
                    className="min-h-[44px] inline-flex items-center text-sm font-semibold text-[#B8D9C0] hover:text-white underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FBBF24] rounded"
                  >
                    Masuk sebagai pengurus atau pendamping halal
                  </a>
                </div>
              </div>

              <div className="lg:col-span-6 xl:col-span-5">
                <div className="overflow-hidden rounded-2xl border border-[#28663A] bg-[#143D1F] aspect-[4/3] sm:aspect-[16/10] lg:aspect-[4/5] lg:max-h-[calc(100dvh-11rem)] w-full">
                  <img
                    src="/images/umkm-showcase.jpg"
                    alt="Produk pangan olahan UMKM binaan Desa Mersi seperti keripik tempe, rempeyek, dan kue basah dalam kemasan rapi"
                    width={896}
                    height={1200}
                    fetchpriority="high"
                    className="w-full h-full object-cover object-center"
                  />
                </div>
              </div>
            </div>

            {/* Pita Bawah Hero */}
            <div className="mt-8 pt-5 border-t border-[#1E4D2B] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs sm:text-sm text-[#B8D9C0]">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-medium">
                <span>Cek 4 pilar SJPH</span>
                <span aria-hidden="true" className="text-[#53A16A]">/</span>
                <span>Unduh templat surat</span>
                <span aria-hidden="true" className="text-[#53A16A]">/</span>
                <span>Cetak lembar audit PDF</span>
              </div>
              <a
                href="#persyaratan"
                className="min-h-[44px] inline-flex items-center font-semibold text-[#FBBF24] hover:text-amber-200 underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FBBF24] rounded"
              >
                Pelajari 4 syarat pemeriksaan
              </a>
            </div>
          </div>
        </section>

        {/* Bagian 2: 4 Pilar Pemeriksaan */}
        <section id="persyaratan" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <div className="lg:col-span-5">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                Apa yang dicek sebelum daftar halal?
              </h2>
              <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
                Sebelum mengajukan berkas ke BPJPH, pendamping Fatayat NU bersama pemilik usaha memeriksa kelengkapan empat bagian berikut sesuai standar Sistem Jaminan Produk Halal (SJPH).
              </p>
            </div>

            <div className="lg:col-span-7">
              <ol className="divide-y divide-slate-200 border-t border-b border-slate-200">
                {PILLAR_OVERVIEW.map((item) => (
                  <li key={item.num} className="py-5 flex items-start gap-4 sm:gap-6">
                    <span className="font-mono text-sm font-bold text-nu-800 pt-0.5 shrink-0">
                      {item.num}
                    </span>
                    <div>
                      <h3 className="text-base font-bold text-slate-900">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                        {item.desc}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        {/* Bagian 3: Alur untuk Pelaku Usaha dan Pengurus */}
        <section className="bg-[#EBF3ED] border-y border-[#B8D9C0]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-14">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
              <div>
                <h2 className="text-xl font-extrabold text-[#0E2915]">
                  Untuk Pelaku Usaha
                </h2>
                <p className="mt-2 text-sm sm:text-base text-[#334155] leading-relaxed">
                  Masuk menggunakan nama usaha dan PIN untuk memantau syarat yang sudah terpenuhi, mengunduh templat surat permohonan atau daftar bahan, dan menyiapkan berkas sebelum kunjungan pendamping.
                </p>
                <div className="mt-4">
                  <a
                    href="/masuk"
                    onClick={(e) => handleNav(e, 'member')}
                    className="min-h-[44px] inline-flex items-center text-sm font-bold text-[#143D1F] hover:text-[#0E2915] underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nu-800 rounded"
                  >
                    Buka halaman masuk pelaku usaha
                  </a>
                </div>
              </div>

              <div className="pt-6 border-t border-[#B8D9C0] md:pt-0 md:border-t-0 md:border-l md:pl-10">
                <h2 className="text-xl font-extrabold text-[#0E2915]">
                  Untuk Pengurus dan Pendamping
                </h2>
                <p className="mt-2 text-sm sm:text-base text-[#334155] leading-relaxed">
                  Kelola daftar usaha binaan, periksa kendala dokumen yang paling sering muncul, verifikasi kriteria audit secara langsung, dan cetak lembar hasil pemeriksaan dalam format PDF.
                </p>
                <div className="mt-4">
                  <a
                    href="/admin"
                    onClick={(e) => handleNav(e, 'admin')}
                    className="min-h-[44px] inline-flex items-center text-sm font-bold text-[#143D1F] hover:text-[#0E2915] underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nu-800 rounded"
                  >
                    Masuk ke portal pengurus
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-600">
          <div>
            <span className="font-bold text-slate-900">SIM-HALAL</span>
            <span className="mx-2 text-slate-500" aria-hidden="true">/</span>
            <span>PR Fatayat NU Desa Mersi, Purwokerto Timur</span>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <a
              href="/masuk"
              onClick={(e) => handleNav(e, 'member')}
              className="min-h-[44px] inline-flex items-center font-semibold text-slate-700 hover:text-nu-900 underline underline-offset-2"
            >
              Masuk Pelaku Usaha
            </a>
            <a
              href="/daftar"
              onClick={(e) => handleNav(e, 'register')}
              className="min-h-[44px] inline-flex items-center font-semibold text-slate-700 hover:text-nu-900 underline underline-offset-2"
            >
              Daftar UMKM Baru
            </a>
            <a
              href="/admin"
              onClick={(e) => handleNav(e, 'admin')}
              className="min-h-[44px] inline-flex items-center font-semibold text-slate-700 hover:text-nu-900 underline underline-offset-2"
            >
              Masuk Pengurus
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
