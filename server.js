const express = require("express");

const server = express();

server.use(express.json());

server.use("/products", require("./routes/products"));
server.use("/users", require("./routes/users"));
server.use("/cart", require("./routes/cart"));
server.use("/orders", require("./routes/orders"));

module.exports = server;