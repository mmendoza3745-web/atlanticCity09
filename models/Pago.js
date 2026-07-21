// RU-16 / RU-21: Pagos — depósitos y retiros
const db = require('../config/db');

const Pago = {

    // RU-16 / RU-21: Registrar depósito o retiro
    registrar: async (cliente_id, tipo, monto, metodo_pago, estado = 'completado') => {
        const [result] = await db.query(
            'INSERT INTO pagos (cliente_id, tipo, monto, metodo_pago, estado) VALUES (?, ?, ?, ?, ?)',
            [cliente_id, tipo, monto, metodo_pago, estado]
        );
        return result.insertId;
    },

    // RU-22: Historial de pagos de un cliente
    historialCliente: async (cliente_id) => {
        const [rows] = await db.query(
            `SELECT id, tipo, monto, metodo_pago, estado, fecha
             FROM pagos WHERE cliente_id = ?
             ORDER BY fecha DESC`,
            [cliente_id]
        );
        return rows;
    },

    // RU-16 (admin): Listar todas las transacciones con filtros
    listarAdmin: async (tipo = '', estado = '') => {
        let sql = `
            SELECT p.id, c.nombre_completo AS cliente,
                   p.tipo, p.monto, p.metodo_pago, p.estado, p.fecha
            FROM pagos p
            JOIN clientes c ON p.cliente_id = c.id
            WHERE 1 = 1
        `;
        const params = [];
        if (tipo && tipo !== 'Todos los tipos') {
            sql += ' AND p.tipo = ?';
            params.push(tipo.toLowerCase());
        }
        if (estado && estado !== 'Todos los estados') {
            sql += ' AND p.estado = ?';
            params.push(estado.toLowerCase());
        }
        sql += ' ORDER BY p.fecha DESC';
        const [rows] = await db.query(sql, params);
        return rows;
    }
};

module.exports = Pago;
