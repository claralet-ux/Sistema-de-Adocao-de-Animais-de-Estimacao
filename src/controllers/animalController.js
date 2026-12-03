
const Animal = require('../models/Animal');

// Página inicial
async function listarAnimais(req, res) {
    try {
        const especie = req.query.especie;

        const animais = await Animal.listarDisponiveis(especie);

        res.render('home', {
            titulo: 'Animais para adoção',
            animais,
            especie
        });

    } catch (erro) {
        console.error(erro);

        res.status(500).render('erro', {
            titulo: 'Erro',
            mensagem: 'Não foi possível carregar os animais.'
        });
    }
}

// Detalhes de um animal
async function detalhesAnimal(req, res) {
    try {
        const animal = await Animal.buscarPorId(req.params.id);

        if (!animal) {
            return res.status(404).render('erro', {
                titulo: 'Não encontrado',
                mensagem: 'Animal não encontrado.'
            });
        }

        res.render('detalhes', {
            titulo: animal.nome,
            animal
        });

    } catch (erro) {
        console.error(erro);

        res.status(500).render('erro', {
            titulo: 'Erro',
            mensagem: 'Não foi possível carregar o animal.'
        });
    }
}

module.exports = {
    listarAnimais,
    detalhesAnimal
};
