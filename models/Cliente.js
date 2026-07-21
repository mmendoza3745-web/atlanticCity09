// RU-03 / RU-04 / RU-19 / RU-21: Clientes
const db = require('../config/db');
const bcrypt = require('bcryptjs');

const Cliente = {

    // RU-19: Registro validando identidad y edad mínima legal (≥18)
    registrar: async (data) => {
        const hoy = new Date();
        const nacimiento = new Date(data.fecha_nacimiento);
        let edad = hoy.getFullYear() - nacimiento.getFullYear();
        const m = hoy.getMonth() - nacimiento.getMonth();
        if (m < 0 || (m === 0 && hoy.getDate() < nacimiento.getDate())) edad--;
        if (edad < 18) throw new Error('Debes ser mayor de 18 años para registrarte');

        // Documento único (RU-19)
        const [existing] = await db.query(
            'SELECT id FROM clientes WHERE email = ? OR documento_identidad = ?',
            [data.email, data.documento]
        );
        if (existing.length > 0) throw new Error('El correo o documento ya está registrado');

        const hash = await bcrypt.hash(data.password, 10);
        const [result] = await db.query(
            `INSERT INTO clientes
             (nombre_completo, documento_identidad, fecha_nacimiento, email, password, telefono, direccion)
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [data.nombre, data.documento, data.fecha_nacimiento,
             data.email, hash, data.telefono || null, data.direccion || null]
        );
        return result.insertId;
    },

    // RU-01 / RU-19: Login de cliente
    login: async (email, password) => {
        const [rows] = await db.query(
            'SELECT * FROM clientes WHERE email = ?',
            [email]
        );
        if (rows.length === 0) return { error: 'Usuario no encontrado' };
        if (rows[0].estado === 'bloqueado') return { error: 'Cuenta bloqueada por el administrador' };
        const valido = await bcrypt.compare(password, rows[0].password);
        if (!valido) return { error: 'Contraseña incorrecta' };
        const { password: _, ...cliente } = rows[0];
        return cliente;
    },

    // RU-03 / RU-04: Listar clientes con filtros
    listar: async (filtro = '', segmento = '', estado = '') => {
        let sql = `
            SELECT c.id, c.nombre_completo, c.documento_identidad, c.email,
                   c.telefono, c.saldo, c.estado, c.fecha_registro,
                   s.nombre AS segmento,
                   (SELECT COUNT(*) FROM historial_visitas hv WHERE hv.cliente_id = c.id) AS visitas,
                   (SELECT MAX(fecha_visita) FROM historial_visitas hv WHERE hv.cliente_id = c.id) AS ultima_visita
            FROM clientes c
            LEFT JOIN segmentos s ON c.segmento_id = s.id
            WHERE (c.nombre_completo LIKE ? OR c.documento_identidad LIKE ? OR c.email LIKE ?)
        `;
        const params = [`%${filtro}%`, `%${filtro}%`, `%${filtro}%`];

        if (segmento && segmento !== 'Todos los segmentos') {
            sql += ' AND s.nombre = ?';
            params.push(segmento);
        }
        if (estado && estado !== 'Todos los estados') {
            sql += ' AND c.estado = ?';
            params.push(estado.toLowerCase());
        }
        sql += ' ORDER BY c.nombre_completo ASC';
        const [rows] = await db.query(sql, params);
        return rows;
    },

    // RU-03: Obtener perfil completo
    obtener: async (id) => {
        const [rows] = await db.query(
            `SELECT c.*, s.nombre AS segmento
             FROM clientes c
             LEFT JOIN segmentos s ON c.segmento_id = s.id
             WHERE c.id = ?`,
            [id]
        );
        if (!rows[0]) return null;
        const cliente = rows[0];
        delete cliente.password;

        // Preferencias promocionales
        const [prefs] = await db.query(
            'SELECT valor FROM preferencias WHERE cliente_id = ?', [id]
        );
        cliente.preferencias = prefs.map(p => p.valor);

        // Últimas 5 visitas
        const [visitas] = await db.query(
            `SELECT fecha_visita, actividad, sucursal
             FROM historial_visitas WHERE cliente_id = ?
             ORDER BY fecha_visita DESC LIMIT 5`,
            [id]
        );
        cliente.historial_visitas = visitas;

        return cliente;
    },

    // RU-03 / RU-04: Actualizar datos, segmento, preferencias y estado
    actualizar: async (id, data) => {
        // Solo actualiza nombre si viene uno válido, de lo contrario mantiene el actual
        const fields = ['segmento_id = ?', 'estado = ?'];
        const params = [data.segmento_id || null, data.estado || 'activo'];

        if (data.nombre && data.nombre.trim() && data.nombre.trim() !== ' ') {
            fields.unshift('nombre_completo = ?');
            params.unshift(data.nombre.trim());
        }
        if (data.telefono !== undefined) { fields.push('telefono = ?'); params.push(data.telefono || null); }
        if (data.direccion !== undefined) { fields.push('direccion = ?'); params.push(data.direccion || null); }

        params.push(id);
        await db.query(`UPDATE clientes SET ${fields.join(', ')} WHERE id = ?`, params);

        // Reemplazar preferencias
        if (Array.isArray(data.preferencias)) {
            await db.query('DELETE FROM preferencias WHERE cliente_id = ?', [id]);
            for (const val of data.preferencias) {
                await db.query(
                    'INSERT INTO preferencias (cliente_id, valor) VALUES (?, ?)',
                    [id, val]
                );
            }
        }
    },

    // RU-04: Bloquear / desbloquear cuenta
    toggleEstado: async (id) => {
        await db.query(
            `UPDATE clientes
             SET estado = IF(estado = 'activo', 'bloqueado', 'activo')
             WHERE id = ?`,
            [id]
        );
    },

    // RU-21: Actualizar saldo en tiempo real
    actualizarSaldo: async (id, nuevoSaldo) => {
        await db.query('UPDATE clientes SET saldo = ? WHERE id = ?', [nuevoSaldo, id]);
    },

    // RU-03: Registrar visita
    registrarVisita: async (cliente_id, duracion, actividad, sucursal = 'Sede Central') => {
        await db.query(
            `INSERT INTO historial_visitas (cliente_id, duracion_minutos, actividad, sucursal)
             VALUES (?, ?, ?, ?)`,
            [cliente_id, duracion, actividad, sucursal]
        );
    }
};

module.exports = Cliente;
