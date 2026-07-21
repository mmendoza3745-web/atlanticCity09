// RU-08: Rutas del dashboard
const express = require('express');
const router  = express.Router();
const ctrl    = require('../controllers/dashboardController');
const { verificarSesion, verificarRol } = require('../middleware/auth');

router.get('/', verificarSesion, verificarRol('administrador','empleado'), ctrl.kpis);

module.exports = router;
