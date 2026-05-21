-- ================================================================
-- Barbearia Online — Seed: barbeiros e serviços iniciais
-- Execute APÓS o schema.sql no SQL Editor do Supabase
-- ================================================================

-- Barbeiros
INSERT INTO barbers (id, name, specialty, initials, avatar_color, available_days, work_start, work_end, bio)
VALUES
  ('carlos',  'Carlos Mendes',  'Cortes Clássicos & Modernos', 'CM', '#1a3a6a', ARRAY[1,2,3,4,5,6], '09:00', '19:00',
   'Mais de 10 anos de experiência. Especialista em cortes clássicos com toque contemporâneo.'),
  ('rafael',  'Rafael Oliveira','Barbas & Tratamentos',         'RO', '#5a1a1a', ARRAY[1,2,3,4,5,6], '09:00', '18:00',
   'Mestre em barbas. Especializado em pigmentações, tratamentos capilares e designs exclusivos.'),
  ('lucas',   'Lucas Santos',   'Degradês & Navalhados',        'LS', '#1a4a2a', ARRAY[2,3,4,5,6],   '10:00', '19:00',
   'Referência em degradês precisos e acabamentos navalhados. Cada detalhe com maestria.'),
  ('thiago',  'Thiago Costa',   'Estilos Urbanos',              'TC', '#4a3a1a', ARRAY[1,2,3,4,5],   '09:00', '17:00',
   'Especialista em estilos urbanos, riscos, designs e cortes streetwear. Criatividade em cada atendimento.')
ON CONFLICT (id) DO NOTHING;

-- Serviços
INSERT INTO services (id, name, description, duration, price, icon)
VALUES
  ('corte-masculino', 'Corte Masculino',
   'Corte clássico ou moderno adaptado ao estilo e formato do rosto. Inclui lavagem e finalização.',
   30, 35.00, '✂️'),
  ('barba', 'Barba',
   'Modelagem, aparação e hidratação para uma barba impecável com acabamento em navalha.',
   20, 25.00, '🪒'),
  ('corte-barba', 'Corte + Barba',
   'Combo completo: corte masculino profissional mais tratamento e design de barba.',
   50, 55.00, '💈'),
  ('sobrancelha', 'Sobrancelha',
   'Design e modelagem de sobrancelha masculina com alinhamento e acabamento perfeito.',
   15, 15.00, '👁️'),
  ('pigmentacao', 'Pigmentação',
   'Cobertura de fios brancos e realce da cor natural dos cabelos e barba. Resultado natural.',
   60, 70.00, '🎨'),
  ('acabamento', 'Acabamento',
   'Finalização e retoque do corte anterior com máquina e navalha. Ideal entre cortes.',
   15, 20.00, '✨')
ON CONFLICT (id) DO NOTHING;
