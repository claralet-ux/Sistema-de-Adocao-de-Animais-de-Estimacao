
const db = require('../database');

const PedidoAdocao = {

    // Cadastrar solicitação
    async cadastrar(usuarioId, animalId, mensagem) {
        const [resultado] = await db.query(
            `INSERT INTO pedidos_adocao
             (usuario_id, animal_id, mensagem)
             SELECT ?, id, ?
             FROM animais
             WHERE id = ?
             AND status = 'disponivel'`,
            [usuarioId, mensagem, animalId]
        );

        return resultado.affectedRows;
    },

    // Listar solicitações do usuário
    async listarPorUsuario(usuarioId) {
        const [pedidos] = await db.query(
            `SELECT p.*, a.nome AS animal_nome,
                    a.especie, a.foto_url
             FROM pedidos_adocao p
             INNER JOIN animais a
             ON a.id = p.animal_id
             WHERE p.usuario_id = ?
             ORDER BY p.criado_em DESC`,
            [usuarioId]
        );

        return pedidos;
    },

    // Listar todas as solicitações
    async listarTodos() {
        const [pedidos] = await db.query(
            `SELECT p.*, u.nome AS usuario_nome,
                    u.email, a.nome AS animal_nome
             FROM pedidos_adocao p
             INNER JOIN usuarios u
             ON u.id = p.usuario_id
             INNER JOIN animais a
             ON a.id = p.animal_id
             ORDER BY p.criado_em DESC`
        );

        return pedidos;
    },

    // Buscar solicitação pelo ID
    async buscarPorId(id) {
        const [pedidos] = await db.query(
            'SELECT * FROM pedidos_adocao WHERE id = ?',
            [id]
        );

        return pedidos[0] || null;
    },

    // Editar solicitação pendente
    async atualizarMensagem(id, usuarioId, mensagem) {
        const [resultado] = await db.query(
            `UPDATE pedidos_adocao
             SET mensagem = ?
             WHERE id = ?
             AND usuario_id = ?
             AND status = 'pendente'`,
            [mensagem, id, usuarioId]
        );

        return resultado.affectedRows;
    },

    // Cancelar solicitação pendente
    async excluir(id, usuarioId) {
        const [resultado] = await db.query(
            `DELETE FROM pedidos_adocao
             WHERE id = ?
             AND usuario_id = ?
             AND status = 'pendente'`,
            [id, usuarioId]
        );

        return resultado.affectedRows;
    },

    // Aprovar solicitação de adoção
    async aprovar(id) {
        const conexao = await db.getConnection();

        try {
            await conexao.beginTransaction();

            // Buscar o pedido pendente
            const [pedidos] = await conexao.query(
                `SELECT * FROM pedidos_adocao
                 WHERE id = ?
                 AND status = 'pendente'`,
                [id]
            );

            // Verificar se o pedido existe
            if (pedidos.length === 0) {
                await conexao.rollback();
                return false;
            }

            const animalId = pedidos[0].animal_id;

            // Alterar o status do animal para adotado
            const [animais] = await conexao.query(
                `UPDATE animais
                 SET status = 'adotado'
                 WHERE id = ?
                 AND status = 'disponivel'`,
                [animalId]
            );

            // Verificar se o animal estava disponível
            if (animais.affectedRows === 0) {
                await conexao.rollback();
                return false;
            }

            // Aprovar a solicitação
            const [resultado] = await conexao.query(
                `UPDATE pedidos_adocao
                 SET status = 'aprovado'
                 WHERE id = ?
                 AND status = 'pendente'`,
                [id]
            );

            if (resultado.affectedRows === 0) {
                await conexao.rollback();
                return false;
            }

            // Rejeitar outros pedidos pendentes
            // relacionados ao mesmo animal
            await conexao.query(
                `UPDATE pedidos_adocao
                 SET status = 'rejeitado'
                 WHERE animal_id = ?
                 AND id != ?
                 AND status = 'pendente'`,
                [animalId, id]
            );

            // Confirmar todas as alterações
            await conexao.commit();

            return true;

        } catch (erro) {

            // Desfazer alterações em caso de erro
            await conexao.rollback();
            throw erro;

        } finally {

            // Liberar a conexão com o banco
            conexao.release();
        }
    },

    // Rejeitar solicitação de adoção
    async rejeitar(id) {
        const [resultado] = await db.query(
            `UPDATE pedidos_adocao
             SET status = 'rejeitado'
             WHERE id = ?
             AND status = 'pendente'`,
            [id]
        );

        return resultado.affectedRows > 0;
    }

};

module.exports = PedidoAdocao;
