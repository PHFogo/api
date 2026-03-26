const express = require("express");
const router = express.Router();
const { products, carts } = require("../data/store");
const { authenticate } = require("../middleware/auth");
const { writeLimiter } = require("../middleware/rateLimiter");

// All cart routes require authentication and rate limiting
router.use(writeLimiter, authenticate);

// GET /cart - view current user's cart
router.get("/", (req, res) => {
    const items = carts[req.user.id] || [];
    const detailed = items.map((item) => {
        const product = products.find((p) => p.id === item.productId);
        return { ...item, product };
    });
    const total = detailed.reduce(
        (sum, item) => sum + (item.product ? item.product.price * item.quantity : 0),
        0
    );
    res.json({ items: detailed, total });
});

// POST /cart - add or update an item
router.post("/", (req, res) => {
    const { productId, quantity = 1 } = req.body;
    if (!productId) return res.status(400).json({ error: "productId é obrigatório" });

    const product = products.find((p) => p.id === Number(productId));
    if (!product) return res.status(404).json({ error: "Produto não encontrado" });

    const qty = Number(quantity);
    if (qty < 1) return res.status(400).json({ error: "quantity deve ser maior que 0" });
    if (qty > product.stock) {
        return res.status(400).json({ error: "Quantidade maior que o estoque disponível" });
    }

    if (!carts[req.user.id]) carts[req.user.id] = [];
    const cart = carts[req.user.id];
    const existing = cart.find((i) => i.productId === Number(productId));
    if (existing) {
        existing.quantity = qty;
    } else {
        cart.push({ productId: Number(productId), quantity: qty });
    }

    res.json({ message: "Carrinho atualizado", cart });
});

// DELETE /cart/:productId - remove an item from cart
router.delete("/:productId", (req, res) => {
    const productId = Number(req.params.productId);
    const cart = carts[req.user.id] || [];
    const index = cart.findIndex((i) => i.productId === productId);
    if (index === -1) return res.status(404).json({ error: "Item não encontrado no carrinho" });

    cart.splice(index, 1);
    res.json({ message: "Item removido do carrinho" });
});

// DELETE /cart - clear entire cart
router.delete("/", (req, res) => {
    carts[req.user.id] = [];
    res.json({ message: "Carrinho limpo" });
});

module.exports = router;
