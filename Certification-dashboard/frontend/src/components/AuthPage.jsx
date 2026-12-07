import React, { useState, useEffect, useRef, useMemo } from 'react';
import defaultMembersData from '../../../backend/data/members.json';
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
  ArrowLeft
} from 'lucide-react';

export default function AuthPage({
  portalType = 'member', // 'member' | 'admin'
  onSwitchPortal,
  members = [],
  onLogin
}) {
  const isAdminPortal = portalType === 'admin';
  const [activeTab, setActiveTab] = useState(isAdminPortal ? 'admin' : 'member');

  useEffect(() => {
    setActiveTab(isAdminPortal ? 'admin' : 'member');
  }, [isAdminPortal]);

  // Pastikan data anggota selalu tersedia dari master data
  const effectiveMembers = useMemo(() => {
    return Array.isArray(members) && members.length > 0 ? members : defaultMembersData;
  }, [members]);

  // Member login state
  const [selectedMemberId, setSelectedMemberId] = useState(
    effectiveMembers[0]?.id || 'FTY-001'
  );

  const selectedMember = useMemo(() => {
    return (
      effectiveMembers.find((m) => m.id === selectedMemberId) ||
      effectiveMembers[0] ||
      null
    );
  }, [effectiveMembers, selectedMemberId]);

  const [searchMemberQuery, setSearchMemberQuery] = useState(
    selectedMember ? `${selectedMember.nama} • ${selectedMember.usaha}` : ''
  );
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const comboboxRef = useRef(null);

  useEffect(() => {
    if (selectedMember && !isDropdownOpen) {
      setSearchMemberQuery(`${selectedMember.nama} • ${selectedMember.usaha}`);
    }
  }, [selectedMember, isDropdownOpen]);

  useEffect(() => {
    function handleClickOutside(event) {
      if (comboboxRef.current && !comboboxRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
        if (selectedMember) {
          setSearchMemberQuery(`${selectedMember.nama} • ${selectedMember.usaha}`);
        }
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [selectedMember]);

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

  const [memberPassword, setMemberPassword] = useState('123456');
  const [showMemberPass, setShowMemberPass] = useState(false);
  const [memberError, setMemberError] = useState('');

  // Admin login state
  const [adminUsername, setAdminUsername] = useState('pengurus.mersi');
  const [adminPassword, setAdminPassword] = useState('fatayat2026');
  const [showAdminPass, setShowAdminPass] = useState(false);
  const [adminError, setAdminError] = useState('');

  const handleMemberSubmit = (e) => {
    if (e) e.preventDefault();
    setMemberError('');
    if (!memberPassword) {
      setMemberError('Masukkan PIN akun Anda (PIN standar: 123456).');
      return;
    }
    const target = effectiveMembers.find((m) => m.id === selectedMemberId) || effectiveMembers[0];
    if (!target) {
      setMemberError('Pilih nama pemilik atau nama usaha dari daftar terlebih dahulu.');
      return;
    }
    const expectedPin = target.pin ? String(target.pin) : '123456';
    if (String(memberPassword).trim() !== expectedPin) {
      setMemberError('PIN tidak sesuai. Periksa kembali 6 angka PIN Anda.');
      return;
    }
    onLogin({
      role: 'member',
      memberId: target.id,
      userName: target.nama,
      businessName: target.usaha
    });
  };

  const handleQuickMemberLogin = (memberId) => {
    const target = effectiveMembers.find((m) => m.id === memberId) || effectiveMembers[0];
    if (!target) return;
    setSelectedMemberId(memberId);
    setSearchMemberQuery(`${target.nama} • ${target.usaha}`);
    setMemberPassword('123456');
    onLogin({
      role: 'member',
      memberId: target.id,
      userName: target.nama,
      businessName: target.usaha
    });
  };

  const handleAdminSubmit = (e) => {
    if (e) e.preventDefault();
    setAdminError('');
    if (!adminUsername || !adminPassword) {
      setAdminError('Masukkan username dan kata sandi pengurus.');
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
          : 'Pilih nama usaha Anda dan masukkan PIN untuk melihat progres sertifikasi halal.'
      }
      onBackHome={() => onSwitchPortal && onSwitchPortal('landing')}
      footer={portalFooter}
    >
      {isAdminPortal ? (
        <form onSubmit={handleAdminSubmit} className="space-y-4">
          {adminError && (
            <div role="alert" className="p-3 bg-red-50 text-red-700 text-xs font-semibold rounded-xl border border-red-200">
              {adminError}
            </div>
          )}

          <div>
            <label htmlFor="adminUsernameInput" className="block text-xs font-bold text-slate-800 mb-1.5">
              Username
            </label>
            <input
              id="adminUsernameInput"
              type="text"
              value={adminUsername}
              onChange={(e) => setAdminUsername(e.target.value)}
              placeholder="pengurus.mersi"
              className="w-full min-h-[46px] text-sm px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 focus:border-nu-700 focus:ring-2 focus:ring-nu-700/20 outline-none"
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
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full min-h-[46px] text-sm px-3.5 py-2.5 pr-12 rounded-xl border border-slate-300 bg-white text-slate-900 focus:border-nu-700 focus:ring-2 focus:ring-nu-700/20 outline-none"
                required
              />
              <button
                type="button"
                onClick={() => setShowAdminPass(!showAdminPass)}
                aria-label={showAdminPass ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                className="absolute inset-y-0 right-0 min-w-[44px] flex items-center justify-center text-slate-500 hover:text-slate-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-nu-800 rounded-r-xl"
              >
                {showAdminPass ? <EyeOff className="w-4 h-4" aria-hidden="true" /> : <Eye className="w-4 h-4" aria-hidden="true" />}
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

          <div className="text-center">
            <button
              type="button"
              onClick={() => {
                setAdminUsername('pengurus.mersi');
                setAdminPassword('fatayat2026');
                handleAdminSubmit();
              }}
              className="min-h-[44px] px-2 text-xs font-bold text-nu-800 hover:text-nu-900 underline underline-offset-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-nu-800 rounded"
            >
              Masuk cepat (Mode Demo)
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
              className={`min-h-[44px] py-2 px-3 rounded-lg transition-colors flex items-center justify-center gap-2 ${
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
              className="min-h-[44px] py-2 px-3 rounded-lg transition-colors flex items-center justify-center gap-2 text-slate-600 hover:text-slate-900 hover:bg-white/70"
            >
              <Store className="w-4 h-4 text-nu-800 flex-shrink-0" aria-hidden="true" />
              <span>Daftar UMKM Baru</span>
            </button>
          </div>

          {activeTab === 'member' && (
            <form onSubmit={handleMemberSubmit} className="space-y-4">
              {memberError && (
                <div role="alert" className="p-3 bg-red-50 text-red-700 text-xs font-semibold rounded-xl border border-red-200">
                  {memberError}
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
                      setIsDropdownOpen(true);
                    }}
                    onFocus={() => setIsDropdownOpen(true)}
                    placeholder="Ketik nama pemilik atau usaha..."
                    autoComplete="off"
                    className="w-full min-h-[46px] text-sm font-semibold bg-slate-50 border border-slate-300 hover:border-nu-600 text-slate-900 rounded-xl pl-10 pr-24 py-2.5 focus:ring-2 focus:ring-nu-600/25 focus:border-nu-700 outline-none transition-colors"
                  />

                  <div className="absolute inset-y-0 right-0 pr-1 flex items-center">
                    {searchMemberQuery && (
                      <button
                        type="button"
                        onClick={() => {
                          setSearchMemberQuery('');
                          setIsDropdownOpen(true);
                        }}
                        aria-label="Hapus ketikan"
                        className="min-w-[40px] min-h-[40px] flex items-center justify-center text-slate-500 hover:text-slate-800 hover:bg-slate-200 rounded-lg transition-colors"
                      >
                        <X className="w-4 h-4" aria-hidden="true" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setIsDropdownOpen((prev) => !prev)}
                      aria-label={isDropdownOpen ? 'Tutup daftar pilihan' : 'Buka daftar pilihan'}
                      aria-expanded={isDropdownOpen}
                      className="min-w-[40px] min-h-[40px] text-nu-800 hover:bg-nu-100 rounded-lg transition-colors flex items-center justify-center"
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
                  <div className="absolute left-0 right-0 top-full mt-2 bg-white border border-slate-200 rounded-xl shadow-xl z-50 overflow-hidden">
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
                              className={`w-full min-h-[48px] px-3.5 py-2.5 text-left flex items-center justify-between gap-2.5 transition-colors hover:bg-emerald-50 ${
                                isSelected ? 'bg-emerald-50 text-emerald-950 font-bold' : 'text-slate-800'
                              }`}
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-200 text-slate-700 flex-shrink-0">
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
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="memberPasswordInput" className="block text-xs font-bold text-slate-800">
                    PIN
                  </label>
                  <span className="text-[11px] text-slate-600 font-medium">
                    PIN standar: <strong className="text-nu-800 font-mono">123456</strong>
                  </span>
                </div>
                <div className="relative">
                  <input
                    id="memberPasswordInput"
                    type={showMemberPass ? 'text' : 'password'}
                    value={memberPassword}
                    onChange={(e) => setMemberPassword(e.target.value)}
                    placeholder="Masukkan 6 angka PIN"
                    className="w-full min-h-[46px] text-sm font-mono px-3.5 py-2.5 pr-12 rounded-xl border border-slate-300 bg-white text-slate-900 focus:border-nu-700 focus:ring-2 focus:ring-nu-700/20 outline-none"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowMemberPass(!showMemberPass)}
                    aria-label={showMemberPass ? 'Sembunyikan PIN' : 'Tampilkan PIN'}
                    className="absolute inset-y-0 right-0 min-w-[44px] flex items-center justify-center text-slate-500 hover:text-slate-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-nu-800 rounded-r-xl"
                  >
                    {showMemberPass ? <EyeOff className="w-4 h-4" aria-hidden="true" /> : <Eye className="w-4 h-4" aria-hidden="true" />}
                  </button>
                </div>
              </div>

              {/* Masuk Cepat Demo */}
              <div className="pt-1">
                <span className="block text-[11px] font-bold text-slate-600 mb-2">
                  Masuk cepat (demo)
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => handleQuickMemberLogin('FTY-001')}
                    className="min-h-[44px] text-left p-2.5 rounded-xl border border-slate-200 hover:border-nu-700 hover:bg-nu-50 transition-colors"
                  >
                    <div className="font-bold text-slate-900 truncate">Ibu Siti Aminah</div>
                    <div className="text-[11px] text-slate-600 truncate">Keripik Tempe Barokah</div>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleQuickMemberLogin('FTY-002')}
                    className="min-h-[44px] text-left p-2.5 rounded-xl border border-slate-200 hover:border-nu-700 hover:bg-nu-50 transition-colors"
                  >
                    <div className="font-bold text-slate-900 truncate">Ibu Nur Hidayah</div>
                    <div className="text-[11px] text-slate-600 truncate">Dapur Ibu Nur</div>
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
    </AuthSplitLayout>
  );
}
