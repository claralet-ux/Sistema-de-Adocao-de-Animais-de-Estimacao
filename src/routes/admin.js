
const express = require('express');
const router = express.Router();

const adminController = require('../controllers/adminController');
const verificarAdmin = require('../middlewares/verificarAdmin');

// Proteger todas as rotas administrativas
router.use(verificarAdmin);

// Painel administrativo
router.get('/', adminController.painel);

// READ - Listar animais
router.get('/animais', adminController.listarAnimais);

// CREATE - Cadastrar animal
router.get('/animais/novo', adminController.mostrarFormulario);
router.post('/animais/novo', adminController.cadastrarAnimal);

// UPDATE - Editar animal
router.get('/animais/:id/editar', adminController.mostrarEdicao);
router.post('/animais/:id/editar', adminController.editarAnimal);

// DELETE - Excluir animal
router.post('/animais/:id/excluir', adminController.excluirAnimal);

// Gerenciamento de solicitações de adoção
router.get(
    '/pedidos',
    adminController.listarPedidos
);

router.post(
    '/pedidos/:id/aprovar',
    adminController.aprovarPedido
);

router.post(
    '/pedidos/:id/rejeitar',
    adminController.rejeitarPedido
);

module.exports = router;
