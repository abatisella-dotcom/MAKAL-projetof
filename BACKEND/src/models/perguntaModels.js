const pool = require('../config/database');

// ======================
// CRUD
// ======================

async function listarTodos() {
  const result = await pool.query(
    'SELECT * FROM pergunta ORDER BY id_pergunta'
  );
  return result.rows;
}

async function buscarPorid(id_pergunta) {
  const result = await pool.query(
    'SELECT * FROM pergunta WHERE id_pergunta = $1',
    [id_pergunta]
  );

  return result.rows[0];
}

async function criar(dados) {
  const { enunciado, dificuldade, id_conteudo, id_vest } = dados;

  const result = await pool.query(
    `INSERT INTO pergunta
    (enunciado, dificuldade, id_conteudo, id_vest)
    VALUES ($1,$2,$3,$4)
    RETURNING *`,
    [enunciado, dificuldade, id_conteudo, id_vest]
  );

  return result.rows[0];
}

async function atualizar(id_pergunta, dados) {
  const { enunciado, dificuldade, id_conteudo, id_vest } = dados;

  const result = await pool.query(
    `UPDATE pergunta
     SET enunciado = $1,
         dificuldade = $2,
         id_conteudo = $3,
         id_vest = $4
     WHERE id_pergunta = $5
     RETURNING *`,
    [enunciado, dificuldade, id_conteudo, id_vest, id_pergunta]
  );

  return result.rows[0] || null;
}

async function deletar(id_pergunta) {
  // resposta e infoad dependem da pergunta, então saem primeiro
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query('DELETE FROM infoad WHERE id_pergunta = $1', [id_pergunta]);
    await client.query('DELETE FROM resposta WHERE id_pergunta = $1', [id_pergunta]);
    const result = await client.query(
      'DELETE FROM pergunta WHERE id_pergunta = $1',
      [id_pergunta]
    );
    await client.query('COMMIT');
    return result.rowCount > 0;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

// ======================
// BUSCAS
// ======================

async function buscarPornome(nome) {
  const result = await pool.query(
    `SELECT *
     FROM pergunta
     WHERE enunciado ILIKE $1`,
    [`%${nome}%`]
  );

  return result.rows;
}

async function perguntaAnoView(ano) {
  const result = await pool.query(
    `SELECT *
     FROM perguntaanoview
     WHERE ano_prova = $1`,
    [ano]
  );

  return result.rows;
}

async function viewCompleta() {
  const result = await pool.query(
    'SELECT * FROM viewcompleta'
  );

  return result.rows;
}

async function criarCompleto(dados) {
  const {
    enunciado,
    dificuldade,
    id_conteudo,
    nome_conteudo,
    id_vest,
    nome_vest,
    ano_prova,
    comentario,
    material_apoio,
    bncc,
    rel_enem
  } = dados;

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    let conteudoId = id_conteudo ? parseInt(id_conteudo, 10) : null;
    if (!conteudoId && nome_conteudo && nome_conteudo.trim()) {
      const nomeLimpo = nome_conteudo.trim();
      const existingCont = await client.query(
        'SELECT id_conteudo FROM conteudo WHERE LOWER(nome_conteudo) = LOWER($1) LIMIT 1',
        [nomeLimpo]
      );
      if (existingCont.rows.length > 0) {
        conteudoId = existingCont.rows[0].id_conteudo;
      } else {
        const insertedCont = await client.query(
          'INSERT INTO conteudo (nome_conteudo) VALUES ($1) RETURNING id_conteudo',
          [nomeLimpo]
        );
        conteudoId = insertedCont.rows[0].id_conteudo;
      }
    }

    let vestId = id_vest ? parseInt(id_vest, 10) : null;
    if (!vestId && nome_vest && nome_vest.trim() && ano_prova) {
      const vestLimpo = nome_vest.trim();
      const anoNum = parseInt(ano_prova, 10);
      const existingVest = await client.query(
        'SELECT id_vest FROM vestibular WHERE LOWER(nome_vest) = LOWER($1) AND ano_prova = $2 LIMIT 1',
        [vestLimpo, anoNum]
      );
      if (existingVest.rows.length > 0) {
        vestId = existingVest.rows[0].id_vest;
      } else {
        const insertedVest = await client.query(
          'INSERT INTO vestibular (nome_vest, ano_prova) VALUES ($1, $2) RETURNING id_vest',
          [vestLimpo, anoNum]
        );
        vestId = insertedVest.rows[0].id_vest;
      }
    }

    const perguntaRes = await client.query(
      `INSERT INTO pergunta (enunciado, dificuldade, id_conteudo, id_vest)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [enunciado.trim(), dificuldade, conteudoId, vestId]
    );
    const novaPergunta = perguntaRes.rows[0];

    // resposta e infoad sempre são criadas, senão o card não aparece na viewcompleta
    await client.query(
      `INSERT INTO resposta (comentario, material_apoio, id_pergunta)
       VALUES ($1, $2, $3)`,
      [comentario.trim(), material_apoio ? material_apoio.trim() : '', novaPergunta.id_pergunta]
    );

    await client.query(
      `INSERT INTO infoad (bncc, rel_enem, id_pergunta)
       VALUES ($1, $2, $3)`,
      [bncc.trim(), rel_enem ? rel_enem.trim() : '', novaPergunta.id_pergunta]
    );

    const completaRes = await client.query(
      'SELECT * FROM viewcompleta WHERE id_pergunta = $1',
      [novaPergunta.id_pergunta]
    );

    await client.query('COMMIT');
    return completaRes.rows[0] || novaPergunta;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

module.exports = {
  listarTodos,
  buscarPorid,
  criar,
  criarCompleto,
  atualizar,
  deletar,
  buscarPornome,
  perguntaAnoView,
  viewCompleta
};