import React from 'react';
import { RotateCcw, LogOut, Lock } from 'lucide-react';
import SimHalalLogo from './SimHalalLogo';

export default function Header({
  members = [],
  selectedMemberId,
  onSelectMember,
  onResetFilters,
  currentUser,
  onLogout
}) {
  const isMember = currentUser?.role === 'member';
  const activeMemberObj = members.find((m) => m.id === selectedMemberId) || members[0];

  return (
    <header className="no-print sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-nu-100 shadow-sm transition-all duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-2 sm:gap-4 min-h-[4rem] sm:h-20 py-2 sm:py-0">
          
          {/* Left: Logo & Title */}
          <div className="flex items-center gap-2.5 sm:gap-3.5 flex-1 min-w-0">
            <SimHalalLogo size="md" />

            {/* Title text */}
            <div className="min-w-0 flex-1">
              <h1 className="text-sm sm:text-lg font-extrabold text-nu-900 tracking-tight truncate leading-tight">
                SIM-HALAL
              </h1>
              <p className="text-[11px] sm:text-xs text-slate-600 font-medium truncate">
                {isMember ? 'Pelaku Usaha' : 'Pengurus Fatayat NU Desa Mersi'}
              </p>
            </div>
          </div>

          {/* Right: Member Selector (Locked for Member, Selectable for Admin) + Logout */}
          <div className="flex items-center gap-1.5 sm:gap-3 flex-shrink-0">
            
            {isMember ? (
              /* MEMBER USER: LOCKED / CANNOT CLICK DROPDOWN TO OTHER MEMBERS */
              <div className="flex items-center gap-2 bg-slate-100/90 border border-slate-300 rounded-xl px-2.5 sm:px-3 py-1.5 sm:py-2 select-none max-w-[155px] sm:max-w-none" title="Profil usaha yang sedang dibuka">
                <Lock className="w-3.5 h-3.5 text-slate-500 flex-shrink-0" aria-hidden="true" />
                <div className="min-w-0 text-left">
                  <div className="text-xs font-bold text-nu-900 truncate max-w-[115px] sm:max-w-[220px]">
                    {activeMemberObj?.usaha || currentUser?.businessName}
                  </div>
                  <div className="text-[11px] text-slate-600 truncate max-w-[115px] sm:max-w-[220px]">
                    {activeMemberObj?.nama || currentUser?.userName}
                  </div>
                </div>
              </div>
            ) : (
              /* ADMIN USER: FULL UNRESTRICTED DROPDOWN TO SELECT ANY MEMBER */
              <>
                <div className="relative w-[136px] sm:w-auto sm:min-w-[240px]">
                  <select
                    id="memberSelect"
                    aria-label="Pilih pelaku usaha"
                    value={selectedMemberId || ''}
                    disabled={members.length === 0}
                    onChange={(e) => onSelectMember(e.target.value)}
                    className="w-full min-h-[44px] sm:min-h-[40px] text-xs sm:text-sm font-medium bg-slate-50 border border-slate-300 hover:border-nu-500 disabled:bg-slate-100 disabled:text-slate-600 text-slate-800 rounded-xl px-2.5 sm:px-3 py-1.5 sm:py-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-nu-800 transition-colors truncate"
                  >
                    {members.length === 0 ? (
                      <option value="">Belum ada UMKM terdaftar</option>
                    ) : (
                      members.map((m) => (
                        <option key={m.id} value={m.id}>
                          [{m.id}] {m.nama} • {m.usaha}
                        </option>
                      ))
                    )}
                  </select>
                </div>

                <button
                  type="button"
                  onClick={onResetFilters}
                  title="Reset Filter"
                  aria-label="Reset Filter"
                  className="min-w-[44px] min-h-[44px] sm:min-w-0 sm:min-h-0 p-2 text-slate-500 hover:text-nu-800 hover:bg-nu-50 rounded-xl border border-slate-200 transition-colors inline-flex items-center justify-center"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                </button>
              </>
            )}

            {/* Logout / Keluar Button */}
            {onLogout && (
              <button
                type="button"
                onClick={onLogout}
                title="Keluar / Ganti Akun"
                aria-label="Keluar dari akun"
                className="min-w-[44px] min-h-[44px] sm:min-w-0 sm:min-h-[38px] px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-100 hover:bg-red-50 text-slate-700 hover:text-red-700 border border-slate-200 hover:border-red-300 transition-all flex items-center justify-center gap-1.5 shadow-sm active:scale-98"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Keluar</span>
              </button>
            )}

          </div>

        </div>
      </div>
    </header>
  );
}
