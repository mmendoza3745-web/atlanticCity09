// RU-12 / RU-13 / RU-18: Promociones personalizadas
const db = require('../config/db');

const Promocion = {

    // RU-12 / RU-13: Crear promoción con vigencia, condiciones y restricciones
    crear: async (data) => {
        const [result] = await db.query(
            `INSERT INTO promociones
             (nombre, descripcion, segmento_id, fecha_inicio, fecha_fin, condiciones, restricciones)
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [
                data.nombre,
                data.descripcion || null,
                data.segmento_id || null,
                data.fecha_inicio,
                data.fecha_fin,
                data.condiciones || null,
                data.restricciones || null
            ]
        );
        return result.insertId;
    },

    // Listar todas las promociones con su segmento
    listar: async () => {
        const [rows] = await db.query(`
            SELECT p.*, s.nombre AS segmento
            FROM promociones p
            LEFT JOIN segmentos s ON p.segmento_id = s.id
            ORDER BY p.fecha_inicio DESC
        `);
        // Marcar vencidas automáticamente (compara Date vs string ISO)
        const hoy = new Date().toISOString().split('T')[0];
        for (const p of rows) {
            const fin = p.fecha_fin instanceof Date
                ? p.fecha_fin.toISOString().split('T')[0]
                : String(p.fecha_fin).split('T')[0];
            if (p.estado === 'activa' && fin < hoy) {
                p.estado = 'vencida';
                await db.query('UPDATE promociones SET estado = "vencida" WHERE id = ?', [p.id]);
            }
        }
        return rows;
    },

    // RU-18: Sugerir promociones según el segmento real del cliente
    sugerir: async (cliente_id) => {
        const [rows] = await db.query(`
            SELECT p.id, p.nombre, p.descripcion, p.fecha_inicio, p.fecha_fin,
                   s.nombre AS segmento,
                   'comportamiento reciente' AS motivo
            FROM promociones p
            LEFT JOIN segmentos s ON p.segmento_id = s.id
            WHERE p.estado = 'activa'
              AND p.fecha_inicio <= CURDATE()
              AND p.fecha_fin >= CURDATE()
              AND (
                p.segmento_id IS NULL
                OR p.segmento_id = (
                    SELECT segmento_id FROM clientes WHERE id = ?
                )
              )
            ORDER BY p.fecha_fin ASC
            LIMIT 5
        `, [cliente_id]);
        return rows;
    },

    // RU-15: Reporte de efectividad
    efectividad: async () => {
        const [rows] = await db.query(`
            SELECT p.id, p.nombre,
                   s.nombre AS segmento,
                   s.total_clientes AS alcance,
                   p.fecha_inicio, p.fecha_fin, p.estado
            FROM promociones p
            LEFT JOIN (
                SELECT seg.id, seg.nombre, COUNT(c.id) AS total_clientes
                FROM segmentos seg
                LEFT JOIN clientes c ON c.segmento_id = seg.id
                GROUP BY seg.id
            ) s ON p.segmento_id = s.id
            ORDER BY p.fecha_inicio DESC
        `);
        return rows;
    }
};

module.exports = Promocion;
