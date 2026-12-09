import React, { useState, useMemo } from 'react';
import { ArrowLeft, CheckCircle2, Eye, EyeOff, AlertCircle } from 'lucide-react';
import AuthSplitLayout from './AuthSplitLayout';
import { PRESET_CATEGORIES, OTHER_CATEGORY_VALUE } from '../utils/categories';
import { recalculateMemberClient } from '../utils/auditCalculator';

export default function RegisterUmkmPage({
  members = [],
  onBackToLogin,
  onBackHome,
  onRegisterNewMember,
  onEnterDashboard
}) {
  const effectiveMembers = useMemo(() => {
    return Array.isArray(members) ? members : [];
  }, [members]);

  const [form, setForm] = useState({
    nama: '',
    usaha: '',
    kategori: PRESET_CATEGORIES[0].value,
    customKategori: '',
    kontak: '',
    alamat: '',
    hasNIB: false,
    nib: '',
    pin: ''
  });

  const [showPin, setShowPin] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [registeredMember, setRegisteredMember] = useState(null);
  const [saveSource, setSaveSource] = useState('');

  const isOtherCategory = form.kategori === OTHER_CATEGORY_VALUE;

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (fieldErrors[key]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
    if (submitError) setSubmitError('');
  };

  const validate = () => {
    const errors = {};

    if (!form.nama.trim()) {
      errors.nama = 'Masukkan nama lengkap pemilik usaha.';
    }

    if (!form.usaha.trim()) {
      errors.usaha = 'Masukkan nama usaha atau merek produk Anda.';
    }

    if (isOtherCategory) {
      const customTrim = form.customKategori.trim();
      if (!customTrim) {
        errors.customKategori = 'Tuliskan kategori produk usaha Anda.';
      } else if (customTrim.length < 2) {
        errors.customKategori = 'Nama kategori minimal 2 huruf.';
      }
    }

    const cleanPhone = form.kontak.replace(/[^0-9]/g, '');
    if (!cleanPhone) {
      errors.kontak = 'Masukkan nomor WhatsApp aktif yang bisa dihubungi.';
    } else if (cleanPhone.length < 10 || cleanPhone.length > 15) {
      errors.kontak = 'Nomor WhatsApp harus terdiri dari 10 sampai 15 angka.';
    }

    if (!form.alamat.trim()) {
      errors.alamat = 'Masukkan alamat dapur atau lokasi produksi usaha.';
    }

    if (form.hasNIB) {
      const cleanNib = form.nib.replace(/[^0-9]/g, '');
      if (!cleanNib) {
        errors.nib = 'Masukkan nomor NIB Anda, atau pilih "Belum punya NIB".';
      } else if (cleanNib.length !== 13) {
        errors.nib = 'Nomor NIB terdiri dari 13 angka.';
      }
    }

    const cleanPin = form.pin.replace(/[^0-9]/g, '');
    if (!cleanPin) {
      errors.pin = 'Buat PIN 6 angka untuk masuk ke akun Anda nanti.';
    } else if (cleanPin.length !== 6) {
      errors.pin = 'PIN harus tepat 6 angka.';
    }

    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');

    const errors = validate();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      const firstKey = Object.keys(errors)[0];
      const el = document.getElementById(`reg-${firstKey}`);
      if (el) el.focus();
      return;
    }

    setIsSubmitting(true);

    try {
      let maxNum = 0;
      effectiveMembers.forEach((m) => {
        const match = String(m.id || '').toUpperCase().match(/^FTY-(\d+)$/);
        if (match) {
          const num = parseInt(match[1], 10);
          if (num > maxNum) maxNum = num;
        }
      });
      const newId = `FTY-${String(maxNum + 1).padStart(3, '0')}`;
      const cleanNib = form.hasNIB ? form.nib.replace(/[^0-9]/g, '') : '';
      const resolvedKategori = isOtherCategory
        ? form.customKategori.trim()
        : form.kategori;

      const rawMemberData = {
        id: newId,
        nama: form.nama.trim(),
        usaha: form.usaha.trim(),
        kategori: resolvedKategori,
        kontak: form.kontak.replace(/[^0-9]/g, ''),
        alamat: form.alamat.trim(),
        nib: form.hasNIB && cleanNib ? cleanNib : '-',
        pin: form.pin.replace(/[^0-9]/g, ''),
        ktp_pemilik: true,
        kbli: form.hasNIB && cleanNib.length === 13,
        sihalal: false,
        permohonan: false,
        daftar_bahan: false,
        bahan_nonkritis: false,
        bahan_kritis_halal: false,
        air_bersih: true,
        dapur_bersih: false,
        alat_khusus: false,
        manual_sjph: false,
        kemasan_higienis: true,
        penyelia_nama: form.nama.trim(),
        penyelia_ktp: false,
        surat_penyelia: false,
        ikrar_materai: false,
        nama_layak: true
      };

      const newMemberData = recalculateMemberClient(rawMemberData);

      let finalMember = newMemberData;
      let finalSource = 'local';

      if (onRegisterNewMember) {
        const result = await Promise.resolve(onRegisterNewMember(newMemberData));
        if (result && result.member) {
          finalMember = result.member;
          finalSource = result.source || 'local';
        }
      }

      setRegisteredMember(finalMember);
      setSaveSource(finalSource);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setSubmitError(
        err?.message || 'Pendaftaran gagal disimpan. Silakan coba beberapa saat lagi.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const footerLink = registeredMember ? null : (
    <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-slate-600">
      <span>Sudah pernah mendaftar?</span>
      <button
        type="button"
        onClick={onBackToLogin}
        className="min-h-[44px] px-2 inline-flex items-center font-bold text-nu-800 hover:text-nu-900 underline underline-offset-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nu-800 rounded"
      >
        Masuk di sini
      </button>
    </div>
  );

  return (
    <AuthSplitLayout
      title={registeredMember ? undefined : 'Daftar UMKM Baru'}
      subtitle={
        registeredMember
          ? undefined
          : 'Isi data usaha Anda untuk mendaftar pendampingan sertifikasi halal gratis di Desa Mersi.'
      }
      onBackHome={onBackHome || onBackToLogin}
      footer={footerLink}
    >
      {!registeredMember && (
        <div className="mb-5">
          <button
            type="button"
            onClick={onBackToLogin}
            className="min-h-[44px] inline-flex items-center gap-1.5 text-xs font-bold text-nu-800 hover:text-nu-900 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nu-800 rounded px-1 -ml-1"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Kembali ke halaman masuk</span>
          </button>
        </div>
      )}

      {registeredMember ? (
        /* SUCCESS STATE */
        <section
          aria-labelledby="success-heading"
          className="bg-slate-50 border border-slate-200 rounded-2xl p-5 sm:p-6"
        >
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-nu-100 text-nu-800 mb-4">
            <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
          </div>

          <h1 id="success-heading" className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Pendaftaran Berhasil
          </h1>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed">
            {saveSource === 'supabase'
              ? 'Data usaha Anda sudah tersimpan di database SIM-HALAL. Simpan nomor ID anggota dan PIN Anda untuk masuk kembali nanti.'
              : saveSource === 'backend'
                ? 'Data usaha Anda sudah tersimpan di server lokal SIM-HALAL. Simpan nomor ID anggota dan PIN Anda untuk masuk kembali nanti.'
                : 'Data usaha Anda tersimpan sementara di perangkat ini karena server database sedang offline. Simpan nomor ID anggota di bawah ini.'}
          </p>

          <dl className="mt-5 bg-white border border-slate-200 rounded-xl p-4 space-y-3 text-sm">
            <div className="flex items-center justify-between gap-3">
              <dt className="text-slate-600">ID Anggota</dt>
              <dd className="font-mono font-bold text-nu-800 bg-nu-50 px-2.5 py-1 rounded">
                {registeredMember.id}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3 border-t border-slate-200 pt-3">
              <dt className="text-slate-600">Pemilik Usaha</dt>
              <dd className="font-semibold text-slate-900 text-right">{registeredMember.nama}</dd>
            </div>
            <div className="flex items-center justify-between gap-3 border-t border-slate-200 pt-3">
              <dt className="text-slate-600">Nama Usaha</dt>
              <dd className="font-semibold text-slate-900 text-right">{registeredMember.usaha}</dd>
            </div>
            <div className="flex items-center justify-between gap-3 border-t border-slate-200 pt-3">
              <dt className="text-slate-600">Kategori</dt>
              <dd className="font-semibold text-slate-900 text-right">{registeredMember.kategori}</dd>
            </div>
            <div className="flex items-center justify-between gap-3 border-t border-slate-200 pt-3">
              <dt className="text-slate-600">Status NIB</dt>
              <dd className="font-semibold text-slate-900 text-right">
                {registeredMember.has_valid_nib ? registeredMember.nib : 'Belum punya NIB'}
              </dd>
            </div>
          </dl>

          <div className="mt-6 space-y-3">
            <button
              type="button"
              onClick={() =>
                onEnterDashboard &&
                onEnterDashboard({
                  role: 'member',
                  memberId: registeredMember.id,
                  userName: registeredMember.nama,
                  businessName: registeredMember.usaha
                })
              }
              className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-nu-800 hover:bg-nu-900 active:bg-nu-900 text-white font-bold text-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nu-800"
            >
              Lanjut ke Dashboard Saya
            </button>

            <button
              type="button"
              onClick={onBackToLogin}
              className="w-full min-h-[44px] px-5 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-900 font-semibold text-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nu-800"
            >
              Kembali ke Halaman Masuk
            </button>
          </div>
        </section>
      ) : (
        /* REGISTRATION FORM */
        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          {submitError && (
            <div
              role="alert"
              className="p-3.5 rounded-lg bg-red-50 border border-red-300 text-red-700 text-sm flex items-start gap-2.5"
            >
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{submitError}</span>
            </div>
          )}

          {/* Nama Pemilik */}
          <div>
            <label htmlFor="reg-nama" className="block text-sm font-bold text-slate-900 mb-1.5">
              Nama Lengkap Pemilik
            </label>
            <input
              id="reg-nama"
              type="text"
              autoComplete="name"
              value={form.nama}
              onChange={(e) => updateField('nama', e.target.value)}
              placeholder="Nama lengkap sesuai KTP"
              aria-invalid={Boolean(fieldErrors.nama)}
              aria-describedby={fieldErrors.nama ? 'reg-nama-error' : undefined}
              className={`w-full min-h-[46px] px-3.5 py-2.5 text-base rounded-lg border bg-white text-slate-900 placeholder:text-slate-500 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-nu-800 ${
                fieldErrors.nama ? 'border-red-600 bg-red-50/40' : 'border-slate-500 hover:border-slate-700'
              }`}
            />
            {fieldErrors.nama && (
              <p id="reg-nama-error" role="alert" className="mt-1.5 text-sm font-medium text-red-700">
                {fieldErrors.nama}
              </p>
            )}
          </div>

          {/* Nama Usaha */}
          <div>
            <label htmlFor="reg-usaha" className="block text-sm font-bold text-slate-900 mb-1.5">
              Nama Usaha atau Merek
            </label>
            <input
              id="reg-usaha"
              type="text"
              autoComplete="organization"
              value={form.usaha}
              onChange={(e) => updateField('usaha', e.target.value)}
              placeholder="Nama merek atau usaha Anda"
              aria-invalid={Boolean(fieldErrors.usaha)}
              aria-describedby={fieldErrors.usaha ? 'reg-usaha-error' : undefined}
              className={`w-full min-h-[46px] px-3.5 py-2.5 text-base rounded-lg border bg-white text-slate-900 placeholder:text-slate-500 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-nu-800 ${
                fieldErrors.usaha ? 'border-red-600 bg-red-50/40' : 'border-slate-500 hover:border-slate-700'
              }`}
            />
            {fieldErrors.usaha && (
              <p id="reg-usaha-error" role="alert" className="mt-1.5 text-sm font-medium text-red-700">
                {fieldErrors.usaha}
              </p>
            )}
          </div>

          {/* Kategori & WhatsApp */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className={isOtherCategory ? 'sm:col-span-2' : ''}>
              <label htmlFor="reg-kategori" className="block text-sm font-bold text-slate-900 mb-1.5">
                Kategori Produk
              </label>
              <select
                id="reg-kategori"
                value={form.kategori}
                onChange={(e) => {
                  const val = e.target.value;
                  updateField('kategori', val);
                  if (val !== OTHER_CATEGORY_VALUE) {
                    updateField('customKategori', '');
                  }
                }}
                className="w-full min-h-[46px] px-3.5 py-2.5 text-base rounded-lg border border-slate-500 hover:border-slate-700 bg-white text-slate-900 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-nu-800"
              >
                {PRESET_CATEGORIES.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
                <option value={OTHER_CATEGORY_VALUE}>Lainnya (isi sendiri)</option>
              </select>

              {isOtherCategory && (
                <div className="mt-3 p-4 rounded-xl bg-nu-50/70 border border-nu-200">
                  <label
                    htmlFor="reg-customKategori"
                    className="block text-sm font-bold text-slate-900 mb-1.5"
                  >
                    Tulis Kategori Produk Anda
                  </label>
                  <input
                    id="reg-customKategori"
                    type="text"
                    maxLength={80}
                    value={form.customKategori}
                    onChange={(e) => updateField('customKategori', e.target.value)}
                    placeholder="Contoh: Frozen Food, Catering, Kue Kering, Olahan Daging"
                    aria-invalid={Boolean(fieldErrors.customKategori)}
                    aria-describedby={
                      fieldErrors.customKategori
                        ? 'reg-customKategori-error'
                        : 'reg-customKategori-hint'
                    }
                    className={`w-full min-h-[46px] px-3.5 py-2.5 text-base rounded-lg border bg-white text-slate-900 placeholder:text-slate-500 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-nu-800 ${
                      fieldErrors.customKategori
                        ? 'border-red-600 bg-red-50/40'
                        : 'border-slate-500 hover:border-slate-700'
                    }`}
                  />
                  {fieldErrors.customKategori ? (
                    <p
                      id="reg-customKategori-error"
                      role="alert"
                      className="mt-1.5 text-sm font-medium text-red-700"
                    >
                      {fieldErrors.customKategori}
                    </p>
                  ) : (
                    <p id="reg-customKategori-hint" className="mt-1.5 text-xs text-slate-600">
                      Isi jenis makanan, minuman, atau produk pangan lainnya sesuai usaha Anda.
                    </p>
                  )}
                </div>
              )}
            </div>

            <div className={isOtherCategory ? 'sm:col-span-2' : ''}>
              <label htmlFor="reg-kontak" className="block text-sm font-bold text-slate-900 mb-1.5">
                Nomor WhatsApp Aktif
              </label>
              <input
                id="reg-kontak"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                value={form.kontak}
                onChange={(e) => updateField('kontak', e.target.value)}
                placeholder="Contoh: 081234567890"
                aria-invalid={Boolean(fieldErrors.kontak)}
                aria-describedby={fieldErrors.kontak ? 'reg-kontak-error' : 'reg-kontak-hint'}
                className={`w-full min-h-[46px] px-3.5 py-2.5 text-base rounded-lg border bg-white text-slate-900 placeholder:text-slate-500 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-nu-800 ${
                  fieldErrors.kontak ? 'border-red-600 bg-red-50/40' : 'border-slate-500 hover:border-slate-700'
                }`}
              />
              {fieldErrors.kontak ? (
                <p id="reg-kontak-error" role="alert" className="mt-1.5 text-sm font-medium text-red-700">
                  {fieldErrors.kontak}
                </p>
              ) : (
                <p id="reg-kontak-hint" className="mt-1.5 text-xs text-slate-600">
                  Dipakai untuk komunikasi pendampingan.
                </p>
              )}
            </div>
          </div>

          {/* Alamat */}
          <div>
            <label htmlFor="reg-alamat" className="block text-sm font-bold text-slate-900 mb-1.5">
              Alamat Dapur / Tempat Produksi
            </label>
            <input
              id="reg-alamat"
              type="text"
              autoComplete="street-address"
              value={form.alamat}
              onChange={(e) => updateField('alamat', e.target.value)}
              placeholder="Contoh: Desa Mersi RT 02 RW 01, Purwokerto Timur"
              aria-invalid={Boolean(fieldErrors.alamat)}
              aria-describedby={fieldErrors.alamat ? 'reg-alamat-error' : undefined}
              className={`w-full min-h-[46px] px-3.5 py-2.5 text-base rounded-lg border bg-white text-slate-900 placeholder:text-slate-500 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-nu-800 ${
                fieldErrors.alamat ? 'border-red-600 bg-red-50/40' : 'border-slate-500 hover:border-slate-700'
              }`}
            />
            {fieldErrors.alamat && (
              <p id="reg-alamat-error" role="alert" className="mt-1.5 text-sm font-medium text-red-700">
                {fieldErrors.alamat}
              </p>
            )}
          </div>

          {/* Status NIB */}
          <fieldset className="pt-2 border-t border-slate-200">
            <legend className="text-sm font-bold text-slate-900 mb-2.5">
              Apakah usaha Anda sudah punya NIB?
            </legend>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label
                className={`min-h-[46px] px-3.5 py-2.5 rounded-lg border flex items-center gap-2.5 text-sm font-semibold transition-colors ${
                  !form.hasNIB
                    ? 'border-nu-800 bg-nu-50 text-nu-900'
                    : 'border-slate-400 bg-white text-slate-800 hover:bg-slate-50'
                }`}
              >
                <input
                  type="radio"
                  name="hasNIB"
                  checked={!form.hasNIB}
                  onChange={() => {
                    updateField('hasNIB', false);
                    updateField('nib', '');
                  }}
                  className="w-4 h-4 accent-nu-800"
                />
                <span>Belum punya NIB</span>
              </label>

              <label
                className={`min-h-[46px] px-3.5 py-2.5 rounded-lg border flex items-center gap-2.5 text-sm font-semibold transition-colors ${
                  form.hasNIB
                    ? 'border-nu-800 bg-nu-50 text-nu-900'
                    : 'border-slate-400 bg-white text-slate-800 hover:bg-slate-50'
                }`}
              >
                <input
                  type="radio"
                  name="hasNIB"
                  checked={form.hasNIB}
                  onChange={() => updateField('hasNIB', true)}
                  className="w-4 h-4 accent-nu-800"
                />
                <span>Sudah punya NIB</span>
              </label>
            </div>

            {form.hasNIB ? (
              <div className="mt-3">
                <label htmlFor="reg-nib" className="block text-sm font-bold text-slate-900 mb-1.5">
                  Nomor NIB (13 Angka)
                </label>
                <input
                  id="reg-nib"
                  type="text"
                  inputMode="numeric"
                  maxLength={13}
                  value={form.nib}
                  onChange={(e) => updateField('nib', e.target.value.replace(/[^0-9]/g, ''))}
                  placeholder="Contoh: 1234567890123"
                  aria-invalid={Boolean(fieldErrors.nib)}
                  aria-describedby={fieldErrors.nib ? 'reg-nib-error' : undefined}
                  className={`w-full min-h-[46px] px-3.5 py-2.5 text-base font-mono rounded-lg border bg-white text-slate-900 placeholder:text-slate-500 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-nu-800 ${
                    fieldErrors.nib ? 'border-red-600 bg-red-50/40' : 'border-slate-500 hover:border-slate-700'
                  }`}
                />
                {fieldErrors.nib && (
                  <p id="reg-nib-error" role="alert" className="mt-1.5 text-sm font-medium text-red-700">
                    {fieldErrors.nib}
                  </p>
                )}
              </div>
            ) : (
              <p className="mt-3 text-xs sm:text-sm text-amber-800 bg-amberNu-50 border border-amber-200 rounded-lg px-3.5 py-2.5 leading-relaxed">
                Tidak masalah jika belum punya NIB. Pendamping Fatayat NU akan membantu pembuatannya setelah Anda terdaftar.
              </p>
            )}
          </fieldset>

          {/* Buat PIN */}
          <div className="pt-2 border-t border-slate-200">
            <label htmlFor="reg-pin" className="block text-sm font-bold text-slate-900 mb-1.5">
              Buat PIN Masuk (6 Angka)
            </label>
            <div className="relative">
              <input
                id="reg-pin"
                type={showPin ? 'text' : 'password'}
                inputMode="numeric"
                maxLength={6}
                autoComplete="new-password"
                value={form.pin}
                onChange={(e) => updateField('pin', e.target.value.replace(/[^0-9]/g, ''))}
                placeholder="Masukkan 6 angka"
                aria-invalid={Boolean(fieldErrors.pin)}
                aria-describedby={fieldErrors.pin ? 'reg-pin-error' : 'reg-pin-hint'}
                className={`w-full min-h-[46px] pl-3.5 pr-12 py-2.5 text-base font-mono tracking-widest rounded-lg border bg-white text-slate-900 placeholder:text-slate-500 placeholder:tracking-normal placeholder:font-sans transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-nu-800 ${
                  fieldErrors.pin ? 'border-red-600 bg-red-50/40' : 'border-slate-500 hover:border-slate-700'
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPin((prev) => !prev)}
                aria-label={showPin ? 'Sembunyikan PIN' : 'Tampilkan PIN'}
                className="absolute inset-y-0 right-0 min-w-[44px] flex items-center justify-center text-slate-600 hover:text-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-nu-800 rounded-r-lg"
              >
                {showPin ? (
                  <EyeOff className="w-5 h-5" aria-hidden="true" />
                ) : (
                  <Eye className="w-5 h-5" aria-hidden="true" />
                )}
              </button>
            </div>
            {fieldErrors.pin ? (
              <p id="reg-pin-error" role="alert" className="mt-1.5 text-sm font-medium text-red-700">
                {fieldErrors.pin}
              </p>
            ) : (
              <p id="reg-pin-hint" className="mt-1.5 text-xs text-slate-600">
                Gunakan 6 angka yang mudah Anda ingat untuk masuk lagi nanti.
              </p>
            )}
          </div>

          {/* Submit Button */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={isSubmitting}
              aria-busy={isSubmitting}
              className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-nu-800 hover:bg-nu-900 active:bg-nu-900 disabled:bg-slate-400 text-white font-bold text-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nu-800"
            >
              {isSubmitting ? 'Menyimpan pendaftaran...' : 'Daftarkan Usaha Saya'}
            </button>
          </div>
        </form>
      )}
    </AuthSplitLayout>
  );
}
