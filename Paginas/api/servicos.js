const express = require('express');
const router = express.Router();
const db = require('../database/db'); 
// ajuste se seu db estiver em outro lugar

router.get('/api/servicos', async (req, res) => {
    try {
        const result = await db.query('SELECT * FROM servicos ORDER BY id');
        res.json(result.rows);
    } catch (err) {
        console.log(err);
        res.status(500).json({ error: 'Erro ao buscar serviços' });
    }
});

module.exports = router;