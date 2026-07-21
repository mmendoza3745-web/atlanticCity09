const express = require('express');
const router  = express.Router();
const ctrl    = require('../controllers/authController');

router.post('/login',    ctrl.login);
router.post('/registro', ctrl.registroCliente);
router.post('/logout',   ctrl.logout);
router.get('/sesion',    ctrl.sesionActual);   // verifica sesión activa

module.exports = router;
