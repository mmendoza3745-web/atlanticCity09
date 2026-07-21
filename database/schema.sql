-- ============================================================
-- Atlantic City · Esquema completo de base de datos
-- Cubre los 23 requerimientos de usuario (RU-01 a RU-23)
-- ============================================================

CREATE DATABASE IF NOT EXISTS atlantic_city CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE atlantic_city;

-- ============================================================
-- RU-02: Usuarios internos (Administrador / Empleado)
-- ============================================================
CREATE TABLE IF NOT EXISTS usuarios (
    id            INT AUTO_INCREMENT PRIMARY KEY,
    nombre        VARCHAR(150) NOT NULL,
    email         VARCHAR(100) UNIQUE NOT NULL,
    password      VARCHAR(255) NOT NULL,
    rol           ENUM('administrador','empleado') NOT NULL,
    area          VARCHAR(100) DEFAULT NULL,
    estado        ENUM('activo','inactivo') DEFAULT 'activo',
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- RU-11 / RU-17: Segmentos (simples y personalizados)
-- ============================================================
CREATE TABLE IF NOT EXISTS segmentos (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    nombre      VARCHAR(100) NOT NULL,
    descripcion TEXT,
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Criterios de un segmento (relación 1-N para soportar multi-criterio RU-17)
CREATE TABLE IF NOT EXISTS segmento_criterios (
    id           INT AUTO_INCREMENT PRIMARY KEY,
    segmento_id  INT NOT NULL,
    tipo         VARCHAR(80) NOT NULL,   -- ej. 'Frecuencia de visitas'
    valor        VARCHAR(120) NOT NULL,  -- ej. '3+/semana'
    FOREIGN KEY (segmento_id) REFERENCES segmentos(id) ON DELETE CASCADE
);

-- ============================================================
-- RU-03 / RU-19: Clientes
-- ============================================================
CREATE TABLE IF NOT EXISTS clientes (
    id                  INT AUTO_INCREMENT PRIMARY KEY,
    nombre_completo     VARCHAR(150) NOT NULL,
    documento_identidad VARCHAR(20) UNIQUE NOT NULL,
    fecha_nacimiento    DATE NOT NULL,
    email               VARCHAR(100) UNIQUE NOT NULL,
    password            VARCHAR(255) NOT NULL,
    telefono            VARCHAR(20) DEFAULT NULL,
    direccion           VARCHAR(200) DEFAULT NULL,
    saldo               DECIMAL(10,2) DEFAULT 0.00,
    segmento_id         INT DEFAULT NULL,
    estado              ENUM('activo','bloqueado') DEFAULT 'activo',
    fecha_registro      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (segmento_id) REFERENCES segmentos(id) ON DELETE SET NULL
);

-- RU-03: Preferencias promocionales del cliente
CREATE TABLE IF NOT EXISTS preferencias (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    cliente_id  INT NOT NULL,
    valor       VARCHAR(100) NOT NULL,   -- ej. 'WhatsApp', 'Ruleta', 'Sin correo'
    FOREIGN KEY (cliente_id) REFERENCES clientes(id) ON DELETE CASCADE
);

-- RU-03: Historial de visitas
CREATE TABLE IF NOT EXISTS historial_visitas (
    id                INT AUTO_INCREMENT PRIMARY KEY,
    cliente_id        INT NOT NULL,
    fecha_visita      DATETIME DEFAULT CURRENT_TIMESTAMP,
    duracion_minutos  INT DEFAULT NULL,
    actividad         VARCHAR(100) DEFAULT NULL,
    sucursal          VARCHAR(100) DEFAULT 'Sede Central',
    FOREIGN KEY (cliente_id) REFERENCES clientes(id) ON DELETE CASCADE
);

-- ============================================================
-- RU-06 / RU-09: Comunicaciones y automatizaciones
-- ============================================================
CREATE TABLE IF NOT EXISTS comunicaciones (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    cliente_id  INT NOT NULL,
    tipo        ENUM('bienvenida','recordatorio','reactivacion','promocion','notificacion') NOT NULL,
    canal       ENUM('Correo','SMS','WhatsApp') NOT NULL,
    contenido   TEXT NOT NULL,
    origen      ENUM('automatica','manual') DEFAULT 'manual',
    fecha_envio TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (cliente_id) REFERENCES clientes(id) ON DELETE CASCADE
);

-- RU-09: Reglas de automatización
CREATE TABLE IF NOT EXISTS automatizaciones (
    id           INT AUTO_INCREMENT PRIMARY KEY,
    nombre       VARCHAR(150) NOT NULL,
    trigger_cond VARCHAR(150) NOT NULL,   -- condición de disparo
    canal        ENUM('Correo','SMS','WhatsApp') NOT NULL,
    activo       TINYINT(1) DEFAULT 1,
    ultima_ejecucion DATETIME DEFAULT NULL
);

-- ============================================================
-- RU-07 / RU-10 / RU-23: Tickets / quejas
-- ============================================================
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
);

-- ============================================================
-- RU-12 / RU-13 / RU-18: Promociones
-- ============================================================
CREATE TABLE IF NOT EXISTS promociones (
    id           INT AUTO_INCREMENT PRIMARY KEY,
    nombre       VARCHAR(150) NOT NULL,
    descripcion  TEXT DEFAULT NULL,
    segmento_id  INT DEFAULT NULL,
    fecha_inicio DATE NOT NULL,
    fecha_fin    DATE NOT NULL,
    condiciones  TEXT DEFAULT NULL,
    restricciones TEXT DEFAULT NULL,
    estado       ENUM('activa','inactiva','vencida') DEFAULT 'activa',
    FOREIGN KEY (segmento_id) REFERENCES segmentos(id) ON DELETE SET NULL
);

-- ============================================================
-- RU-16 / RU-21: Pagos (depósitos y retiros)
-- ============================================================
CREATE TABLE IF NOT EXISTS pagos (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    cliente_id  INT NOT NULL,
    tipo        ENUM('deposito','retiro') NOT NULL,
    monto       DECIMAL(10,2) NOT NULL,
    metodo_pago VARCHAR(50) NOT NULL,
    estado      ENUM('pendiente','completado','rechazado') DEFAULT 'completado',
    fecha       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (cliente_id) REFERENCES clientes(id)
);

-- ============================================================
-- RU-20: Eventos para apuestas
-- ============================================================
CREATE TABLE IF NOT EXISTS eventos (
    id           INT AUTO_INCREMENT PRIMARY KEY,
    nombre       VARCHAR(150) NOT NULL,
    tipo         VARCHAR(50) DEFAULT NULL,
    cuota        DECIMAL(6,2) DEFAULT 1.00,
    fecha_evento DATETIME DEFAULT NULL,
    estado       ENUM('habilitado','cerrado','finalizado') DEFAULT 'habilitado'
);

-- ============================================================
-- RU-20 / RU-22: Apuestas
-- ============================================================
CREATE TABLE IF NOT EXISTS apuestas (
    id             INT AUTO_INCREMENT PRIMARY KEY,
    cliente_id     INT NOT NULL,
    evento_id      INT NOT NULL,
    monto          DECIMAL(10,2) NOT NULL,
    cuota          DECIMAL(6,2) NOT NULL,
    resultado      ENUM('pendiente','ganada','perdida') DEFAULT 'pendiente',
    fecha_apuesta  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (cliente_id) REFERENCES clientes(id),
    FOREIGN KEY (evento_id)  REFERENCES eventos(id)
);

-- ============================================================
-- DATOS SEMILLA
-- ============================================================

-- Contraseñas: admin123 / empleado123 / cliente123
INSERT INTO usuarios (nombre, email, password, rol, area) VALUES
('Ana Beltrán',   'admin@atlanticcity.com',    '$2b$10$z8MmXfs0HB2qdUS2UXPUauSnMIUWa7w69uaucf3J/ULtQ5rHuakU.', 'administrador', NULL),
('Jorge Ramos',   'empleado@atlanticcity.com', '$2b$10$MKEnLNhh9srTh2ND0cqTbOcXP0DMecDoIsIesvAM4lJYOQ39NjPHC', 'empleado', 'Servicio al Cliente'),
('Lucía Fiestas', 'lucia@atlanticcity.com',    '$2b$10$MKEnLNhh9srTh2ND0cqTbOcXP0DMecDoIsIesvAM4lJYOQ39NjPHC', 'empleado', 'Marketing');

-- Segmentos base (RU-11)
INSERT INTO segmentos (nombre, descripcion) VALUES
('Alto valor',        'Clientes con gasto acumulado mayor a S/ 5,000'),
('Jugador frecuente', 'Clientes con 3 o más visitas por semana'),
('Nuevo cliente',     'Clientes con menos de 30 días de antigüedad'),
('En riesgo de fuga', 'Sin visitas en los últimos 45 días y gasto menor a S/ 200');

-- Criterios de cada segmento
INSERT INTO segmento_criterios (segmento_id, tipo, valor) VALUES
(1, 'Gasto acumulado',      '> S/ 5,000'),
(1, 'Frecuencia de visitas','semanal'),
(2, 'Frecuencia de visitas','3+/semana'),
(3, 'Antigüedad',           '< 30 días'),
(4, 'Última visita',        '> 45 días'),
(4, 'Gasto acumulado',      '< S/ 200');

-- Clientes (RU-19)
INSERT INTO clientes (nombre_completo, documento_identidad, fecha_nacimiento, email, password, telefono, saldo, segmento_id, estado) VALUES
('Marcelo Vidal',  '45778812', '1990-03-15', 'marcelo@atlanticcity.com', '$2b$10$dOAeyp04luq6DREOTYdWlO/ofI049Udbt6RGmCr776JWG.Hv3.GHy', '999111222', 3240.00, 1, 'activo'),
('Camila Osorio',  '71034489', '1995-07-22', 'camila@atlanticcity.com',  '$2b$10$dOAeyp04luq6DREOTYdWlO/ofI049Udbt6RGmCr776JWG.Hv3.GHy', '999333444', 860.50,  2, 'activo'),
('Diego Farfán',   '40912233', '1988-11-08', 'diego@atlanticcity.com',   '$2b$10$dOAeyp04luq6DREOTYdWlO/ofI049Udbt6RGmCr776JWG.Hv3.GHy', '999555666', 40.00,   4, 'activo'),
('Valeria Ríos',   '73390214', '1998-02-14', 'valeria@atlanticcity.com', '$2b$10$dOAeyp04luq6DREOTYdWlO/ofI049Udbt6RGmCr776JWG.Hv3.GHy', '999777888', 500.00,  3, 'activo'),
('Hugo Salcedo',   '42219087', '1982-09-30', 'hugo@atlanticcity.com',    '$2b$10$dOAeyp04luq6DREOTYdWlO/ofI049Udbt6RGmCr776JWG.Hv3.GHy', '999999000', 9120.00, 1, 'bloqueado');

-- Preferencias
INSERT INTO preferencias (cliente_id, valor) VALUES
(1,'WhatsApp'),(1,'Ruleta'),(1,'Sin correo promocional'),
(2,'Correo'),(2,'Póker'),
(3,'SMS'),
(4,'Correo'),(4,'Tragamonedas'),
(5,'WhatsApp'),(5,'Blackjack');

-- Historial de visitas
INSERT INTO historial_visitas (cliente_id, fecha_visita, duracion_minutos, actividad, sucursal) VALUES
(1,'2026-07-12 20:00:00',120,'Ruleta','Sede Central'),
(1,'2026-07-02 21:00:00',90, 'Blackjack','Sede Norte'),
(2,'2026-07-16 19:30:00',180,'Póker','Sede Central'),
(2,'2026-07-10 20:00:00',60, 'Tragamonedas','Sede Central'),
(3,'2026-06-02 18:00:00',45, 'Tragamonedas','Sede Central');

-- Comunicaciones (RU-06)
INSERT INTO comunicaciones (cliente_id, tipo, canal, contenido, origen, fecha_envio) VALUES
(1,'promocion',   'WhatsApp','20% extra en tu próximo depósito','automatica','2026-07-15 09:00:00'),
(2,'notificacion','Correo',  'Ticket #TK-0231 fue resuelto',   'manual',    '2026-07-14 10:30:00'),
(4,'bienvenida',  'Correo',  'Bienvenida a Atlantic City',     'automatica','2026-07-14 08:00:00'),
(3,'recordatorio','SMS',     'Te extrañamos, vuelve a jugar',  'automatica','2026-07-10 11:00:00');

-- Automatizaciones (RU-09)
INSERT INTO automatizaciones (nombre, trigger_cond, canal, activo, ultima_ejecucion) VALUES
('Bienvenida a nuevos clientes',   'Alta de cuenta',           'Correo',   1, '2026-07-18 09:12:00'),
('Recordatorio de inactividad',    'Sin visitas > 30 días',    'SMS',      1, '2026-07-17 06:00:00'),
('Reactivación de clientes',       'Segmento: En riesgo de fuga','WhatsApp',0, '2026-07-02 06:00:00');

-- Tickets (RU-07)
INSERT INTO tickets (cliente_id, asunto, descripcion, estado, nivel, empleado_id) VALUES
(2,'Consulta sobre retiro de fondos','No puedo retirar mi saldo desde ayer','resuelto',  1,2),
(3,'Promoción no aplicada',          'No se aplicó el bono prometido',       'en_proceso',1,2),
(5,'Cuenta bloqueada sin previo aviso','Me bloquearon la cuenta sin explicación','escalado',2,NULL),
(1,'Error al registrar método de pago','La tarjeta no se registra correctamente','pendiente',1,NULL);

-- Promociones (RU-12 / RU-13)
INSERT INTO promociones (nombre, descripcion, segmento_id, fecha_inicio, fecha_fin, condiciones, restricciones, estado) VALUES
('Bono de bienvenida',      'Bono del 50% en el primer depósito', 3,'2026-06-01','2026-12-31','Depósito mínimo S/ 50','Una vez por cliente','activa'),
('20% extra en depósitos',  'Incremento del 20% en cada depósito',NULL,'2026-07-01','2026-07-31','Depósito mínimo S/ 100','Máximo S/ 500 de bono','activa'),
('Vuelve a jugar',          'Bono de reactivación',               4,'2026-05-01','2026-06-30','Sin mínimo','Clientes inactivos >45 días','vencida');

-- Eventos (RU-20)
INSERT INTO eventos (nombre, tipo, cuota, fecha_evento, estado) VALUES
('Ruleta Europea',              'Mesa en vivo', 35.00, NULL,                  'habilitado'),
('Blackjack Clásico',           'Mesa en vivo',  2.00, NULL,                  'habilitado'),
('Póker Texas Hold\'em — Torneo','Torneo',        3.50, '2026-08-01 20:00:00', 'cerrado'),
('Tragamonedas Golden Reel',    'Máquina',       12.00, NULL,                  'habilitado');

-- Pagos (RU-16 / RU-21)
INSERT INTO pagos (cliente_id, tipo, monto, metodo_pago, estado, fecha) VALUES
(1,'deposito',500.00,'Tarjeta',        'completado','2026-07-17 10:00:00'),
(2,'retiro',  120.00,'Transferencia',  'completado','2026-07-17 11:00:00'),
(3,'retiro',   40.00,'Transferencia',  'pendiente', '2026-07-18 09:00:00'),
(4,'deposito',500.00,'Billetera digital','rechazado','2026-07-18 10:00:00');

-- Apuestas (RU-20 / RU-22)
INSERT INTO apuestas (cliente_id, evento_id, monto, cuota, resultado, fecha_apuesta) VALUES
(1,1, 50.00,35.00,'ganada', '2026-07-10 20:30:00'),
(1,2, 30.00, 2.00,'perdida','2026-07-05 19:00:00'),
(2,2,120.00, 2.00,'pendiente','2026-07-17 20:00:00');
