// RU-08: Dashboard con KPIs, actividad reciente y gráfico semanal
const db = require('../config/db');

exports.kpis = async (req, res) => {
    try {
        // KPI 1: Clientes activos
        const [[{ totalClientes }]] = await db.query(
            'SELECT COUNT(*) AS totalClientes FROM clientes WHERE estado = "activo"'
        );

        // KPI 2: Tickets abiertos (pendiente + en_proceso + escalado)
        const [[{ ticketsAbiertos }]] = await db.query(
            `SELECT COUNT(*) AS ticketsAbiertos FROM tickets
             WHERE estado IN ('pendiente','en_proceso','escalado')`
        );

        // KPI 3: Promociones vigentes
        const [[{ promosVigentes }]] = await db.query(
            `SELECT COUNT(*) AS promosVigentes FROM promociones
             WHERE estado = 'activa' AND fecha_fin >= CURDATE()`
        );

        // KPI 4: Ingresos del mes (depósitos completados)
        const [[{ ingresosMes }]] = await db.query(
            `SELECT COALESCE(SUM(monto), 0) AS ingresosMes
             FROM pagos
             WHERE tipo = 'deposito'
               AND estado = 'completado'
               AND MONTH(fecha) = MONTH(CURDATE())
               AND YEAR(fecha) = YEAR(CURDATE())`
        );

        // Gráfico: interacciones por día de la semana (últimos 7 días)
        const [grafico] = await db.query(`
            SELECT DAYOFWEEK(fecha_envio) AS dia, COUNT(*) AS total
            FROM comunicaciones
            WHERE fecha_envio >= DATE_SUB(NOW(), INTERVAL 7 DAY)
            GROUP BY DAYOFWEEK(fecha_envio)
            ORDER BY dia ASC
        `);

        // Actividad reciente: últimas 5 acciones del sistema
        const [actividad] = await db.query(`
            SELECT tipo, descripcion, fecha FROM (
                SELECT 'ticket' AS tipo,
                       CONCAT('Ticket #', id, ': ', asunto) AS descripcion,
                       fecha_creacion AS fecha
                FROM tickets
                ORDER BY fecha_creacion DESC
                LIMIT 3
            ) t
            UNION ALL
            SELECT tipo, descripcion, fecha FROM (
                SELECT 'comunicacion' AS tipo,
                       CONCAT('Comunicación: ', contenido) AS descripcion,
                       fecha_envio AS fecha
                FROM comunicaciones
                ORDER BY fecha_envio DESC
                LIMIT 2
            ) c
            ORDER BY fecha DESC
            LIMIT 5
        `);

        res.json({
            kpis: {
                totalClientes,
                ticketsAbiertos,
                promosVigentes,
                ingresosMes: parseFloat(ingresosMes)
            },
            grafico,
            actividad
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
