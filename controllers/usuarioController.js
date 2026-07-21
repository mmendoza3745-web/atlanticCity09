// RU-02: Gestión de usuarios internos (Administrador / Empleado)
const Usuario = require('../models/Usuario');

// Listar con filtros opcionales
exports.listar = async (req, res) => {
    try {
        const { filtro = '', rol = '' } = req.query;
        const usuarios = await Usuario.listar(filtro, rol);
        res.json(usuarios);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Obtener un usuario
exports.obtener = async (req, res) => {
    try {
        const usuario = await Usuario.obtener(req.params.id);
        if (!usuario) return res.status(404).json({ error: 'Usuario no encontrado' });
        res.json(usuario);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Crear usuario interno
exports.crear = async (req, res) => {
    try {
        const { nombre, email, password, rol, area } = req.body;
        if (!nombre || !email || !password || !rol) {
            return res.status(400).json({ error: 'Nombre, email, contraseña y rol son obligatorios' });
        }
        const id = await Usuario.crear(nombre, email, password, rol, area);
        res.json({ mensaje: 'Usuario creado correctamente', id });
    } catch (error) {
        // Clave única duplicada
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ error: 'El correo ya está registrado' });
        }
        res.status(500).json({ error: error.message });
    }
};

// Editar usuario interno
exports.actualizar = async (req, res) => {
    try {
        const { nombre, email, rol, area } = req.body;
        if (!nombre || !email || !rol) {
            return res.status(400).json({ error: 'Nombre, email y rol son obligatorios' });
        }
        await Usuario.actualizar(req.params.id, nombre, email, rol, area);
        res.json({ mensaje: 'Usuario actualizado correctamente' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Activar / desactivar usuario
exports.toggleEstado = async (req, res) => {
    try {
        await Usuario.toggleEstado(req.params.id);
        res.json({ mensaje: 'Estado del usuario actualizado' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Cambiar contraseña
exports.cambiarPassword = async (req, res) => {
    try {
        const { password } = req.body;
        if (!password || password.length < 6) {
            return res.status(400).json({ error: 'La contraseña debe tener al menos 6 caracteres' });
        }
        await Usuario.cambiarPassword(req.params.id, password);
        res.json({ mensaje: 'Contraseña actualizada correctamente' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
