const express = require('express');
const path = require('path');
const { Pool } = require('pg');

const app = express();

// ================================
// VIEW ENGINE
// ================================
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'Paginas'));

// ================================
// STATIC
// ================================
app.use(express.static(path.join(__dirname, 'Public')));

// ================================
// BODY PARSER
// ================================
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// ================================
// POSTGRES CONNECTION
// ================================
const pool = new Pool({
    user: 'postgres',
    host: 'localhost',
    database: 'htraining',
    password: 'admin',
    port: 5432,
});

// deixa o pool disponível se quiser usar depois em outras rotas
app.set('db', pool);

// ================================
// PÁGINAS
// ================================
app.get('/', (req, res) => res.render('landing'));
app.get('/landing', (req, res) => res.render('landing'));
app.get('/login', (req, res) => res.render('login'));
app.get('/dashboard', (req, res) => res.render('dashboard'));

// =====================================================
// 🔥 API: SERVIÇOS
// =====================================================
app.get('/api/servicos', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM servicos ORDER BY id ASC');
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Erro ao buscar serviços' });
    }
});

// =====================================================
// 👥 API: ALUNOS
// =====================================================
app.get('/api/alunos', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM alunos ORDER BY id ASC');
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Erro ao buscar alunos' });
    }
});

// =====================================================
// 📈 API: EVOLUÇÃO
// =====================================================
app.get('/api/evolucao', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM evolucao ORDER BY id DESC');
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Erro ao buscar evolução' });
    }
});

// =====================================================
// 📅 API: AGENDAMENTOS
// =====================================================
app.get('/api/agendamentos', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM agendamentos ORDER BY id DESC');
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Erro ao buscar agendamentos' });
    }
});

// =====================================================
// 👤 API: PERSONAL
// =====================================================
app.get('/api/personal', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM personal ORDER BY id ASC');
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Erro ao buscar personal' });
    }
});

// ================================
// 404
// ================================
app.use((req, res) => {
    res.status(404).send('Página não encontrada');
});

// ================================
// START SERVER
// ================================
const PORT = 3002;

app.listen(PORT, () => {
    console.log('=========================================');
    console.log('🚀 Servidor rodando com PostgreSQL');
    console.log(`💻 http://localhost:${PORT}`);
    console.log('=========================================');
});