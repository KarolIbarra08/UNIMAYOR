const express = require("express");
const router = express.Router();
const db = require("./BASEDEDATOS/conexionBaseDeDatos");

router.get("/", (req, res) => {
    db.query("SELECT * FROM CriterioPuntuacion", (err, results) => {
        if (err) return res.status(500).json(err);
        res.json(results);
    });
});

router.post("/", (req, res) => {
    const { nombre_criterio, descripcion_criterio, puntos_criterio, id_actividad } = req.body;

    const query = `
        INSERT INTO CriterioPuntuacion 
        (nombre_criterio, descripcion_criterio, puntos_criterio, id_actividad)
        VALUES (?, ?, ?, ?)
    `;

    db.query(query, [nombre_criterio, descripcion_criterio, puntos_criterio, id_actividad],
        (err) => {
            if (err) return res.status(500).json(err);
            res.json({ mensaje: "Criterio creado" });
        });
});


//MODFICAR CRITERIO

//ELIMINAR CRITERIO
module.exports = router;