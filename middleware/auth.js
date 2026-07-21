// RU-01 / RU-02: Validación de sesión y roles
const verificarSesion = (req, res, next) => {
    if (req.session.usuario || req.session.cliente) {
        return next();
    }
    res.status(401).json({ error: 'Debe iniciar sesión' });
};

const verificarRol = (...roles) => {
    return (req, res, next) => {
        const usuario = req.session.usuario;
        if (!usuario || !roles.includes(usuario.rol)) {
            return res.status(403).json({ error: 'No tiene permisos para esta acción' });
        }
        next();
    };
};

// Garantiza que un cliente solo acceda a su propio recurso
const verificarPropioCliente = (req, res, next) => {
    if (req.session.usuario) return next(); // admin/empleado puede ver cualquier perfil
    if (req.session.cliente && String(req.session.cliente.id) === String(req.params.id)) {
        return next();
    }
    res.status(403).json({ error: 'Solo puedes acceder a tu propio perfil' });
};

module.exports = { verificarSesion, verificarRol, verificarPropioCliente };
