// arquivo de rotas de perguntas (fica em backend/src/routes/perguntaroutes.js)
const express = require('express');
const router = express.Router();
const { verificarAdmin } = require('../config/auth');

const perguntaController =
require('../controllers/perguntaControllers');

// ======================
// VIEWS
// ======================

router.get( '/ano/:ano', perguntaController.perguntaAnoView
);

router.get( '/completa', perguntaController.viewCompleta
);

router.post( '/completa', verificarAdmin, perguntaController.criarCompleto
);

// ======================
// BUSCAS
// ======================

router.get( '/nome/:nome', perguntaController.buscarPornome
);



router.get( '/', perguntaController.listarTodos
);

router.get( '/:id_pergunta', perguntaController.buscarPorid
);

router.post( '/', perguntaController.criar
);

router.put( '/:id_pergunta', perguntaController.atualizar
);

router.delete( '/:id_pergunta', verificarAdmin, perguntaController.deletar
);

module.exports = router;