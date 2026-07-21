// RU-16 / RU-21: Pagos — depósitos y retiros
const Pago    = require('../models/Pago');
const Cliente = require('../models/Cliente');

// RU-21: Registrar depósito o retiro del cliente autenticado
exports.registrar = async (req, res) => {
    try {
        const { tipo, monto, metodo_pago } = req.body;
        const cliente_id = req.session.cliente?.id;

        if (!cliente_id) return res.status(401).json({ error: 'No autenticado' });
        if (!tipo || !monto || !metodo_pago) {
            return res.status(400).json({ error: 'Tipo, monto y método de pago son obligatorios' });
        }
        const montoNum = parseFloat(monto);
        if (isNaN(montoNum) || montoNum <= 0) {
            return res.status(400).json({ error: 'El monto debe ser mayor a cero' });
        }

        const cliente = await Cliente.obtener(cliente_id);
        if (!cliente) return res.status(404).json({ error: 'Cliente no encontrado' });

        // RU-21: validar saldo antes del retiro
        if (tipo === 'retiro' && montoNum > parseFloat(cliente.saldo)) {
            return res.status(400).json({ error: 'Saldo insuficiente para realizar el retiro' });
        }

        // Registrar el pago y actualizar el saldo en tiempo real
        await Pago.registrar(cliente_id, tipo, montoNum, metodo_pago);
        const nuevoSaldo = tipo === 'deposito'
            ? parseFloat(cliente.saldo) + montoNum
            : parseFloat(cliente.saldo) - montoNum;
        await Cliente.actualizarSaldo(cliente_id, nuevoSaldo);

        res.json({ mensaje: `${tipo} registrado correctamente`, saldo: nuevoSaldo });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// RU-22: Historial de pagos del cliente autenticado
exports.historialCliente = async (req, res) => {
    try {
        const cliente_id = req.session.cliente?.id;
        if (!cliente_id) return res.status(401).json({ error: 'No autenticado' });
        const pagos = await Pago.historialCliente(cliente_id);
        res.json(pagos);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// RU-16 (admin/empleado): Listar todas las transacciones con filtros
exports.listarAdmin = async (req, res) => {
    try {
        const { tipo = '', estado = '' } = req.query;
        const pagos = await Pago.listarAdmin(tipo, estado);
        res.json(pagos);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
