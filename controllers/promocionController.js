// RU-12 / RU-13 / RU-15 / RU-18: Promociones personalizadas
const Promocion = require('../models/Promocion');

// Listar todas las promociones
exports.listar = async (req, res) => {
    try {
        const promos = await Promocion.listar();
        res.json(promos);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// RU-12 / RU-13: Crear promoción con vigencia, condiciones y restricciones
exports.crear = async (req, res) => {
    try {
        const { nombre, fecha_inicio, fecha_fin, segmento_id } = req.body;
        if (!nombre || !fecha_inicio || !fecha_fin) {
            return res.status(400).json({ error: 'Nombre y fechas de vigencia son obligatorios' });
        }
        if (fecha_fin < fecha_inicio) {
            return res.status(400).json({ error: 'La fecha de fin no puede ser anterior a la de inicio' });
        }
        const id = await Promocion.crear(req.body);
        res.json({ mensaje: 'Promoción creada correctamente', id });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// RU-18: Sugerir promociones según el segmento real del cliente autenticado
exports.sugerir = async (req, res) => {
    try {
        // Puede recibir cliente_id desde params (admin) o desde sesión (cliente)
        const cliente_id = req.params.cliente_id || req.session.cliente?.id;
        if (!cliente_id) {
            return res.status(400).json({ error: 'Se requiere el ID del cliente' });
        }
        const sugerencias = await Promocion.sugerir(cliente_id);
        res.json(sugerencias);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// RU-15: Reporte de efectividad de promociones
exports.efectividad = async (req, res) => {
    try {
        const data = await Promocion.efectividad();
        res.json(data);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
