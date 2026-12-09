import React, { useState, useEffect, useCallback, useMemo } from 'react';
import Header from './components/Header';
import TabNavigation from './components/TabNavigation';
import ExecutiveSummaryView from './components/ExecutiveSummaryView';
import MemberDetailView from './components/MemberDetailView';
import DrilldownModal from './components/DrilldownModal';
import PrintMemberReport from './components/PrintMemberReport';
import PrintGroupReport from './components/PrintGroupReport';
import AuthPage from './components/AuthPage';
import RegisterUmkmPage from './components/RegisterUmkmPage';
import LandingPage from './components/LandingPage';
import {
  recalculateMemberClient,
  calculateStatsClient,
  calculateBottlenecksClient,
  calculateCategoriesClient
} from './utils/auditCalculator';
import { getAvailableCategories } from './utils/categories';
import {
  fetchMembers,
  fetchMember,
  registerMember,
  toggleCriterion,
  updateMember
} from './services/api';

const AUTH_STORAGE_KEY = 'simhalal_auth_session';
const CUSTOM_MEMBERS_KEY = 'simhalal_custom_members';
const DATA_VERSION_KEY = 'simhalal_data_version';
const CURRENT_DATA_VERSION = '2026-12-09-clean-v1';

/**
 * Sekali jalan saat versi data berubah: bersihkan cache sesi & data dummy lama di browser
 * agar login maupun daftar UMKM tidak membawa sisa data dummy.
 */
function ensureCleanLocalStorageOnce() {
  if (typeof window === 'undefined') return;
  try {
    const savedVersion = localStorage.getItem(DATA_VERSION_KEY);
    if (savedVersion !== CURRENT_DATA_VERSION) {
      localStorage.removeItem(AUTH_STORAGE_KEY);
      localStorage.removeItem(CUSTOM_MEMBERS_KEY);
      const keysToRemove = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.startsWith('simhalal_uploads_')) {
          keysToRemove.push(k);
        }
      }
      keysToRemove.forEach((k) => localStorage.removeItem(k));
      localStorage.setItem(DATA_VERSION_KEY, CURRENT_DATA_VERSION);
    }
  } catch (e) {}
}

function readOfflineCustomMembers() {
  try {
    const stored = localStorage.getItem(CUSTOM_MEMBERS_KEY);
    if (!stored) return [];
    const parsed = JSON.parse(stored);
    return Array.isArray(parsed) ? parsed.map((m) => recalculateMemberClient(m)) : [];
  } catch (e) {
    return [];
  }
}

function mergeUniqueMembers(remoteList = [], localList = []) {
  const map = new Map();
  remoteList.forEach((m) => {
    if (m && m.id) map.set(m.id, m);
  });
  localList.forEach((m) => {
    if (m && m.id && !map.has(m.id)) map.set(m.id, m);
  });
  return Array.from(map.values());
}

function detectInitialPortal() {
  if (typeof window === 'undefined') return 'landing';
  const path = window.location.pathname.toLowerCase();
  const host = window.location.hostname.toLowerCase();
  if (host.startsWith('admin.') || host.startsWith('admin-')) return 'admin';
  if (path.startsWith('/admin') || path.startsWith('/pengurus')) return 'admin';
  if (path.startsWith('/daftar') || path.startsWith('/register')) return 'register';
  if (path.startsWith('/masuk') || path.startsWith('/login')) return 'member';
  return 'landing';
}

ensureCleanLocalStorageOnce();

export default function App() {
  const [currentPortal, setCurrentPortal] = useState(detectInitialPortal);

  const [authSession, setAuthSession] = useState(() => {
    try {
      const saved = localStorage.getItem(AUTH_STORAGE_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch (e) {
      return null;
    }
  });

  const [activeTab, setActiveTab] = useState(
    authSession?.role === 'member' ? 'detail' : 'summary'
  );

  // Seluruh UMKM terdata (sumber utama dari database, tanpa data dummy bawaan)
  const [allMembers, setAllMembers] = useState(() => readOfflineCustomMembers());
  const [isLoadingMembers, setIsLoadingMembers] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [selectedMemberId, setSelectedMemberId] = useState(
    authSession?.memberId || ''
  );
  const [activeMember, setActiveMember] = useState(null);

  const [filterCategory, setFilterCategory] = useState('ALL');
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const [modalState, setModalState] = useState({
    isOpen: false,
    statusType: 'ALL'
  });

  const [groupPrintMembers, setGroupPrintMembers] = useState([]);

  // Muat seluruh data UMKM dari database (Supabase / Backend lokal)
  const loadAllMembers = useCallback(async () => {
    setIsLoadingMembers(true);
    setLoadError('');
    try {
      const remoteData = await fetchMembers('ALL', 'ALL', '');
      const offlineCustom = readOfflineCustomMembers();
      const merged = mergeUniqueMembers(
        Array.isArray(remoteData) ? remoteData : [],
        offlineCustom
      );
      setAllMembers(merged);
    } catch (err) {
      console.warn('Database tidak terjangkau, menampilkan data tersimpan lokal:', err.message);
      const offlineCustom = readOfflineCustomMembers();
      setAllMembers(offlineCustom);
      setLoadError('Koneksi ke server database sedang bermasalah. Coba muat ulang beberapa saat lagi.');
    } finally {
      setIsLoadingMembers(false);
    }
  }, []);

  useEffect(() => {
    loadAllMembers();
  }, [loadAllMembers]);

  // Statistik, kendala, kategori, dan daftar terfilter dihitung langsung dari data real
  const stats = useMemo(() => calculateStatsClient(allMembers), [allMembers]);
  const bottlenecks = useMemo(() => calculateBottlenecksClient(allMembers), [allMembers]);
  const categories = useMemo(() => calculateCategoriesClient(allMembers), [allMembers]);
  const availableCategories = useMemo(() => getAvailableCategories(allMembers), [allMembers]);

  const filteredMembers = useMemo(() => {
    let list = allMembers;
    if (filterCategory && filterCategory !== 'ALL') {
      list = list.filter((m) => m.kategori === filterCategory);
    }
    if (filterStatus && filterStatus !== 'ALL') {
      list = list.filter((m) => m.status === filterStatus);
    }
    if (searchQuery && searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(
        (m) =>
          (m.nama && m.nama.toLowerCase().includes(q)) ||
          (m.usaha && m.usaha.toLowerCase().includes(q)) ||
          (m.id && m.id.toLowerCase().includes(q)) ||
          (m.nib && m.nib.toLowerCase().includes(q)) ||
          (m.kategori && m.kategori.toLowerCase().includes(q))
      );
    }
    return list;
  }, [allMembers, filterCategory, filterStatus, searchQuery]);

  // Sinkronkan selectedMemberId & validasi sesi member terhadap database aktif
  useEffect(() => {
    if (isLoadingMembers) return;

    if (authSession?.role === 'member') {
      const exists = allMembers.some((m) => m.id === authSession.memberId);
      if (!exists) {
        setAuthSession(null);
        setSelectedMemberId('');
        setActiveMember(null);
        try {
          localStorage.removeItem(AUTH_STORAGE_KEY);
        } catch (e) {}
        return;
      }
      if (selectedMemberId !== authSession.memberId) {
        setSelectedMemberId(authSession.memberId);
      }
      if (activeTab !== 'detail') {
        setActiveTab('detail');
      }
      return;
    }

    if (allMembers.length === 0) {
      if (selectedMemberId !== '') setSelectedMemberId('');
      if (activeMember !== null) setActiveMember(null);
      return;
    }

    const found = allMembers.find((m) => m.id === selectedMemberId);
    if (!found) {
      setSelectedMemberId(allMembers[0].id);
    }
  }, [allMembers, isLoadingMembers, authSession, selectedMemberId, activeTab, activeMember]);

  // Muat detail anggota aktif
  const loadActiveMember = useCallback(async (id) => {
    if (!id) {
      setActiveMember(null);
      return;
    }
    const localMatch = allMembers.find((item) => item.id === id) || null;
    if (localMatch) {
      setActiveMember(localMatch);
    }
    try {
      const m = await fetchMember(id);
      if (m) {
        setActiveMember(m);
      } else if (!localMatch) {
        setActiveMember(null);
      }
    } catch (err) {
      if (!localMatch) {
        setActiveMember(null);
      }
    }
  }, [allMembers]);

  useEffect(() => {
    loadActiveMember(selectedMemberId);
  }, [selectedMemberId, loadActiveMember]);

  // Sinkronkan perubahan portal dengan browser history & URL
  useEffect(() => {
    const onPopState = () => {
      setCurrentPortal(detectInitialPortal());
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const handleSwitchPortal = (targetPortal) => {
    const targetPath =
      targetPortal === 'admin'
        ? '/admin'
        : targetPortal === 'register'
          ? '/daftar'
          : targetPortal === 'member'
            ? '/masuk'
            : '/';
    if (window.location.pathname !== targetPath) {
      window.history.pushState({}, '', targetPath);
    }
    setCurrentPortal(targetPortal);
    window.scrollTo({ top: 0 });
  };

  useEffect(() => {
    if (authSession?.role === 'member' && currentPortal === 'admin') {
      handleSwitchPortal('member');
    }
  }, [authSession, currentPortal]);

  // Handle Login
  const handleLogin = (sessionData) => {
    setAuthSession(sessionData);
    try {
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(sessionData));
    } catch (e) {}

    if (sessionData.role === 'member') {
      setSelectedMemberId(sessionData.memberId);
      setActiveTab('detail');
      handleSwitchPortal('member');
    } else {
      setActiveTab('summary');
      handleSwitchPortal('admin');
    }
  };

  // Handle Logout
  const handleLogout = () => {
    const prevRole = authSession?.role;
    setAuthSession(null);
    try {
      localStorage.removeItem(AUTH_STORAGE_KEY);
    } catch (e) {}

    if (prevRole === 'admin') {
      handleSwitchPortal('admin');
    } else {
      handleSwitchPortal('member');
    }
  };

  // Handle Register New Member (Supabase -> Local Backend -> Offline LocalStorage fallback)
  const handleRegisterNewMember = async (newMemberData) => {
    try {
      const { member: savedMember, source } = await registerMember(newMemberData);
      setAllMembers((prev) => {
        const exists = prev.some((m) => m.id === savedMember.id);
        return exists
          ? prev.map((m) => (m.id === savedMember.id ? savedMember : m))
          : [...prev, savedMember];
      });
      setSelectedMemberId(savedMember.id);
      setActiveMember(savedMember);
      loadAllMembers();
      return { member: savedMember, source };
    } catch (err) {
      console.warn('Backend & Supabase tidak terjangkau, simpan sementara di perangkat:', err.message);
      const localMember = recalculateMemberClient(newMemberData);
      try {
        const customMembers = readOfflineCustomMembers();
        customMembers.push(localMember);
        localStorage.setItem(CUSTOM_MEMBERS_KEY, JSON.stringify(customMembers));
      } catch (e) {}

      setAllMembers((prev) => [...prev, localMember]);
      setSelectedMemberId(localMember.id);
      setActiveMember(localMember);
      return { member: localMember, source: 'local' };
    }
  };

  // Handle member selection
  const handleSelectMember = (id, switchTab = false) => {
    if (authSession?.role === 'member') {
      return;
    }
    setSelectedMemberId(id);
    if (switchTab) {
      setActiveTab('detail');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Handle live toggle audit criterion (Hanya Admin / Pengurus yang boleh mengubah progres)
  const handleToggleCriterion = async (fieldKey) => {
    if (!selectedMemberId) return;
    if (authSession?.role !== 'admin') return;

    const applyOptimistic = (prev) => {
      if (!prev) return prev;
      const nextMember = { ...prev };
      if (fieldKey === 'nib') {
        if (prev.has_valid_nib) {
          nextMember.nib = '-';
          nextMember.has_valid_nib = false;
        } else {
          nextMember.nib = '1234567890123';
          nextMember.has_valid_nib = true;
        }
      } else {
        nextMember[fieldKey] = !prev[fieldKey];
      }
      return recalculateMemberClient(nextMember);
    };

    setActiveMember((prev) => applyOptimistic(prev));
    setAllMembers((prev) =>
      prev.map((m) => (m.id === selectedMemberId ? applyOptimistic(m) : m))
    );

    try {
      const updated = await toggleCriterion(selectedMemberId, fieldKey);
      if (updated) {
        setActiveMember(updated);
        setAllMembers((prev) =>
          prev.map((m) => (m.id === selectedMemberId ? updated : m))
        );
      }
    } catch (err) {
      console.warn('Backend toggle offline, perubahan aktif secara lokal:', err.message);
    }
  };

  // Handle member data update (e.g. Email, NIB text input)
  const handleUpdateMemberData = async (data) => {
    if (!selectedMemberId) return;

    const applyPatch = (prev) => {
      if (!prev) return prev;
      return recalculateMemberClient({ ...prev, ...data });
    };

    setActiveMember((prev) => applyPatch(prev));
    setAllMembers((prev) =>
      prev.map((m) => (m.id === selectedMemberId ? applyPatch(m) : m))
    );

    try {
      const updated = await updateMember(selectedMemberId, data);
      if (updated) {
        setActiveMember(updated);
        setAllMembers((prev) =>
          prev.map((m) => (m.id === selectedMemberId ? updated : m))
        );
      }
    } catch (err) {
      console.warn('Backend update offline, perubahan aktif secara lokal:', err.message);
    }
  };

  // Reset filters
  const handleResetFilters = () => {
    setFilterCategory('ALL');
    setFilterStatus('ALL');
    setSearchQuery('');
  };

  // Open KPI Drilldown modal
  const handleOpenModal = (statusType) => {
    if (authSession?.role === 'member') return;
    const filtered =
      statusType === 'ALL'
        ? allMembers
        : allMembers.filter((m) => m.status === statusType);
    setGroupPrintMembers(filtered);
    setModalState({ isOpen: true, statusType });
  };

  const handlePrintAudit = () => {
    document.body.classList.remove('printing-group');
    window.print();
  };

  const handlePrintGroup = () => {
    if (authSession?.role === 'member') return;
    document.body.classList.add('printing-group');
    window.print();
  };

  const hasActiveFilters =
    filterCategory !== 'ALL' ||
    filterStatus !== 'ALL' ||
    Boolean(searchQuery && searchQuery.trim());

  // Jika belum login, tampilkan Landing, Registrasi, atau Halaman Masuk
  if (!authSession) {
    if (currentPortal === 'landing') {
      return <LandingPage onNavigate={handleSwitchPortal} />;
    }
    if (currentPortal === 'register') {
      return (
        <RegisterUmkmPage
          members={allMembers}
          onBackToLogin={() => handleSwitchPortal('member')}
          onBackHome={() => handleSwitchPortal('landing')}
          onRegisterNewMember={handleRegisterNewMember}
          onEnterDashboard={handleLogin}
        />
      );
    }
    return (
      <AuthPage
        portalType={currentPortal}
        onSwitchPortal={handleSwitchPortal}
        members={allMembers}
        isLoadingMembers={isLoadingMembers}
        loadError={loadError}
        onRetryLoad={loadAllMembers}
        onLogin={handleLogin}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800">
      <Header
        members={allMembers}
        selectedMemberId={selectedMemberId}
        onSelectMember={(id) => handleSelectMember(id, false)}
        onResetFilters={handleResetFilters}
        currentUser={authSession}
        onLogout={handleLogout}
      />

      <TabNavigation
        activeTab={activeTab}
        onTabChange={(tab) => {
          if (authSession?.role === 'member') {
            setActiveTab('detail');
            return;
          }
          setActiveTab(tab);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        currentUser={authSession}
      />

      <main className="no-print flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {authSession?.role === 'member' || activeTab === 'detail' ? (
          <MemberDetailView
            member={activeMember}
            totalMembers={allMembers.length}
            isAdmin={authSession?.role === 'admin'}
            onToggleCriterion={handleToggleCriterion}
            onUpdateMemberData={handleUpdateMemberData}
            onPrintAudit={handlePrintAudit}
          />
        ) : (
          <ExecutiveSummaryView
            members={filteredMembers}
            totalMembers={allMembers.length}
            isLoading={isLoadingMembers}
            loadError={loadError}
            onRetryLoad={loadAllMembers}
            stats={stats}
            bottlenecks={bottlenecks}
            categories={categories}
            availableCategories={availableCategories}
            filterCategory={filterCategory}
            filterStatus={filterStatus}
            searchQuery={searchQuery}
            hasActiveFilters={hasActiveFilters}
            onCategoryChange={setFilterCategory}
            onStatusChange={setFilterStatus}
            onSearchChange={setSearchQuery}
            onResetFilters={handleResetFilters}
            onCardClick={handleOpenModal}
            onSelectMember={(id) => handleSelectMember(id, true)}
          />
        )}
      </main>

      <footer className="no-print border-t border-slate-200 bg-white py-5 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-600">
          <div className="flex items-center gap-2">
            <span className="font-bold text-nu-900">SIM-HALAL</span>
            <span>PR Fatayat NU Desa Mersi</span>
          </div>
          <div className="text-slate-600">
            {authSession?.role === 'admin' ? 'Akun Pengurus' : authSession?.userName}
          </div>
        </div>
      </footer>

      {authSession?.role === 'admin' && (
        <DrilldownModal
          isOpen={modalState.isOpen}
          statusType={modalState.statusType}
          members={groupPrintMembers}
          onClose={() => setModalState({ isOpen: false, statusType: 'ALL' })}
          onPrintGroup={handlePrintGroup}
          onSelectMember={(id) => handleSelectMember(id, true)}
        />
      )}

      <PrintMemberReport member={activeMember} />

      {authSession?.role === 'admin' && (
        <PrintGroupReport
          statusType={modalState.statusType}
          members={groupPrintMembers}
        />
      )}
    </div>
  );
}
