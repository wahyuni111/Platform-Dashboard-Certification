/**
 * Client-side audit calculator untuk SIM-HALAL BPJPH Self-Declare
 * Menjamin kalkulasi real-time yang akurat sesuai aturan resmi 4 Pilar BPJPH.
 */
import { getCategoryColor } from './categories.js';

export function recalculateMemberClient(member) {
  if (!member) return null;

  const m = { ...member };

  // 1. KTP Pemilik selalu valid untuk anggota
  m.ktp_pemilik = true;

  // Validasi NIB
  const nibStr = String(m.nib || '').trim();
  m.has_valid_nib = Boolean(nibStr && nibStr !== '-' && nibStr.length >= 9);

  if (!m.penyelia_nama) {
    m.penyelia_nama = m.nama || '';
  }

  // Pilar 1 (25%): 5 item x 5%
  let p1 = 0;
  if (m.ktp_pemilik) p1++;
  if (m.has_valid_nib) p1++;
  if (m.kbli) p1++;
  if (m.sihalal) p1++;
  if (m.permohonan) p1++;
  const scoreP1 = p1 * 5.0;

  // Pilar 2 (35%): 4 item x 8.75%
  let p2 = 0;
  if (m.daftar_bahan) p2++;
  if (m.bahan_nonkritis) p2++;
  if (m.bahan_kritis_halal) p2++;
  if (m.air_bersih) p2++;
  const scoreP2 = p2 * 8.75;

  // Pilar 3 (25%): 4 item x 6.25%
  let p3 = 0;
  if (m.dapur_bersih) p3++;
  if (m.alat_khusus) p3++;
  if (m.manual_sjph) p3++;
  if (m.kemasan_higienis) p3++;
  const scoreP3 = p3 * 6.25;

  // Pilar 4 (15%): 5 item x 3%
  let p4 = 0;
  if (m.penyelia_nama) p4++;
  if (m.penyelia_ktp) p4++;
  if (m.surat_penyelia) p4++;
  if (m.ikrar_materai) p4++;
  if (m.nama_layak) p4++;
  const scoreP4 = p4 * 3.0;

  let total = Math.round(scoreP1 + scoreP2 + scoreP3 + scoreP4);

  // Aturan Prasyarat NIB: Tanpa NIB valid, skor maksimal 45% (Belum Siap)
  if (!m.has_valid_nib && total > 45) {
    total = 45;
  }

  if (total < 0) total = 0;
  if (total > 100) total = 100;

  m.skor = total;

  if (m.skor >= 80) {
    m.status = 'Siap Daftar';
  } else if (m.skor >= 50) {
    m.status = 'Perlu Pendampingan';
  } else {
    m.status = 'Belum Siap';
  }

  // Hambatan & rekomendasi
  const hambatan = [];
  if (!m.has_valid_nib) hambatan.push('Segera buat NIB (Nomor Induk Berusaha) berbasis OSS-RBA melalui oss.go.id');
  if (!m.kbli) hambatan.push('Sesuaikan kode KBLI izin usaha ke bidang olahan pangan/kudapan');
  if (!m.sihalal) hambatan.push('Buat dan aktivasi akun SIHALAL di portal ptsp.halal.go.id menggunakan NIB pemohon');
  if (!m.permohonan) hambatan.push('Lengkapi draf Surat Permohonan Sertifikasi Halal jalur self-declare');
  if (!m.daftar_bahan) hambatan.push('Tuliskan seluruh komposisi bahan dan bumbu dalam Formulir Rincian Bahan');
  if (!m.bahan_nonkritis) hambatan.push('Verifikasi bahan non-kritis masuk dalam Positive List Kemenag');
  if (!m.bahan_kritis_halal) hambatan.push('Kumpulkan foto label/nomor sertifikat halal kemasan bumbu olahan pabrikan');
  if (!m.air_bersih) hambatan.push('Pastikan sanitasi dan sumber air bersih memenuhi standar pangan');
  if (!m.dapur_bersih) hambatan.push('Bersihkan area dapur produksi agar terhindar dari najis dan hewan peliharaan');
  if (!m.alat_khusus) hambatan.push('Pisahkan wadah dan alat masak khusus hanya untuk produksi halal');
  if (!m.manual_sjph) hambatan.push('Susun formulir Manual SJPH (SOP Komitmen Halal) standar Fatayat NU');
  if (!m.kemasan_higienis) hambatan.push('Gunakan kemasan tertutup rapat untuk mencegah kontaminasi produk');
  if (!m.penyelia_nama) hambatan.push('Tunjuk penyelia halal muslim yang bertanggung jawab atas proses produksi');
  if (!m.penyelia_ktp) hambatan.push('Lampirkan salinan fotokopi KTP penyelia halal yang ditunjuk');
  if (!m.surat_penyelia) hambatan.push('Tandatangani Surat Keputusan (SK) Penetapan Penyelia Halal');
  if (!m.ikrar_materai) hambatan.push('Tandatangani Surat Pernyataan Ikrar Halal bermaterai Rp10.000');
  if (!m.nama_layak) hambatan.push('Sesuaikan nama merek agar bebas dari konotasi yang diharamkan syariat');
  m.hambatan = hambatan;

  // Update milestone journey
  m.journey_milestones = [
    {
      step: 1,
      title: 'Legalitas Usaha & KBLI',
      desc: 'KTP, NIB OSS, KBLI Pangan',
      done: Boolean(m.ktp_pemilik && m.has_valid_nib && m.kbli)
    },
    {
      step: 2,
      title: 'Bahan Baku & Bumbu',
      desc: 'Positive List & Sertifikat Halal',
      done: Boolean(m.daftar_bahan && m.bahan_nonkritis && m.bahan_kritis_halal && m.air_bersih)
    },
    {
      step: 3,
      title: 'Alur Proses & Dapur',
      desc: 'Sanitasi, Pemisahan Alat & SJPH',
      done: Boolean(m.dapur_bersih && m.alat_khusus && m.manual_sjph && m.kemasan_higienis)
    },
    {
      step: 4,
      title: 'Penyelia & Ikrar Materai',
      desc: 'SK Penyelia & Ikrar Halal',
      done: Boolean(m.penyelia_nama && m.surat_penyelia && m.ikrar_materai && m.nama_layak)
    },
    {
      step: 5,
      title: 'Akun SIHALAL BPJPH',
      desc: 'ptsp.halal.go.id & Siap Sidang',
      done: Boolean(m.sihalal && m.permohonan && m.skor >= 80)
    }
  ];

  // Completed items
  const completed = [];
  if (m.ktp_pemilik) completed.push({ key: 'ktp_pemilik', pilar: 'Pilar 1: Legalitas', label: 'KTP Pemilik Usaha', desc: 'KTP-el pemohon terlampir dan aktif.' });
  if (m.has_valid_nib) completed.push({ key: 'nib', pilar: 'Pilar 1: Legalitas', label: 'NIB OSS-RBA', desc: `Nomor NIB: ${m.nib} terdaftar resmi.` });
  if (m.kbli) completed.push({ key: 'kbli', pilar: 'Pilar 1: Legalitas', label: 'KBLI Pangan Olahan', desc: 'Kode KBLI sesuai bidang pangan olahan.' });
  if (m.sihalal) completed.push({ key: 'sihalal', pilar: 'Pilar 1: Legalitas', label: 'Akun SIHALAL', desc: 'Akun BPJPH aktif di ptsp.halal.go.id.' });
  if (m.permohonan) completed.push({ key: 'permohonan', pilar: 'Pilar 1: Legalitas', label: 'Surat Permohonan', desc: 'Draf surat permohonan sertifikasi siap.' });

  if (m.daftar_bahan) completed.push({ key: 'daftar_bahan', pilar: 'Pilar 2: Bahan Baku', label: 'Rincian Bahan Baku', desc: 'Formula semua bahan telah didata lengkap.' });
  if (m.bahan_nonkritis) completed.push({ key: 'bahan_nonkritis', pilar: 'Pilar 2: Bahan Baku', label: 'Bahan Non-Kritis', desc: 'Komposisi nabati positive list terverifikasi.' });
  if (m.bahan_kritis_halal) completed.push({ key: 'bahan_kritis_halal', pilar: 'Pilar 2: Bahan Baku', label: 'Sertifikat Halal Bumbu', desc: 'Bukti sertifikat halal pabrikan telah disetor.' });
  if (m.air_bersih) completed.push({ key: 'air_bersih', pilar: 'Pilar 2: Bahan Baku', label: 'Air Bersih Higienis', desc: 'Sumber air bersih memenuhi standar pangan.' });

  if (m.dapur_bersih) completed.push({ key: 'dapur_bersih', pilar: 'Pilar 3: Proses PPH', label: 'Sanitasi Dapur Produksi', desc: 'Area dapur bersih dan bebas najis/hewan.' });
  if (m.alat_khusus) completed.push({ key: 'alat_khusus', pilar: 'Pilar 3: Proses PPH', label: 'Pemisahan Alat Masak', desc: 'Wajan dan alat khusus pengolahan halal.' });
  if (m.manual_sjph) completed.push({ key: 'manual_sjph', pilar: 'Pilar 3: Proses PPH', label: 'Manual SJPH Tertulis', desc: 'SOP komitmen halal sederhana tersusun.' });
  if (m.kemasan_higienis) completed.push({ key: 'kemasan_higienis', pilar: 'Pilar 3: Proses PPH', label: 'Kemasan Rapat Higienis', desc: 'Kemasan tertutup rapat bebas kontaminasi.' });

  if (m.penyelia_nama) completed.push({ key: 'penyelia_nama', pilar: 'Pilar 4: Komitmen', label: 'Penyelia Halal Muslim', desc: `Penyelia ditunjuk: ${m.penyelia_nama}.` });
  if (m.penyelia_ktp) completed.push({ key: 'penyelia_ktp', pilar: 'Pilar 4: Komitmen', label: 'Salinan KTP Penyelia', desc: 'KTP penyelia telah diarsipkan pendamping.' });
  if (m.surat_penyelia) completed.push({ key: 'surat_penyelia', pilar: 'Pilar 4: Komitmen', label: 'SK Penetapan Penyelia', desc: 'Surat penetapan resmi telah ditandatangani.' });
  if (m.ikrar_materai) completed.push({ key: 'ikrar_materai', pilar: 'Pilar 4: Komitmen', label: 'Ikrar Halal Bermaterai', desc: 'Surat ikrar bermaterai Rp10.000 sah.' });
  if (m.nama_layak) completed.push({ key: 'nama_layak', pilar: 'Pilar 4: Komitmen', label: 'Nama Merek Halal', desc: 'Bebas dari konotasi haram.' });
  m.completed_items = completed;

  // Pending items
  const pending = [];
  if (!m.has_valid_nib) pending.push({ key: 'nib', pilar: 'Pilar 1: Legalitas', label: 'Belum Ada NIB OSS-RBA', action: 'Segera daftar NIB di portal oss.go.id dengan dibantu pendamping.' });
  if (!m.kbli) pending.push({ key: 'kbli', pilar: 'Pilar 1: Legalitas', label: 'KBLI Belum Sesuai', action: 'Ubah kode izin usaha ke KBLI pangan olahan/kudapan.' });
  if (!m.sihalal) pending.push({ key: 'sihalal', pilar: 'Pilar 1: Legalitas', label: 'Akun SIHALAL Belum Aktif', action: 'Buat akun di ptsp.halal.go.id menggunakan NIB pemilik.' });
  if (!m.permohonan) pending.push({ key: 'permohonan', pilar: 'Pilar 1: Legalitas', label: 'Surat Permohonan Belum Dibuat', action: 'Cetak formulir surat permohonan sertifikasi self-declare.' });

  if (!m.daftar_bahan) pending.push({ key: 'daftar_bahan', pilar: 'Pilar 2: Bahan Baku', label: 'Rincian Bahan Belum Ditulis', action: 'Tuliskan seluruh komposisi bahan dan bumbu dalam formulir.' });
  if (!m.bahan_nonkritis) pending.push({ key: 'bahan_nonkritis', pilar: 'Pilar 2: Bahan Baku', label: 'Bahan Belum Terverifikasi', action: 'Pastikan bahan nabati masuk daftar positive list Kemenag.' });
  if (!m.bahan_kritis_halal) pending.push({ key: 'bahan_kritis_halal', pilar: 'Pilar 2: Bahan Baku', label: 'Bukti Halal Bumbu Kurang', action: 'Kumpulkan foto kemasan/sertifikat halal bumbu olahan pabrik.' });
  if (!m.air_bersih) pending.push({ key: 'air_bersih', pilar: 'Pilar 2: Bahan Baku', label: 'Sumber Air Perlu Dicek', action: 'Pastikan air bebas bau dan layak standar higiene pangan.' });

  if (!m.dapur_bersih) pending.push({ key: 'dapur_bersih', pilar: 'Pilar 3: Proses PPH', label: 'Sanitasi Dapur Perlu Dibenahi', action: 'Bersihkan area dapur produksi agar terhindar dari najis/hewan.' });
  if (!m.alat_khusus) pending.push({ key: 'alat_khusus', pilar: 'Pilar 3: Proses PPH', label: 'Alat Masak Belum Terpisah', action: 'Sediakan wajan dan pisau khusus hanya untuk produk halal.' });
  if (!m.manual_sjph) pending.push({ key: 'manual_sjph', pilar: 'Pilar 3: Proses PPH', label: 'Manual SJPH Belum Disusun', action: 'Isi formulir Manual SJPH sederhana panduan Fatayat NU.' });
  if (!m.kemasan_higienis) pending.push({ key: 'kemasan_higienis', pilar: 'Pilar 3: Proses PPH', label: 'Kemasan Belum Tertutup Rapat', action: 'Gunakan kemasan tertutup rapat untuk mencegah kontaminasi.' });

  if (!m.penyelia_nama) pending.push({ key: 'penyelia_nama', pilar: 'Pilar 4: Komitmen', label: 'Penyelia Belum Ditunjuk', action: 'Tunjuk salah satu pekerja/keluarga muslim sebagai penyelia.' });
  if (!m.penyelia_ktp) pending.push({ key: 'penyelia_ktp', pilar: 'Pilar 4: Komitmen', label: 'Salinan KTP Penyelia Kurang', action: 'Lampirkan fotokopi KTP penyelia halal.' });
  if (!m.surat_penyelia) pending.push({ key: 'surat_penyelia', pilar: 'Pilar 4: Komitmen', label: 'Surat Penetapan Belum Ada', action: 'Tandatangani SK Penetapan Penyelia Halal internal usaha.' });
  if (!m.ikrar_materai) pending.push({ key: 'ikrar_materai', pilar: 'Pilar 4: Komitmen', label: 'Ikrar Halal Belum Bermaterai', action: 'Bubuhkan materai Rp10.000 pada Surat Pernyataan Ikrar Halal.' });
  if (!m.nama_layak) pending.push({ key: 'nama_layak', pilar: 'Pilar 4: Komitmen', label: 'Nama Merek Mengandung Konotasi Dilarang', action: 'Sesuaikan nama merek agar bebas dari istilah yang dilarang.' });
  m.pending_items = pending;

  return m;
}

export function calculateStatsClient(members = []) {
  const total = members.length;
  if (total === 0) {
    return {
      total: 0,
      siap_daftar: 0,
      pendampingan: 0,
      belum_siap: 0,
      siap_daftar_pct: 0,
      pendampingan_pct: 0,
      belum_siap_pct: 0
    };
  }

  let siap = 0;
  let pendampingan = 0;
  let belum = 0;

  members.forEach((m) => {
    if (m.skor >= 80) siap++;
    else if (m.skor >= 50) pendampingan++;
    else belum++;
  });

  const calcPct = (count) => Math.round((count * 100) / total);

  return {
    total,
    siap_daftar: siap,
    pendampingan,
    belum_siap: belum,
    siap_daftar_pct: calcPct(siap),
    pendampingan_pct: calcPct(pendampingan),
    belum_siap_pct: calcPct(belum)
  };
}

export function calculateBottlenecksClient(members = []) {
  const total = members.length;
  if (total === 0) return [];

  let nibCount = 0;
  let bumbuCount = 0;
  let sjphCount = 0;
  let sihalalCount = 0;
  let ikrarCount = 0;

  members.forEach((m) => {
    const nibStr = String(m.nib || '').trim();
    const hasValidNib = Boolean(nibStr && nibStr !== '-' && nibStr.length >= 9);
    if (!hasValidNib) nibCount++;
    if (!m.bahan_kritis_halal) bumbuCount++;
    if (!m.manual_sjph) sjphCount++;
    if (!m.sihalal) sihalalCount++;
    if (!m.ikrar_materai) ikrarCount++;
  });

  const calcPct = (count) => Math.round((count * 100) / total);

  return [
    {
      label: 'NIB Belum Ada / Belum OSS-RBA',
      percent: calcPct(nibCount),
      count: nibCount,
      color: 'from-red-500 to-rose-600',
      dot: 'bg-red-500',
      note: 'Perlu fasilitasi pendampingan pembuatan akun OSS di balai desa.'
    },
    {
      label: 'Bukti Halal Bumbu Olahan Belum Lengkap',
      percent: calcPct(bumbuCount),
      count: bumbuCount,
      color: 'from-amber-500 to-orange-500',
      dot: 'bg-amber-500',
      note: 'Pengumpulan foto kemasan / nomor sertifikat halal bahan pabrikan.'
    },
    {
      label: 'Belum Ada Manual SJPH Tertulis (SOP PPH)',
      percent: calcPct(sjphCount),
      count: sjphCount,
      color: 'from-yellow-400 to-amber-500',
      dot: 'bg-yellow-500',
      note: 'Dibantu dengan formulir template SJPH standar Fatayat NU.'
    },
    {
      label: 'Akun SIHALAL Belum Aktif (ptsp.halal.go.id)',
      percent: calcPct(sihalalCount),
      count: sihalalCount,
      color: 'from-blue-500 to-indigo-600',
      dot: 'bg-blue-500',
      note: 'Registrasi email pemilik usaha dan sinkronisasi data NIB.'
    },
    {
      label: 'Belum Tanda Tangan Surat Ikrar Halal Bermaterai',
      percent: calcPct(ikrarCount),
      count: ikrarCount,
      color: 'from-emerald-500 to-green-700',
      dot: 'bg-emerald-500',
      note: 'Pemberian materai Rp10.000 dan penandatanganan kolektif ranting.'
    }
  ];
}

export function calculateCategoriesClient(members = []) {
  const total = members.length;
  if (total === 0) {
    return {
      labels: [],
      data: [],
      percentages: [],
      colors: []
    };
  }

  const countMap = new Map();
  members.forEach((m) => {
    const label = String(m?.kategori || '').trim() || 'Lainnya';
    countMap.set(label, (countMap.get(label) || 0) + 1);
  });

  const sortedEntries = Array.from(countMap.entries()).sort((a, b) => b[1] - a[1]);
  const calcPct = (count) => Math.round((count * 100) / total);

  const labels = sortedEntries.map(([label]) => label);
  const data = sortedEntries.map(([, count]) => count);
  const percentages = data.map((count) => calcPct(count));
  const colors = labels.map((label, idx) => getCategoryColor(label, idx));

  return {
    labels,
    data,
    percentages,
    colors
  };
}
