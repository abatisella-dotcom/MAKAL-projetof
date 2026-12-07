// arquivo principal do servidor api express (fica em backend/index.js)
const fs = require('fs');
const pathModule = require('path');

// Auto-setup local: cria o .env a partir do .env.example se não existir (apenas fora da Vercel)
if (!process.env.VERCEL) {
    const envPath = pathModule.join(__dirname, '.env');
    const envExamplePath = pathModule.join(__dirname, '.env.example');
    if (!fs.existsSync(envPath) && fs.existsSync(envExamplePath)) {
        fs.copyFileSync(envExamplePath, envPath);
        console.log('📋 Arquivo .env criado automaticamente a partir do .env.example');
    }
}

require('dotenv').config({ path: pathModule.join(__dirname, '.env') });
const express = require('express');
const cors = require('cors');
const path = require('path');
const jwt = require('jsonwebtoken');
const { SEGREDO, verificarToken } = require('./src/config/auth');
const usuarioModel = require('./src/models/usuarioModels');

const app = express();
const PORT = process.env.PORT || 3050;

// Configurações Globais (CORS liberado para Web e Aplicativo Mobile)
app.use(cors({
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
}));
app.use(express.json());

// Servir arquivos estáticos do frontend (quando existir pasta public)
app.use(express.static(path.join(__dirname, 'public')));

// ============================================================
// ROTA DE LOGIN (Supabase usuario + fallback .env)
// ============================================================
app.post('/login', async (req, res) => {
    const { username: rawUsername, password: rawPassword } = req.body;
    const username = rawUsername ? String(rawUsername).trim() : '';
    const password = rawPassword ? String(rawPassword).trim() : '';

    if (!username || !password) {
        return res.status(400).json({ auth: false, message: 'Usuário e senha são obrigatórios!' });
    }

    const usuarioCorreto = (process.env.AUTH_USER ).trim();
    const senhaCorreta = (process.env.AUTH_PASSWORD ).trim();
    try {
        // 1. Tenta validar na tabela usuario do Supabase/PostgreSQL
        let userFromDb = null;
        try {
            userFromDb = await usuarioModel.buscarPorUsername(username);
        } catch (dbErr) {
            console.warn('⚠️ Aviso ao consultar tabela usuario, usando fallback:', dbErr.message);
        }

        if (userFromDb && userFromDb.senha === password) {
            const token = jwt.sign(
                { userId: userFromDb.id_usuario, username: userFromDb.username, role: userFromDb.role },
                SEGREDO,
                { expiresIn: '2h' }
            );
            return res.json({ auth: true, token, username: userFromDb.username, role: userFromDb.role });
        }

        // 2. Fallback com variáveis de ambiente (.env / Vercel)
        const usuarioCorreto = (process.env.AUTH_USER || 'admin').trim();
        const senhaCorreta = (process.env.AUTH_PASSWORD || '123').trim();

        if (username.toLowerCase() === usuarioCorreto.toLowerCase() && password === senhaCorreta) {
            const token = jwt.sign({ username, role: 'admin' }, SEGREDO, { expiresIn: '2h' });
            return res.json({ auth: true, token, username, role: 'admin' });
        }

        return res.status(401).json({ auth: false, message: 'Usuário ou senha incorretos!' });
    } catch (error) {
        console.error('Erro no login:', error);
        return res.status(500).json({ auth: false, message: 'Erro interno no servidor de autenticação.' });
    }
});

// ============================================================
// ROTA DO PAINEL SECRETO (JWT)
// ============================================================
app.get('/painel-secreto', verificarToken, (req, res) => {
    res.json({
        message: 'Parabéns, você acessou o painel secreto!',
        seuId: req.userId
    });
});

// ============================================================
// IMPORTAÇÃO DAS ROTAS EXISTENTES
// ============================================================
const conteudoRoutes = require('./src/routes/conteudoRoutes');
const infoadRoutes = require('./src/routes/infoadRoutes');
const perguntaRoutes = require('./src/routes/perguntaRoutes');
const respostaRoutes = require('./src/routes/respostaRoutes');
const vestibularRoutes = require('./src/routes/vestibularRoutes');

// ============================================================
// REGISTRO DAS ROTAS
// ============================================================
app.use('/conteudos', conteudoRoutes);
app.use('/infoads', infoadRoutes);
app.use('/perguntas', perguntaRoutes);
app.use('/respostas', respostaRoutes);
app.use('/vestibulares', vestibularRoutes);

// Rota de status da API
app.get('/api-status', (req, res) => {
    res.json({
        status: 'online',
        message: 'API MAKAL Searching online e protegida! 🚀',
        database: process.env.DATABASE_URL ? 'Supabase/Cloud PostgreSQL' : 'Local PostgreSQL'
    });
});

// Inicialização local (na Vercel, o módulo é exportado como Serverless Function)
if (require.main === module) {
    app.listen(PORT, () => {
        console.log(`Servidor rodando em http://localhost:${PORT} 🚀`);
    });
}

module.exports = app;
