let participacionesData = [];
let listaEstudiantes = [];
let listaActividades = [];

async function inicializarVistaParticipacion() {
    // 1. Cargamos todas las listas de la base de datos
    await cargarSelects();
    await obtenerParticipacionesDesdeAPI();
    renderizarTablaParticipacion();


    // CREAR PARTICIPACION
    const formCrear = document.getElementById('form-participacion');
    if (formCrear) {
        formCrear.addEventListener('submit', async function(e) {
            e.preventDefault(); 
            const datos = {
                id_estudiante: document.getElementById('part-estudiante').value,
                id_actividad: document.getElementById('part-actividad').value,
                tipo_participacion: document.getElementById('part-tipo').value,
                fecha_participacion: document.getElementById('part-fecha').value
            };
            await crearParticipacionEnAPI(datos);
            formCrear.reset(); // Limpiamos el formulario tras crear
        });
    }


    // MODAL EDITAR
    const modalEditar = document.getElementById('modal-editar-participacion');
    const formEditar = document.getElementById('form-editar-participacion');
    
    const cerrarModal = () => modalEditar.classList.remove('show-modal');
    
    document.getElementById('btn-cerrar-x-part').addEventListener('click', cerrarModal);
    document.getElementById('btn-cancelar-edit-part').addEventListener('click', cerrarModal);

    formEditar.addEventListener('submit', async (e) => {
        e.preventDefault();
        const id = document.getElementById('edit-part-id').value;
        const datos = {
            id_estudiante: document.getElementById('edit-part-estudiante').value,
            id_actividad: document.getElementById('edit-part-actividad').value,
            tipo_participacion: document.getElementById('edit-part-tipo').value,
            fecha_participacion: document.getElementById('edit-part-fecha').value
        };
        await actualizarParticipacionEnAPI(id, datos);
        cerrarModal();
    });
}


// CARGAR SELECTS DE ESTUDIANTES Y ACTIVIDADES
async function cargarSelects() {
    try {
        // Cargar Estudiantes
        const responseEst = await fetch('http://localhost:3000/estudiantes');
        listaEstudiantes = await responseEst.json();
        let estudiantesHTML = '<option value="" disabled selected>Seleccione estudiante</option>';
        listaEstudiantes.forEach(estudiante => estudiantesHTML += `<option value="${estudiante.id_estudiante}">${estudiante.nombre_estudiante}</option>`);
        
        document.getElementById('part-estudiante').innerHTML = estudiantesHTML;
        document.getElementById('edit-part-estudiante').innerHTML = estudiantesHTML;

        // Cargar Actividades
        const responseAct = await fetch('http://localhost:3000/actividades');
        listaActividades = await responseAct.json();
        let actividadHTML = '<option value="" disabled selected>Seleccione actividad</option>';
        listaActividades.forEach(actividad => actividadHTML += `<option value="${actividad.id_actividad}">${actividad.nombre_actividad}</option>`);
        
        document.getElementById('part-actividad').innerHTML = actividadHTML;
        document.getElementById('edit-part-actividad').innerHTML = actividadHTML;

    } catch (error) { console.error("Error cargando selects:", error); }
}


// OBTENER DATOS DE LA PARTICIPACION INGRESADA
async function obtenerParticipacionesDesdeAPI() {
    try {
        const response = await fetch('http://localhost:3000/participaciones');
        participacionesData = await response.json(); 
    } catch (error) { console.error("Error:", error); }
}


//CREAR PARTICIPACION
async function crearParticipacionEnAPI(datos) {
    try {
        const response = await fetch('http://localhost:3000/participaciones', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(datos)
        });

        if (response.ok) {
            alert("participacion creada");
            await obtenerParticipacionesDesdeAPI(); 
            renderizarTablaParticipacion();       
        }
    } catch (error) { console.error("Error creando:", error); }
}


//ACTUALIZAR PARTICIPACION
async function actualizarParticipacionEnAPI(id, datos) {
    try {
        const response = await fetch(`http://localhost:3000/participaciones/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(datos)
        });
        if (response.ok) {
            await obtenerParticipacionesDesdeAPI(); 
            renderizarTablaParticipacion();       
        }
    } catch (error) { console.error("Error actualizando:", error); }
}


//ELIMINAR PARTICIPACION
window.eliminarParticipacion = async function(id) {
    if (confirm('¿Desea eliminar este registro?')) {
        try {
            const response = await fetch(`http://localhost:3000/participaciones/${id}`, 
                { method: 'DELETE' });

            if (response.ok) {
                participacionesData = participacionesData.filter(p => p.id_participacion != id);
                renderizarTablaParticipacion();
            }
        } catch (error) { console.error("Error eliminando:", error); }
    }
}


window.editarParticipacion = function(id) {
    const part = participacionesData.find(p => p.id_participacion == id);
    if (part) {
        document.getElementById('edit-part-id').value = part.id_participacion;
        document.getElementById('edit-part-estudiante').value = part.id_estudiante;
        document.getElementById('edit-part-actividad').value = part.id_actividad;
        document.getElementById('edit-part-tipo').value = part.tipo_participacion;
        document.getElementById('edit-part-fecha').value = part.fecha_participacion ? part.fecha_participacion.split('T')[0] : '';
        
        document.getElementById('modal-editar-participacion').classList.add('show-modal');
    }
}


// MOSTRAR Y ACTUALIZAR LA TABLA PARTICIPACION
function renderizarTablaParticipacion() {
    const tbody = document.getElementById('tabla-participacion-body');
    tbody.innerHTML = "";
    
    participacionesData.forEach(part => {

        let claseBadge = 'badge-participante';
        if (part.tipo_participacion === 'Organizador') claseBadge = 'badge-organizador';
        if (part.tipo_participacion === 'Ponente') claseBadge = 'badge-ponente';

        const fechaCorta = part.fecha_participacion ? part.fecha_participacion.split('T')[0] : 'Sin fecha';

        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>
                <div class="estudiante-info">
                    <span class="estudiante-nombre">${part.nombre_estudiante}</span>
                </div>
            </td>
            <td class="text-muted-cell">${part.nombre_actividad}</td>
            <td><span class="badge-tipo ${claseBadge}">${part.tipo_participacion}</span></td>
            <td class="text-muted-cell">${fechaCorta}</td>
            <td class="cell-acciones">
                <button class="btn-icon icon-edit" onclick="editarParticipacion(${part.id_participacion})"><i class="fa-regular fa-pen-to-square"></i></button>
                <button class="btn-icon icon-delete" onclick="eliminarParticipacion(${part.id_participacion})"><i class="fa-regular fa-trash-can"></i></button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}