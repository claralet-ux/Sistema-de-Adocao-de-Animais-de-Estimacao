const express = require('express');
const path = require('path');
const db = require('./database');
const bcrypt = require('bcryptjs');
const session = require('express-session');

const app = express();
app.use(express.urlencoded({ extended: true }));
app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        sameSite: 'lax',
        secure: false,
        maxAge: 1000 * 60 * 60
    }
}));

// EJS e arquivos estáticos (CSS)
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));


// Home: lista de animais disponíveis (com filtro opcional por espécie)
app.get('/', async (req, res) => {
    try {
        const especie = req.query.especie;
        let sql = "SELECT * FROM animais WHERE status = 'disponivel'";
        const params = [];

        if (especie) {
            sql += ' AND especie = ?';
            params.push(especie);
        }
        sql += ' ORDER BY cadastrado_em DESC';

        const [animais] = await db.query(sql, params);
        res.render('home', { titulo: 'Animais para adoção', animais, especie });
    } catch (erro) {
        console.error(erro);
        res.status(500).render('erro', {
            titulo: 'Erro',
            mensagem: 'Não foi possível carregar os animais. Tente novamente mais tarde.'
        });
    }
});

// Detalhes de um animal
app.get('/animais/:id', async (req, res) => {
    try {
        const [linhas] = await db.query(
            `SELECT a.*, u.nome AS responsavel
             FROM animais a
             LEFT JOIN usuarios u ON u.id = a.cadastrado_por
             WHERE a.id = ?`,
            [req.params.id]
        );

        if (linhas.length === 0) {
            return res.status(404).render('erro', {
                titulo: 'Não encontrado',
                mensagem: 'Animal não encontrado.'
            });
        }

        res.render('detalhes', { titulo: linhas[0].nome, animal: linhas[0] });
    } catch (erro) {
        console.error(erro);
        res.status(500).render('erro', {
            titulo: 'Erro',
            mensagem: 'Não foi possível carregar o animal.'
        });
    }
});

// Sobre
app.get('/sobre', (req, res) => {
    res.render('sobre', { titulo: 'Sobre o projeto' });
});

// Teste de conexão com o banco (pode remover depois)
app.get('/teste-db', async (req, res) => {
    try {
        const [resultado] = await db.query('SELECT 1 AS conectado');
        res.json({ mensagem: 'Conexão com o MySQL funcionando!', resultado });
    } catch (erro) {
        console.error(erro);
        res.status(500).json({ mensagem: 'Erro na conexão com o banco!', erro: erro.message });
    }
});
// Mostrar a página de cadastro
app.get('/cadastro', (req, res) => {
    res.render('cadastro', {
        titulo: 'Criar conta',
        erro: null
    });
});

// Receber os dados do cadastro
app.post('/cadastro', async (req, res) => {
    try {
        const { nome, email, senha } = req.body;

        if (!nome || !email || !senha) {
            return res.status(400).render('cadastro', {
                titulo: 'Criar conta',
                erro: 'Preencha todos os campos.'
            });
        }

        if (senha.length < 8) {
            return res.status(400).render('cadastro', {
                titulo: 'Criar conta',
                erro: 'A senha precisa ter pelo menos 8 caracteres.'
            });
        }

        // Verificar se o e-mail já existe
        const [usuarios] = await db.query(
            'SELECT id FROM usuarios WHERE email = ?',
            [email]
        );

        if (usuarios.length > 0) {
            return res.status(400).render('cadastro', {
                titulo: 'Criar conta',
                erro: 'Este e-mail já está cadastrado.'
            });
        }

        // Proteger a senha
        const senhaHash = await bcrypt.hash(senha, 10);

        // Salvar o usuário no banco
        await db.query(
            'INSERT INTO usuarios (nome, email, senha_hash) VALUES (?, ?, ?)',
            [nome, email, senhaHash]
        );

        res.redirect('/');

    } catch (erro) {
        console.error(erro);

        res.status(500).render('cadastro', {
            titulo: 'Criar conta',
            erro: 'Não foi possível realizar o cadastro.'
        });
    }
});
// Mostrar página de login
app.get('/login', (req, res) => {
    res.render('login', {
        titulo: 'Entrar',
        erro: null
    });
});

// Verificar e-mail e senha
app.post('/login', async (req, res) => {
    try {
        const { email, senha } = req.body;

        if (!email || !senha) {
            return res.status(400).render('login', {
                titulo: 'Entrar',
                erro: 'Preencha todos os campos.'
            });
        }

        const [usuarios] = await db.query(
            'SELECT id, nome, email, senha_hash FROM usuarios WHERE email = ?',
            [email]
        );

        if (usuarios.length === 0) {
            return res.status(401).render('login', {
                titulo: 'Entrar',
                erro: 'E-mail ou senha incorretos.'
            });
        }

        const usuario = usuarios[0];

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

        // Criar uma nova sessão após o login
        req.session.regenerate((erro) => {
            if (erro) {
                console.error(erro);
                return res.status(500).send('Erro ao iniciar sessão.');
            }

            req.session.usuario = {
                id: usuario.id,
                nome: usuario.nome,
                email: usuario.email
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
});

// Sair da conta
app.post('/logout', (req, res) => {
    req.session.destroy((erro) => {
        if (erro) {
            console.error(erro);
            return res.status(500).send('Erro ao sair da conta.');
        }

        res.clearCookie('connect.sid');
        res.redirect('/login');
    });
});
// Verificar se o usuário está conectado
app.get('/minha-conta', (req, res) => {
    if (req.session.usuario) {
        res.send(`Login realizado! Olá, ${req.session.usuario.nome}!`);
    } else {
        res.send('Você ainda não está conectado.');
    }
});
// Página 404 para qualquer rota inexistente
app.use((req, res) => {
    res.status(404).render('erro', { titulo: 'Não encontrado', mensagem: 'Página não encontrada.' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Servidor rodando em http://localhost:${PORT}`);
});
