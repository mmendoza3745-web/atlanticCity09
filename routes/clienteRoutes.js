// RU-03 / RU-04: Rutas de perfiles de clientes
const express = require('express');
const router  = express.Router();
const ctrl    = require('../controllers/clienteController');
const { verificarSesion, verificarRol, verificarPropioCliente } = require('../middleware/auth');

const adminOEmpleado = [verificarSesion, verificarRol('administrador', 'empleado')];

router.get('/',                      ...adminOEmpleado, ctrl.listar);
router.get('/:id',                   verificarSesion, verificarPropioCliente, ctrl.obtener);
router.put('/:id',                   ...adminOEmpleado, ctrl.actualizar);
router.patch('/:id/estado',          verificarSesion, verificarRol('administrador'), ctrl.toggleEstado);
router.post('/:id/visitas',          ...adminOEmpleado, ctrl.registrarVisita);

module.exports = router;
