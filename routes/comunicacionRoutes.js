// RU-06 / RU-09: Rutas de comunicaciones
const express = require('express');
const router  = express.Router();
const ctrl    = require('../controllers/comunicacionController');
const { verificarSesion } = require('../middleware/auth');

router.get('/',  verificarSesion, ctrl.listar);
router.post('/', verificarSesion, ctrl.registrar);

module.exports = router;
