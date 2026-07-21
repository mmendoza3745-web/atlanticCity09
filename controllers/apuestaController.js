// RU-20 / RU-22: Apuestas
const Apuesta = require('../models/Apuesta');
const Cliente = require('../models/Cliente');

// RU-20: Listar eventos habilitados para apostar
exports.eventos = async (req, res) => {
    try {
        const eventos = await Apuesta.eventosHabilitados();
        res.json(eventos);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// RU-20: Registrar apuesta — valida saldo antes de confirmar
exports.crear = async (req, res) => {
    try {
        const cliente_id = req.session.cliente?.id;
        if (!cliente_id) return res.status(401).json({ error: 'No autenticado' });

        const { evento_id, monto, cuota } = req.body;
        if (!evento_id || !monto) {
            return res.status(400).json({ error: 'Evento y monto son obligatorios' });
        }

        const cliente = await Cliente.obtener(cliente_id);
        if (!cliente) return res.status(404).json({ error: 'Cliente no encontrado' });

        const montoNum = parseFloat(monto);
        const cuotaNum = parseFloat(cuota) || 1;

        // La validación de saldo ocurre dentro del modelo (lanza error si insuficiente)
        const id = await Apuesta.crear(cliente_id, evento_id, montoNum, cuotaNum, parseFloat(cliente.saldo));

        // Descontar saldo y actualizar en tiempo real
        const nuevoSaldo = parseFloat(cliente.saldo) - montoNum;
        await Cliente.actualizarSaldo(cliente_id, nuevoSaldo);

        res.json({ mensaje: 'Apuesta registrada correctamente', id, saldo: nuevoSaldo });
    } catch (error) {
        // Saldo insuficiente u otro error de negocio
        res.status(400).json({ error: error.message });
    }
};

// RU-22: Historial de apuestas del cliente autenticado
exports.historial = async (req, res) => {
    try {
        const cliente_id = req.session.cliente?.id;
        if (!cliente_id) return res.status(401).json({ error: 'No autenticado' });
        const apuestas = await Apuesta.historial(cliente_id);
        res.json(apuestas);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
