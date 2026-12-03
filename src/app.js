
require('dotenv').config();

const express = require('express');
const path = require('path');
const session = require('express-session');

const rotasPublicas = require('./routes/publicas');
const rotasAutenticacao = require('./routes/autenticacao');
const rotasAdmin = require('./routes/admin');
const rotasAdocao = require('./routes/adocao');

const app = express();

// Configuração para receber formulários
app.use(express.urlencoded({ extended: true }));

// Configuração de sessões
if (!process.env.SESSION_SECRET) {
    throw new Error('Configure SESSION_SECRET no arquivo .env');
}

if (process.env.NODE_ENV === 'production') {
    app.set('trust proxy', 1);
}

app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production',
        maxAge: 1000 * 60 * 60
    }
}));

// Disponibilizar usuário nas páginas EJS
app.use((req, res, next) => {
    res.locals.usuario = req.session.usuario || null;
    next();
});

// Configuração do EJS
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// CSS e arquivos públicos
app.use(express.static(path.join(__dirname, 'public')));

// ROTAS
app.use('/', rotasPublicas);
app.use('/', rotasAutenticacao);
app.use('/', rotasAdocao);
app.use('/admin', rotasAdmin);

// Página 404
app.use((req, res) => {
    res.status(404).render('erro', {
        titulo: 'Não encontrado',
        mensagem: 'Página não encontrada.'
    });
});

// Iniciar servidor
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Servidor rodando em http://localhost:${PORT}`);
});
