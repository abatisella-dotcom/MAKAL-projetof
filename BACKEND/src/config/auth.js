// src/config/auth.js
const jwt = require('jsonwebtoken');

// Pega a chave do arquivo .env ou usa uma padrão seguro para desenvolvimento
const rawSecret = process.env.JWT_SECRET;
const SEGREDO = (rawSecret && rawSecret.trim());

if (!SEGREDO) {
    console.warn('⚠️ JWT secret is empty.');
}

// Essa função verifica se quem está acessando tem o Token (a pulseira VIP)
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
        
        req.userId = decoded.userId; // Salva o ID que estava dentro do token
        req.role = decoded.role;

        next(); // Permite que a pessoa acesse a rota
    });
}

// Só deixa passar quem está logado como admin
function verificarAdmin(req, res, next) {
    verificarToken(req, res, () => {
        if (req.role !== 'admin') {
            return res.status(403).json({ message: 'Só o admin pode fazer isso.' });
        }
        next();
    });
}

module.exports = { verificarToken, verificarAdmin, SEGREDO };
