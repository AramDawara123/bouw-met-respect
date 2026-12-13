CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role text NOT NULL CHECK (role IN ('admin', 'user')),
  UNIQUE (user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users read own roles" ON public.user_roles FOR SELECT TO authenticated USING (user_id = (SELECT auth.uid()));
INSERT INTO public.user_roles (user_id, role)
SELECT p.id, 'admin' FROM public.profiles p JOIN auth.users u ON u.id = p.id
WHERE p.is_admin = true OR p.role = 'admin'
ON CONFLICT DO NOTHING;
CREATE OR REPLACE FUNCTION public.is_admin_user(_uid uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$ SELECT _uid IS NOT NULL AND EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _uid AND role = 'admin') $$;
CREATE OR REPLACE FUNCTION public.verify_admin_access()
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$ SELECT COALESCE(public.is_admin_user(auth.uid()), false) $$;
GRANT EXECUTE ON FUNCTION public.verify_admin_access() TO anon, authenticated, service_role;
COMMENT ON COLUMN public.profiles.is_admin IS 'DEPRECATED for authorization: use protected public.user_roles.';
COMMENT ON COLUMN public.profiles.role IS 'DEPRECATED for authorization: use protected public.user_roles.';
DO $$
DECLARE old_uid text := current_setting('request.jwt.claim.sub', true); test_uid uuid := gen_random_uuid(); admin_uid uuid;
BEGIN
  PERFORM set_config('request.jwt.claim.sub', '', true);
  IF public.verify_admin_access() IS DISTINCT FROM false THEN RAISE EXCEPTION 'Anonymous admin access must be denied'; END IF;
  PERFORM set_config('request.jwt.claim.sub', test_uid::text, true);
  IF public.verify_admin_access() IS DISTINCT FROM false THEN RAISE EXCEPTION 'Non-admin access must be denied'; END IF;
  SELECT user_id INTO admin_uid FROM public.user_roles WHERE role = 'admin' LIMIT 1;
  IF admin_uid IS NOT NULL THEN
    PERFORM set_config('request.jwt.claim.sub', admin_uid::text, true);
    IF public.verify_admin_access() IS DISTINCT FROM true THEN RAISE EXCEPTION 'Existing administrator must keep access'; END IF;
  END IF;
  PERFORM set_config('request.jwt.claim.sub', COALESCE(old_uid, ''), true);
END $$;