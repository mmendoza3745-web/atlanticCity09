// RU-11 / RU-17: Segmentación de clientes
const db = require('../config/db');

const Segmento = {

    // RU-11 / RU-17: Listar segmentos con sus criterios y cantidad de clientes
    listar: async () => {
        const [segmentos] = await db.query(`
            SELECT s.id, s.nombre, s.descripcion, s.fecha_creacion,
                   COUNT(c.id) AS total_clientes
            FROM segmentos s
            LEFT JOIN clientes c ON c.segmento_id = s.id
            GROUP BY s.id
            ORDER BY s.nombre ASC
        `);

        // Adjuntar criterios a cada segmento
        for (const seg of segmentos) {
            const [criterios] = await db.query(
                'SELECT tipo, valor FROM segmento_criterios WHERE segmento_id = ?',
                [seg.id]
            );
            seg.criterios = criterios;
        }
        return segmentos;
    },

    // Obtener un segmento por ID
    obtener: async (id) => {
        const [rows] = await db.query('SELECT * FROM segmentos WHERE id = ?', [id]);
        if (!rows[0]) return null;
        const [criterios] = await db.query(
            'SELECT tipo, valor FROM segmento_criterios WHERE segmento_id = ?', [id]
        );
        rows[0].criterios = criterios;
        return rows[0];
    },

    // RU-17: Crear segmento personalizado con múltiples criterios
    crear: async (nombre, descripcion, criterios) => {
        const conn = await db.getConnection();
        try {
            await conn.beginTransaction();
            const [result] = await conn.query(
                'INSERT INTO segmentos (nombre, descripcion) VALUES (?, ?)',
                [nombre, descripcion || null]
            );
            const segmentoId = result.insertId;
            for (const c of criterios) {
                await conn.query(
                    'INSERT INTO segmento_criterios (segmento_id, tipo, valor) VALUES (?, ?, ?)',
                    [segmentoId, c.tipo, c.valor]
                );
            }
            await conn.commit();
            return segmentoId;
        } catch (err) {
            await conn.rollback();
            throw err;
        } finally {
            conn.release();
        }
    },

    // Eliminar segmento
    eliminar: async (id) => {
        await db.query('DELETE FROM segmentos WHERE id = ?', [id]);
    }
};

module.exports = Segmento;
