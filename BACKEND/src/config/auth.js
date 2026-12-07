// arquivo de autenticacao jwt (fica em backend/src/config/auth.js)
const jwt = require('jsonwebtoken');

// pega a chave secreta do .env para assinar e validar tokens
const rawSecret = process.env.JWT_SECRET;
const SEGREDO = (rawSecret && rawSecret.trim());

if (!SEGREDO) {
    console.warn('⚠️ JWT secret is empty.');
}

// verifica se o usuario mandou um token valido no cabecalho da requisicao
function verificarToken(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; 

    if (!token) {
        return res.status(401).json({ message: 'Acesso negado. Faça login primeiro!' });
    }

    jwt.verify(token, SEGREDO, (err, decoded) => {
        if (err) {
            return res.status(403).json({ message: 'Sua sessão expirou ou o token é inválido.' });
        }
        
        // guarda o id e o perfil (role) do usuario para usar nas proximas funcoes
        req.userId = decoded.userId;
        req.role = decoded.role;

        next();
    });
}

// bloqueia a rota se o usuario logado nao for admin
function verificarAdmin(req, res, next) {
    verificarToken(req, res, () => {
        if (req.role !== 'admin') {
            return res.status(403).json({ message: 'Só o admin pode fazer isso.' });
        }
        next();
    });
}

module.exports = { verificarToken, verificarAdmin, SEGREDO };
