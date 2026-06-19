const express = require('express');
const router = express.Router();
const { Pool } = require('pg');

const pool = new Pool({
    user: 'postgres',
    host: 'localhost',
    database: 'htraining',
    password: 'postgres',
    port: 5432,
});

// LISTAR EVOLUÇÕES
router.get('/', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM evolucao ORDER BY id DESC');
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ error: 'Erro ao buscar evolução' });
    }
});

// INSERIR EVOLUÇÃO
router.post('/', async (req, res) => {
    const {
        aluno,
        peso_atual,
        observacoes,
        tipo
    } = req.body;

    try {
        const result = await pool.query(
            `INSERT INTO evolucao (aluno, peso_atual, observacoes, tipo)
             VALUES ($1, $2, $3, $4) RETURNING *`,
            [aluno, peso_atual, observacoes, tipo]
        );

        res.json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: 'Erro ao salvar evolução' });
    }
});

module.exports = router;