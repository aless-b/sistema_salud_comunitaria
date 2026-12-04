-- ============================================================================
-- Esquema completo del Sistema de Salud Comunitaria y Censo Familiar
-- Compatible con MySQL 8+ (InnoDB / utf8mb4)
-- ============================================================================

CREATE TABLE IF NOT EXISTS datos_familiares (
  id INT AUTO_INCREMENT PRIMARY KEY,
  jurisdiccion VARCHAR(150) NULL,
  responsable TEXT NULL,
  estado VARCHAR(100) NULL,
  municipio VARCHAR(150) NULL,
  calle TEXT NULL,
  exterior TEXT NULL,
  manzana TEXT NULL,
  conformacion VARCHAR(100) NULL,
  integrantes INT NULL,
  procedencia VARCHAR(150) NULL,
  religion TEXT NULL,
  ss VARCHAR(100) NULL,
  dinero VARCHAR(100) NULL,
  no_emigrados INT NULL DEFAULT 0,
  lugar_emigrados TEXT NULL,
  motivo TEXT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS hogar (
  id INT AUTO_INCREMENT PRIMARY KEY,
  dormitorios INT NULL,
  habitaciones INT NULL,
  ventanas INT NULL,
  cocina_separada VARCHAR(20) NULL,
  piso VARCHAR(100) NULL,
  pared VARCHAR(100) NULL,
  techo VARCHAR(100) NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS servicios_basicos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  tipo_combustible VARCHAR(100) NULL,
  luz VARCHAR(50) NULL,
  fuente_agua VARCHAR(100) NULL,
  agua_casa VARCHAR(50) NULL,
  agua_consumo VARCHAR(100) NULL,
  manos_comer VARCHAR(50) NULL,
  manos_wc VARCHAR(50) NULL,
  higiene_bucal VARCHAR(50) NULL,
  ducha VARCHAR(50) NULL,
  desecho VARCHAR(100) NULL,
  basura VARCHAR(100) NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS animales_mascotas (
  id INT AUTO_INCREMENT PRIMARY KEY,
  fauna_nociva VARCHAR(150) NULL,
  animales_domesticos VARCHAR(150) NULL,
  animales_vacunados VARCHAR(20) NULL,
  expende_productos VARCHAR(50) NULL,
  permiso_reglamentario VARCHAR(50) NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS mortalidad (
  id_mortalidad INT AUTO_INCREMENT PRIMARY KEY,
  edadFallecido INT NULL,
  sexoFallecido VARCHAR(30) NULL,
  causaFallecido TEXT NULL,
  id INT NOT NULL,
  INDEX idx_mortalidad_familia (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS morbilidad (
  id_morbilidad INT AUTO_INCREMENT PRIMARY KEY,
  edadEnfermo INT NULL,
  sexoEnfermo VARCHAR(30) NULL,
  causaEnfermedad VARCHAR(200) NULL,
  tratamientoEnfermo VARCHAR(200) NULL,
  pobreza VARCHAR(20) NULL,
  vandalismo VARCHAR(20) NULL,
  violencia VARCHAR(20) NULL,
  faltaValores VARCHAR(20) NULL,
  adicciones VARCHAR(20) NULL,
  serviciosPublicos VARCHAR(20) NULL,
  ningunaNecesidad VARCHAR(20) NULL,
  otraNecesidad VARCHAR(200) NULL,
  id INT NOT NULL,
  INDEX idx_morbilidad_familia (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS habitos_alimenticios (
  id_habitos INT AUTO_INCREMENT PRIMARY KEY,
  frutas_verduras VARCHAR(50) NULL,
  cereales VARCHAR(50) NULL,
  leguminosas VARCHAR(50) NULL,
  garrafon VARCHAR(50) NULL,
  comidas DECIMAL(5,2) NULL,
  comer_tele VARCHAR(50) NULL,
  comer_reunion VARCHAR(50) NULL,
  comer_colaciones VARCHAR(50) NULL,
  comida_fuerte VARCHAR(100) NULL,
  id INT NOT NULL,
  INDEX idx_habitos_familia (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS familiares (
  id_familiares INT PRIMARY KEY,
  nombre TEXT NULL,
  edad INT NULL,
  sexo VARCHAR(30) NULL,
  parentesco VARCHAR(100) NULL,
  escolaridad VARCHAR(100) NULL,
  estadoCivil VARCHAR(100) NULL,
  ocupacion TEXT NULL,
  cartillaVacunacion VARCHAR(20) NULL,
  covid1 VARCHAR(20) NULL,
  covid2 VARCHAR(20) NULL,
  otrasVacunas VARCHAR(150) NULL,
  vph VARCHAR(20) NULL,
  cancerMama VARCHAR(20) NULL,
  cancerProstata VARCHAR(20) NULL,
  diabetesMellitus VARCHAR(20) NULL,
  hipertension VARCHAR(20) NULL,
  osteoporosis VARCHAR(20) NULL,
  displipidemia VARCHAR(20) NULL,
  hipotiroidismo VARCHAR(20) NULL,
  agudezaVisual VARCHAR(50) NULL,
  agudezaAuditiva VARCHAR(50) NULL,
  peso DECIMAL(6,2) NULL,
  talla DECIMAL(6,2) NULL,
  imc DECIMAL(6,2) NULL,
  actividadFisica VARCHAR(50) NULL,
  deportePractica VARCHAR(100) NULL,
  alteSalud VARCHAR(100) NULL,
  temporalidad VARCHAR(100) NULL,
  eduSalud VARCHAR(100) NULL,
  fuma VARCHAR(20) NULL,
  alcohol VARCHAR(20) NULL,
  drogas VARCHAR(20) NULL,
  automedica VARCHAR(20) NULL,
  otraAdiccion TEXT NULL,
  nutricion VARCHAR(50) NULL,
  desparasitacion VARCHAR(20) NULL,
  embarazada VARCHAR(20) NULL,
  trimestre VARCHAR(50) NULL,
  tipoEmbarazo VARCHAR(50) NULL,
  controlPrenatal VARCHAR(20) NULL,
  lactancia VARCHAR(20) NULL,
  motivo VARCHAR(150) NULL,
  metodoPlan VARCHAR(100) NULL,
  its VARCHAR(50) NULL,
  accidente VARCHAR(20) NULL,
  lugarAccidente TEXT NULL,
  lugarViolencia TEXT NULL,
  id INT NOT NULL,
  INDEX idx_familiares_familia (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS pediatrico (
  id_pediatrico INT AUTO_INCREMENT PRIMARY KEY,
  bcg VARCHAR(20) NULL,
  hepatitisB VARCHAR(20) NULL,
  hexavalente1 VARCHAR(20) NULL,
  hexavalente2 VARCHAR(20) NULL,
  hexavalente3 VARCHAR(20) NULL,
  hexavalente4 VARCHAR(20) NULL,
  rotavirus1 VARCHAR(20) NULL,
  rotavirus2 VARCHAR(20) NULL,
  neumococo1 VARCHAR(20) NULL,
  neumococo2 VARCHAR(20) NULL,
  neumococo3 VARCHAR(20) NULL,
  influenza1 VARCHAR(20) NULL,
  influenza2 VARCHAR(20) NULL,
  dpt VARCHAR(20) NULL,
  sabin VARCHAR(20) NULL,
  srp1 VARCHAR(20) NULL,
  srp2 VARCHAR(20) NULL,
  id_familiares INT NOT NULL,
  INDEX idx_pediatrico_fam (id_familiares)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS adulto (
  id_adulto INT AUTO_INCREMENT PRIMARY KEY,
  vphVacuna VARCHAR(20) NULL,
  td1 VARCHAR(20) NULL,
  td2 VARCHAR(20) NULL,
  td3 VARCHAR(20) NULL,
  tdRefuerso VARCHAR(20) NULL,
  sararub VARCHAR(20) NULL,
  influAdulto VARCHAR(20) NULL,
  neumoAdulto VARCHAR(20) NULL,
  hepatitisAdulto VARCHAR(20) NULL,
  id_familiares INT NOT NULL,
  INDEX idx_adulto_fam (id_familiares)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(150) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  rol ENUM('alumno', 'profesor', 'admin') NOT NULL DEFAULT 'alumno',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS visitas_seguimiento (
  id INT AUTO_INCREMENT PRIMARY KEY,
  id_familia INT NOT NULL,
  id_usuario INT NULL,
  registrado_por VARCHAR(150) NULL,
  numero_visita INT NOT NULL DEFAULT 1,
  fecha_visita DATE NOT NULL,
  motivo VARCHAR(200) NOT NULL,
  hallazgos TEXT NULL,
  acciones_realizadas TEXT NULL,
  proxima_visita DATE NULL,
  estatus ENUM('Pendiente', 'En seguimiento', 'Cerrado') NOT NULL DEFAULT 'En seguimiento',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_visitas_familia (id_familia),
  INDEX idx_visitas_fecha (fecha_visita)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
