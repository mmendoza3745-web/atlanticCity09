// RU-07 / RU-10 / RU-23: Rutas de tickets
const express = require('express');
const router  = express.Router();
const ctrl    = require('../controllers/ticketController');
const { verificarSesion, verificarRol } = require('../middleware/auth');

router.get('/',                   verificarSesion, ctrl.listar);
router.post('/',                  verificarSesion, ctrl.crear);
router.get('/mis-tickets',        verificarSesion, ctrl.misTickets);
router.patch('/:id/estado',       verificarSesion, verificarRol('administrador','empleado'), ctrl.actualizarEstado);
router.patch('/:id/escalar',      verificarSesion, verificarRol('administrador','empleado'), ctrl.escalar);
router.patch('/:id/asignar',      verificarSesion, verificarRol('administrador','empleado'), ctrl.asignar);

module.exports = router;
