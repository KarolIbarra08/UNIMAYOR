const express = require("express");
const router = express.Router();
const db = require("./BASEDEDATOS/conexionBaseDeDatos");


// GET - OBTENER TODAS LAS AREAS
router.get("/", (request, response) => {
    db.query("SELECT * FROM area", (error, results) => {
        if (error) {
            response.status(500).json(error);
        }
        response.json(results);
    });
});

module.exports = router;