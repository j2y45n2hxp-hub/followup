-- FollowUp SaaS Database Schema

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Profiles table (extends Supabase auth.users)
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  email text not null,
  full_name text not null,
  phone text,
  avatar_url text,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

-- Businesses table
create table public.businesses (
  id uuid default uuid_generate_v4() primary key,
  name text not null,
  category text not null,
  country text not null default 'OM',
  currency text not null default 'OMR',
  timezone text not null default 'Asia/Muscat',
  phone text,
  logo_url text,
  employee_count integer default 1,
  objective text,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

-- Business members (team)
create table public.business_members (
  id uuid default uuid_generate_v4() primary key,
  business_id uuid references public.businesses on delete cascade not null,
  user_id uuid references public.profiles on delete cascade not null,
  role text not null default 'employee' check (role in ('owner', 'admin', 'employee')),
  created_at timestamptz default now() not null,
  unique(business_id, user_id)
);

-- Customers
create table public.customers (
  id uuid default uuid_generate_v4() primary key,
  business_id uuid references public.businesses on delete cascade not null,
  name text not null,
  phone text,
  email text,
  company text,
  service_requested text,
  source text not null default 'other' check (source in ('whatsapp', 'instagram', 'website', 'phone', 'referral', 'walk_in', 'other')),
  status text not null default 'new' check (status in ('new', 'contacted', 'quoted', 'follow_up', 'won', 'lost')),
  estimated_value numeric(12,3) default 0,
  assigned_to uuid references public.business_members(id) on delete set null,
  last_contact timestamptz,
  next_follow_up timestamptz,
  notes text,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

-- Quotations
create table public.quotations (
  id uuid default uuid_generate_v4() primary key,
  business_id uuid references public.businesses on delete cascade not null,
  customer_id uuid references public.customers on delete cascade not null,
  quotation_number text not null,
  description text,
  amount numeric(12,3) not null default 0,
  currency text not null default 'OMR',
  status text not null default 'draft' check (status in ('draft', 'sent', 'accepted', 'rejected', 'expired')),
  expiration_date timestamptz,
  assigned_to uuid references public.business_members(id) on delete set null,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

-- Follow-ups
create table public.follow_ups (
  id uuid default uuid_generate_v4() primary key,
  business_id uuid references public.businesses on delete cascade not null,
  customer_id uuid references public.customers on delete cascade not null,
  quotation_id uuid references public.quotations on delete set null,
  category text not null default 'general' check (category in ('first_contact', 'quotation_follow_up', 'payment_reminder', 'service_reminder', 'general')),
  description text,
  due_date date not null,
  due_time time,
  status text not null default 'pending' check (status in ('pending', 'completed', 'cancelled', 'rescheduled')),
  assigned_to uuid references public.business_members(id) on delete set null,
  completed_at timestamptz,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

-- Activities (audit log)
create table public.activities (
  id uuid default uuid_generate_v4() primary key,
  business_id uuid references public.businesses on delete cascade not null,
  customer_id uuid references public.customers on delete set null,
  user_id uuid references public.profiles on delete set null not null,
  action text not null,
  description text,
  metadata jsonb default '{}',
  created_at timestamptz default now() not null
);

-- Notifications
create table public.notifications (
  id uuid default uuid_generate_v4() primary key,
  business_id uuid references public.businesses on delete cascade not null,
  user_id uuid references public.profiles on delete cascade not null,
  type text not null check (type in ('follow_up_due', 'follow_up_overdue', 'new_customer', 'quotation_expiring', 'team_assignment')),
  title text not null,
  message text not null,
  read boolean default false,
  metadata jsonb default '{}',
  created_at timestamptz default now() not null
);

-- Message templates
create table public.message_templates (
  id uuid default uuid_generate_v4() primary key,
  business_id uuid references public.businesses on delete cascade not null,
  name text not null,
  content text not null,
  category text not null default 'general',
  language text not null default 'en',
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

-- Subscriptions
create table public.subscriptions (
  id uuid default uuid_generate_v4() primary key,
  business_id uuid references public.businesses on delete cascade not null unique,
  plan text not null default 'starter' check (plan in ('starter', 'business', 'pro')),
  status text not null default 'trialing' check (status in ('active', 'cancelled', 'past_due', 'trialing')),
  current_period_start timestamptz default now() not null,
  current_period_end timestamptz default (now() + interval '30 days') not null,
  customer_limit integer not null default 50,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

-- Indexes
create index idx_business_members_business on public.business_members(business_id);
create index idx_business_members_user on public.business_members(user_id);
create index idx_customers_business on public.customers(business_id);
create index idx_customers_status on public.customers(business_id, status);
create index idx_customers_assigned on public.customers(assigned_to);
create index idx_quotations_business on public.quotations(business_id);
create index idx_quotations_customer on public.quotations(customer_id);
create index idx_quotations_status on public.quotations(business_id, status);
create index idx_follow_ups_business on public.follow_ups(business_id);
create index idx_follow_ups_customer on public.follow_ups(customer_id);
create index idx_follow_ups_due on public.follow_ups(business_id, due_date, status);
create index idx_follow_ups_status on public.follow_ups(business_id, status);
create index idx_activities_business on public.activities(business_id);
create index idx_activities_customer on public.activities(customer_id);
create index idx_notifications_user on public.notifications(user_id, read);
create index idx_notifications_business on public.notifications(business_id);

-- RLS Policies
alter table public.profiles enable row level security;
alter table public.businesses enable row level security;
alter table public.business_members enable row level security;
alter table public.customers enable row level security;
alter table public.quotations enable row level security;
alter table public.follow_ups enable row level security;
alter table public.activities enable row level security;
alter table public.notifications enable row level security;
alter table public.message_templates enable row level security;
alter table public.subscriptions enable row level security;

-- Profiles: users can read/update their own profile
create policy "Users can view own profile" on public.profiles for select using (auth.uid() = id);
create policy "Users can update own profile" on public.profiles for update using (auth.uid() = id);
create policy "Users can insert own profile" on public.profiles for insert with check (auth.uid() = id);

-- Business members: can see members of businesses they belong to
create policy "Members can view business members" on public.business_members
  for select using (
    business_id in (select business_id from public.business_members where user_id = auth.uid())
  );
create policy "Owners can manage members" on public.business_members
  for all using (
    business_id in (
      select business_id from public.business_members
      where user_id = auth.uid() and role = 'owner'
    )
  );
create policy "Users can insert themselves as owner" on public.business_members
  for insert with check (user_id = auth.uid() and role = 'owner');

-- Businesses: members can view, owners can update
create policy "Members can view business" on public.businesses
  for select using (
    id in (select business_id from public.business_members where user_id = auth.uid())
  );
create policy "Owners can update business" on public.businesses
  for update using (
    id in (select business_id from public.business_members where user_id = auth.uid() and role = 'owner')
  );
create policy "Anyone can create business" on public.businesses
  for insert with check (true);

-- Customers: business members can CRUD
create policy "Members can view customers" on public.customers
  for select using (
    business_id in (select business_id from public.business_members where user_id = auth.uid())
  );
create policy "Members can create customers" on public.customers
  for insert with check (
    business_id in (select business_id from public.business_members where user_id = auth.uid())
  );
create policy "Members can update customers" on public.customers
  for update using (
    business_id in (select business_id from public.business_members where user_id = auth.uid())
  );
create policy "Admins can delete customers" on public.customers
  for delete using (
    business_id in (
      select business_id from public.business_members
      where user_id = auth.uid() and role in ('owner', 'admin')
    )
  );

-- Quotations: same pattern
create policy "Members can view quotations" on public.quotations
  for select using (
    business_id in (select business_id from public.business_members where user_id = auth.uid())
  );
create policy "Members can create quotations" on public.quotations
  for insert with check (
    business_id in (select business_id from public.business_members where user_id = auth.uid())
  );
create policy "Members can update quotations" on public.quotations
  for update using (
    business_id in (select business_id from public.business_members where user_id = auth.uid())
  );
create policy "Admins can delete quotations" on public.quotations
  for delete using (
    business_id in (
      select business_id from public.business_members
      where user_id = auth.uid() and role in ('owner', 'admin')
    )
  );

-- Follow-ups: same pattern
create policy "Members can view follow_ups" on public.follow_ups
  for select using (
    business_id in (select business_id from public.business_members where user_id = auth.uid())
  );
create policy "Members can create follow_ups" on public.follow_ups
  for insert with check (
    business_id in (select business_id from public.business_members where user_id = auth.uid())
  );
create policy "Members can update follow_ups" on public.follow_ups
  for update using (
    business_id in (select business_id from public.business_members where user_id = auth.uid())
  );
create policy "Members can delete follow_ups" on public.follow_ups
  for delete using (
    business_id in (select business_id from public.business_members where user_id = auth.uid())
  );

-- Activities
create policy "Members can view activities" on public.activities
  for select using (
    business_id in (select business_id from public.business_members where user_id = auth.uid())
  );
create policy "Members can create activities" on public.activities
  for insert with check (
    business_id in (select business_id from public.business_members where user_id = auth.uid())
  );

-- Notifications
create policy "Users can view own notifications" on public.notifications
  for select using (user_id = auth.uid());
create policy "Users can update own notifications" on public.notifications
  for update using (user_id = auth.uid());
create policy "System can create notifications" on public.notifications
  for insert with check (
    business_id in (select business_id from public.business_members where user_id = auth.uid())
  );

-- Message templates
create policy "Members can view templates" on public.message_templates
  for select using (
    business_id in (select business_id from public.business_members where user_id = auth.uid())
  );
create policy "Members can manage templates" on public.message_templates
  for all using (
    business_id in (select business_id from public.business_members where user_id = auth.uid())
  );

-- Subscriptions
create policy "Members can view subscription" on public.subscriptions
  for select using (
    business_id in (select business_id from public.business_members where user_id = auth.uid())
  );
create policy "Owners can manage subscription" on public.subscriptions
  for all using (
    business_id in (
      select business_id from public.business_members
      where user_id = auth.uid() and role = 'owner'
    )
  );

-- Function: auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, full_name, phone)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    coalesce(new.raw_user_meta_data->>'phone', null)
  );
  return new;
end;
$$ language plpgsql security definer;

create or replace trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Function: update updated_at timestamp
create or replace function public.update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger update_profiles_updated_at before update on public.profiles
  for each row execute procedure public.update_updated_at();
create trigger update_businesses_updated_at before update on public.businesses
  for each row execute procedure public.update_updated_at();
create trigger update_customers_updated_at before update on public.customers
  for each row execute procedure public.update_updated_at();
create trigger update_quotations_updated_at before update on public.quotations
  for each row execute procedure public.update_updated_at();
create trigger update_follow_ups_updated_at before update on public.follow_ups
  for each row execute procedure public.update_updated_at();
create trigger update_message_templates_updated_at before update on public.message_templates
  for each row execute procedure public.update_updated_at();
create trigger update_subscriptions_updated_at before update on public.subscriptions
  for each row execute procedure public.update_updated_at();

-- Default message templates function
create or replace function public.create_default_templates(p_business_id uuid)
returns void as $$
begin
  insert into public.message_templates (business_id, name, content, category, language) values
  (p_business_id, 'First Follow-up', 'Hello {{customer_name}}! Thank you for your enquiry about {{service}}. We wanted to check if you have any questions or if you''d like to proceed. We''re happy to help!', 'follow_up', 'en'),
  (p_business_id, 'Quotation Reminder', 'Hello {{customer_name}}! Just a friendly reminder about your quotation for {{service}} ({{amount}} {{currency}}). The offer is valid until {{expiry_date}}. Would you like to go ahead?', 'quotation', 'en'),
  (p_business_id, 'Final Follow-up', 'Hello {{customer_name}}! We noticed you haven''t responded to our quotation for {{service}}. We''d love to help you with this. Is there anything we can do to assist? This is our final follow-up.', 'follow_up', 'en'),
  (p_business_id, 'Payment Reminder', 'Hello {{customer_name}}! This is a friendly reminder regarding the payment for {{service}}. If you''ve already made the payment, please disregard this message. Thank you!', 'payment', 'en'),
  (p_business_id, 'Thank You', 'Hello {{customer_name}}! Thank you for choosing our services for {{service}}. We appreciate your business and hope to serve you again!', 'general', 'en');
end;
$$ language plpgsql security definer;
