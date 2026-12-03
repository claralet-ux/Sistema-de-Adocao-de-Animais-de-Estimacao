
const express = require('express');
const router = express.Router();

const usuarioController = require('../controllers/usuarioController');
const verificarLogin = require('../middlewares/autenticacao');

// Cadastro
router.get('/cadastro', usuarioController.mostrarCadastro);
router.post('/cadastro', usuarioController.cadastrar);

// Login
router.get('/login', usuarioController.mostrarLogin);
router.post('/login', usuarioController.login);

// Logout
router.post('/logout', verificarLogin, usuarioController.logout);

// Minha conta
router.get('/minha-conta', verificarLogin, usuarioController.minhaConta);

module.exports = router;
