// RU-01 / RU-19: Autenticación y registro
const Usuario    = require('../models/Usuario');
const Cliente    = require('../models/Cliente');
const Comunicacion = require('../models/Comunicacion');

exports.login = async (req, res) => {
    try {
        const { email, password, rol } = req.body;

        if (!email || !password || !rol) {
            return res.status(400).json({ error: 'Email, contraseña y rol son obligatorios' });
        }

        if (rol === 'cliente') {
            // RU-01 / RU-19: flujo cliente
            const resultado = await Cliente.login(email.trim().toLowerCase(), password);
            if (resultado.error) {
                return res.status(401).json({ error: resultado.error });
            }
            req.session.cliente = { id: resultado.id, nombre: resultado.nombre_completo, email: resultado.email };
            return res.json({ mensaje: 'Login exitoso', usuario: resultado, tipo: 'cliente' });
        }

        // RU-01: flujo usuarios internos (admin / empleado)
        const usuario = await Usuario.login(email.trim().toLowerCase(), password);
        if (!usuario) {
            return res.status(401).json({ error: 'Credenciales inválidas' });
        }
        req.session.usuario = { id: usuario.id, nombre: usuario.nombre, rol: usuario.rol };
        return res.json({ mensaje: 'Login exitoso', usuario, tipo: usuario.rol });

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// RU-19: Registro de cliente con validación de identidad y edad
exports.registroCliente = async (req, res) => {
    try {
        const { nombre, documento, fecha_nacimiento, email, password } = req.body;

        if (!nombre || !documento || !fecha_nacimiento || !email || !password) {
            return res.status(400).json({ error: 'Todos los campos son obligatorios' });
        }

        const id = await Cliente.registrar(req.body);

        // RU-09: enviar bienvenida automática tras el registro
        await Comunicacion.bienvenida(id);

        res.json({ mensaje: 'Cuenta creada correctamente. Ya puedes iniciar sesión.', id });
    } catch (error) {
        // Errores controlados: edad insuficiente, correo/doc duplicado
        res.status(400).json({ error: error.message });
    }
};

// Cerrar sesión
exports.logout = (req, res) => {
    req.session.destroy(() => {
        res.json({ mensaje: 'Sesión cerrada correctamente' });
    });
};

// Devolver datos de la sesión activa (útil para que el frontend verifique la sesión)
exports.sesionActual = (req, res) => {
    if (req.session.usuario) {
        return res.json({ autenticado: true, tipo: req.session.usuario.rol, usuario: req.session.usuario });
    }
    if (req.session.cliente) {
        return res.json({ autenticado: true, tipo: 'cliente', usuario: req.session.cliente });
    }
    res.json({ autenticado: false });
};
