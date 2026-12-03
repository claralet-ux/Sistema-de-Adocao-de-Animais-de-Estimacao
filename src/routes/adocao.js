
const express = require('express');
const router = express.Router();

const adocaoController = require('../controllers/adocaoController');
const verificarLogin = require('../middlewares/autenticacao');

// Mostrar formulário
router.get(
    '/animais/:id/adotar',
    verificarLogin,
    adocaoController.mostrarFormulario
);

// Enviar solicitação
router.post(
    '/animais/:id/adotar',
    verificarLogin,
    adocaoController.solicitarAdocao
);

// Listar solicitações
router.get(
    '/minhas-solicitacoes',
    verificarLogin,
    adocaoController.minhasSolicitacoes
);

// Cancelar solicitação
router.post(
    '/solicitacoes/:id/cancelar',
    verificarLogin,
    adocaoController.cancelarSolicitacao
);

module.exports = router;
