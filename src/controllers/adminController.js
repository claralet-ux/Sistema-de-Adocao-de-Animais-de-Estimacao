
const Animal = require('../models/Animal');
const PedidoAdocao = require('../models/PedidoAdocao');

// Painel administrativo
function painel(req, res) {
    res.redirect('/admin/animais');
}

// Listar animais
async function listarAnimais(req, res) {
    try {
        const animais = await Animal.listarTodos();

        res.render('admin-animais', {
            titulo: 'Gerenciar Animais',
            animais
        });

    } catch (erro) {
        console.error(erro);

        res.status(500).render('erro', {
            titulo: 'Erro',
            mensagem: 'Não foi possível carregar os animais.'
        });
    }
}

// Mostrar formulário de cadastro
function mostrarFormulario(req, res) {
    res.render('admin-cadastrar-animal', {
        titulo: 'Cadastrar Animal',
        erro: null
    });
}

// Cadastrar animal
async function cadastrarAnimal(req, res) {
    try {
        const {
            nome,
            especie,
            raca,
            sexo,
            porte,
            idade_meses,
            descricao,
            foto_url
        } = req.body;

        const nomeLimpo = typeof nome === 'string' ? nome.trim() : '';
        const racaLimpa = typeof raca === 'string' ? raca.trim() : '';
        const descricaoLimpa = typeof descricao === 'string'
            ? descricao.trim() : '';
        const fotoLimpa = typeof foto_url === 'string'
            ? foto_url.trim() : '';

        const idade = Number(idade_meses);

        const dadosValidos =
            nomeLimpo.length > 0 &&
            nomeLimpo.length <= 80 &&
            racaLimpa.length > 0 &&
            racaLimpa.length <= 80 &&
            descricaoLimpa.length > 0 &&
            ['cachorro', 'gato', 'outro'].includes(especie) &&
            ['M', 'F'].includes(sexo) &&
            ['pequeno', 'medio', 'grande'].includes(porte) &&
            typeof idade_meses === 'string' &&
            idade_meses.trim() !== '' &&
            Number.isInteger(idade) &&
            idade >= 0 &&
            idade <= 600 &&
            fotoLimpa.length <= 255 &&
            (!fotoLimpa || /^https?:\/\/\S+$/i.test(fotoLimpa));

        if (!dadosValidos) {
            return res.status(400).render('admin-cadastrar-animal', {
                titulo: 'Cadastrar Animal',
                erro: 'Confira os campos e tente novamente.'
            });
        }

        await Animal.cadastrar({
            nome: nomeLimpo,
            especie,
            raca: racaLimpa,
            sexo,
            porte,
            idade_meses: idade,
            descricao: descricaoLimpa,
            foto_url: fotoLimpa || null,
            cadastrado_por: req.session.usuario.id
        });

        res.redirect('/admin/animais');

    } catch (erro) {
        console.error(erro);

        res.status(500).render('admin-cadastrar-animal', {
            titulo: 'Cadastrar Animal',
            erro: 'Não foi possível cadastrar o animal.'
        });
    }
}

// Mostrar formulário de edição
async function mostrarEdicao(req, res) {
    try {
        const animal = await Animal.buscarPorId(req.params.id);

        if (!animal) {
            return res.status(404).render('erro', {
                titulo: 'Não encontrado',
                mensagem: 'Animal não encontrado.'
            });
        }

        res.render('admin-editar-animal', {
            titulo: 'Editar Animal',
            animal,
            erro: null
        });

    } catch (erro) {
        console.error(erro);

        res.status(500).render('erro', {
            titulo: 'Erro',
            mensagem: 'Não foi possível carregar o animal.'
        });
    }
}

// Salvar alterações
async function editarAnimal(req, res) {
    try {
        const animal = await Animal.buscarPorId(req.params.id);

        if (!animal) {
            return res.status(404).render('erro', {
                titulo: 'Não encontrado',
                mensagem: 'Animal não encontrado.'
            });
        }

        const {
            nome, especie, raca, sexo, porte,
            idade_meses, descricao, foto_url, status
        } = req.body;

        const nomeLimpo = typeof nome === 'string' ? nome.trim() : '';
        const racaLimpa = typeof raca === 'string' ? raca.trim() : '';
        const descricaoLimpa = typeof descricao === 'string'
            ? descricao.trim() : '';
        const fotoLimpa = typeof foto_url === 'string'
            ? foto_url.trim() : '';
        const idade = Number(idade_meses);

        const dadosValidos =
            nomeLimpo.length > 0 &&
            nomeLimpo.length <= 80 &&
            racaLimpa.length > 0 &&
            racaLimpa.length <= 80 &&
            descricaoLimpa.length > 0 &&
            ['cachorro', 'gato', 'outro'].includes(especie) &&
            ['M', 'F'].includes(sexo) &&
            ['pequeno', 'medio', 'grande'].includes(porte) &&
            ['disponivel', 'adotado'].includes(status) &&
            typeof idade_meses === 'string' &&
            idade_meses.trim() !== '' &&
            Number.isInteger(idade) &&
            idade >= 0 &&
            idade <= 600 &&
            fotoLimpa.length <= 255 &&
            (!fotoLimpa || /^https?:\/\/\S+$/i.test(fotoLimpa));

        if (!dadosValidos) {
            return res.status(400).render('admin-editar-animal', {
                titulo: 'Editar Animal',
                animal: { ...animal, ...req.body },
                erro: 'Confira os campos e tente novamente.'
            });
        }

        await Animal.atualizar(req.params.id, {
            nome: nomeLimpo,
            especie,
            raca: racaLimpa,
            sexo,
            porte,
            idade_meses: idade,
            descricao: descricaoLimpa,
            foto_url: fotoLimpa || null,
            status
        });

        res.redirect('/admin/animais');

    } catch (erro) {
        console.error(erro);

        res.status(500).render('erro', {
            titulo: 'Erro',
            mensagem: 'Não foi possível editar o animal.'
        });
    }
}

// Excluir animal
async function excluirAnimal(req, res) {
    try {
        const resultado = await Animal.excluir(req.params.id);

        if (resultado === 0) {
            return res.status(404).render('erro', {
                titulo: 'Não encontrado',
                mensagem: 'Animal não encontrado.'
            });
        }

        res.redirect('/admin/animais');

    } catch (erro) {
        console.error(erro);

        if (erro.code === 'ER_ROW_IS_REFERENCED_2') {
            return res.status(409).render('erro', {
                titulo: 'Não foi possível excluir',
                mensagem: 'Este animal possui solicitações de adoção vinculadas.'
            });
        }

        res.status(500).render('erro', {
            titulo: 'Erro',
            mensagem: 'Não foi possível excluir o animal.'
        });
    }
}

// Listar solicitações de adoção
async function listarPedidos(req, res) {
    try {
        const pedidos = await PedidoAdocao.listarTodos();

        res.render('admin-pedidos', {
            titulo: 'Gerenciar solicitações',
            pedidos
        });

    } catch (erro) {
        console.error(erro);

        res.status(500).render('erro', {
            titulo: 'Erro',
            mensagem: 'Não foi possível carregar os pedidos.'
        });
    }
}

// Aprovar solicitação
async function aprovarPedido(req, res) {
    try {
        const resultado = await PedidoAdocao.aprovar(
            req.params.id
        );

        if (!resultado) {
            return res.status(409).render('erro', {
                titulo: 'Operação indisponível',
                mensagem: 'O pedido já foi finalizado ou o animal não está disponível.'
            });
        }

        res.redirect('/admin/pedidos');

    } catch (erro) {
        console.error(erro);

        res.status(500).render('erro', {
            titulo: 'Erro',
            mensagem: 'Não foi possível aprovar o pedido.'
        });
    }
}

// Rejeitar solicitação
async function rejeitarPedido(req, res) {
    try {
        const resultado = await PedidoAdocao.rejeitar(
            req.params.id
        );

        if (!resultado) {
            return res.status(409).render('erro', {
                titulo: 'Operação indisponível',
                mensagem: 'Este pedido não está mais pendente.'
            });
        }

        res.redirect('/admin/pedidos');

    } catch (erro) {
        console.error(erro);

        res.status(500).render('erro', {
            titulo: 'Erro',
            mensagem: 'Não foi possível rejeitar o pedido.'
        });
    }
}



module.exports = {
    painel,
    listarAnimais,
    mostrarFormulario,
    cadastrarAnimal,
    mostrarEdicao,
    editarAnimal,
    excluirAnimal,
    listarPedidos,
    aprovarPedido,
    rejeitarPedido
};