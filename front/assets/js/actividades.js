let actividadesData = [];
let areasDisponibles = []; // Para llenar el select de áreas

async function inicializarVistaActividades() {
    await cargarAreasParaSelect(); // Llenamos los <select> primero
    await obtenerActividadesDesdeAPI();
    renderizarTablaActividades();


    // MODAL CREAR ACTIVIDAD
    const modalCrear = document.getElementById('modal-nueva-actividad');
    const formCrear = document.getElementById('form-actividad');

    document.getElementById('btn-nueva-actividad').addEventListener('click', () => modalCrear.classList.add('show-modal'));

    const cerrarModalCrear = () => {
        modalCrear.classList.remove('show-modal');
        formCrear.reset();
    };

    document.getElementById('btn-cerrar-x-act').addEventListener('click', cerrarModalCrear);
    document.getElementById('btn-cancelar-act').addEventListener('click', cerrarModalCrear);

    formCrear.addEventListener('submit', async (e) => {
        e.preventDefault();
        const datos = {
            nombre_actividad: document.getElementById('act-nombre').value,
            fecha_actividad: document.getElementById('act-fecha').value,
            id_area: document.getElementById('act-area').value,
            puntos_actividad: document.getElementById('act-puntos').value,
            localizacion_actividad: document.getElementById('act-ubicacion').value,
        };
        await crearActividadEnAPI(datos);
        cerrarModalCrear();
    });


    // MODAL EDITAR ACTIVIDAD
    const modalEditar = document.getElementById('modal-editar-actividad');
    const formEditar = document.getElementById('form-editar-actividad');

    const cerrarModalEditar = () => {
        modalEditar.classList.remove('show-modal');
        formEditar.reset();
    };

    document.getElementById('btn-cerrar-x-edit-act').addEventListener('click', cerrarModalEditar);
    document.getElementById('btn-cancelar-edit-act').addEventListener('click', cerrarModalEditar);

    formEditar.addEventListener('submit', async (e) => {
        e.preventDefault();
        const id = document.getElementById('edit-act-id').value;
        const datos = {
            nombre_actividad: document.getElementById('edit-act-nombre').value,
            fecha_actividad: document.getElementById('edit-act-fecha').value,
            id_area: document.getElementById('edit-act-area').value,
            puntos_actividad: document.getElementById('edit-act-puntos').value,
            localizacion_actividad: document.getElementById('edit-act-ubicacion').value,
            descripcion: document.getElementById('edit-act-desc').value
        };
        await actualizarActividadEnAPI(id, datos);
        cerrarModalEditar();
    });
}


// Función para llenar los Selects de los modales con las Áreas reales
async function cargarAreasParaSelect() {
    try {
        const response = await fetch('http://localhost:3000/areas');
        areasDisponibles = await response.json();

        let opcionesHTML = '<option value="" disabled selected>Seleccione un área</option>';
        areasDisponibles.forEach(area => {
            opcionesHTML += `<option value="${area.id_area}">${area.nombre_area}</option>`;
        });

        // Llenamos ambos selects (el de crear y el de editar)
        document.getElementById('act-area').innerHTML = opcionesHTML;
        document.getElementById('edit-act-area').innerHTML = opcionesHTML;
    } catch (error) { console.error("Error cargando áreas:", error); }
}


//OBTENER ACTIVIDADES
async function obtenerActividadesDesdeAPI() {
    try {
        const response = await fetch('http://localhost:3000/actividades');
        actividadesData = await response.json();
    } catch (error) { console.error("Error cargando actividades:", error); }
}


//CREAR ACTIVIDAD
async function crearActividadEnAPI(datos) {
    try {
        const response = await fetch('http://localhost:3000/actividades', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(datos)
        });

        if (response.ok) {
            alert("actividad creada correctamente");
            await obtenerActividadesDesdeAPI();
            renderizarTablaActividades();
        }
    } catch (error) { console.error("Error creando actividad:", error); }
}


//ACTUALIZAR ACTIVIDAD
async function actualizarActividadEnAPI(id, datos) {
    try {
        const response = await fetch(`http://localhost:3000/actividades/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(datos)
        });
        if (response.ok) {
            await obtenerActividadesDesdeAPI();
            renderizarTablaActividades();
        }
    } catch (error) { console.error("Error actualizando actividad:", error); }
}



window.eliminarActividad = async function (id) {
    if (confirm('¿Está seguro de que desea eliminar esta actividad?')) {
        try {
            const response = await fetch(`http://localhost:3000/actividades/${id}`,
                { method: 'DELETE' });

            if (response.ok) {
                actividadesData = actividadesData.filter(a => a.id_actividad != id);
                renderizarTablaActividades();

            } else { alert("Error al eliminar la actividad."); }
        } catch (error) { console.error("Error eliminando:", error); }
    }
}


window.editarActividad = function (id) {
    const act = actividadesData.find(a => a.id_actividad == id);
    if (act) {
        document.getElementById('edit-act-id').value = act.id_actividad;
        document.getElementById('edit-act-nombre').value = act.nombre_actividad;
        // La fecha de MySQL viene con hora (ej: 2026-03-25T00:00:00.000Z), la cortamos para el input type="date"
        document.getElementById('edit-act-fecha').value = act.fecha_actividad ? act.fecha_actividad.split('T')[0] : '';
        document.getElementById('edit-act-area').value = act.id_area;
        document.getElementById('edit-act-puntos').value = act.puntos_actividad;
        document.getElementById('edit-act-ubicacion').value = act.localizacion_actividad;
        document.getElementById('edit-act-desc').value = act.descripcion;

        document.getElementById('modal-editar-actividad').classList.add('show-modal');
    }
}


// RENDERIZADO VISUAL
function renderizarTablaActividades() {
    const tbody = document.getElementById('tabla-actividades-body');
    tbody.innerHTML = '';

    actividadesData.forEach(act => {
        const tr = document.createElement('tr');
        // Formatear la fecha para que se vea bonita en la tabla
        const fechaCorta = act.fecha_actividad ? act.fecha_actividad.split('T')[0] : 'Sin fecha';

        tr.innerHTML = `
            <td>
                <div class="actividad-info">
                    <span class="actividad-titulo">${act.nombre_actividad}</span>
                    <span class="actividad-desc">${act.descripcion || 'Sin descripción'}</span>
                </div>
            </td>
            <td class="text-muted-cell">${fechaCorta}</td>
            <td class="text-muted-cell">${act.nombre_area || 'Sin área'}</td>
            <td class="text-muted-cell">${act.localizacion_actividad || 'Sin ubicación'}</td>
            <td class="puntos-valor">${act.puntos_actividad || 0}</td>
            <td class="cell-acciones">
                <button class="btn-icon icon-edit" onclick="editarActividad(${act.id_actividad})" title="Editar">
                    <i class="fa-regular fa-pen-to-square"></i>
                </button>
                <button class="btn-icon icon-delete" onclick="eliminarActividad(${act.id_actividad})" title="Eliminar">
                    <i class="fa-regular fa-trash-can"></i>
                </button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}