const express = require("express");
const router = express.Router();
const db = require("./BASEDEDATOS/conexionBaseDeDatos");

//OBTENER PRODUCTOS
router.get("/", (req, res) => {
    db.query("SELECT * FROM Producto", (err, results) => {
        if (err) return res.status(500).json(err);
        res.json(results);
    });
});


// CREAR UN PRODUCTO
router.post("/", (req, res) => {
    const { nombre_producto, descripcion_producto, puntos_requeridos, stock_producto, id_catalogo } = req.body;

    const query = `
        INSERT INTO Producto 
        (nombre_producto, descripcion_producto, puntos_requeridos, stock_producto, id_catalogo)
        VALUES (?, ?, ?, ?, ?)
    `;

    db.query(query, [nombre_producto, descripcion_producto, puntos_requeridos, stock_producto, id_catalogo],
        (err) => {
            if (err) return res.status(500).json(err);
            res.json({ mensaje: "Producto creado" });
        });
});


//MODIFICAR PRODUCTO

//ELIMINAR PRODUCTO
module.exports = router;