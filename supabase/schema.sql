-- ============================================================
-- RideEase Database Schema
-- Run this in the Supabase SQL Editor
-- RLS is intentionally disabled for this demo — enable + add
-- policies before going to production
-- ============================================================

-- Users table (extends Supabase auth.users)
CREATE TABLE IF NOT EXISTS public.users (
  id          uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name        text NOT NULL DEFAULT '',
  phone       text,
  created_at  timestamptz NOT NULL DEFAULT now()
);

-- Drivers table
CREATE TABLE IF NOT EXISTS public.drivers (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name         text NOT NULL,
  phone        text NOT NULL,
  is_available boolean NOT NULL DEFAULT true,
  created_at   timestamptz NOT NULL DEFAULT now()
);

-- Rides table
CREATE TABLE IF NOT EXISTS public.rides (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  passenger_id      uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  driver_id         uuid REFERENCES public.drivers(id) ON DELETE SET NULL,
  pickup_location   text NOT NULL,
  dropoff_location  text NOT NULL,
  scheduled_time    timestamptz,
  notes             text,
  status            text NOT NULL DEFAULT 'requested'
                    CHECK (status IN ('requested','assigned','in_progress','completed','cancelled')),
  priority          text
                    CHECK (priority IN ('low','medium','high','urgent')),
  priority_reason   text,
  fare_estimate     numeric(10,2),
  created_at        timestamptz NOT NULL DEFAULT now()
);

-- Indexes for common queries
CREATE INDEX IF NOT EXISTS rides_passenger_id_idx ON public.rides(passenger_id);
CREATE INDEX IF NOT EXISTS rides_created_at_idx  ON public.rides(created_at DESC);
CREATE INDEX IF NOT EXISTS rides_status_idx      ON public.rides(status);

-- Disable RLS (for development — enable in production)
ALTER TABLE public.users    DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.drivers  DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.rides    DISABLE ROW LEVEL SECURITY;

-- ============================================================
-- Seed: 5 demo drivers
-- ============================================================
INSERT INTO public.drivers (name, phone, is_available) VALUES
  ('Marcus Rivera',  '+1 (310) 555-0101', true),
  ('Priya Sharma',   '+1 (213) 555-0182', true),
  ('David Chen',     '+1 (424) 555-0239', true),
  ('Aisha Johnson',  '+1 (747) 555-0314', true),
  ('Carlos Mendez',  '+1 (818) 555-0467', true)
ON CONFLICT DO NOTHING;
