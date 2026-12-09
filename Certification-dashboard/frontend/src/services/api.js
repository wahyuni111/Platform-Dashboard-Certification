import { supabase, isSupabaseConfigured } from './supabaseClient';
import {
  recalculateMemberClient,
  calculateStatsClient,
  calculateBottlenecksClient,
  calculateCategoriesClient
} from '../utils/auditCalculator';

const API_BASE = '/api';

/**
 * Fetch wrapper dengan auto-retry untuk local backend
 */
async function fetchWithRetry(url, options = {}, retries = 2, delay = 500) {
  for (let i = 0; i < retries; i++) {
    try {
      const res = await fetch(url, options);
      if ((res.status === 502 || res.status === 503) && i < retries - 1) {
        await new Promise((r) => setTimeout(r, delay));
        continue;
      }
      return res;
    } catch (err) {
      if (i < retries - 1) {
        await new Promise((r) => setTimeout(r, delay));
      } else {
        throw err;
      }
    }
  }
}

/**
 * Helper: Bersihkan dan format nomor HP
 */
function enrichMemberPhone(m) {
  const kontak = m.kontak || '';
  const clean = kontak.replace(/[^0-9]/g, '');
  let cleanWa = clean;
  if (clean.startsWith('0')) cleanWa = '62' + clean.slice(1);
  else if (clean && !clean.startsWith('62')) cleanWa = '62' + clean;

  let formatted = kontak;
  if (clean.length === 12) {
    formatted = `${clean.slice(0, 4)}-${clean.slice(4, 8)}-${clean.slice(8)}`;
  }

  return {
    ...m,
    formatted_phone: formatted,
    clean_phone_wa: cleanWa
  };
}

/**
 * 1. Ambil Semua Daftar Anggota
 */
export async function fetchMembers(category = 'ALL', status = 'ALL', search = '') {
  // Coba ambil dari Supabase terlebih dahulu
  if (isSupabaseConfigured && supabase) {
    try {
      let query = supabase.from('members').select('*').order('id', { ascending: true });

      if (category && category !== 'ALL') {
        query = query.eq('kategori', category);
      }
      if (status && status !== 'ALL') {
        query = query.eq('status', status);
      }

      const { data, error } = await query;
      if (!error && Array.isArray(data)) {
        let results = data.map((item) =>
          recalculateMemberClient(enrichMemberPhone(item))
        );

        if (search && search.trim() !== '') {
          const q = search.toLowerCase().trim();
          results = results.filter(
            (m) =>
              (m.nama && m.nama.toLowerCase().includes(q)) ||
              (m.usaha && m.usaha.toLowerCase().includes(q)) ||
              (m.id && m.id.toLowerCase().includes(q)) ||
              (m.nib && m.nib.toLowerCase().includes(q)) ||
              (m.kategori && m.kategori.toLowerCase().includes(q))
          );
        }
        return results;
      }
    } catch (err) {
      console.warn('Supabase fetchMembers fallback ke local backend:', err.message);
    }
  }

  // Fallback ke Local Backend API
  const params = new URLSearchParams();
  if (category && category !== 'ALL') params.append('category', category);
  if (status && status !== 'ALL') params.append('status', status);
  if (search) params.append('search', search);

  const res = await fetchWithRetry(`${API_BASE}/members?${params.toString()}`);
  if (!res.ok) throw new Error('Gagal memuat daftar anggota');
  const json = await res.json();
  return Array.isArray(json) ? json : [];
}

/**
 * 2. Ambil Detail Anggota Berdasarkan ID
 */
export async function fetchMember(id) {
  if (!id) return null;

  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('members')
        .select('*')
        .eq('id', id)
        .single();

      if (!error && data) {
        return recalculateMemberClient(enrichMemberPhone(data));
      }
      if (error && error.code === 'PGRST116') {
        return null;
      }
    } catch (err) {
      console.warn('Supabase fetchMember fallback:', err.message);
    }
  }

  const res = await fetchWithRetry(`${API_BASE}/members/${id}`);
  if (!res.ok) throw new Error(`Anggota ${id} tidak ditemukan`);
  return res.json();
}

/**
 * 2b. Daftarkan UMKM Baru (Supabase -> Local Backend -> Fallback)
 */
export async function registerMember(memberInput) {
  const basePayload = {
    nama: String(memberInput.nama || '').trim(),
    usaha: String(memberInput.usaha || '').trim(),
    kategori: String(memberInput.kategori || '').trim() || 'Kudapan Kering',
    kontak: String(memberInput.kontak || '').trim(),
    alamat: String(memberInput.alamat || '').trim(),
    nib: String(memberInput.nib || '-').trim() || '-',
    pin: String(memberInput.pin || '').trim(),
    ktp_pemilik: true,
    kbli: Boolean(memberInput.kbli),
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
    penyelia_nama: String(memberInput.nama || '').trim(),
    penyelia_ktp: false,
    surat_penyelia: false,
    ikrar_materai: false,
    nama_layak: true
  };

  // 1. Coba simpan langsung ke Supabase
  if (isSupabaseConfigured && supabase) {
    try {
      // Cari nomor FTY tertinggi agar ID selalu unik (mulai dari FTY-001 saat kosong)
      const { data: existingRows, error: idErr } = await supabase
        .from('members')
        .select('id');

      let maxNum = 0;
      if (!idErr && Array.isArray(existingRows)) {
        for (const row of existingRows) {
          const match = String(row.id || '').toUpperCase().match(/^FTY-(\d+)$/);
          if (match) {
            const num = parseInt(match[1], 10);
            if (num > maxNum) maxNum = num;
          }
        }
      }
      const nextId = `FTY-${String(maxNum + 1).padStart(3, '0')}`;
      const recalculated = recalculateMemberClient({ id: nextId, ...basePayload });

      const dbRow = {
        id: nextId,
        nama: basePayload.nama,
        usaha: basePayload.usaha,
        kategori: basePayload.kategori,
        kontak: basePayload.kontak,
        alamat: basePayload.alamat,
        nib: basePayload.nib,
        pin: basePayload.pin,
        ktp_pemilik: basePayload.ktp_pemilik,
        kbli: basePayload.kbli,
        sihalal: basePayload.sihalal,
        permohonan: basePayload.permohonan,
        daftar_bahan: basePayload.daftar_bahan,
        bahan_nonkritis: basePayload.bahan_nonkritis,
        bahan_kritis_halal: basePayload.bahan_kritis_halal,
        air_bersih: basePayload.air_bersih,
        dapur_bersih: basePayload.dapur_bersih,
        alat_khusus: basePayload.alat_khusus,
        manual_sjph: basePayload.manual_sjph,
        kemasan_higienis: basePayload.kemasan_higienis,
        penyelia_nama: basePayload.penyelia_nama,
        penyelia_ktp: basePayload.penyelia_ktp,
        surat_penyelia: basePayload.surat_penyelia,
        ikrar_materai: basePayload.ikrar_materai,
        nama_layak: basePayload.nama_layak,
        skor: recalculated.skor,
        status: recalculated.status
      };

      let { data: saved, error: insertErr } = await supabase
        .from('members')
        .insert(dbRow)
        .select()
        .single();

      // Jika kolom pin belum ditambahkan di Supabase, coba ulang tanpa kolom pin
      if (insertErr && /pin/i.test(insertErr.message || '')) {
        const { pin: _omitPin, ...rowWithoutPin } = dbRow;
        const retry = await supabase
          .from('members')
          .insert(rowWithoutPin)
          .select()
          .single();
        saved = retry.data;
        insertErr = retry.error;
      }

      if (!insertErr && saved) {
        return {
          member: recalculateMemberClient(enrichMemberPhone({ ...saved, pin: basePayload.pin })),
          source: 'supabase'
        };
      }
      if (insertErr) {
        console.warn('Supabase registerMember fallback ke local backend:', insertErr.message);
      }
    } catch (err) {
      console.warn('Supabase registerMember error, fallback ke local backend:', err.message);
    }
  }

  // 2. Fallback ke Local Backend API (Go / FastAPI)
  const res = await fetchWithRetry(`${API_BASE}/members`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(basePayload)
  });

  if (!res.ok) {
    let msg = 'Gagal menyimpan pendaftaran UMKM ke server';
    try {
      const errBody = await res.json();
      if (errBody?.error || errBody?.detail) msg = errBody.error || errBody.detail;
    } catch (e) {}
    throw new Error(msg);
  }

  const created = await res.json();
  return {
    member: recalculateMemberClient(enrichMemberPhone(created)),
    source: 'backend'
  };
}

/**
 * 3. Toggle Kriteria Audit Langsung ke Supabase
 */
export async function toggleCriterion(id, field) {
  if (isSupabaseConfigured && supabase) {
    try {
      const { data: current, error: getErr } = await supabase
        .from('members')
        .select('*')
        .eq('id', id)
        .single();

      if (!getErr && current) {
        const updatedRaw = { ...current };

        if (field === 'nib') {
          const nibStr = String(current.nib || '').trim();
          const hasNib = Boolean(nibStr && nibStr !== '-' && nibStr.length >= 9);
          updatedRaw.nib = hasNib ? '-' : '1234567890123';
        } else {
          updatedRaw[field] = !current[field];
        }

        const recalculated = recalculateMemberClient(updatedRaw);

        const { data: saved, error: updateErr } = await supabase
          .from('members')
          .update({
            [field === 'nib' ? 'nib' : field]: updatedRaw[field === 'nib' ? 'nib' : field],
            skor: recalculated.skor,
            status: recalculated.status,
            updated_at: new Date().toISOString()
          })
          .eq('id', id)
          .select()
          .single();

        if (!updateErr && saved) {
          return recalculateMemberClient(enrichMemberPhone(saved));
        }
      }
    } catch (err) {
      console.warn('Supabase toggleCriterion fallback:', err.message);
    }
  }

  const res = await fetchWithRetry(`${API_BASE}/members/${id}/toggle`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ field })
  });
  if (!res.ok) throw new Error('Gagal memperbarui kriteria audit');
  return res.json();
}

/**
 * 4. Update Seluruh Data Profil Anggota
 */
export async function updateMember(id, data) {
  if (isSupabaseConfigured && supabase) {
    try {
      const recalculated = recalculateMemberClient(data);
      const { data: saved, error } = await supabase
        .from('members')
        .update({
          ...data,
          skor: recalculated.skor,
          status: recalculated.status,
          updated_at: new Date().toISOString()
        })
        .eq('id', id)
        .select()
        .single();

      if (!error && saved) {
        return recalculateMemberClient(enrichMemberPhone(saved));
      }
    } catch (err) {
      console.warn('Supabase updateMember fallback:', err.message);
    }
  }

  const res = await fetchWithRetry(`${API_BASE}/members/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  if (!res.ok) throw new Error('Gagal memperbarui data anggota');
  return res.json();
}

/**
 * 5. Ambil Statistik Global KPI
 */
export async function fetchStats() {
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase.from('members').select('*');
      if (!error && Array.isArray(data)) {
        const enriched = data.map((m) => recalculateMemberClient(m));
        return calculateStatsClient(enriched);
      }
    } catch (err) {
      console.warn('Supabase fetchStats fallback:', err.message);
    }
  }

  const res = await fetchWithRetry(`${API_BASE}/stats`);
  if (!res.ok) throw new Error('Gagal memuat statistik');
  return res.json();
}

/**
 * 6. Ambil Bottlenecks Kesiapan
 */
export async function fetchBottlenecks() {
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase.from('members').select('*');
      if (!error && Array.isArray(data)) {
        const enriched = data.map((m) => recalculateMemberClient(m));
        return calculateBottlenecksClient(enriched);
      }
    } catch (err) {
      console.warn('Supabase fetchBottlenecks fallback:', err.message);
    }
  }

  const res = await fetchWithRetry(`${API_BASE}/bottlenecks`);
  if (!res.ok) throw new Error('Gagal memuat bottlenecks');
  return res.json();
}

/**
 * 7. Ambil Distribusi Kategori
 */
export async function fetchCategories() {
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase.from('members').select('*');
      if (!error && Array.isArray(data)) {
        return calculateCategoriesClient(data);
      }
    } catch (err) {
      console.warn('Supabase fetchCategories fallback:', err.message);
    }
  }

  const res = await fetchWithRetry(`${API_BASE}/categories`);
  if (!res.ok) throw new Error('Gagal memuat data kategori');
  return res.json();
}

/**
 * 8. Reset Database
 */
export async function resetDatabase() {
  const res = await fetchWithRetry(`${API_BASE}/reset`, { method: 'POST' });
  if (!res.ok) throw new Error('Gagal mereset database');
  return res.json();
}
