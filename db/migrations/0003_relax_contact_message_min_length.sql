-- Allow concise contact messages (3+ characters) to match form validation
alter table public.contact_messages
  drop constraint if exists contact_messages_message_check;

alter table public.contact_messages
  add constraint contact_messages_message_check
  check (char_length(trim(message)) between 3 and 5000);
