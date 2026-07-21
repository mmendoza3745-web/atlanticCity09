// RU-07 / RU-10 / RU-23: Tickets y quejas
const db = require('../config/db');

const Ticket = {

    // RU-07 / RU-23: Crear ticket vinculado al cliente
    crear: async (cliente_id, asunto, descripcion) => {
        const [result] = await db.query(
            'INSERT INTO tickets (cliente_id, asunto, descripcion) VALUES (?, ?, ?)',
            [cliente_id, asunto, descripcion]
        );
        return result.insertId;
    },

    // Listar todos los tickets con datos del cliente
    listar: async (filtro = '') => {
        let sql = `
            SELECT t.id, c.nombre_completo AS cliente, t.asunto, t.descripcion,
                   t.estado, t.nivel, t.fecha_creacion, t.fecha_resolucion,
                   u.nombre AS empleado_asignado
            FROM tickets t
            JOIN clientes c ON t.cliente_id = c.id
            LEFT JOIN usuarios u ON t.empleado_id = u.id
            WHERE 1 = 1
        `;
        const params = [];
        if (filtro) {
            sql += ' AND (c.nombre_completo LIKE ? OR t.asunto LIKE ?)';
            params.push(`%${filtro}%`, `%${filtro}%`);
        }
        sql += ' ORDER BY t.fecha_creacion DESC';
        const [rows] = await db.query(sql, params);
        return rows;
    },

    // Actualizar estado del ticket
    actualizarEstado: async (id, estado) => {
        const extra = estado === 'resuelto' ? ', fecha_resolucion = NOW()' : '';
        await db.query(
            `UPDATE tickets SET estado = ? ${extra} WHERE id = ?`,
            [estado, id]
        );
    },

    // RU-10: Escalar ticket al nivel superior con notificación
    escalar: async (id) => {
        await db.query(
            `UPDATE tickets
             SET estado = 'escalado', nivel = nivel + 1
             WHERE id = ?`,
            [id]
        );
    },

    // Asignar empleado al ticket
    asignar: async (id, empleado_id) => {
        await db.query(
            `UPDATE tickets SET empleado_id = ?, estado = 'en_proceso' WHERE id = ?`,
            [empleado_id, id]
        );
    },

    // Tickets de un cliente específico (para el módulo de cliente)
    porCliente: async (cliente_id) => {
        const [rows] = await db.query(
            `SELECT id, asunto, estado, nivel, fecha_creacion
             FROM tickets WHERE cliente_id = ?
             ORDER BY fecha_creacion DESC`,
            [cliente_id]
        );
        return rows;
    }
};

module.exports = Ticket;
