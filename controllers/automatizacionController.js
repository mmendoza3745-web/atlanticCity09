// RU-09 / RU-10: Automatizaciones de comunicaciones
const Automatizacion = require('../models/Automatizacion');

// Listar reglas de automatización
exports.listar = async (req, res) => {
    try {
        const automatizaciones = await Automatizacion.listar();
        res.json(automatizaciones);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// RU-09: Activar / desactivar regla
exports.toggleActivo = async (req, res) => {
    try {
        await Automatizacion.toggleActivo(req.params.id);
        res.json({ mensaje: 'Estado de la automatización actualizado' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Crear nueva regla de automatización
exports.crear = async (req, res) => {
    try {
        const { nombre, trigger_cond, canal } = req.body;
        if (!nombre || !trigger_cond || !canal) {
            return res.status(400).json({ error: 'Nombre, condición de disparo y canal son obligatorios' });
        }
        const id = await Automatizacion.crear(nombre, trigger_cond, canal);
        res.json({ mensaje: 'Automatización creada', id });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
