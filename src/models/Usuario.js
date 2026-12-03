
const db = require('../database');

const Usuario = {
    async buscarPorEmail(email) {
        const [usuarios] = await db.query(
            `SELECT id, nome, email, senha_hash, tipo
             FROM usuarios
             WHERE email = ?`,
            [email]
        );

        return usuarios[0] || null;
    },

    async cadastrar(nome, email, senhaHash) {
        const [resultado] = await db.query(
            `INSERT INTO usuarios (nome, email, senha_hash)
             VALUES (?, ?, ?)`,
            [nome, email, senhaHash]
        );

        return resultado.insertId;
    }
};

module.exports = Usuario;
