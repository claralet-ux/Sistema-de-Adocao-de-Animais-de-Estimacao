
const Usuario = require('../models/Usuario');
const bcrypt = require('bcryptjs');

// Mostrar cadastro
function mostrarCadastro(req, res) {
    res.render('cadastro', {
        titulo: 'Criar conta',
        erro: null
    });
}

// Cadastrar usuário
async function cadastrar(req, res) {
    try {
        const { nome, email, senha } = req.body;

        if (
            typeof nome !== 'string' ||
            typeof email !== 'string' ||
            typeof senha !== 'string' ||
            !nome.trim() ||
            !email.trim() ||
            !senha
        ) {
            return res.status(400).render('cadastro', {
                titulo: 'Criar conta',
                erro: 'Preencha todos os campos.'
            });
        }

        const nomeLimpo = nome.trim();
        const emailLimpo = email.trim().toLowerCase();

        if (
            senha.length < 8 ||
            nomeLimpo.length > 100 ||
            emailLimpo.length > 150
        ) {
            return res.status(400).render('cadastro', {
                titulo: 'Criar conta',
                erro: 'Confira o tamanho dos campos. A senha precisa ter pelo menos 8 caracteres.'
            });
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailLimpo)) {
            return res.status(400).render('cadastro', {
                titulo: 'Criar conta',
                erro: 'Digite um e-mail válido.'
            });
        }

        const usuarioExistente = await Usuario.buscarPorEmail(emailLimpo);

        if (usuarioExistente) {
            return res.status(400).render('cadastro', {
                titulo: 'Criar conta',
                erro: 'Este e-mail já está cadastrado.'
            });
        }

        const senhaHash = await bcrypt.hash(senha, 10);

        await Usuario.cadastrar(
            nomeLimpo,
            emailLimpo,
            senhaHash
        );

        res.redirect('/login');

    } catch (erro) {
        console.error(erro);

        res.status(erro.code === 'ER_DUP_ENTRY' ? 400 : 500)
            .render('cadastro', {
                titulo: 'Criar conta',
                erro: erro.code === 'ER_DUP_ENTRY'
                    ? 'Este e-mail já está cadastrado.'
                    : 'Não foi possível realizar o cadastro.'
            });
    }
}

// Mostrar login
function mostrarLogin(req, res) {
    res.render('login', {
        titulo: 'Entrar',
        erro: null
    });
}

// Fazer login
async function login(req, res) {
    try {
        const { email, senha } = req.body;

        if (
            typeof email !== 'string' ||
            typeof senha !== 'string' ||
            !email.trim() ||
            !senha
        ) {
            return res.status(400).render('login', {
                titulo: 'Entrar',
                erro: 'Preencha todos os campos.'
            });
        }

        const usuario = await Usuario.buscarPorEmail(
            email.trim().toLowerCase()
        );

        if (!usuario) {
            return res.status(401).render('login', {
                titulo: 'Entrar',
                erro: 'E-mail ou senha incorretos.'
            });
        }

        const senhaCorreta = await bcrypt.compare(
            senha,
            usuario.senha_hash
        );

        if (!senhaCorreta) {
            return res.status(401).render('login', {
                titulo: 'Entrar',
                erro: 'E-mail ou senha incorretos.'
            });
        }

        req.session.regenerate((erro) => {
            if (erro) {
                console.error(erro);
                return res.status(500).send('Erro ao iniciar sessão.');
            }

            req.session.usuario = {
                id: usuario.id,
                nome: usuario.nome,
                email: usuario.email,
                tipo: usuario.tipo
            };

            req.session.save((erro) => {
                if (erro) {
                    console.error(erro);
                    return res.status(500).send('Erro ao salvar sessão.');
                }

                res.redirect('/');
            });
        });

    } catch (erro) {
        console.error(erro);

        res.status(500).render('login', {
            titulo: 'Entrar',
            erro: 'Não foi possível realizar o login.'
        });
    }
}

// Logout
function logout(req, res) {
    req.session.destroy((erro) => {
        if (erro) {
            console.error(erro);
            return res.status(500).send('Erro ao sair da conta.');
        }

        res.clearCookie('connect.sid');
        res.redirect('/login');
    });
}

// Página privada
function minhaConta(req, res) {
    res.send(`Login realizado! Olá, ${req.session.usuario.nome}!`);
}

module.exports = {
    mostrarCadastro,
    cadastrar,
    mostrarLogin,
    login,
    logout,
    minhaConta
};
