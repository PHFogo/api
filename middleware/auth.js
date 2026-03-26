const jwt = require("jsonwebtoken");

const _secret = process.env.JWT_SECRET || "changeme_secret";
if (!process.env.JWT_SECRET) {
    console.warn("AVISO: JWT_SECRET não definido. Use a variável de ambiente JWT_SECRET em produção.");
}

const JWT_SECRET = _secret;

function authenticate(req, res, next) {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({ error: "Token de autenticação não fornecido" });
    }

    const token = authHeader.slice(7);
    try {
        req.user = jwt.verify(token, JWT_SECRET);
        next();
    } catch {
        return res.status(401).json({ error: "Token inválido ou expirado" });
    }
}

module.exports = { authenticate, JWT_SECRET };
