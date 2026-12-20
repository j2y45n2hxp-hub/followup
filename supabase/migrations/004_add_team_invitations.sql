CREATE TABLE IF NOT EXISTS public.team_invitations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id uuid NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
  email text NOT NULL,
  role text NOT NULL DEFAULT 'employee' CHECK (role IN ('admin', 'employee')),
  invited_by uuid NOT NULL REFERENCES auth.users(id),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'expired')),
  created_at timestamptz DEFAULT now(),
  expires_at timestamptz DEFAULT (now() + interval '7 days')
);

ALTER TABLE public.team_invitations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Members can view invitations for their business" ON public.team_invitations
  FOR SELECT USING (business_id IN (
    SELECT bm.business_id FROM public.business_members bm
    WHERE bm.user_id = (SELECT auth.uid())
  ));

CREATE POLICY "Owners can manage invitations" ON public.team_invitations
  FOR ALL USING (business_id IN (
    SELECT bm.business_id FROM public.business_members bm
    WHERE bm.user_id = (SELECT auth.uid()) AND bm.role = 'owner'
  ));
