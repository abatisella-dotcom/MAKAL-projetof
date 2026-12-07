const perguntaModel = require('../models/perguntaModels');

async function listarTodos(req, res) {
  try {
    const perguntas = await perguntaModel.listarTodos();
    res.status(200).json(perguntas);
  } catch (erro) {
    res.status(500).json({
      mensagem: 'Erro ao listar perguntas',
      erro: erro.message
    });
  }
}

async function buscarPorid(req, res) {
  try {

    const id_pergunta = parseInt(req.params.id_pergunta);

    if (isNaN(id_pergunta)) {
      return res.status(400).json({
        mensagem: 'id_pergunta inválido'
      });
    }

    const pergunta =
      await perguntaModel.buscarPorid(id_pergunta);

    if (!pergunta) {
      return res.status(404).json({
        mensagem: 'Pergunta não encontrada'
      });
    }

    res.status(200).json(pergunta);

  } catch (erro) {

    res.status(500).json({
      mensagem: 'Erro ao buscar pergunta',
      erro: erro.message
    });

  }
}

async function criar(req, res) {
  try {

    const {
      enunciado,
      dificuldade,
      id_conteudo,
      id_vest
    } = req.body;

    if (
      !enunciado ||
      !dificuldade ||
      !id_conteudo ||
      !id_vest
    ) {
      return res.status(400).json({
        mensagem: 'Todos os campos são obrigatórios'
      });
    }

    const pergunta =
      await perguntaModel.criar({
        enunciado,
        dificuldade,
        id_conteudo,
        id_vest
      });

    res.status(201).json(pergunta);

  } catch (erro) {

    res.status(500).json({
      mensagem: 'Erro ao criar pergunta',
      erro: erro.message
    });

  }
}

async function atualizar(req, res) {
  try {

    const id_pergunta =
      parseInt(req.params.id_pergunta);

    const {
      enunciado,
      dificuldade,
      id_conteudo,
      id_vest
    } = req.body;

    if (isNaN(id_pergunta)) {
      return res.status(400).json({
        mensagem: 'id_pergunta inválido'
      });
    }

    const pergunta =
      await perguntaModel.atualizar(
        id_pergunta,
        {
          enunciado,
          dificuldade,
          id_conteudo,
          id_vest
        }
      );

    if (!pergunta) {
      return res.status(404).json({
        mensagem: 'Pergunta não encontrada'
      });
    }

    res.status(200).json(pergunta);

  } catch (erro) {

    res.status(500).json({
      mensagem: 'Erro ao atualizar pergunta',
      erro: erro.message
    });

  }
}

async function deletar(req, res) {
  try {

    const id_pergunta =
      parseInt(req.params.id_pergunta);

    if (isNaN(id_pergunta)) {
      return res.status(400).json({
        mensagem: 'id_pergunta inválido'
      });
    }

    const deletado =
      await perguntaModel.deletar(id_pergunta);

    if (!deletado) {
      return res.status(404).json({
        mensagem: 'Pergunta não encontrada'
      });
    }

    res.status(200).json({
      mensagem: 'Pergunta removida com sucesso'
    });

  } catch (erro) {

    res.status(500).json({
      mensagem: 'Erro ao deletar pergunta',
      erro: erro.message
    });

  }
}

async function buscarPornome(req, res) {
  try {

    const { nome } = req.params;

    const perguntas =
      await perguntaModel.buscarPornome(nome);

    res.status(200).json(perguntas);

  } catch (erro) {

    res.status(500).json({
      mensagem: 'Erro ao buscar perguntas',
      erro: erro.message
    });

  }
}

async function perguntaAnoView(req, res) {
  try {

    const { ano } = req.params;

    const dados =
      await perguntaModel.perguntaAnoView(ano);

    res.status(200).json(dados);

  } catch (erro) {

    res.status(500).json({
      mensagem: 'Erro ao buscar por ano',
      erro: erro.message
    });

  }
}

async function viewCompleta(req, res) {
  try {

    const dados =
      await perguntaModel.viewCompleta();

    res.status(200).json(dados);

  } catch (erro) {

    res.status(500).json({
      mensagem: 'Erro ao listar view completa',
      erro: erro.message
    });

  }
}

async function criarCompleto(req, res) {
  try {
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
    } = req.body;

    if (!enunciado || !String(enunciado).trim()) {
      return res.status(400).json({
        mensagem: 'O enunciado da pergunta é obrigatório.'
      });
    }

    const dificuldadesValidas = ['Fácil', 'Média', 'Difícil'];
    if (!dificuldade || !dificuldadesValidas.includes(dificuldade)) {
      return res.status(400).json({
        mensagem: 'Dificuldade deve ser Fácil, Média ou Difícil.'
      });
    }

    if (!id_conteudo && (!nome_conteudo || !String(nome_conteudo).trim())) {
      return res.status(400).json({
        mensagem: 'Informe o conteúdo (matéria) do card.'
      });
    }

    if (!id_vest && (!nome_vest || !String(nome_vest).trim() || !ano_prova)) {
      return res.status(400).json({
        mensagem: 'Informe o vestibular e o ano da prova.'
      });
    }

    if (!id_vest && ano_prova) {
      const anoNum = parseInt(ano_prova, 10);
      if (isNaN(anoNum) || anoNum < 1900 || anoNum > 2100) {
        return res.status(400).json({
          mensagem: 'Ano da prova inválido (deve estar entre 1900 e 2100).'
        });
      }
    }

    if (!comentario || !String(comentario).trim()) {
      return res.status(400).json({
        mensagem: 'A resposta (comentário) é obrigatória.'
      });
    }

    if (!bncc || !String(bncc).trim()) {
      return res.status(400).json({
        mensagem: 'O código BNCC é obrigatório.'
      });
    }

    const limites = [
      ['Código BNCC', bncc, 10],
      ['Relação ENEM', rel_enem, 10],
      ['Vestibular', nome_vest, 10],
      ['Conteúdo', nome_conteudo, 100],
      ['Resposta', comentario, 1000],
      ['Material de apoio', material_apoio, 1000]
    ];
    for (const [campo, valor, max] of limites) {
      if (valor && String(valor).trim().length > max) {
        return res.status(400).json({
          mensagem: `${campo} passou do limite de ${max} caracteres.`
        });
      }
    }

    const novoCard = await perguntaModel.criarCompleto({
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
    });

    res.status(201).json(novoCard);
  } catch (erro) {
    res.status(500).json({
      mensagem: 'Erro ao criar card de estudo',
      erro: erro.message
    });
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