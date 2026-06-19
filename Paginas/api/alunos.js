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

// LISTAR ALUNOS
router.get('/', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM alunos ORDER BY id ASC');
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Erro ao buscar alunos' });
    }
});

// CADASTRAR ALUNO
router.post('/', async (req, res) => {
    const { nome, objetivo, idade } = req.body;

    try {
        const result = await pool.query(
            'INSERT INTO alunos (nome, objetivo, idade) VALUES ($1, $2, $3) RETURNING *',
            [nome, objetivo, idade]
        );

        res.json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Erro ao cadastrar aluno' });
    }
});

module.exports = router;