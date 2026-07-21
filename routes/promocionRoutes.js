// RU-12 / RU-13 / RU-15 / RU-18: Rutas de promociones
const express = require('express');
const router  = express.Router();
const ctrl    = require('../controllers/promocionController');
const { verificarSesion, verificarRol } = require('../middleware/auth');

router.get('/',                          verificarSesion, ctrl.listar);
router.post('/',                         verificarSesion, verificarRol('administrador'), ctrl.crear);
router.get('/efectividad',               verificarSesion, verificarRol('administrador','empleado'), ctrl.efectividad);
router.get('/sugerir',                   verificarSesion, ctrl.sugerir);          // cliente usa sesión
router.get('/sugerir/:cliente_id',       verificarSesion, verificarRol('administrador','empleado'), ctrl.sugerir); // admin

module.exports = router;
