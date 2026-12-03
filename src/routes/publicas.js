
const express = require('express');
const router = express.Router();

const animalController = require('../controllers/animalController');
const db = require('../database');

// Página inicial
router.get('/', animalController.listarAnimais);

// Detalhes dos animais
router.get('/animais/:id', animalController.detalhesAnimal);

// Sobre
router.get('/sobre', (req, res) => {
    res.render('sobre', {
        titulo: 'Sobre o projeto'
    });
});

// Testar conexão com o banco
router.get('/teste-db', async (req, res) => {
    try {
        const [resultado] = await db.query('SELECT 1 AS conectado');

        res.json({
            mensagem: 'Conexão com o MySQL funcionando!',
            resultado
        });

    } catch (erro) {
        console.error(erro);

        res.status(500).json({
            mensagem: 'Erro na conexão com o banco!'
        });
    }
});

module.exports = router;
