// RU-03 / RU-04: Perfiles de clientes
const Cliente = require('../models/Cliente');

// Listar con búsqueda y filtros
exports.listar = async (req, res) => {
    try {
        const { filtro = '', segmento = '', estado = '' } = req.query;
        const clientes = await Cliente.listar(filtro, segmento, estado);
        res.json(clientes);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Obtener perfil completo (incluye preferencias e historial de visitas)
exports.obtener = async (req, res) => {
    try {
        const cliente = await Cliente.obtener(req.params.id);
        if (!cliente) return res.status(404).json({ error: 'Cliente no encontrado' });
        res.json(cliente);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// RU-03 / RU-04: Actualizar datos, segmento y preferencias
exports.actualizar = async (req, res) => {
    try {
        await Cliente.actualizar(req.params.id, req.body);
        res.json({ mensaje: 'Perfil actualizado correctamente' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// RU-04: Bloquear / desbloquear cuenta de cliente
exports.toggleEstado = async (req, res) => {
    try {
        await Cliente.toggleEstado(req.params.id);
        res.json({ mensaje: 'Estado de la cuenta actualizado' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// RU-03: Registrar visita manualmente (desde panel admin / empleado)
exports.registrarVisita = async (req, res) => {
    try {
        const { duracion, actividad, sucursal } = req.body;
        await Cliente.registrarVisita(req.params.id, duracion, actividad, sucursal);
        res.json({ mensaje: 'Visita registrada correctamente' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
