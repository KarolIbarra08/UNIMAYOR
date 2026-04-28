const express = require("express");
const cors = require("cors");

// IMPORTAR RUTAS DESDE LA MISMA CARPETA
const actividad = require("./actividad");
const area = require("./area");
const catalogo = require("./catalogo");
const criterioPuntuacion = require("./criterioPuntuacion");
const estudiante = require("./estudiante");
const historial = require("./historial");
const participacion = require("./participacion");
const producto = require("./producto");
const redencion = require("./redencion");
const usuario = require("./usuario");

const app = express();


app.use(cors());
app.use(express.json());


// RUTAS
app.use("/actividades", actividad);
app.use("/areas", area);
app.use("/catalogo", catalogo);
app.use("/criterios", criterioPuntuacion);
app.use("/estudiantes", estudiante);
app.use("/historial", historial);
app.use("/participaciones", participacion);
app.use("/productos", producto);
app.use("/redenciones", redencion);
app.use("/usuarios", usuario);



// INICIAR SERVIDOR
app.listen(3000, () => {
    console.log("Servidor corriendo en puerto 3000");
});