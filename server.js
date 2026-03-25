const express = require("express");

const server = express();

server.use(express.json());

const products =[
    {id: 1, name: "produto 1", price: 123},
    {id: 2, name: "produto 2", price: 321},
    {id: 3,name: "produto 3", price: 213},
]

server.get("/products", (req, res) => {
    res.json({
        products
    })
});

server.post("/products", (req, res) =>{
        const product = req.body;
        product.id = products.length + 1;
        products.push(product);
    console.log(product)
    res.send("ok")
})

server.put("/products/:id", (req, res)=> {
    const id = Number(req.params.id);
    products.forEach(product =>{
        if (product.id == id){
            product.name = req.body.name;
            product.price = req.body.price;
        }
    })

    res.json({Status: "OK"})
})

server.delete("/products/:id", (req,res) =>{
        const id = Number(req.params.id);

        res.json({Status: "OK"})
    });

module.exports = server;