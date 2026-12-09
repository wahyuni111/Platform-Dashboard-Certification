import React from 'react';
import { Search, Filter, RotateCcw, AlertCircle, RefreshCw } from 'lucide-react';
import KPICards from './KPICards';
import BottleneckList from './BottleneckList';
import CategoryChart from './CategoryChart';
import MemberTable from './MemberTable';
import { PRESET_CATEGORIES } from '../utils/categories';

export default function ExecutiveSummaryView({
  members = [],
  totalMembers = 0,
  isLoading = false,
  loadError = '',
  onRetryLoad,
  stats,
  bottlenecks = [],
  categories,
  availableCategories = [],
  filterCategory,
  filterStatus,
  searchQuery,
  hasActiveFilters = false,
  onCategoryChange,
  onStatusChange,
  onSearchChange,
  onResetFilters,
  onCardClick,
  onSelectMember
}) {
  const categoryOptions =
    availableCategories.length > 0
      ? availableCategories
      : PRESET_CATEGORIES.map((c) => c.value);

  return (
    <div className="fade-enter">
      {/* Status Loading & Error */}
      {isLoading && totalMembers === 0 && (
        <div
          role="status"
          className="mb-6 p-4 rounded-2xl border border-slate-200 bg-white text-sm text-slate-700 font-semibold"
        >
          Memuat data UMKM dari database...
        </div>
      )}

      {loadError && (
        <div
          role="alert"
          className="mb-6 p-4 rounded-2xl border border-red-200 bg-red-50 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-red-800"
        >
          <div className="flex items-start gap-2.5 text-xs sm:text-sm font-medium">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{loadError}</span>
          </div>
          {onRetryLoad && (
            <button
              type="button"
              onClick={onRetryLoad}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-white border border-red-300 text-red-800 hover:bg-red-100 text-xs font-bold inline-flex items-center justify-center gap-1.5 shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-nu-800"
            >
              <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Muat Ulang</span>
            </button>
          )}
        </div>
      )}

      {/* Filter Controls Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm mb-6">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 sm:gap-4">
          {/* Left: Category & Status Dropdowns */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700 mr-1">
              <Filter className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Filter</span>
            </div>

            <select
              aria-label="Filter kategori produk"
              value={filterCategory}
              onChange={(e) => onCategoryChange(e.target.value)}
              className="min-h-[44px] text-xs sm:text-sm font-semibold bg-slate-50 border border-slate-300 hover:border-nu-600 text-slate-800 rounded-xl px-3 py-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-nu-800 transition-colors"
            >
              <option value="ALL">Semua Kategori</option>
              {categoryOptions.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter status kesiapan"
              value={filterStatus}
              onChange={(e) => onStatusChange(e.target.value)}
              className="min-h-[44px] text-xs sm:text-sm font-semibold bg-slate-50 border border-slate-300 hover:border-nu-600 text-slate-800 rounded-xl px-3 py-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-nu-800 transition-colors"
            >
              <option value="ALL">Semua Status</option>
              <option value="Siap Daftar">Siap Daftar (≥ 80%)</option>
              <option value="Perlu Pendampingan">Perlu Pendampingan (50-79%)</option>
              <option value="Belum Siap">Belum Siap (&lt; 50%)</option>
            </select>
          </div>

          {/* Right: Search Box & Reset Button */}
          <div className="flex items-center gap-2">
            <div className="relative flex-1 sm:w-64">
              <Search
                className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="text"
                aria-label="Cari nama pemilik, merek usaha, kategori, atau NIB"
                placeholder="Cari nama, usaha, kategori, NIB..."
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                className="w-full min-h-[44px] pl-9 pr-3 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-300 rounded-xl text-slate-900 placeholder:text-slate-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-nu-800 transition-colors"
              />
            </div>

            <button
              type="button"
              onClick={onResetFilters}
              className="min-h-[44px] inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold text-slate-700 hover:text-nu-900 bg-slate-100 hover:bg-nu-50 border border-slate-200 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-nu-800"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Reset</span>
            </button>
          </div>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <KPICards stats={stats} onCardClick={onCardClick} />

      {/* 2-Column Grid: Bottlenecks & Category Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <BottleneckList bottlenecks={bottlenecks} />
        <CategoryChart categories={categories} />
      </div>

      {/* Master UMKM Table */}
      <MemberTable
        members={members}
        hasActiveFilters={hasActiveFilters}
        onResetFilters={onResetFilters}
        onSelectMember={onSelectMember}
      />
    </div>
  );
}
