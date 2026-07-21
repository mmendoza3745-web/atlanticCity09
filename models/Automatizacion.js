// RU-09 / RU-10: Reglas de automatización de comunicaciones
const db = require('../config/db');

const Automatizacion = {

    // RU-09: Listar reglas de automatización
    listar: async () => {
        const [rows] = await db.query(
            'SELECT * FROM automatizaciones ORDER BY nombre ASC'
        );
        return rows;
    },

    // RU-09: Activar / desactivar regla
    toggleActivo: async (id) => {
        await db.query(
            'UPDATE automatizaciones SET activo = NOT activo WHERE id = ?',
            [id]
        );
    },

    // RU-09: Crear nueva regla
    crear: async (nombre, trigger_cond, canal) => {
        const [result] = await db.query(
            'INSERT INTO automatizaciones (nombre, trigger_cond, canal) VALUES (?, ?, ?)',
            [nombre, trigger_cond, canal]
        );
        return result.insertId;
    },

    // Registrar última ejecución
    registrarEjecucion: async (id) => {
        await db.query(
            'UPDATE automatizaciones SET ultima_ejecucion = NOW() WHERE id = ?',
            [id]
        );
    }
};

module.exports = Automatizacion;
