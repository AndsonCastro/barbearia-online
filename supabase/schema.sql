-- ================================================================
-- Barbearia Online — Schema Supabase
-- Execute no SQL Editor do painel Supabase (supabase.com)
-- ================================================================

-- Tabela de Barbeiros
CREATE TABLE IF NOT EXISTS barbers (
  id          TEXT PRIMARY KEY,
  name        TEXT NOT NULL,
  specialty   TEXT,
  initials    TEXT,
  avatar_color TEXT,
  available_days INTEGER[],
  work_start  TEXT,
  work_end    TEXT,
  bio         TEXT,
  created_at  TIMESTAMPTZ DEFAULT now()
);

-- Tabela de Serviços
CREATE TABLE IF NOT EXISTS services (
  id          TEXT PRIMARY KEY,
  name        TEXT NOT NULL,
  description TEXT,
  duration    INTEGER,
  price       NUMERIC(10,2),
  icon        TEXT,
  created_at  TIMESTAMPTZ DEFAULT now()
);

-- Tabela de Agendamentos
CREATE TABLE IF NOT EXISTS appointments (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_name  TEXT NOT NULL,
  client_phone TEXT NOT NULL,
  service_id   TEXT REFERENCES services(id),
  barber_id    TEXT REFERENCES barbers(id),
  date         DATE NOT NULL,
  time         TEXT NOT NULL,
  observations TEXT DEFAULT '',
  status       TEXT DEFAULT 'agendado'
               CHECK (status IN ('agendado','confirmado','concluido','cancelado')),
  created_at   TIMESTAMPTZ DEFAULT now()
);

-- ================================================================
-- Row Level Security
-- ================================================================

ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE barbers      ENABLE ROW LEVEL SECURITY;
ALTER TABLE services     ENABLE ROW LEVEL SECURITY;

-- Agendamentos: qualquer visitante pode criar
CREATE POLICY "public_insert_appointments"
  ON appointments FOR INSERT TO anon
  WITH CHECK (true);

-- Agendamentos: visitante pode ler apenas para checar conflito de horário
CREATE POLICY "anon_select_appointments"
  ON appointments FOR SELECT TO anon
  USING (status != 'cancelado');

-- Agendamentos: admin autenticado tem controle total
CREATE POLICY "auth_select_appointments"
  ON appointments FOR SELECT TO authenticated
  USING (true);

CREATE POLICY "auth_update_appointments"
  ON appointments FOR UPDATE TO authenticated
  USING (true);

CREATE POLICY "auth_delete_appointments"
  ON appointments FOR DELETE TO authenticated
  USING (true);

-- Barbeiros: leitura pública, escrita autenticada
CREATE POLICY "public_read_barbers"
  ON barbers FOR SELECT TO anon, authenticated
  USING (true);

CREATE POLICY "auth_write_barbers"
  ON barbers FOR ALL TO authenticated
  USING (true);

-- Serviços: leitura pública, escrita autenticada
CREATE POLICY "public_read_services"
  ON services FOR SELECT TO anon, authenticated
  USING (true);

CREATE POLICY "auth_write_services"
  ON services FOR ALL TO authenticated
  USING (true);

-- ================================================================
-- Realtime (habilita notificações ao vivo para o admin)
-- ================================================================
ALTER PUBLICATION supabase_realtime ADD TABLE appointments;
