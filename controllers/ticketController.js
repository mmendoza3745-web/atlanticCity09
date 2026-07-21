// RU-07 / RU-10 / RU-23: Tickets y quejas
const Ticket = require('../models/Ticket');

// Crear ticket — funciona tanto desde admin/empleado (RU-07) como desde cliente (RU-23)
exports.crear = async (req, res) => {
    try {
        const { asunto, descripcion } = req.body;
        if (!asunto || !descripcion) {
            return res.status(400).json({ error: 'El asunto y la descripción son obligatorios' });
        }
        // El cliente_id viene de la sesión (cliente) o del body (admin/empleado)
        const cliente_id = req.session.cliente?.id || req.body.cliente_id;
        if (!cliente_id) {
            return res.status(400).json({ error: 'Se requiere el ID del cliente' });
        }
        const id = await Ticket.crear(cliente_id, asunto, descripcion);
        res.json({ mensaje: 'Ticket creado correctamente', id });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Listar todos los tickets con filtro opcional
exports.listar = async (req, res) => {
    try {
        const { filtro = '' } = req.query;
        const tickets = await Ticket.listar(filtro);
        res.json(tickets);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Actualizar estado del ticket
exports.actualizarEstado = async (req, res) => {
    try {
        const { estado } = req.body;
        const estadosValidos = ['pendiente', 'en_proceso', 'resuelto', 'escalado'];
        if (!estadosValidos.includes(estado)) {
            return res.status(400).json({ error: 'Estado inválido' });
        }
        await Ticket.actualizarEstado(req.params.id, estado);
        res.json({ mensaje: 'Estado actualizado' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// RU-10: Escalar ticket al nivel superior
exports.escalar = async (req, res) => {
    try {
        await Ticket.escalar(req.params.id);
        res.json({ mensaje: 'Ticket escalado al nivel superior' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Asignar ticket a un empleado
exports.asignar = async (req, res) => {
    try {
        const { empleado_id } = req.body;
        if (!empleado_id) {
            return res.status(400).json({ error: 'Se requiere el ID del empleado' });
        }
        await Ticket.asignar(req.params.id, empleado_id);
        res.json({ mensaje: 'Ticket asignado correctamente' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Tickets del cliente autenticado (autoservicio RU-23)
exports.misTickets = async (req, res) => {
    try {
        const cliente_id = req.session.cliente?.id;
        if (!cliente_id) return res.status(401).json({ error: 'No autenticado' });
        const tickets = await Ticket.porCliente(cliente_id);
        res.json(tickets);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
