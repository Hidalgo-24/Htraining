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

// LISTAR AGENDAMENTOS
router.get('/', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM agendamentos ORDER BY id DESC');
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ error: 'Erro ao buscar agendamentos' });
    }
});

// CRIAR AGENDAMENTO
router.post('/', async (req, res) => {
    const {
        nome,
        tipo_treino,
        data,
        horario
    } = req.body;

    try {
        const result = await pool.query(
            `INSERT INTO agendamentos (nome, tipo_treino, data, horario)
             VALUES ($1, $2, $3, $4) RETURNING *`,
            [nome, tipo_treino, data, horario]
        );

        res.json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: 'Erro ao criar agendamento' });
    }
});

module.exports = router;