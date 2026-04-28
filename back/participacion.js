const express = require("express");
const router = express.Router();
const db = require("./BASEDEDATOS/conexionBaseDeDatos");


//GET - OBTENER ELEMENTOS PARTICIPACION
router.get("/", (request, response) => {
    const sql = `
        SELECT 
            participacion.id_participacion, 
            participacion.fecha_participacion, 
            participacion.tipo_participacion, 
            estudiante.nombre_estudiante,
            actividad.nombre_actividad
        FROM participacion participacion
        JOIN estudiante estudiante ON participacion.id_estudiante = estudiante.id_estudiante
        JOIN actividad actividad ON participacion.id_actividad = actividad.id_actividad
    `;

    db.query(sql, (error, results) => {
        if (error) {
            return response.status(500).json(error);
        }
        response.json(results);
    });
});


// REGISTRAR PARTICIPACION
router.post("/", (request, response) => {
    const { id_estudiante, id_actividad, fecha_participacion, tipo_participacion, } = request.body;

    db.query(
        "INSERT INTO participacion (fecha_participacion, tipo_participacion, id_actividad, id_estudiante) VALUES (?, ?, ?, ?)",
        [fecha_participacion, tipo_participacion, id_actividad, id_estudiante],
        
        (error) => {
            if (error) {
                return response.status(500).json(error);

            }
            response.json({ mensaje: "Participación registrada" });
        }
    );
});


//MODIFICAR PARTICIPACION

//ELIMINAR PARTICIPACION
router.delete("/:id", (request,response) => {
    db.query("DELETE FROM participacion WHERE id_participacion=?", [request.params.id],
    (error) => {
        if(error){
            return response.status(500).json(error);
        }
        response.json({mensaje:"Participacion eliminada correctamente"});
    });
});
module.exports = router;

