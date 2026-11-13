DROP POLICY IF EXISTS "Anyone sends contact messages" ON public.contact_messages;
DROP POLICY IF EXISTS "Anyone can subscribe" ON public.newsletter_subscribers;
REVOKE INSERT ON public.contact_messages FROM anon, authenticated;
REVOKE INSERT ON public.newsletter_subscribers FROM anon, authenticated;
GRANT INSERT ON public.contact_messages, public.newsletter_subscribers TO service_role;