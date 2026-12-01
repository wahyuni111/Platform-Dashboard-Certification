-- ==============================================================================
-- SIM-HALAL FATAYAT NU DESA MERSI
-- MIGRASI AMAN: FITUR DAFTAR UMKM BARU (TIDAK MENGHAPUS DATA LAMA)
-- ==============================================================================
-- Cara pakai:
-- 1. Buka Supabase Dashboard > SQL Editor > New Query
-- 2. Copy-paste seluruh isi file ini lalu klik RUN
-- ==============================================================================

-- 1. Tambahkan kolom PIN masuk untuk pelaku usaha (default 123456 untuk data lama)
ALTER TABLE public.members
    ADD COLUMN IF NOT EXISTS pin VARCHAR(20) DEFAULT '123456';

-- 2. Izinkan pendaftar UMKM baru menyimpan data ke tabel members
DROP POLICY IF EXISTS "Public can register new member" ON public.members;
CREATE POLICY "Public can register new member"
    ON public.members FOR INSERT
    TO anon, authenticated
    WITH CHECK (
        id IS NOT NULL
        AND length(trim(nama)) > 0
        AND length(trim(usaha)) > 0
    );
