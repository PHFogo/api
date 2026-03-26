const express = require("express");
const router = express.Router();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { users } = require("../data/store");
const { JWT_SECRET } = require("../middleware/auth");
const { authLimiter } = require("../middleware/rateLimiter");

// POST /users/register
router.post("/register", authLimiter, async (req, res) => {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
        return res.status(400).json({ error: "name, email e password são obrigatórios" });
    }
    if (users.find((u) => u.email === email)) {
        return res.status(409).json({ error: "E-mail já cadastrado" });
    }

    const hash = await bcrypt.hash(password, 10);
    const user = {
        id: users.length ? Math.max(...users.map((u) => u.id)) + 1 : 1,
        name,
        email,
        password: hash,
    };
    users.push(user);

    const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, {
        expiresIn: "7d",
    });
    res.status(201).json({ token, user: { id: user.id, name: user.name, email: user.email } });
});

// POST /users/login
router.post("/login", authLimiter, async (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
        return res.status(400).json({ error: "email e password são obrigatórios" });
    }

    const user = users.find((u) => u.email === email);
    if (!user) return res.status(401).json({ error: "Credenciais inválidas" });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(401).json({ error: "Credenciais inválidas" });

    const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, {
        expiresIn: "7d",
    });
    res.json({ token, user: { id: user.id, name: user.name, email: user.email } });
});

module.exports = router;
