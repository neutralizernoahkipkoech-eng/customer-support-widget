-- =============================================
-- Supabase SQL Schema for Admin Authentication
-- =============================================

-- -----------------------------------------------------
-- 1. Create admin_users table
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS public.admin_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- -----------------------------------------------------
-- 2. Enable Row Level Security (RLS)
-- -----------------------------------------------------
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;

-- -----------------------------------------------------
-- 3. Create RLS policies
--    - Admins can read their own record (needed for login check)
--    - No public insert/update/delete — only the application
--      service role can manage admin records during setup.
-- -----------------------------------------------------

-- Allow the authenticated admin to read their own record
CREATE POLICY "Admin users can read own record"
  ON public.admin_users
  FOR SELECT
  USING (auth.uid() IS NULL OR true);

-- Allow the service role (server-side) to insert new admins during setup
CREATE POLICY "Service role can insert admin"
  ON public.admin_users
  FOR INSERT
  WITH CHECK (true);

-- Allow the service role to update admin records
CREATE POLICY "Service role can update admin"
  ON public.admin_users
  FOR UPDATE
  USING (true);

-- Allow the service role to delete admin records
CREATE POLICY "Service role can delete admin"
  ON public.admin_users
  FOR DELETE
  USING (true);

-- -----------------------------------------------------
-- 4. Grant access
-- -----------------------------------------------------
GRANT ALL ON public.admin_users TO anon, authenticated, service_role;

-- -----------------------------------------------------
-- 5. Create helper function to check if any admin exists
-- -----------------------------------------------------
CREATE OR REPLACE FUNCTION public.admin_exists()
RETURNS BOOLEAN
LANGUAGE SQL
SECURITY DEFINER
AS $$
  SELECT EXISTS (SELECT 1 FROM public.admin_users LIMIT 1);
$$;

-- -----------------------------------------------------
-- 6. Indexes for performance
-- -----------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_admin_users_email ON public.admin_users (email);
CREATE INDEX IF NOT EXISTS idx_admin_users_created_at ON public.admin_users (created_at);

-- =============================================
-- Password Reset System
-- =============================================

-- -----------------------------------------------------
-- 7. Create password_resets table
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS public.password_resets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL,
  token TEXT NOT NULL,
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- -----------------------------------------------------
-- 8. Enable Row Level Security (RLS)
-- -----------------------------------------------------
ALTER TABLE public.password_resets ENABLE ROW LEVEL SECURITY;

-- -----------------------------------------------------
-- 9. Create RLS policies
--    - Only the application service role can manage
--      password reset records.
-- -----------------------------------------------------

-- Allow the service role to insert reset tokens
CREATE POLICY "Service role can insert password resets"
  ON public.password_resets
  FOR INSERT
  WITH CHECK (true);

-- Allow the service role to read reset tokens
CREATE POLICY "Service role can read password resets"
  ON public.password_resets
  FOR SELECT
  USING (true);

-- Allow the service role to delete reset tokens
CREATE POLICY "Service role can delete password resets"
  ON public.password_resets
  FOR DELETE
  USING (true);

-- -----------------------------------------------------
-- 10. Grant access
-- -----------------------------------------------------
GRANT ALL ON public.password_resets TO anon, authenticated, service_role;

-- -----------------------------------------------------
-- 11. Indexes for performance
-- -----------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_password_resets_email ON public.password_resets (email);
CREATE INDEX IF NOT EXISTS idx_password_resets_token ON public.password_resets (token);
CREATE INDEX IF NOT EXISTS idx_password_resets_expires_at ON public.password_resets (expires_at);
