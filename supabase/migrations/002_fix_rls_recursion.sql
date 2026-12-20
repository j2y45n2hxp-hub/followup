-- Fix infinite recursion in RLS policies by using SECURITY DEFINER functions
-- that bypass RLS when checking business membership

CREATE OR REPLACE FUNCTION public.get_my_business_ids()
RETURNS SETOF uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT business_id FROM public.business_members WHERE user_id = auth.uid();
$$;

CREATE OR REPLACE FUNCTION public.is_business_admin(p_business_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.business_members
    WHERE user_id = auth.uid()
      AND business_id = p_business_id
      AND role IN ('owner', 'admin')
  );
$$;

-- Rebuild all RLS policies to use SECURITY DEFINER functions

-- business_members
DROP POLICY IF EXISTS "Members can view own business members" ON business_members;
DROP POLICY IF EXISTS "Admins can manage members" ON business_members;
DROP POLICY IF EXISTS "Users can insert own membership" ON business_members;

CREATE POLICY "Members can view own business members" ON business_members
  FOR SELECT USING (business_id IN (SELECT get_my_business_ids()));
CREATE POLICY "Admins can manage members" ON business_members
  FOR ALL USING (is_business_admin(business_id));
CREATE POLICY "Users can insert own membership" ON business_members
  FOR INSERT WITH CHECK (user_id = auth.uid());

-- businesses
DROP POLICY IF EXISTS "Members can view own business" ON businesses;
DROP POLICY IF EXISTS "Admins can update business" ON businesses;
DROP POLICY IF EXISTS "Any authenticated user can create a business" ON businesses;

CREATE POLICY "Members can view own business" ON businesses
  FOR SELECT USING (id IN (SELECT get_my_business_ids()));
CREATE POLICY "Admins can update business" ON businesses
  FOR UPDATE USING (is_business_admin(id));
CREATE POLICY "Any authenticated user can create a business" ON businesses
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

-- customers
DROP POLICY IF EXISTS "Members can view customers" ON customers;
DROP POLICY IF EXISTS "Members can create customers" ON customers;
DROP POLICY IF EXISTS "Admins can manage customers" ON customers;

CREATE POLICY "Members can view customers" ON customers
  FOR SELECT USING (business_id IN (SELECT get_my_business_ids()));
CREATE POLICY "Members can create customers" ON customers
  FOR INSERT WITH CHECK (business_id IN (SELECT get_my_business_ids()));
CREATE POLICY "Admins can manage customers" ON customers
  FOR ALL USING (is_business_admin(business_id));

-- quotations
DROP POLICY IF EXISTS "Members can view quotations" ON quotations;
DROP POLICY IF EXISTS "Members can create quotations" ON quotations;
DROP POLICY IF EXISTS "Admins can manage quotations" ON quotations;

CREATE POLICY "Members can view quotations" ON quotations
  FOR SELECT USING (business_id IN (SELECT get_my_business_ids()));
CREATE POLICY "Members can create quotations" ON quotations
  FOR INSERT WITH CHECK (business_id IN (SELECT get_my_business_ids()));
CREATE POLICY "Admins can manage quotations" ON quotations
  FOR ALL USING (is_business_admin(business_id));

-- follow_ups
DROP POLICY IF EXISTS "Members can view follow ups" ON follow_ups;
DROP POLICY IF EXISTS "Members can create follow ups" ON follow_ups;
DROP POLICY IF EXISTS "Members can update own follow ups" ON follow_ups;

CREATE POLICY "Members can view follow ups" ON follow_ups
  FOR SELECT USING (business_id IN (SELECT get_my_business_ids()));
CREATE POLICY "Members can create follow ups" ON follow_ups
  FOR INSERT WITH CHECK (business_id IN (SELECT get_my_business_ids()));
CREATE POLICY "Members can update own follow ups" ON follow_ups
  FOR UPDATE USING (business_id IN (SELECT get_my_business_ids()));

-- activities
DROP POLICY IF EXISTS "Members can view activities" ON activities;
DROP POLICY IF EXISTS "Members can create activities" ON activities;

CREATE POLICY "Members can view activities" ON activities
  FOR SELECT USING (business_id IN (SELECT get_my_business_ids()));
CREATE POLICY "Members can create activities" ON activities
  FOR INSERT WITH CHECK (business_id IN (SELECT get_my_business_ids()));

-- notifications
DROP POLICY IF EXISTS "Users can view own notifications" ON notifications;
DROP POLICY IF EXISTS "System can create notifications" ON notifications;
DROP POLICY IF EXISTS "Users can update own notifications" ON notifications;

CREATE POLICY "Users can view own notifications" ON notifications
  FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "System can create notifications" ON notifications
  FOR INSERT WITH CHECK (business_id IN (SELECT get_my_business_ids()));
CREATE POLICY "Users can update own notifications" ON notifications
  FOR UPDATE USING (user_id = auth.uid());

-- message_templates
DROP POLICY IF EXISTS "Members can view templates" ON message_templates;
DROP POLICY IF EXISTS "Admins can manage templates" ON message_templates;

CREATE POLICY "Members can view templates" ON message_templates
  FOR SELECT USING (business_id IN (SELECT get_my_business_ids()));
CREATE POLICY "Admins can manage templates" ON message_templates
  FOR ALL USING (is_business_admin(business_id));

-- subscriptions
DROP POLICY IF EXISTS "Members can view subscription" ON subscriptions;
DROP POLICY IF EXISTS "Owner can manage subscription" ON subscriptions;

CREATE POLICY "Members can view subscription" ON subscriptions
  FOR SELECT USING (business_id IN (SELECT get_my_business_ids()));
CREATE POLICY "Owner can manage subscription" ON subscriptions
  FOR ALL USING (is_business_admin(business_id));
