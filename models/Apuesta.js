// RU-20 / RU-22: Apuestas sobre eventos habilitados
const db = require('../config/db');

const Apuesta = {

    // RU-20: Crear apuesta — valida saldo antes de confirmar
    crear: async (cliente_id, evento_id, monto, cuota, saldoActual) => {
        if (!monto || monto <= 0) throw new Error('El monto debe ser mayor a cero');
        if (monto > saldoActual)  throw new Error('Saldo insuficiente para realizar la apuesta');

        const [result] = await db.query(
            'INSERT INTO apuestas (cliente_id, evento_id, monto, cuota) VALUES (?, ?, ?, ?)',
            [cliente_id, evento_id, monto, cuota]
        );
        return result.insertId;
    },

    // RU-22: Historial de apuestas del cliente
    historial: async (cliente_id) => {
        const [rows] = await db.query(`
            SELECT a.id, e.nombre AS evento, e.tipo,
                   a.monto, a.cuota, a.resultado, a.fecha_apuesta
            FROM apuestas a
            JOIN eventos e ON a.evento_id = e.id
            WHERE a.cliente_id = ?
            ORDER BY a.fecha_apuesta DESC
        `, [cliente_id]);
        return rows;
    },

    // RU-20: Listar eventos disponibles para apostar
    eventosHabilitados: async () => {
        const [rows] = await db.query(
            'SELECT * FROM eventos WHERE estado = "habilitado" ORDER BY nombre ASC'
        );
        return rows;
    },

    // Todos los eventos (admin)
    todosEventos: async () => {
        const [rows] = await db.query('SELECT * FROM eventos ORDER BY nombre ASC');
        return rows;
    }
};

module.exports = Apuesta;
