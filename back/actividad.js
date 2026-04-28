const express = require("express");
const router = express.Router();
const db = require("./BASEDEDATOS/conexionBaseDeDatos");


// GET -- OBTENER LAS ACTIVIDADES
router.get("/", (request, response) => {
    const sql = `
        SELECT 
            act.id_actividad,
            act.nombre_actividad,
            act.fecha_actividad,
            act.localizacion_actividad,
            act.puntos_actividad,
            act.id_area,
            ar.nombre_area
        FROM actividad act
        JOIN area ar ON act.id_area = ar.id_area
    `;

    db.query(sql, (error, results) => {
        if (error) {
            return response.status(500).json(error);
        }
        response.json(results);
    });
});



// POST -- CREAR UNA ACTIVIDAD
router.post("/", (request, response) => {
    const { nombre_actividad, fecha_actividad, localizacion_actividad, puntos_actividad, id_area } = request.body;

    const sql = `
        INSERT INTO Actividad 
        (nombre_actividad, fecha_actividad, localizacion_actividad, puntos_actividad, id_area)
        VALUES (?, ?, ?, ?, ?)
    `;

    db.query(sql, [nombre_actividad, fecha_actividad, localizacion_actividad, puntos_actividad, id_area],
        (error) => {
            if (error) {
               return response.status(500).json(error);
            }
            response.json({ mensaje: "Actividad creada" });
        });
});


//PUT - EDITAR UNA ACTIVIDAD
router.put("/:id", (request, response) => {
    const id = request.params.id;
    const {nombre_actividad, fecha_actividad, localizacion_actividad, puntos_actividad, id_area} = request.body;
    
    const sql = `
        UPDATE actividad 
        SET 
            nombre_actividad = ?,
            fecha_actividad = ?,
            localizacion_actividad = ?,
            puntos_actividad = ?,
            id_area = ?
        WHERE id_actividad = ?
    ` ;

    db.query(sql, [nombre_actividad, fecha_actividad, localizacion_actividad, puntos_actividad, id_area, id],
        (error) => {
            if(error){
                return response.status(500).json(error);
            }
            response.json({mensaje: "Actividad modificada correctamente"});
            
        }
    )
});


// DELETE - ELIMINAR UNA ACTIVIDAD
router.delete("/:id", (request, response) => {
    db.query("DELETE FROM actividad WHERE id_actividad = ?", [request.params.id],
        error => {
            if (error) {
                return response.status(500).json(error);
            }
            response.json({ mensaje: "Actividad eliminada" });
        });
});

module.exports = router;