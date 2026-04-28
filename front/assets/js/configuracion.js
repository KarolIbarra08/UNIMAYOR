let usuariosData = [];

async function inicializarVistaConfiguracion() {
    await obtenerUsuariosDesdeAPI();
    renderizarTablaUsuarios();


    // MODAL CREAR USUARIO
    const modalCrear = document.getElementById('modal-nuevo-usuario');
    const formCrear = document.getElementById('form-usuario');

    document.getElementById('btn-nuevo-usuario').addEventListener('click', () => modalCrear.classList.add('show-modal'));
    
    const cerrarModalCrear = () => {
        modalCrear.classList.remove('show-modal');
        formCrear.reset();
    };
    
    document.getElementById('btn-cerrar-x-user').addEventListener('click', cerrarModalCrear);
    document.getElementById('btn-cancelar-user').addEventListener('click', cerrarModalCrear);

    formCrear.addEventListener('submit', async (e) => {
        e.preventDefault(); 
        const datos = {
            nombre: document.getElementById('user-nombre').value,
            correo: document.getElementById('user-correo').value,
            rol: document.getElementById('user-rol').value,
            contrasena: document.getElementById('user-pass').value
        };
        await crearUsuarioEnAPI(datos);
        cerrarModalCrear();
    });

    // MODAL EDITAR USUARIO
    const modalEditar = document.getElementById('modal-editar-usuario');
    const formEditar = document.getElementById('form-editar-usuario');

    const cerrarModalEditar = () => modalEditar.classList.remove('show-modal');

    document.getElementById('btn-cerrar-x-edit-user').addEventListener('click', cerrarModalEditar);
    document.getElementById('btn-cancelar-edit-user').addEventListener('click', cerrarModalEditar);

    formEditar.addEventListener('submit', async (e) => {
        e.preventDefault();
        const id = document.getElementById('edit-user-id').value;
        const datos = {
            nombre: document.getElementById('edit-user-nombre').value,
            correo: document.getElementById('edit-user-correo').value,
            rol: document.getElementById('edit-user-rol').value
        };
        await actualizarUsuarioEnAPI(id, datos);
        cerrarModalEditar();
    });
}


//OBTENER USUARIOS
async function obtenerUsuariosDesdeAPI() {
    try {
        const respuesta = await fetch('http://localhost:3000/api/usuarios');
        usuariosData = await respuesta.json(); 
    } catch (error) { console.error("Error cargando usuarios:", error); }
}

async function crearUsuarioEnAPI(datos) {
    try {
        const respuesta = await fetch('http://localhost:3000/api/usuarios', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(datos)
        });
        if (respuesta.ok) {
            await obtenerUsuariosDesdeAPI(); 
            renderizarTablaUsuarios();       
        }
    } catch (error) { console.error("Error creando usuario:", error); }
}

async function actualizarUsuarioEnAPI(id, datos) {
    try {
        const respuesta = await fetch(`http://localhost:3000/api/usuarios/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(datos)
        });
        if (respuesta.ok) {
            await obtenerUsuariosDesdeAPI(); 
            renderizarTablaUsuarios();       
        }
    } catch (error) { console.error("Error actualizando usuario:", error); }
}

window.eliminarUsuario = async function(id) {
    if (confirm('¿Está seguro que desea eliminar a este usuario del sistema?')) {
        try {
            const respuesta = await fetch(`http://localhost:3000/api/usuarios/${id}`, { method: 'DELETE' });
            if (respuesta.ok) {
                usuariosData = usuariosData.filter(u => u.id_usuario != id);
                renderizarTablaUsuarios();
            }
        } catch (error) { console.error("Error eliminando usuario:", error); }
    }
}

window.editarUsuario = function(id) {
    const user = usuariosData.find(u => u.id_usuario == id);
    if (user) {
        document.getElementById('edit-user-id').value = user.id_usuario;
        document.getElementById('edit-user-nombre').value = user.nombre;
        document.getElementById('edit-user-correo').value = user.correo;
        document.getElementById('edit-user-rol').value = user.rol;
        
        document.getElementById('modal-editar-usuario').classList.add('show-modal');
    }
}

// RENDERIZADO VISUAL
function renderizarTablaUsuarios() {
    const tbody = document.getElementById('tabla-usuarios-body');
    if (!tbody) return;
    tbody.innerHTML = ''; 

    usuariosData.forEach(user => {
        // Colores según el rol
        let badgeClass = 'badge-ponente'; // Naranja por defecto (Soporte)
        if (user.rol === 'Administrador') badgeClass = 'badge-organizador'; // Azul oscuro
        if (user.rol === 'Coordinador') badgeClass = 'badge-participante'; // Azul claro

        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><strong>${user.nombre}</strong></td>
            <td class="text-muted-cell"><i class="fa-regular fa-envelope"></i> ${user.correo}</td>
            <td><span class="badge-tipo ${badgeClass}">${user.rol}</span></td>
            <td class="cell-acciones">
                <button class="btn-icon icon-edit" onclick="editarUsuario(${user.id_usuario})"><i class="fa-regular fa-pen-to-square"></i></button>
                <button class="btn-icon icon-delete" onclick="eliminarUsuario(${user.id_usuario})"><i class="fa-regular fa-trash-can"></i></button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}