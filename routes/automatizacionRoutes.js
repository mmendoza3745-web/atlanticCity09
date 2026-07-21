// RU-09 / RU-10: Rutas de automatizaciones
const express = require('express');
const router  = express.Router();
const ctrl    = require('../controllers/automatizacionController');
const { verificarSesion, verificarRol } = require('../middleware/auth');

router.get('/',              verificarSesion, ctrl.listar);
router.post('/',             verificarSesion, verificarRol('administrador'), ctrl.crear);
router.patch('/:id/toggle',  verificarSesion, verificarRol('administrador'), ctrl.toggleActivo);

module.exports = router;
