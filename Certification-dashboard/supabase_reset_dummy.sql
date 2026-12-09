-- ==============================================================================
-- SIM-HALAL FATAYAT NU DESA MERSI
-- RESET DATABASE: HAPUS SELURUH DATA DUMMY & SIAPKAN KATEGORI BEBAS
-- ==============================================================================
-- Cara menjalankan di Supabase:
-- 1. Buka Supabase Dashboard > SQL Editor > New Query
-- 2. Copy-paste seluruh isi file ini lalu klik RUN
-- ==============================================================================

-- 1. Hapus seluruh data UMKM di tabel public.members (reset ke 0 UMKM)
DELETE FROM public.members;

-- 2. Perluas kolom kategori agar muat kategori bebas ("Lainnya") hingga 100 karakter
ALTER TABLE public.members
    ALTER COLUMN kategori TYPE VARCHAR(100);

-- 3. Pastikan kolom PIN tersedia untuk login mandiri pelaku usaha
ALTER TABLE public.members
    ADD COLUMN IF NOT EXISTS pin VARCHAR(20) DEFAULT '';

-- 4. Pastikan kebijakan pendaftaran mandiri UMKM baru aktif
DROP POLICY IF EXISTS "Public can register new member" ON public.members;
CREATE POLICY "Public can register new member"
    ON public.members FOR INSERT
    TO anon, authenticated
    WITH CHECK (
        id IS NOT NULL
        AND length(trim(nama)) > 0
        AND length(trim(usaha)) > 0
        AND length(trim(kategori)) > 0
    );

-- 5. Verifikasi hasil reset (seharusnya 0)
SELECT COUNT(*) AS total_umkm_tersisa FROM public.members;
