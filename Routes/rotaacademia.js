const express = require('express');
const router = express.Router();
const db = require('../db'); // Conexão do PostgreSQL (pg / pg-promise)

// Dashboard da Academia
router.get('/dashboard', async (req, res) => {
    try {
        const idAcademia = req.session?.usuario?.id || 1; // Substitua com session real

        const personais = await db.query(
            "SELECT * FROM personais WHERE id_academia = $1", 
            [idAcademia]
        );
        const alunos = await db.query(
            "SELECT * FROM alunos WHERE id_academia = $1", 
            [idAcademia]
        );

        res.render('Paginas/dashboard', {
            tipoPerfil: 'academia',
            personais: personais.rows || personais,
            alunos: alunos.rows || alunos
        });
    } catch (error) {
        console.error("Erro na Dashboard da Academia:", error);
        res.status(500).send("Erro interno ao carregar painel");
    }
});

// Cadastrar Personal (Respeitando o limite de até 3 personais)
router.post('/cadastrar-personal', async (req, res) => {
    const { nome, email, especialidade, idAcademia } = req.body;

    try {
        const totalResult = await db.query(
            "SELECT COUNT(*) FROM personais WHERE id_academia = $1", 
            [idAcademia]
        );
        const total = parseInt(totalResult.rows ? totalResult.rows[0].count : totalResult[0].count);

        if (total >= 3) {
            return res.status(400).send("Limite máximo de 3 personais atingido para a sua assinatura.");
        }

        await db.query(
            "INSERT INTO personais (nome, email, especialidade, tipo_vinculo, id_academia) VALUES ($1, $2, $3, 'academia', $4)",
            [nome, email, especialidade, idAcademia]
        );

        res.redirect('/academia/dashboard');
    } catch (error) {
        console.error("Erro ao cadastrar personal:", error);
        res.status(500).send("Erro ao salvar personal");
    }
});

// Salvar Planilha de Treinos para Aluno
router.post('/planilha/criar', async (req, res) => {
    const { idAluno, titulo, conteudoJson } = req.body;

    try {
        await db.query(
            "INSERT INTO planilhas (id_aluno, titulo, tipo, conteudo) VALUES ($1, $2, 'musculacao', $3)",
            [idAluno, titulo, JSON.stringify(conteudoJson)]
        );
        res.status(201).json({ status: "sucesso", mensagem: "Planilha cadastrada com sucesso!" });
    } catch (error) {
        console.error("Erro ao salvar planilha:", error);
        res.status(500).json({ status: "erro" });
    }
});

module.exports = router;