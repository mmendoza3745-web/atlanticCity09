// ============================================================
// Atlantic City · Setup automático de la base de datos
// Ejecutar: node database/setup.js
// ============================================================
const mysql = require('mysql2/promise');
require('dotenv').config();

async function setup() {
  const conn = await mysql.createConnection({
    host:     process.env.DB_HOST,
    user:     process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    multipleStatements: true
  });

  console.log('✅ Conectado a MySQL 8.0');

  // ── Crear y seleccionar base de datos ──────────────────────
  await conn.query(`
    CREATE DATABASE IF NOT EXISTS atlantic_city
    CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci
  `);
  await conn.query('USE atlantic_city');
  console.log('✅ Base de datos: atlantic_city');

  // ── Tablas ──────────────────────────────────────────────────

  await conn.query(`
    CREATE TABLE IF NOT EXISTS usuarios (
      id             INT AUTO_INCREMENT PRIMARY KEY,
      nombre         VARCHAR(150) NOT NULL,
      email          VARCHAR(100) NOT NULL UNIQUE,
      password       VARCHAR(255) NOT NULL,
      rol            ENUM('administrador','empleado') NOT NULL,
      area           VARCHAR(100) DEFAULT NULL,
      estado         ENUM('activo','inactivo') DEFAULT 'activo',
      fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `);
  console.log('✅ Tabla: usuarios');

  await conn.query(`
    CREATE TABLE IF NOT EXISTS segmentos (
      id             INT AUTO_INCREMENT PRIMARY KEY,
      nombre         VARCHAR(100) NOT NULL,
      descripcion    TEXT,
      fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `);
  console.log('✅ Tabla: segmentos');

  await conn.query(`
    CREATE TABLE IF NOT EXISTS segmento_criterios (
      id          INT AUTO_INCREMENT PRIMARY KEY,
      segmento_id INT NOT NULL,
      tipo        VARCHAR(80) NOT NULL,
      valor       VARCHAR(120) NOT NULL,
      FOREIGN KEY (segmento_id) REFERENCES segmentos(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `);
  console.log('✅ Tabla: segmento_criterios');

  await conn.query(`
    CREATE TABLE IF NOT EXISTS clientes (
      id                  INT AUTO_INCREMENT PRIMARY KEY,
      nombre_completo     VARCHAR(150) NOT NULL,
      documento_identidad VARCHAR(20) NOT NULL UNIQUE,
      fecha_nacimiento    DATE NOT NULL,
      email               VARCHAR(100) NOT NULL UNIQUE,
      password            VARCHAR(255) NOT NULL,
      telefono            VARCHAR(20) DEFAULT NULL,
      direccion           VARCHAR(200) DEFAULT NULL,
      saldo               DECIMAL(10,2) DEFAULT 0.00,
      segmento_id         INT DEFAULT NULL,
      estado              ENUM('activo','bloqueado') DEFAULT 'activo',
      fecha_registro      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (segmento_id) REFERENCES segmentos(id) ON DELETE SET NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `);
  console.log('✅ Tabla: clientes');

  await conn.query(`
    CREATE TABLE IF NOT EXISTS preferencias (
      id         INT AUTO_INCREMENT PRIMARY KEY,
      cliente_id INT NOT NULL,
      valor      VARCHAR(100) NOT NULL,
      FOREIGN KEY (cliente_id) REFERENCES clientes(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `);
  console.log('✅ Tabla: preferencias');

  await conn.query(`
    CREATE TABLE IF NOT EXISTS historial_visitas (
      id               INT AUTO_INCREMENT PRIMARY KEY,
      cliente_id       INT NOT NULL,
      fecha_visita     DATETIME DEFAULT CURRENT_TIMESTAMP,
      duracion_minutos INT DEFAULT NULL,
      actividad        VARCHAR(100) DEFAULT NULL,
      sucursal         VARCHAR(100) DEFAULT 'Sede Central',
      FOREIGN KEY (cliente_id) REFERENCES clientes(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `);
  console.log('✅ Tabla: historial_visitas');

  await conn.query(`
    CREATE TABLE IF NOT EXISTS comunicaciones (
      id          INT AUTO_INCREMENT PRIMARY KEY,
      cliente_id  INT NOT NULL,
      tipo        ENUM('bienvenida','recordatorio','reactivacion','promocion','notificacion') NOT NULL,
      canal       ENUM('Correo','SMS','WhatsApp') NOT NULL,
      contenido   TEXT NOT NULL,
      origen      ENUM('automatica','manual') DEFAULT 'manual',
      fecha_envio TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (cliente_id) REFERENCES clientes(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `);
  console.log('✅ Tabla: comunicaciones');

  await conn.query(`
    CREATE TABLE IF NOT EXISTS automatizaciones (
      id               INT AUTO_INCREMENT PRIMARY KEY,
      nombre           VARCHAR(150) NOT NULL,
      trigger_cond     VARCHAR(150) NOT NULL,
      canal            ENUM('Correo','SMS','WhatsApp') NOT NULL,
      activo           TINYINT(1) DEFAULT 1,
      ultima_ejecucion DATETIME DEFAULT NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `);
  console.log('✅ Tabla: automatizaciones');

  await conn.query(`
    CREATE TABLE IF NOT EXISTS tickets (
      id               INT AUTO_INCREMENT PRIMARY KEY,
      cliente_id       INT NOT NULL,
      asunto           VARCHAR(150) NOT NULL,
      descripcion      TEXT NOT NULL,
      estado           ENUM('pendiente','en_proceso','resuelto','escalado') DEFAULT 'pendiente',
      nivel            INT DEFAULT 1,
      empleado_id      INT DEFAULT NULL,
      fecha_creacion   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      fecha_resolucion DATETIME DEFAULT NULL,
      FOREIGN KEY (cliente_id)  REFERENCES clientes(id)  ON DELETE CASCADE,
      FOREIGN KEY (empleado_id) REFERENCES usuarios(id)  ON DELETE SET NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `);
  console.log('✅ Tabla: tickets');

  await conn.query(`
    CREATE TABLE IF NOT EXISTS promociones (
      id            INT AUTO_INCREMENT PRIMARY KEY,
      nombre        VARCHAR(150) NOT NULL,
      descripcion   TEXT DEFAULT NULL,
      segmento_id   INT DEFAULT NULL,
      fecha_inicio  DATE NOT NULL,
      fecha_fin     DATE NOT NULL,
      condiciones   TEXT DEFAULT NULL,
      restricciones TEXT DEFAULT NULL,
      estado        ENUM('activa','inactiva','vencida') DEFAULT 'activa',
      FOREIGN KEY (segmento_id) REFERENCES segmentos(id) ON DELETE SET NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `);
  console.log('✅ Tabla: promociones');

  await conn.query(`
    CREATE TABLE IF NOT EXISTS pagos (
      id          INT AUTO_INCREMENT PRIMARY KEY,
      cliente_id  INT NOT NULL,
      tipo        ENUM('deposito','retiro') NOT NULL,
      monto       DECIMAL(10,2) NOT NULL,
      metodo_pago VARCHAR(50) NOT NULL,
      estado      ENUM('pendiente','completado','rechazado') DEFAULT 'completado',
      fecha       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (cliente_id) REFERENCES clientes(id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `);
  console.log('✅ Tabla: pagos');

  await conn.query(`
    CREATE TABLE IF NOT EXISTS eventos (
      id           INT AUTO_INCREMENT PRIMARY KEY,
      nombre       VARCHAR(150) NOT NULL,
      tipo         VARCHAR(50) DEFAULT NULL,
      cuota        DECIMAL(6,2) DEFAULT 1.00,
      fecha_evento DATETIME DEFAULT NULL,
      estado       ENUM('habilitado','cerrado','finalizado') DEFAULT 'habilitado'
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `);
  console.log('✅ Tabla: eventos');

  await conn.query(`
    CREATE TABLE IF NOT EXISTS apuestas (
      id            INT AUTO_INCREMENT PRIMARY KEY,
      cliente_id    INT NOT NULL,
      evento_id     INT NOT NULL,
      monto         DECIMAL(10,2) NOT NULL,
      cuota         DECIMAL(6,2) NOT NULL,
      resultado     ENUM('pendiente','ganada','perdida') DEFAULT 'pendiente',
      fecha_apuesta TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (cliente_id) REFERENCES clientes(id),
      FOREIGN KEY (evento_id)  REFERENCES eventos(id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `);
  console.log('✅ Tabla: apuestas');

  // ── Datos semilla ───────────────────────────────────────────
  const bcrypt = require('bcryptjs');
  const passAdmin    = await bcrypt.hash('admin123',    10);
  const passEmpleado = await bcrypt.hash('empleado123', 10);
  const passCliente  = await bcrypt.hash('cliente123',  10);

  // Usuarios (solo si no existen)
  const [usrExist] = await conn.query('SELECT COUNT(*) AS n FROM usuarios');
  if (usrExist[0].n === 0) {
    await conn.query(`
      INSERT INTO usuarios (nombre, email, password, rol, area) VALUES
      ('Ana Beltrán',   'admin@atlanticcity.com',    ?, 'administrador', NULL),
      ('Jorge Ramos',   'empleado@atlanticcity.com', ?, 'empleado', 'Servicio al Cliente'),
      ('Lucía Fiestas', 'lucia@atlanticcity.com',    ?, 'empleado', 'Marketing')
    `, [passAdmin, passEmpleado, passEmpleado]);
    console.log('✅ Datos semilla: usuarios');
  }

  // Segmentos
  const [segExist] = await conn.query('SELECT COUNT(*) AS n FROM segmentos');
  if (segExist[0].n === 0) {
    await conn.query(`
      INSERT INTO segmentos (nombre, descripcion) VALUES
      ('Alto valor',        'Clientes con gasto acumulado mayor a S/ 5,000'),
      ('Jugador frecuente', 'Clientes con 3 o más visitas por semana'),
      ('Nuevo cliente',     'Clientes con menos de 30 días de antigüedad'),
      ('En riesgo de fuga', 'Sin visitas en los últimos 45 días y gasto menor a S/ 200')
    `);
    await conn.query(`
      INSERT INTO segmento_criterios (segmento_id, tipo, valor) VALUES
      (1,'Gasto acumulado','> S/ 5,000'),
      (1,'Frecuencia de visitas','semanal'),
      (2,'Frecuencia de visitas','3+/semana'),
      (3,'Antigüedad','< 30 días'),
      (4,'Última visita','> 45 días'),
      (4,'Gasto acumulado','< S/ 200')
    `);
    console.log('✅ Datos semilla: segmentos');
  }

  // Clientes
  const [cliExist] = await conn.query('SELECT COUNT(*) AS n FROM clientes');
  if (cliExist[0].n === 0) {
    await conn.query(`
      INSERT INTO clientes
        (nombre_completo, documento_identidad, fecha_nacimiento, email, password, telefono, saldo, segmento_id, estado)
      VALUES
        ('Marcelo Vidal', '45778812','1990-03-15','marcelo@atlanticcity.com', ?,  '999111222', 3240.00, 1, 'activo'),
        ('Camila Osorio', '71034489','1995-07-22','camila@atlanticcity.com',  ?,  '999333444',  860.50, 2, 'activo'),
        ('Diego Farfán',  '40912233','1988-11-08','diego@atlanticcity.com',   ?,  '999555666',   40.00, 4, 'activo'),
        ('Valeria Ríos',  '73390214','1998-02-14','valeria@atlanticcity.com', ?,  '999777888',  500.00, 3, 'activo'),
        ('Hugo Salcedo',  '42219087','1982-09-30','hugo@atlanticcity.com',    ?,  '999999000', 9120.00, 1, 'bloqueado')
    `, [passCliente, passCliente, passCliente, passCliente, passCliente]);

    await conn.query(`
      INSERT INTO preferencias (cliente_id, valor) VALUES
      (1,'WhatsApp'),(1,'Ruleta'),(1,'Sin correo promocional'),
      (2,'Correo'),(2,'Póker'),(3,'SMS'),
      (4,'Correo'),(4,'Tragamonedas'),(5,'WhatsApp'),(5,'Blackjack')
    `);
    await conn.query(`
      INSERT INTO historial_visitas (cliente_id, fecha_visita, duracion_minutos, actividad, sucursal) VALUES
      (1,'2026-07-12 20:00:00',120,'Ruleta','Sede Central'),
      (1,'2026-07-02 21:00:00', 90,'Blackjack','Sede Norte'),
      (2,'2026-07-16 19:30:00',180,'Póker','Sede Central'),
      (3,'2026-06-02 18:00:00', 45,'Tragamonedas','Sede Central')
    `);
    console.log('✅ Datos semilla: clientes');
  }

  // Automatizaciones
  const [autExist] = await conn.query('SELECT COUNT(*) AS n FROM automatizaciones');
  if (autExist[0].n === 0) {
    await conn.query(`
      INSERT INTO automatizaciones (nombre, trigger_cond, canal, activo, ultima_ejecucion) VALUES
      ('Bienvenida a nuevos clientes','Alta de cuenta','Correo',1,'2026-07-18 09:12:00'),
      ('Recordatorio de inactividad','Sin visitas > 30 días','SMS',1,'2026-07-17 06:00:00'),
      ('Reactivación de clientes','Segmento: En riesgo de fuga','WhatsApp',0,'2026-07-02 06:00:00')
    `);
    console.log('✅ Datos semilla: automatizaciones');
  }

  // Tickets
  const [tkExist] = await conn.query('SELECT COUNT(*) AS n FROM tickets');
  if (tkExist[0].n === 0) {
    await conn.query(`
      INSERT INTO tickets (cliente_id, asunto, descripcion, estado, nivel, empleado_id) VALUES
      (2,'Consulta sobre retiro de fondos','No puedo retirar mi saldo desde ayer','resuelto',1,2),
      (3,'Promoción no aplicada','No se aplicó el bono prometido','en_proceso',1,2),
      (5,'Cuenta bloqueada sin previo aviso','Me bloquearon la cuenta sin explicación','escalado',2,NULL),
      (1,'Error al registrar método de pago','La tarjeta no se registra correctamente','pendiente',1,NULL)
    `);
    console.log('✅ Datos semilla: tickets');
  }

  // Promociones
  const [pmExist] = await conn.query('SELECT COUNT(*) AS n FROM promociones');
  if (pmExist[0].n === 0) {
    await conn.query(`
      INSERT INTO promociones (nombre, descripcion, segmento_id, fecha_inicio, fecha_fin, condiciones, restricciones, estado) VALUES
      ('Bono de bienvenida','50% en el primer depósito',3,'2026-06-01','2026-12-31','Depósito mínimo S/ 50','Una vez por cliente','activa'),
      ('20% extra en depósitos','20% adicional en cada depósito',NULL,'2026-07-01','2026-07-31','Depósito mínimo S/ 100','Máximo S/ 500 de bono','activa'),
      ('Vuelve a jugar','Bono de reactivación',4,'2026-05-01','2026-06-30','Sin mínimo','Clientes inactivos >45 días','vencida')
    `);
    console.log('✅ Datos semilla: promociones');
  }

  // Eventos
  const [evExist] = await conn.query('SELECT COUNT(*) AS n FROM eventos');
  if (evExist[0].n === 0) {
    await conn.query(`
      INSERT INTO eventos (nombre, tipo, cuota, fecha_evento, estado) VALUES
      ('Ruleta Europea','Mesa en vivo',35.00,NULL,'habilitado'),
      ('Blackjack Clásico','Mesa en vivo',2.00,NULL,'habilitado'),
      ('Póker Texas Hold''em — Torneo','Torneo',3.50,'2026-08-01 20:00:00','cerrado'),
      ('Tragamonedas Golden Reel','Máquina',12.00,NULL,'habilitado')
    `);
    console.log('✅ Datos semilla: eventos');
  }

  // Pagos y apuestas
  const [pgExist] = await conn.query('SELECT COUNT(*) AS n FROM pagos');
  if (pgExist[0].n === 0) {
    await conn.query(`
      INSERT INTO pagos (cliente_id, tipo, monto, metodo_pago, estado, fecha) VALUES
      (1,'deposito',500.00,'Tarjeta','completado','2026-07-17 10:00:00'),
      (2,'retiro',120.00,'Transferencia','completado','2026-07-17 11:00:00'),
      (3,'retiro',40.00,'Transferencia','pendiente','2026-07-18 09:00:00'),
      (4,'deposito',500.00,'Billetera digital','rechazado','2026-07-18 10:00:00')
    `);
    await conn.query(`
      INSERT INTO apuestas (cliente_id, evento_id, monto, cuota, resultado, fecha_apuesta) VALUES
      (1,1,50.00,35.00,'ganada','2026-07-10 20:30:00'),
      (1,2,30.00,2.00,'perdida','2026-07-05 19:00:00'),
      (2,2,120.00,2.00,'pendiente','2026-07-17 20:00:00')
    `);
    console.log('✅ Datos semilla: pagos y apuestas');
  }

  // Comunicaciones
  const [cmExist] = await conn.query('SELECT COUNT(*) AS n FROM comunicaciones');
  if (cmExist[0].n === 0) {
    await conn.query(`
      INSERT INTO comunicaciones (cliente_id, tipo, canal, contenido, origen, fecha_envio) VALUES
      (1,'promocion','WhatsApp','20% extra en tu próximo depósito','automatica','2026-07-15 09:00:00'),
      (2,'notificacion','Correo','Ticket fue resuelto','manual','2026-07-14 10:30:00'),
      (4,'bienvenida','Correo','Bienvenida a Atlantic City','automatica','2026-07-14 08:00:00'),
      (3,'recordatorio','SMS','Te extrañamos, vuelve a jugar','automatica','2026-07-10 11:00:00')
    `);
    console.log('✅ Datos semilla: comunicaciones');
  }

  await conn.end();
  console.log('\n🎰 Setup completado. Ya podés ejecutar: npm start');
}

setup().catch(e => {
  console.error('\n❌ Error durante el setup:', e.message);
  process.exit(1);
});
