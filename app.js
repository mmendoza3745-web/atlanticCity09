// ============================================================
// Atlantic City · Punto de entrada del servidor
// ============================================================
require('dotenv').config();
const express = require('express');
const session = require('express-session');
const path    = require('path');

const app = express();

// ── Middlewares globales ────────────────────────────────────
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Sesión segura (cookie httpOnly, expira en 24 h)
app.use(session({
    secret: process.env.SESSION_SECRET || 'atlantic_city_secret_dev',
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        maxAge: 24 * 60 * 60 * 1000   // 24 horas
    }
}));

// Archivos estáticos: sirve index.html y assets desde /views
app.use(express.static(path.join(__dirname, 'views')));

// ── Rutas de la API ─────────────────────────────────────────
// RU-01 / RU-19
app.use('/api/auth',           require('./routes/authRoutes'));

// RU-02
app.use('/api/usuarios',       require('./routes/usuarioRoutes'));

// RU-03 / RU-04
app.use('/api/clientes',       require('./routes/clienteRoutes'));

// RU-06 / RU-09
app.use('/api/comunicaciones', require('./routes/comunicacionRoutes'));

// RU-09 / RU-10
app.use('/api/automatizaciones', require('./routes/automatizacionRoutes'));

// RU-07 / RU-10 / RU-23
app.use('/api/tickets',        require('./routes/ticketRoutes'));

// RU-08
app.use('/api/dashboard',      require('./routes/dashboardRoutes'));

// RU-16 / RU-21
app.use('/api/pagos',          require('./routes/pagoRoutes'));

// RU-20 / RU-22
app.use('/api/apuestas',       require('./routes/apuestaRoutes'));

// RU-11 / RU-17
app.use('/api/segmentos',      require('./routes/segmentoRoutes'));

// RU-12 / RU-13 / RU-15 / RU-18
app.use('/api/promociones',    require('./routes/promocionRoutes'));

// ── SPA: cualquier ruta no-API devuelve index.html ──────────
app.get('/{*path}', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'index.html'));
});

// ── Arranque ────────────────────────────────────────────────
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`🎰  Atlantic City corriendo en http://localhost:${PORT}`);
});
