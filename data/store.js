// In-memory data store shared across routes

const products = [
    { id: 1, name: "produto 1", price: 123, category: "geral", stock: 10 },
    { id: 2, name: "produto 2", price: 321, category: "geral", stock: 5 },
    { id: 3, name: "produto 3", price: 213, category: "geral", stock: 8 },
];

const users = [];

// cart: { [userId]: [ { productId, quantity } ] }
const carts = {};

// orders: [ { id, userId, items, total, status, createdAt } ]
const orders = [];

module.exports = { products, users, carts, orders };
