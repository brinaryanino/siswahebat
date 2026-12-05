-- Migration: Create rfid_cards table for Electron EL-125R04 (10-digit UID) integration
-- Target: PostgreSQL / Supabase

CREATE TABLE IF NOT EXISTS public.rfid_cards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE RESTRICT,
  card_uid VARCHAR(10) NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT rfid_cards_card_uid_unique UNIQUE (card_uid),
  CONSTRAINT rfid_cards_card_uid_format CHECK (card_uid ~ '^[0-9]{10}$')
);

CREATE INDEX IF NOT EXISTS idx_rfid_cards_student_id ON public.rfid_cards(student_id);
CREATE INDEX IF NOT EXISTS idx_rfid_cards_active_uid ON public.rfid_cards(card_uid) WHERE is_active = true;

-- Enable Row Level Security (Supabase)
ALTER TABLE public.rfid_cards ENABLE ROW LEVEL SECURITY;

-- Example RLS Policies (adjust role claims to match your auth setup)
CREATE POLICY "Allow admin full access to rfid_cards"
  ON public.rfid_cards
  FOR ALL
  USING (auth.jwt() ->> 'role' = 'admin')
  WITH CHECK (auth.jwt() ->> 'role' = 'admin');
