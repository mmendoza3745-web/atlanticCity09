// RU-06 / RU-09: Comunicaciones y notificaciones
const Comunicacion = require('../models/Comunicacion');

// Listar con filtros opcionales
exports.listar = async (req, res) => {
    try {
        const { cliente_id, canal } = req.query;
        const comunicaciones = await Comunicacion.listar(
            cliente_id || null,
            canal || null
        );
        res.json(comunicaciones);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Registrar comunicación manual
exports.registrar = async (req, res) => {
    try {
        const { cliente_id, tipo, canal, contenido } = req.body;
        if (!cliente_id || !tipo || !canal || !contenido) {
            return res.status(400).json({ error: 'Todos los campos son obligatorios' });
        }
        const id = await Comunicacion.registrar(cliente_id, tipo, canal, contenido, 'manual');
        res.json({ mensaje: 'Comunicación registrada', id });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
