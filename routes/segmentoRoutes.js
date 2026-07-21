// RU-11 / RU-17: Rutas de segmentación
const express = require('express');
const router  = express.Router();
const ctrl    = require('../controllers/segmentoController');
const { verificarSesion, verificarRol } = require('../middleware/auth');

router.get('/',       verificarSesion, ctrl.listar);
router.get('/:id',    verificarSesion, ctrl.obtener);
router.post('/',      verificarSesion, verificarRol('administrador'), ctrl.crear);
router.delete('/:id', verificarSesion, verificarRol('administrador'), ctrl.eliminar);

module.exports = router;
