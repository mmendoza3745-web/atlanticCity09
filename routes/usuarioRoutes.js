// RU-02: Rutas de usuarios internos
const express = require('express');
const router  = express.Router();
const ctrl    = require('../controllers/usuarioController');
const { verificarSesion, verificarRol } = require('../middleware/auth');

const soloAdmin = [verificarSesion, verificarRol('administrador')];

router.get('/',                  ...soloAdmin, ctrl.listar);
router.get('/:id',               ...soloAdmin, ctrl.obtener);
router.post('/',                 ...soloAdmin, ctrl.crear);
router.put('/:id',               ...soloAdmin, ctrl.actualizar);
router.patch('/:id/estado',      ...soloAdmin, ctrl.toggleEstado);
router.patch('/:id/password',    ...soloAdmin, ctrl.cambiarPassword);

module.exports = router;
