const express = require("express");
const router = express.Router();
const { products, carts, orders } = require("../data/store");
const { authenticate } = require("../middleware/auth");

// All order routes require authentication
router.use(authenticate);

// GET /orders - list orders for the current user
router.get("/", (req, res) => {
    const userOrders = orders.filter((o) => o.userId === req.user.id);
    res.json({ orders: userOrders });
});

// GET /orders/:id - get a single order
router.get("/:id", (req, res) => {
    const order = orders.find(
        (o) => o.id === Number(req.params.id) && o.userId === req.user.id
    );
    if (!order) return res.status(404).json({ error: "Pedido não encontrado" });
    res.json({ order });
});

// POST /orders - create order from cart
router.post("/", (req, res) => {
    const cart = carts[req.user.id];
    if (!cart || cart.length === 0) {
        return res.status(400).json({ error: "Carrinho está vazio" });
    }

    const items = [];
    for (const item of cart) {
        const product = products.find((p) => p.id === item.productId);
        if (!product) {
            return res.status(400).json({ error: `Produto ${item.productId} não encontrado` });
        }
        if (item.quantity > product.stock) {
            return res
                .status(400)
                .json({ error: `Estoque insuficiente para o produto: ${product.name}` });
        }
        items.push({
            productId: product.id,
            name: product.name,
            price: product.price,
            quantity: item.quantity,
            subtotal: product.price * item.quantity,
        });
    }

    // Deduct stock
    items.forEach((item) => {
        const product = products.find((p) => p.id === item.productId);
        product.stock -= item.quantity;
    });

    const total = items.reduce((sum, i) => sum + i.subtotal, 0);
    const order = {
        id: orders.length ? orders[orders.length - 1].id + 1 : 1,
        userId: req.user.id,
        items,
        total,
        status: "pendente",
        createdAt: new Date().toISOString(),
    };
    orders.push(order);

    // Clear cart after order
    carts[req.user.id] = [];

    res.status(201).json({ order });
});

module.exports = router;
