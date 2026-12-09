import React from 'react';
import SimHalalLogo from './SimHalalLogo';

/**
 * Tata letak split-screen untuk halaman masuk dan pendaftaran UMKM:
 * foto produk jualan di sisi kiri (desktop) / banner atas (mobile & tablet),
 * dan form utama di sisi kanan.
 */
export default function AuthSplitLayout({
  title,
  subtitle,
  onBackHome,
  children,
  footer
}) {
  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col lg:grid lg:grid-cols-2">
      {/* Kiri (desktop) / Atas (mobile & tablet): Foto Jualan UMKM */}
      <aside
        aria-label="Foto produk UMKM binaan"
        className="relative h-40 sm:h-52 md:h-60 lg:h-screen lg:sticky lg:top-0 overflow-hidden bg-nu-900"
      >
        <img
          src="/images/umkm-showcase.jpg"
          alt="Aneka produk makanan kemasan keripik tempe, rempeyek, dan kue tradisional UMKM Desa Mersi"
          width={896}
          height={1200}
          fetchpriority="high"
          className="w-full h-full object-cover object-center"
        />

        {/* Logo di kiri atas (tautan kembali ke beranda) */}
        <a
          href="/"
          onClick={(e) => {
            if (onBackHome) {
              e.preventDefault();
              onBackHome();
            }
          }}
          aria-label="Kembali ke beranda SIM-HALAL"
          className="absolute top-4 left-4 sm:top-5 sm:left-5 lg:top-7 lg:left-7 z-10 min-h-[44px] inline-flex items-center gap-2.5 bg-white hover:bg-slate-50 border border-slate-200 rounded-2xl px-3 py-2 shadow-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nu-800"
        >
          <SimHalalLogo size="sm" decorative />
          <div>
            <p className="text-sm font-extrabold text-nu-900 leading-tight tracking-tight">
              SIM-HALAL
            </p>
            <p className="text-[11px] text-slate-600 font-medium leading-tight">
              PR Fatayat NU Desa Mersi
            </p>
          </div>
        </a>
      </aside>

      {/* Kanan: Area Form Login / Pendaftaran */}
      <main className="flex-1 flex flex-col justify-center px-5 py-7 sm:px-10 sm:py-10 lg:px-14 xl:px-20 bg-white">
        <div className="w-full max-w-md mx-auto">
          {title && (
            <div className="mb-6">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                {title}
              </h1>
              {subtitle && (
                <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                  {subtitle}
                </p>
              )}
            </div>
          )}

          {children}

          {footer && (
            <div className="mt-6 pt-5 border-t border-slate-200">
              {footer}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
