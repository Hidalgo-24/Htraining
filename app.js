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

// =====================================================
// 🏋️‍♂️ ACADEMIA: ROTAS E APIS (NOVO)
// =====================================================

// Cadastrar Personal vinculado à Academia (Limite máximo de 3)
app.post('/api/academia/cadastrar-personal', async (req, res) => {
    const { nome, email, especialidade, idAcademia } = req.body;
    try {
        const totalResult = await pool.query(
            'SELECT COUNT(*) FROM personal WHERE id_academia = $1',
            [idAcademia]
        );
        const total = parseInt(totalResult.rows[0].count);

        if (total >= 3) {
            return res.status(400).json({ error: 'Limite máximo de 3 personais atingido para a sua assinatura.' });
        }

        const newPersonal = await pool.query(
            "INSERT INTO personal (nome, email, especialidade, tipo_vinculo, id_academia) VALUES ($1, $2, $3, 'academia', $4) RETURNING *",
            [nome, email, especialidade, idAcademia]
        );

        res.status(201).json(newPersonal.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Erro ao cadastrar personal na academia' });
    }
});

// Criar Planilha de Treino de Musculação
app.post('/api/academia/planilha', async (req, res) => {
    const { idAluno, titulo, conteudoJson } = req.body;
    try {
        const result = await pool.query(
            "INSERT INTO planilhas (id_aluno, titulo, tipo, conteudo) VALUES ($1, $2, 'musculacao', $3) RETURNING *",
            [idAluno, titulo, JSON.stringify(conteudoJson)]
        );
        res.status(201).json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Erro ao salvar planilha de treino' });
    }
});

// =====================================================
// 🏃‍♂️ ASSESSORIA DE CORRIDA: ROTAS E APIS (NOVO)
// =====================================================

// Cadastrar Coach/Personal de Corrida (Limite máximo de 3)
app.post('/api/assessoria/cadastrar-coach', async (req, res) => {
    const { nome, email, idAssessoria } = req.body;
    try {
        const totalResult = await pool.query(
            'SELECT COUNT(*) FROM personal WHERE id_assessoria = $1',
            [idAssessoria]
        );
        const total = parseInt(totalResult.rows[0].count);

        if (total >= 3) {
            return res.status(400).json({ error: 'Limite máximo de 3 coaches/personais atingido.' });
        }

        const newCoach = await pool.query(
            "INSERT INTO personal (nome, email, especialidade, tipo_vinculo, id_assessoria) VALUES ($1, $2, 'Corrida', 'assessoria', $3) RETURNING *",
            [nome, email, idAssessoria]
        );

        res.status(201).json(newCoach.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Erro ao cadastrar coach da assessoria' });
    }
});

// Agendar Treino de Corrida
app.post('/api/assessoria/agendar-treino', async (req, res) => {
    const { idAluno, data, horario, local, tipoTreino } = req.body;
    try {
        const result = await pool.query(
            'INSERT INTO agendamentos (id_aluno, data, horario, local, tipo_treino) VALUES ($1, $2, $3, $4, $5) RETURNING *',
            [idAluno, data, horario, local, tipoTreino]
        );
        res.status(201).json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Erro ao agendar treino de corrida' });
    }
});

// Criar Planilha de Pace (Corrida)
app.post('/api/assessoria/planilha-pace', async (req, res) => {
    const { idAluno, titulo, conteudoJson } = req.body;
    try {
        const result = await pool.query(
            "INSERT INTO planilhas (id_aluno, titulo, tipo, conteudo) VALUES ($1, $2, 'pace', $3) RETURNING *",
            [idAluno, titulo, JSON.stringify(conteudoJson)]
        );
        res.status(201).json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Erro ao salvar planilha de pace' });
    }
});

// Buscar Planilhas (Filtro por aluno ou geral)
app.get('/api/planilhas', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM planilhas ORDER BY id DESC');
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Erro ao buscar planilhas' });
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