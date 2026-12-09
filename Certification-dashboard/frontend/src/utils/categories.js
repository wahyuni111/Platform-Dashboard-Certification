/**
 * Kategori produk standar dan pendukung kategori bebas ("Lainnya")
 * untuk SIM-HALAL PR Fatayat NU Desa Mersi.
 */

export const PRESET_CATEGORIES = [
  { value: 'Kudapan Kering', label: 'Kudapan Kering / Keripik' },
  { value: 'Makanan Basah', label: 'Makanan Basah / Roti' },
  { value: 'Minuman', label: 'Minuman Segar / Jamu' },
  { value: 'Olahan Sambal', label: 'Olahan Sambal / Bumbu' }
];

export const OTHER_CATEGORY_VALUE = '__LAINNYA__';

export const CATEGORY_COLOR_MAP = {
  'Kudapan Kering': '#1E4D2B',
  'Makanan Basah': '#D97706',
  Minuman: '#2563EB',
  'Olahan Sambal': '#DC2626'
};

const EXTRA_CATEGORY_COLORS = [
  '#7C3AED',
  '#0D9488',
  '#DB2777',
  '#4F46E5',
  '#059669',
  '#CA8A04',
  '#475569',
  '#EA580C'
];

export function getCategoryColor(label, fallbackIndex = 0) {
  if (CATEGORY_COLOR_MAP[label]) {
    return CATEGORY_COLOR_MAP[label];
  }
  return EXTRA_CATEGORY_COLORS[fallbackIndex % EXTRA_CATEGORY_COLORS.length];
}

export function getAvailableCategories(members = []) {
  const seen = new Set();
  const ordered = [];

  PRESET_CATEGORIES.forEach((opt) => {
    const key = opt.value.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      ordered.push(opt.value);
    }
  });

  if (Array.isArray(members)) {
    members.forEach((m) => {
      const cat = String(m?.kategori || '').trim();
      if (!cat) return;
      const key = cat.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        ordered.push(cat);
      }
    });
  }

  return ordered;
}
