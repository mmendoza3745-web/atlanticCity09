// RU-16 / RU-21: Rutas de pagos
const express = require('express');
const router  = express.Router();
const ctrl    = require('../controllers/pagoController');
const { verificarSesion, verificarRol } = require('../middleware/auth');

router.post('/',          verificarSesion, ctrl.registrar);                                       // cliente deposita/retira
router.get('/historial',  verificarSesion, ctrl.historialCliente);                                // cliente ve su historial
router.get('/admin',      verificarSesion, verificarRol('administrador','empleado'), ctrl.listarAdmin); // admin ve todos

module.exports = router;
