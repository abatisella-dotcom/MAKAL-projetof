'-- ============================================================
-- MAKAL Searching - Dados Iniciais (Seed) para Supabase
-- Execute após o schema.sql no SQL Editor do Supabase
-- ============================================================

INSERT INTO usuario (username, senha, role) VALUES
  ('admin', '123', 'admin'),
  ('aluno', '123', 'aluno')
ON CONFLICT (username) DO NOTHING;

INSERT INTO conteudo (nome_conteudo) VALUES
  ('Realismo'),
  ('Funções Quadráticas'),
  ('Termodinâmica'),
  ('Revolução Industrial'),
  ('Ecologia')
ON CONFLICT (nome_conteudo) DO NOTHING;

INSERT INTO vestibular (nome_vest, ano_prova) VALUES
  ('ENEM', 2024),
  ('FUVEST', 2024),
  ('UNICAMP', 2023),
  ('ENEM', 2023)
ON CONFLICT (nome_vest, ano_prova) DO NOTHING;

INSERT INTO pergunta (enunciado, dificuldade, id_conteudo, id_vest)
SELECT
  'Em "Memórias Póstumas de Brás Cubas", Machado de Assis utiliza a ironia e o narrador defunto para criticar a sociedade burguesa do século XIX. Qual característica do Realismo fica mais evidente nessa escolha narrativa?',
  'Média',
  (SELECT id_conteudo FROM conteudo WHERE nome_conteudo = 'Realismo' LIMIT 1),
  (SELECT id_vest FROM vestibular WHERE nome_vest = 'ENEM' AND ano_prova = 2024 LIMIT 1)
WHERE NOT EXISTS (
  SELECT 1 FROM pergunta WHERE enunciado LIKE 'Em "Memórias Póstumas de Brás Cubas"%'
);

INSERT INTO pergunta (enunciado, dificuldade, id_conteudo, id_vest)
SELECT
  'Uma bola é lançada verticalmente para cima e sua altura h(t) = -5t² + 20t é dada em metros. Em quantos segundos a bola atinge a altura máxima?',
  'Fácil',
  (SELECT id_conteudo FROM conteudo WHERE nome_conteudo = 'Funções Quadráticas' LIMIT 1),
  (SELECT id_vest FROM vestibular WHERE nome_vest = 'FUVEST' AND ano_prova = 2024 LIMIT 1)
WHERE NOT EXISTS (
  SELECT 1 FROM pergunta WHERE enunciado LIKE 'Uma bola é lançada verticalmente%'
);

INSERT INTO pergunta (enunciado, dificuldade, id_conteudo, id_vest)
SELECT
  'De acordo com a Segunda Lei da Termodinâmica, nenhuma máquina térmica operando em ciclos pode converter integralmente calor em trabalho. O que isso implica sobre o rendimento de um motor?',
  'Difícil',
  (SELECT id_conteudo FROM conteudo WHERE nome_conteudo = 'Termodinâmica' LIMIT 1),
  (SELECT id_vest FROM vestibular WHERE nome_vest = 'UNICAMP' AND ano_prova = 2023 LIMIT 1)
WHERE NOT EXISTS (
  SELECT 1 FROM pergunta WHERE enunciado LIKE 'De acordo com a Segunda Lei da Termodinâmica%'
);

INSERT INTO resposta (comentario, material_apoio, id_pergunta)
SELECT
  'A análise psicológica profunda e a crítica social velada pela ironia são marcas centrais do Realismo machadiano.',
  'Revisar capítulo sobre Realismo Brasileiro e obras de Machado de Assis.',
  p.id_pergunta
FROM pergunta p
WHERE p.enunciado LIKE 'Em "Memórias Póstumas de Brás Cubas"%'
  AND NOT EXISTS (SELECT 1 FROM resposta r WHERE r.id_pergunta = p.id_pergunta);

INSERT INTO resposta (comentario, material_apoio, id_pergunta)
SELECT
  'O vértice da parábola ocorre em t = -b / (2a) = -20 / (2 * -5) = 2 segundos.',
  'Fórmula do vértice: Xv = -b / 2a.',
  p.id_pergunta
FROM pergunta p
WHERE p.enunciado LIKE 'Uma bola é lançada verticalmente%'
  AND NOT EXISTS (SELECT 1 FROM resposta r WHERE r.id_pergunta = p.id_pergunta);

INSERT INTO resposta (comentario, material_apoio, id_pergunta)
SELECT
  'O rendimento máximo de qualquer máquina térmica é sempre menor que 100%, limitado pelo ciclo de Carnot.',
  'Estudar Ciclo de Carnot: η = 1 - (Tf / Tq).',
  p.id_pergunta
FROM pergunta p
WHERE p.enunciado LIKE 'De acordo com a Segunda Lei da Termodinâmica%'
  AND NOT EXISTS (SELECT 1 FROM resposta r WHERE r.id_pergunta = p.id_pergunta);

INSERT INTO infoad (bncc, rel_enem, id_pergunta)
SELECT 'EM13LP49', 'Competência 5 - Linguagens e Códigos', p.id_pergunta
FROM pergunta p
WHERE p.enunciado LIKE 'Em "Memórias Póstumas de Brás Cubas"%'
  AND NOT EXISTS (SELECT 1 FROM infoad i WHERE i.id_pergunta = p.id_pergunta);

INSERT INTO infoad (bncc, rel_enem, id_pergunta)
SELECT 'EM13MAT302', 'Competência 5 - Matemática e suas Tecnologias', p.id_pergunta
FROM pergunta p
WHERE p.enunciado LIKE 'Uma bola é lançada verticalmente%'
  AND NOT EXISTS (SELECT 1 FROM infoad i WHERE i.id_pergunta = p.id_pergunta);
'