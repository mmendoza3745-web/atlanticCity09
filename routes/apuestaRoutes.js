// RU-20 / RU-22: Rutas de apuestas
const express = require('express');
const router  = express.Router();
const ctrl    = require('../controllers/apuestaController');
const { verificarSesion } = require('../middleware/auth');

router.get('/eventos',   verificarSesion, ctrl.eventos);
router.post('/',         verificarSesion, ctrl.crear);
router.get('/historial', verificarSesion, ctrl.historial);

module.exports = router;
