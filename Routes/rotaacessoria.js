const express = require('express');
const router = express.Router();
const db = require('../db');

// Dashboard da Acessoria de Corrida
router.get('/dashboard', async (req, res) => {
    try {
        const idAcessoria = req.session?.usuario?.id || 1;

        const coaches = await db.query(
            "SELECT * FROM personais WHERE id_acessoria = $1", 
            [idAcessoria]
        );
        const agendamentos = await db.query(
            "SELECT a.*, al.nome as nome_aluno FROM agendamentos_corrida a JOIN alunos al ON a.id_aluno = al.id"
        );

        res.render('Paginas/dashboard', {
            tipoPerfil: 'acessoria',
            coaches: coaches.rows || coaches,
            agendamentos: agendamentos.rows || agendamentos
        });
    } catch (error) {
        console.error("Erro na Dashboard da Acessoria:", error);
        res.status(500).send("Erro interno ao carregar painel");
    }
});

// Cadastrar Coach / Personal de Corrida
router.post('/cadastrar-coach', async (req, res) => {
    const { nome, email, idAcessoria } = req.body;

    try {
        const totalResult = await db.query(
            "SELECT COUNT(*) FROM personais WHERE id_acessoria = $1", 
            [idAcessoria]
        );
        const total = parseInt(totalResult.rows ? totalResult.rows[0].count : totalResult[0].count);

        if (total >= 3) {
            return res.status(400).send("Limite máximo de 3 coaches/personais atingido.");
        }

        await db.query(
            "INSERT INTO personais (nome, email, especialidade, tipo_vinculo, id_acessoria) VALUES ($1, $2, 'Corrida', 'acessoria', $3)",
            [nome, email, idAcessoria]
        );

        res.redirect('/acessoria/dashboard');
    } catch (error) {
        console.error("Erro ao cadastrar coach:", error);
        res.status(500).send("Erro ao cadastrar coach");
    }
});

// Agendar Treino de Corrida
router.post('/agendar-treino', async (req, res) => {
    const { idAluno, data, horario, local, tipoTreino } = req.body;

    try {
        await db.query(
            "INSERT INTO agendamentos_corrida (id_aluno, data, horario, local, tipo_treino) VALUES ($1, $2, $3, $4, $5)",
            [idAluno, data, horario, local, tipoTreino]
        );
        res.redirect('/acessoria/dashboard');
    } catch (error) {
        console.error("Erro ao agendar treino:", error);
        res.status(500).send("Erro ao salvar agendamento");
    }
});

// Salvar Planilha de Pace (Pace de Corrida)
router.post('/planilha/criar-pace', async (req, res) => {
    const { idAluno, titulo, conteudoJson } = req.body;

    try {
        await db.query(
            "INSERT INTO planilhas (id_aluno, titulo, tipo, conteudo) VALUES ($1, $2, 'pace', $3)",
            [idAluno, titulo, JSON.stringify(conteudoJson)]
        );
        res.status(201).json({ status: "sucesso", mensagem: "Planilha de Pace registrada!" });
    } catch (error) {
        console.error("Erro ao salvar planilha de pace:", error);
        res.status(500).json({ status: "erro" });
    }
});

module.exports = router;