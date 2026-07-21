// RU-11 / RU-17: Segmentación de clientes
const Segmento = require('../models/Segmento');

// Listar todos los segmentos con criterios y conteo de clientes
exports.listar = async (req, res) => {
    try {
        const segmentos = await Segmento.listar();
        res.json(segmentos);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Obtener un segmento
exports.obtener = async (req, res) => {
    try {
        const segmento = await Segmento.obtener(req.params.id);
        if (!segmento) return res.status(404).json({ error: 'Segmento no encontrado' });
        res.json(segmento);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// RU-17: Crear segmento personalizado con múltiples criterios
exports.crear = async (req, res) => {
    try {
        const { nombre, descripcion, criterios } = req.body;
        if (!nombre) {
            return res.status(400).json({ error: 'El nombre del segmento es obligatorio' });
        }
        if (!Array.isArray(criterios) || criterios.length === 0) {
            return res.status(400).json({ error: 'Agrega al menos un criterio de clasificación' });
        }
        const id = await Segmento.crear(nombre, descripcion, criterios);
        res.json({ mensaje: 'Segmento creado correctamente', id });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Eliminar segmento
exports.eliminar = async (req, res) => {
    try {
        await Segmento.eliminar(req.params.id);
        res.json({ mensaje: 'Segmento eliminado' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
