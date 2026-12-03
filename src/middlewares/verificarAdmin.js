
function verificarAdmin(req, res, next) {
    // Verifica se o usuário está conectado
    if (!req.session || !req.session.usuario) {
        return res.redirect('/login');
    }

    // Verifica se o usuário é administrador
    if (req.session.usuario.tipo !== 'admin') {
        return res.status(403).render('erro', {
            titulo: 'Acesso negado',
            mensagem: 'Você não tem permissão para acessar esta página.'
        });
    }

    // Permite continuar
    next();
}

module.exports = verificarAdmin;
