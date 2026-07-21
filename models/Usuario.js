// RU-01 / RU-02: Usuarios internos (Administrador / Empleado)
const db = require('../config/db');
const bcrypt = require('bcryptjs');

const Usuario = {

    // RU-01: Login de usuario interno
    login: async (email, password) => {
        const [rows] = await db.query(
            'SELECT * FROM usuarios WHERE email = ? AND estado = "activo"',
            [email]
        );
        if (rows.length === 0) return null;
        const valido = await bcrypt.compare(password, rows[0].password);
        if (!valido) return null;
        const { password: _, ...usuario } = rows[0]; // nunca devolver el hash
        return usuario;
    },

    // RU-02: Listar todos los usuarios internos (con área)
    listar: async (filtro = '', rol = '') => {
        let sql = `
            SELECT id, nombre, email, rol, area, estado, fecha_creacion
            FROM usuarios
            WHERE (nombre LIKE ? OR email LIKE ?)
        `;
        const params = [`%${filtro}%`, `%${filtro}%`];
        if (rol && rol !== 'Todos los roles') {
            sql += ' AND rol = ?';
            params.push(rol.toLowerCase());
        }
        sql += ' ORDER BY nombre ASC';
        const [rows] = await db.query(sql, params);
        return rows;
    },

    // RU-02: Obtener usuario por ID
    obtener: async (id) => {
        const [rows] = await db.query(
            'SELECT id, nombre, email, rol, area, estado FROM usuarios WHERE id = ?',
            [id]
        );
        return rows[0] || null;
    },

    // RU-02: Crear usuario interno
    crear: async (nombre, email, password, rol, area) => {
        const hash = await bcrypt.hash(password, 10);
        const [result] = await db.query(
            'INSERT INTO usuarios (nombre, email, password, rol, area) VALUES (?, ?, ?, ?, ?)',
            [nombre, email, hash, rol.toLowerCase(), area || null]
        );
        return result.insertId;
    },

    // RU-02: Editar usuario interno
    actualizar: async (id, nombre, email, rol, area) => {
        await db.query(
            'UPDATE usuarios SET nombre = ?, email = ?, rol = ?, area = ? WHERE id = ?',
            [nombre, email, rol.toLowerCase(), area || null, id]
        );
    },

    // RU-02: Cambiar contraseña
    cambiarPassword: async (id, nuevaPassword) => {
        const hash = await bcrypt.hash(nuevaPassword, 10);
        await db.query('UPDATE usuarios SET password = ? WHERE id = ?', [hash, id]);
    },

    // RU-02: Activar / desactivar usuario
    toggleEstado: async (id) => {
        await db.query(
            `UPDATE usuarios
             SET estado = IF(estado = 'activo', 'inactivo', 'activo')
             WHERE id = ?`,
            [id]
        );
    }
};

module.exports = Usuario;
