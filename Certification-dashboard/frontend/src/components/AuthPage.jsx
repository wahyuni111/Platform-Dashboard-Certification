import React, { useState, useEffect, useRef, useMemo } from 'react';
import AuthSplitLayout from './AuthSplitLayout';
import {
  ShieldCheck,
  User,
  Eye,
  EyeOff,
  Search,
  ChevronDown,
  ChevronUp,
  X,
  Check,
  Store,
  ArrowLeft,
  AlertCircle,
  RefreshCw
} from 'lucide-react';

const ADMIN_USERNAME = 'pengurus.mersi';
const ADMIN_PASSWORD = 'fatayat2026';

export default function AuthPage({
  portalType = 'member', // 'member' | 'admin'
  onSwitchPortal,
  members = [],
  isLoadingMembers = false,
  loadError = '',
  onRetryLoad,
  onLogin
}) {
  const isAdminPortal = portalType === 'admin';
  const [activeTab, setActiveTab] = useState(isAdminPortal ? 'admin' : 'member');

  useEffect(() => {
    setActiveTab(isAdminPortal ? 'admin' : 'member');
  }, [isAdminPortal]);

  const effectiveMembers = useMemo(() => {
    return Array.isArray(members) ? members : [];
  }, [members]);

  // Member login state (kosong secara default, tanpa akun dummy)
  const [selectedMemberId, setSelectedMemberId] = useState('');
  const [searchMemberQuery, setSearchMemberQuery] = useState('');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const comboboxRef = useRef(null);

  const selectedMember = useMemo(() => {
    if (!selectedMemberId) return null;
    return effectiveMembers.find((m) => m.id === selectedMemberId) || null;
  }, [effectiveMembers, selectedMemberId]);

  // Jika daftar anggota berubah dan ID terpilih sudah tidak ada, reset pilihan
  useEffect(() => {
    if (selectedMemberId && !effectiveMembers.some((m) => m.id === selectedMemberId)) {
      setSelectedMemberId('');
      setSearchMemberQuery('');
    }
  }, [effectiveMembers, selectedMemberId]);

  useEffect(() => {
    function handleClickOutside(event) {
      if (comboboxRef.current && !comboboxRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
        if (selectedMember) {
          setSearchMemberQuery(`${selectedMember.nama} • ${selectedMember.usaha}`);
        }
      }
    }
    function handleKeyDown(event) {
      if (event.key === 'Escape' && isDropdownOpen) {
        setIsDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [selectedMember, isDropdownOpen]);

  const filteredMembers = useMemo(() => {
    if (!searchMemberQuery.trim()) return effectiveMembers;
    const q = searchMemberQuery.toLowerCase().trim();
    if (
      selectedMember &&
      `${selectedMember.nama} • ${selectedMember.usaha}`.toLowerCase() === q
    ) {
      return effectiveMembers;
    }
    return effectiveMembers.filter((m) => {
      const matchName = m.nama && m.nama.toLowerCase().includes(q);
      const matchUsaha = m.usaha && m.usaha.toLowerCase().includes(q);
      const matchId = m.id && m.id.toLowerCase().includes(q);
      const matchKat = m.kategori && m.kategori.toLowerCase().includes(q);
      return matchName || matchUsaha || matchId || matchKat;
    });
  }, [effectiveMembers, searchMemberQuery, selectedMember]);

  const handleSelectMember = (m) => {
    setSelectedMemberId(m.id);
    setSearchMemberQuery(`${m.nama} • ${m.usaha}`);
    setIsDropdownOpen(false);
    setMemberError('');
  };

  const [memberPassword, setMemberPassword] = useState('');
  const [showMemberPass, setShowMemberPass] = useState(false);
  const [memberError, setMemberError] = useState('');

  // Admin login state (kosong secara default, tanpa tombol Mode Demo)
  const [adminUsername, setAdminUsername] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [showAdminPass, setShowAdminPass] = useState(false);
  const [adminError, setAdminError] = useState('');

  const handleMemberSubmit = (e) => {
    if (e) e.preventDefault();
    setMemberError('');

    if (!selectedMember) {
      setMemberError('Pilih nama pemilik atau nama usaha Anda dari daftar terlebih dahulu.');
      return;
    }

    const enteredPin = String(memberPassword || '').trim();
    if (!enteredPin) {
      setMemberError('Masukkan 6 angka PIN yang Anda buat saat pendaftaran.');
      return;
    }

    const expectedPin = String(selectedMember.pin || '').trim();
    if (!expectedPin) {
      setMemberError('Akun ini belum memiliki PIN aktif. Hubungi pengurus Fatayat NU Desa Mersi.');
      return;
    }

    if (enteredPin !== expectedPin) {
      setMemberError('PIN tidak sesuai. Periksa kembali 6 angka PIN Anda.');
      return;
    }

    onLogin({
      role: 'member',
      memberId: selectedMember.id,
      userName: selectedMember.nama,
      businessName: selectedMember.usaha
    });
  };

  const handleAdminSubmit = (e) => {
    if (e) e.preventDefault();
    setAdminError('');

    const username = adminUsername.trim();
    if (!username || !adminPassword) {
      setAdminError('Masukkan username dan kata sandi pengurus.');
      return;
    }

    if (username.toLowerCase() !== ADMIN_USERNAME || adminPassword !== ADMIN_PASSWORD) {
      setAdminError('Username atau kata sandi pengurus tidak sesuai.');
      return;
    }

    onLogin({
      role: 'admin',
      memberId: null,
      userName: 'Pengurus Fatayat NU Mersi',
      businessName: 'Sekretariat PPH Fatayat NU'
    });
  };

  const portalFooter = isAdminPortal ? (
    <button
      type="button"
      onClick={() => onSwitchPortal && onSwitchPortal('member')}
      className="min-h-[44px] inline-flex items-center gap-1.5 text-sm font-bold text-nu-800 hover:text-nu-900 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nu-800 rounded"
    >
      <ArrowLeft className="w-4 h-4" aria-hidden="true" />
      <span>Masuk Pelaku Usaha</span>
    </button>
  ) : (
    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
      <span>Pengurus atau pendamping halal?</span>
      <button
        type="button"
        onClick={() => onSwitchPortal && onSwitchPortal('admin')}
        className="min-h-[44px] inline-flex items-center gap-1.5 font-bold text-nu-800 hover:text-nu-900 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nu-800 rounded px-1"
      >
        <ShieldCheck className="w-4 h-4 text-nu-700" aria-hidden="true" />
        <span>Masuk Pengurus</span>
      </button>
    </div>
  );

  return (
    <AuthSplitLayout
      title={isAdminPortal ? 'Masuk Pengurus' : 'Masuk ke Akun'}
      subtitle={
        isAdminPortal
          ? 'Masuk menggunakan akun pengurus untuk memantau dan memverifikasi kesiapan UMKM.'
          : 'Pilih nama usaha yang sudah terdaftar dan masukkan PIN untuk melihat progres sertifikasi halal.'
      }
      onBackHome={() => onSwitchPortal && onSwitchPortal('landing')}
      footer={portalFooter}
    >
      {isAdminPortal ? (
        <form onSubmit={handleAdminSubmit} noValidate className="space-y-4">
          {adminError && (
            <div
              role="alert"
              className="p-3 bg-red-50 text-red-700 text-xs font-semibold rounded-xl border border-red-200 flex items-start gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{adminError}</span>
            </div>
          )}

          <div>
            <label htmlFor="adminUsernameInput" className="block text-xs font-bold text-slate-800 mb-1.5">
              Username Pengurus
            </label>
            <input
              id="adminUsernameInput"
              type="text"
              autoComplete="username"
              value={adminUsername}
              onChange={(e) => {
                setAdminUsername(e.target.value);
                if (adminError) setAdminError('');
              }}
              placeholder="Masukkan username pengurus"
              className="w-full min-h-[46px] text-sm px-3.5 py-2.5 rounded-xl border border-slate-400 bg-white text-slate-900 placeholder:text-slate-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-nu-800"
              required
            />
          </div>

          <div>
            <label htmlFor="adminPasswordInput" className="block text-xs font-bold text-slate-800 mb-1.5">
              Kata Sandi
            </label>
            <div className="relative">
              <input
                id="adminPasswordInput"
                type={showAdminPass ? 'text' : 'password'}
                autoComplete="current-password"
                value={adminPassword}
                onChange={(e) => {
                  setAdminPassword(e.target.value);
                  if (adminError) setAdminError('');
                }}
                placeholder="Masukkan kata sandi"
                className="w-full min-h-[46px] text-sm px-3.5 py-2.5 pr-12 rounded-xl border border-slate-400 bg-white text-slate-900 placeholder:text-slate-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-nu-800"
                required
              />
              <button
                type="button"
                onClick={() => setShowAdminPass(!showAdminPass)}
                aria-label={showAdminPass ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                className="absolute inset-y-0 right-0 min-w-[44px] flex items-center justify-center text-slate-600 hover:text-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-nu-800 rounded-r-xl"
              >
                {showAdminPass ? (
                  <EyeOff className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <Eye className="w-4 h-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              className="w-full min-h-[48px] py-3 px-6 rounded-xl bg-nu-800 hover:bg-nu-900 active:bg-nu-900 text-white font-bold text-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nu-800"
            >
              Masuk ke Dashboard Pengurus
            </button>
          </div>
        </form>
      ) : (
        <>
          {/* Tab Masuk / Daftar */}
          <div className="grid grid-cols-2 bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs font-bold mb-5">
            <button
              type="button"
              onClick={() => setActiveTab('member')}
              className={`min-h-[44px] py-2 px-3 rounded-lg transition-colors flex items-center justify-center gap-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-nu-800 ${
                activeTab === 'member'
                  ? 'bg-white text-nu-900 shadow-sm font-extrabold border border-slate-200'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <User className="w-4 h-4 text-emerald-700 flex-shrink-0" aria-hidden="true" />
              <span>Masuk</span>
            </button>

            <button
              type="button"
              onClick={() => onSwitchPortal && onSwitchPortal('register')}
              className="min-h-[44px] py-2 px-3 rounded-lg transition-colors flex items-center justify-center gap-2 text-slate-600 hover:text-slate-900 hover:bg-white/70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-nu-800"
            >
              <Store className="w-4 h-4 text-nu-800 flex-shrink-0" aria-hidden="true" />
              <span>Daftar UMKM Baru</span>
            </button>
          </div>

          {activeTab === 'member' && (
            <>
              {isLoadingMembers && effectiveMembers.length === 0 ? (
                <div
                  role="status"
                  className="p-5 rounded-xl border border-slate-200 bg-slate-50 text-center space-y-2"
                >
                  <p className="text-sm font-bold text-slate-800">Memuat data pelaku usaha...</p>
                  <p className="text-xs text-slate-600">
                    Sedang mengambil daftar UMKM terdaftar dari database.
                  </p>
                </div>
              ) : loadError && effectiveMembers.length === 0 ? (
                <div
                  role="alert"
                  className="p-5 rounded-xl border border-red-200 bg-red-50 space-y-3"
                >
                  <div className="flex items-start gap-2.5 text-red-800">
                    <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                    <div className="text-xs leading-relaxed">
                      <p className="font-bold text-sm">Gagal memuat daftar UMKM</p>
                      <p className="mt-1">{loadError}</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {onRetryLoad && (
                      <button
                        type="button"
                        onClick={onRetryLoad}
                        className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-red-300 text-red-800 font-bold text-xs hover:bg-red-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-nu-800"
                      >
                        <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Muat Ulang</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onSwitchPortal && onSwitchPortal('register')}
                      className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-nu-800 text-white font-bold text-xs hover:bg-nu-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-nu-800"
                    >
                      <span>Daftar UMKM Baru</span>
                    </button>
                  </div>
                </div>
              ) : effectiveMembers.length === 0 ? (
                <div className="p-5 rounded-xl border border-slate-200 bg-slate-50 space-y-4">
                  <div>
                    <h2 className="text-base font-extrabold text-slate-900">
                      Belum ada UMKM terdaftar
                    </h2>
                    <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                      Database masih kosong. Silakan daftarkan usaha Anda terlebih dahulu untuk membuat akun dan PIN masuk.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSwitchPortal && onSwitchPortal('register')}
                    className="w-full min-h-[48px] py-3 px-5 rounded-xl bg-nu-800 hover:bg-nu-900 active:bg-nu-900 text-white font-bold text-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nu-800"
                  >
                    Daftar UMKM Baru
                  </button>
                </div>
              ) : (
                <form onSubmit={handleMemberSubmit} noValidate className="space-y-4">
                  {memberError && (
                    <div
                      role="alert"
                      className="p-3 bg-red-50 text-red-700 text-xs font-semibold rounded-xl border border-red-200 flex items-start gap-2"
                    >
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{memberError}</span>
                    </div>
                  )}

                  {/* Pilih / Ketik Nama Pelaku Usaha */}
                  <div ref={comboboxRef} className="relative">
                    <label htmlFor="memberSearchInput" className="block text-xs font-bold text-slate-800 mb-1.5">
                      Nama Pemilik atau Usaha
                    </label>

                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                        <Search className="w-4 h-4 text-emerald-700" aria-hidden="true" />
                      </div>

                      <input
                        id="memberSearchInput"
                        type="text"
                        value={searchMemberQuery}
                        onChange={(e) => {
                          setSearchMemberQuery(e.target.value);
                          setSelectedMemberId('');
                          setIsDropdownOpen(true);
                          if (memberError) setMemberError('');
                        }}
                        onFocus={() => setIsDropdownOpen(true)}
                        placeholder="Ketik nama pemilik atau usaha..."
                        autoComplete="off"
                        className="w-full min-h-[46px] text-sm font-semibold bg-white border border-slate-400 hover:border-nu-700 text-slate-900 placeholder:text-slate-500 rounded-xl pl-10 pr-24 py-2.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-nu-800 transition-colors"
                      />

                      <div className="absolute inset-y-0 right-0 pr-1 flex items-center">
                        {searchMemberQuery && (
                          <button
                            type="button"
                            onClick={() => {
                              setSearchMemberQuery('');
                              setSelectedMemberId('');
                              setIsDropdownOpen(true);
                            }}
                            aria-label="Hapus ketikan"
                            className="min-w-[44px] min-h-[44px] flex items-center justify-center text-slate-600 hover:text-slate-900 hover:bg-slate-200 rounded-lg transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-nu-800"
                          >
                            <X className="w-4 h-4" aria-hidden="true" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setIsDropdownOpen((prev) => !prev)}
                          aria-label={isDropdownOpen ? 'Tutup daftar pilihan' : 'Buka daftar pilihan'}
                          aria-expanded={isDropdownOpen}
                          className="min-w-[44px] min-h-[44px] text-nu-800 hover:bg-nu-100 rounded-lg transition-colors flex items-center justify-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-nu-800"
                        >
                          {isDropdownOpen ? (
                            <ChevronUp className="w-5 h-5 text-nu-800" aria-hidden="true" />
                          ) : (
                            <ChevronDown className="w-5 h-5 text-nu-800" aria-hidden="true" />
                          )}
                        </button>
                      </div>
                    </div>

                    {isDropdownOpen && (
                      <div className="absolute left-0 right-0 top-full mt-2 bg-white border border-slate-300 rounded-xl shadow-lg z-50 overflow-hidden">
                        <div className="px-3.5 py-2.5 bg-slate-100 border-b border-slate-200 flex items-center justify-between text-[11px] text-slate-700 font-bold">
                          <span>Pilih usaha Anda</span>
                          <span className="bg-white px-2 py-0.5 rounded-md border border-slate-200 text-nu-800">
                            {filteredMembers.length} UMKM
                          </span>
                        </div>

                        <div className="max-h-60 overflow-y-auto divide-y divide-slate-100">
                          {filteredMembers.length > 0 ? (
                            filteredMembers.map((m) => {
                              const isSelected = m.id === selectedMemberId;
                              return (
                                <button
                                  key={m.id}
                                  type="button"
                                  onClick={() => handleSelectMember(m)}
                                  className={`w-full min-h-[48px] px-3.5 py-2.5 text-left flex items-center justify-between gap-2.5 transition-colors hover:bg-emerald-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-nu-800 ${
                                    isSelected ? 'bg-emerald-50 text-emerald-950 font-bold' : 'text-slate-800'
                                  }`}
                                >
                                  <div className="flex items-center gap-2.5 min-w-0">
                                    <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-200 text-slate-800 flex-shrink-0">
                                      {m.id}
                                    </span>
                                    <div className="min-w-0">
                                      <div className="text-xs sm:text-sm font-bold truncate">
                                        {m.nama}
                                      </div>
                                      <div className="text-[11px] text-slate-600 truncate">
                                        {m.usaha} &bull; <span className="text-emerald-800">{m.kategori}</span>
                                      </div>
                                    </div>
                                  </div>

                                  {isSelected && (
                                    <Check className="w-4 h-4 text-emerald-700 flex-shrink-0" aria-hidden="true" />
                                  )}
                                </button>
                              );
                            })
                          ) : (
                            <div className="p-4 text-center">
                              <p className="text-xs text-slate-600 mb-2">
                                Nama &ldquo;<span className="font-bold text-slate-900">{searchMemberQuery}</span>&rdquo; tidak ditemukan.
                              </p>
                              <button
                                type="button"
                                onClick={() => {
                                  setIsDropdownOpen(false);
                                  if (onSwitchPortal) onSwitchPortal('register');
                                }}
                                className="min-h-[44px] px-2 text-xs font-bold text-nu-800 hover:text-nu-900 underline"
                              >
                                + Daftarkan Usaha Baru
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* PIN Pelaku Usaha */}
                  <div>
                    <label htmlFor="memberPasswordInput" className="block text-xs font-bold text-slate-800 mb-1.5">
                      PIN (6 Angka)
                    </label>
                    <div className="relative">
                      <input
                        id="memberPasswordInput"
                        type={showMemberPass ? 'text' : 'password'}
                        inputMode="numeric"
                        maxLength={6}
                        autoComplete="current-password"
                        value={memberPassword}
                        onChange={(e) => {
                          setMemberPassword(e.target.value.replace(/[^0-9]/g, ''));
                          if (memberError) setMemberError('');
                        }}
                        placeholder="Masukkan 6 angka PIN Anda"
                        className="w-full min-h-[46px] text-sm font-mono px-3.5 py-2.5 pr-12 rounded-xl border border-slate-400 bg-white text-slate-900 placeholder:text-slate-500 placeholder:font-sans focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-nu-800"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowMemberPass(!showMemberPass)}
                        aria-label={showMemberPass ? 'Sembunyikan PIN' : 'Tampilkan PIN'}
                        className="absolute inset-y-0 right-0 min-w-[44px] flex items-center justify-center text-slate-600 hover:text-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-nu-800 rounded-r-xl"
                      >
                        {showMemberPass ? (
                          <EyeOff className="w-4 h-4" aria-hidden="true" />
                        ) : (
                          <Eye className="w-4 h-4" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      className="w-full min-h-[48px] py-3 px-6 rounded-xl bg-nu-800 hover:bg-nu-900 active:bg-nu-900 text-white font-bold text-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nu-800"
                    >
                      Masuk ke Dashboard
                    </button>
                  </div>
                </form>
              )}
            </>
          )}
        </>
      )}
    </AuthSplitLayout>
  );
}
