
const db = require('../database');

const Animal = {
    async listarDisponiveis(especie) {
        let sql = "SELECT * FROM animais WHERE status = 'disponivel'";
        const params = [];

        if (especie) {
            sql += ' AND especie = ?';
            params.push(especie);
        }

        sql += ' ORDER BY cadastrado_em DESC';

        const [animais] = await db.query(sql, params);
        return animais;
    },

    async buscarPorId(id) {
        const [animais] = await db.query(
            `SELECT a.*, u.nome AS responsavel
             FROM animais a
             LEFT JOIN usuarios u ON u.id = a.cadastrado_por
             WHERE a.id = ?`,
            [id]
        );

        return animais[0] || null;
    },

    async listarTodos() {
        const [animais] = await db.query(
            'SELECT * FROM animais ORDER BY id DESC'
        );

        return animais;
    },

    async cadastrar(dados) {
        const [resultado] = await db.query(
            `INSERT INTO animais
             (nome, especie, raca, sexo, porte,
              idade_meses, descricao, foto_url,
              status, cadastrado_por)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                dados.nome,
                dados.especie,
                dados.raca,
                dados.sexo,
                dados.porte,
                dados.idade_meses,
                dados.descricao,
                dados.foto_url,
                'disponivel',
                dados.cadastrado_por
            ]
        );

        return resultado.insertId;
},

async atualizar(id, dados) {
    const [resultado] = await db.query(
        `UPDATE animais
         SET nome = ?, especie = ?, raca = ?,
             sexo = ?, porte = ?, idade_meses = ?,
             descricao = ?, foto_url = ?, status = ?
         WHERE id = ?`,
        [
            dados.nome,
            dados.especie,
            dados.raca,
            dados.sexo,
            dados.porte,
            dados.idade_meses,
            dados.descricao,
            dados.foto_url,
            dados.status,
            id
        ]
    );

        return resultado.affectedRows;
},

async excluir(id) {
    const [resultado] = await db.query(
        'DELETE FROM animais WHERE id = ?',
        [id]
    );

    return resultado.affectedRows;
}

};

module.exports = Animal;