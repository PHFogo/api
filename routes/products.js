const express = require("express");
const router = express.Router();
const { products } = require("../data/store");
const { authenticate } = require("../middleware/auth");
const { writeLimiter } = require("../middleware/rateLimiter");

// GET /products - list all products (optional ?category=)
router.get("/", (req, res) => {
    const { category } = req.query;
    const result = category
        ? products.filter((p) => p.category === category)
        : products;
    res.json({ products: result });
});

// GET /products/:id - get a single product
router.get("/:id", (req, res) => {
    const product = products.find((p) => p.id === Number(req.params.id));
    if (!product) return res.status(404).json({ error: "Produto não encontrado" });
    res.json({ product });
});

// POST /products - create a product (auth required)
router.post("/", writeLimiter, authenticate, (req, res) => {
    const { name, price, category = "geral", stock = 0 } = req.body;
    if (!name || price == null) {
        return res.status(400).json({ error: "name e price são obrigatórios" });
    }
    const product = {
        id: products.length ? Math.max(...products.map((p) => p.id)) + 1 : 1,
        name,
        price: Number(price),
        category,
        stock: Number(stock),
    };
    products.push(product);
    res.status(201).json({ product });
});

// PUT /products/:id - update a product (auth required)
router.put("/:id", writeLimiter, authenticate, (req, res) => {
    const id = Number(req.params.id);
    const index = products.findIndex((p) => p.id === id);
    if (index === -1) return res.status(404).json({ error: "Produto não encontrado" });

    const { name, price, category, stock } = req.body;
    if (name != null) products[index].name = name;
    if (price != null) products[index].price = Number(price);
    if (category != null) products[index].category = category;
    if (stock != null) products[index].stock = Number(stock);

    res.json({ product: products[index] });
});

// DELETE /products/:id - delete a product (auth required)
router.delete("/:id", writeLimiter, authenticate, (req, res) => {
    const id = Number(req.params.id);
    const index = products.findIndex((p) => p.id === id);
    if (index === -1) return res.status(404).json({ error: "Produto não encontrado" });

    products.splice(index, 1);
    res.json({ message: "Produto removido com sucesso" });
});

module.exports = router;
