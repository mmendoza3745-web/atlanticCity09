// RU-06 / RU-09: Comunicaciones y notificaciones por cliente
const db = require('../config/db');

const Comunicacion = {

    // RU-06: Registrar una comunicación
    registrar: async (cliente_id, tipo, canal, contenido, origen = 'manual') => {
        const [result] = await db.query(
            `INSERT INTO comunicaciones (cliente_id, tipo, canal, contenido, origen)
             VALUES (?, ?, ?, ?, ?)`,
            [cliente_id, tipo, canal, contenido, origen]
        );
        return result.insertId;
    },

    // RU-06: Listar con filtros opcionales (por cliente y canal)
    listar: async (cliente_id = null, canal = null) => {
        let sql = `
            SELECT cm.id, c.nombre_completo AS cliente, cm.tipo,
                   cm.canal, cm.contenido, cm.origen, cm.fecha_envio
            FROM comunicaciones cm
            JOIN clientes c ON cm.cliente_id = c.id
            WHERE 1 = 1
        `;
        const params = [];

        if (cliente_id) {
            sql += ' AND cm.cliente_id = ?';
            params.push(cliente_id);
        }
        if (canal && canal !== 'Todos los canales') {
            sql += ' AND cm.canal = ?';
            params.push(canal);
        }
        sql += ' ORDER BY cm.fecha_envio DESC';
        const [rows] = await db.query(sql, params);
        return rows;
    },

    // RU-09: Registrar comunicación automática de bienvenida
    bienvenida: async (cliente_id) => {
        return Comunicacion.registrar(
            cliente_id,
            'bienvenida',
            'Correo',
            'Bienvenida a Atlantic City. ¡Empieza a disfrutar nuestros juegos!',
            'automatica'
        );
    },

    // RU-09: Registrar recordatorio de inactividad
    recordatorio: async (cliente_id) => {
        return Comunicacion.registrar(
            cliente_id,
            'recordatorio',
            'SMS',
            'Te extrañamos. Vuelve y disfruta de nuestras promociones.',
            'automatica'
        );
    }
};

module.exports = Comunicacion;
