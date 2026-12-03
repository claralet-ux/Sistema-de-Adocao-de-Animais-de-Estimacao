
const PedidoAdocao = require('../models/PedidoAdocao');
const Animal = require('../models/Animal');

// Mostrar formulário de adoção
async function mostrarFormulario(req, res) {
    try {
        const animal = await Animal.buscarPorId(req.params.id);

        if (!animal || animal.status !== 'disponivel') {
            return res.status(404).render('erro', {
                titulo: 'Animal indisponível',
                mensagem: 'Este animal não está disponível para adoção.'
            });
        }

        res.render('adocao-form', {
            titulo: 'Solicitar adoção',
            animal,
            erro: null
        });

    } catch (erro) {
        console.error(erro);

        res.status(500).render('erro', {
            titulo: 'Erro',
            mensagem: 'Não foi possível carregar o formulário.'
        });
    }
}

// Salvar solicitação
async function solicitarAdocao(req, res) {
    try {
        const animal = await Animal.buscarPorId(req.params.id);

        if (!animal || animal.status !== 'disponivel') {
            return res.status(404).render('erro', {
                titulo: 'Animal indisponível',
                mensagem: 'Este animal não está disponível.'
            });
        }

        const { mensagem } = req.body;

        if (
            typeof mensagem !== 'string' ||
            mensagem.trim().length < 10 ||
            mensagem.trim().length > 2000
        ) {
            return res.status(400).render('adocao-form', {
                titulo: 'Solicitar adoção',
                animal,
                erro: 'Escreva uma mensagem entre 10 e 2000 caracteres.'
            });
        }

        const resultado = await PedidoAdocao.cadastrar(
            req.session.usuario.id,
            animal.id,
            mensagem.trim()
        );

        if (resultado === 0) {
            return res.status(409).render('erro', {
                titulo: 'Animal indisponível',
                mensagem: 'Este animal não está mais disponível.'
            });
        }

        res.redirect('/minhas-solicitacoes');

    } catch (erro) {
        console.error(erro);

        if (erro.code === 'ER_DUP_ENTRY') {
            return res.status(409).render('erro', {
                titulo: 'Solicitação existente',
                mensagem: 'Você já solicitou a adoção deste animal.'
            });
        }

        res.status(500).render('erro', {
            titulo: 'Erro',
            mensagem: 'Não foi possível enviar a solicitação.'
        });
    }
}

// Mostrar solicitações do usuário
async function minhasSolicitacoes(req, res) {
    try {
        const pedidos = await PedidoAdocao.listarPorUsuario(
            req.session.usuario.id
        );

        res.render('minha-conta', {
            titulo: 'Minhas solicitações',
            pedidos
        });

    } catch (erro) {
        console.error(erro);

        res.status(500).render('erro', {
            titulo: 'Erro',
            mensagem: 'Não foi possível carregar suas solicitações.'
        });
    }
}

// Cancelar solicitação
async function cancelarSolicitacao(req, res) {
    try {
        const resultado = await PedidoAdocao.excluir(
            req.params.id,
            req.session.usuario.id
        );

        if (resultado === 0) {
            return res.status(403).render('erro', {
                titulo: 'Operação não permitida',
                mensagem: 'Não foi possível cancelar esta solicitação.'
            });
        }

        res.redirect('/minhas-solicitacoes');

    } catch (erro) {
        console.error(erro);

        res.status(500).render('erro', {
            titulo: 'Erro',
            mensagem: 'Não foi possível cancelar a solicitação.'
        });
    }
}

module.exports = {
    mostrarFormulario,
    solicitarAdocao,
    minhasSolicitacoes,
    cancelarSolicitacao
};
