ALTER TABLE public.message_templates ADD COLUMN variables text[] DEFAULT '{}'::text[];
