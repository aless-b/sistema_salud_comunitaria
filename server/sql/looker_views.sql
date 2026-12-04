-- ============================================================================
-- Vistas SQL Anonimizadas para Tablero en la Nube (Looker Studio / Power BI)
-- Cumplimiento LFPDPPP: excluyen nombres, responsables, domicilios y campos
-- cifrados. Solo exponen métricas agregadas y disociadas.
-- ============================================================================

-- 1. Indicadores generales por entidad federativa
CREATE OR REPLACE VIEW vw_bi_indicadores_estado AS
SELECT
  df.estado,
  COUNT(DISTINCT df.id) AS total_familias,
  ROUND(AVG(df.integrantes), 2) AS promedio_integrantes,
  ROUND(AVG(f.imc), 2) AS imc_promedio,
  ROUND(AVG(ha.comidas), 2) AS promedio_comidas_dia,
  COUNT(DISTINCT m.id) AS familias_con_mortalidad,
  COUNT(DISTINCT v.id) AS total_visitas_control
FROM datos_familiares df
LEFT JOIN familiares f ON f.id = df.id
LEFT JOIN habitos_alimenticios ha ON ha.id = df.id
LEFT JOIN mortalidad m ON m.id = df.id
LEFT JOIN visitas_seguimiento v ON v.id_familia = df.id
GROUP BY df.estado;

-- 2. Resumen de cobertura de vacunación (Adultos, Pediatría y Mascotas)
CREATE OR REPLACE VIEW vw_bi_vacunacion_resumen AS
SELECT
  'Adultos (>9 años)' AS grupo,
  COUNT(CASE
    WHEN f.covid1 = 'Sí' AND a.hepatitisAdulto = 'Sí' AND f.covid2 = 'Sí'
     AND a.td1 = 'Sí' AND a.td2 = 'Sí' AND a.td3 = 'Sí'
     AND a.tdRefuerso = 'Sí' AND a.influAdulto = 'Sí' AND a.vphVacuna = 'Sí'
    THEN 1 END) AS esquema_completo,
  COUNT(*) AS total_evaluados
FROM adulto a
JOIN familiares f ON f.id_familiares = a.id_familiares
UNION ALL
SELECT
  'Pediátrico (0-9 años)' AS grupo,
  COUNT(CASE WHEN p.bcg = 'Sí' AND p.hepatitisB = 'Sí' AND p.hexavalente1 = 'Sí'
              AND p.hexavalente2 = 'Sí' AND p.hexavalente3 = 'Sí' AND p.hexavalente4 = 'Sí'
              AND p.rotavirus1 = 'Sí' AND p.rotavirus2 = 'Sí'
              AND p.neumococo1 = 'Sí' AND p.neumococo2 = 'Sí' AND p.neumococo3 = 'Sí'
              AND p.influenza1 = 'Sí' AND p.influenza2 = 'Sí'
              AND p.dpt = 'Sí' AND p.sabin = 'Sí' AND p.srp1 = 'Sí' AND p.srp2 = 'Sí'
        THEN 1 END) AS esquema_completo,
  COUNT(*) AS total_evaluados
FROM pediatrico p
UNION ALL
SELECT
  'Animales Domésticos' AS grupo,
  SUM(CASE WHEN UPPER(am.animales_vacunados) = 'SI' OR am.animales_vacunados = 'Sí' THEN 1 ELSE 0 END) AS esquema_completo,
  COUNT(*) AS total_evaluados
FROM animales_mascotas am;

-- 3. Morbilidad crónica por grupo etario y sexo (sin datos nominales)
CREATE OR REPLACE VIEW vw_bi_morbilidad_grupo AS
SELECT
  df.estado,
  f.sexo,
  CASE
    WHEN f.edad BETWEEN 0 AND 9 THEN '0-9 años'
    WHEN f.edad BETWEEN 10 AND 18 THEN '10-18 años'
    WHEN f.edad BETWEEN 19 AND 40 THEN '19-40 años'
    WHEN f.edad BETWEEN 41 AND 60 THEN '41-60 años'
    ELSE '60+ años'
  END AS grupo_edad,
  COUNT(*) AS total_personas,
  SUM(CASE WHEN f.diabetesMellitus = 'Sí' THEN 1 ELSE 0 END) AS casos_diabetes,
  SUM(CASE WHEN f.hipertension = 'Sí' THEN 1 ELSE 0 END) AS casos_hipertension,
  SUM(CASE WHEN f.cancerMama = 'Sí' THEN 1 ELSE 0 END) AS casos_cancer_mama,
  SUM(CASE WHEN f.cancerProstata = 'Sí' THEN 1 ELSE 0 END) AS casos_cancer_prostata
FROM familiares f
JOIN datos_familiares df ON df.id = f.id
GROUP BY df.estado, f.sexo, grupo_edad;

-- 4. Saneamiento básico y determinantes sociales (pobreza)
CREATE OR REPLACE VIEW vw_bi_servicios_pobreza AS
SELECT
  df.estado,
  sb.fuente_agua AS fuente_agua,
  sb.tipo_combustible AS tipo_combustible,
  sb.desecho AS manejo_desechos,
  COUNT(sb.id) AS total_hogares,
  SUM(CASE WHEN mb.pobreza = 'Sí' THEN 1 ELSE 0 END) AS casos_pobreza
FROM servicios_basicos sb
JOIN datos_familiares df ON df.id = sb.id
LEFT JOIN morbilidad mb ON mb.id = sb.id
GROUP BY df.estado, sb.fuente_agua, sb.tipo_combustible, sb.desecho;

-- 5. Seguimiento de visitas de control (sin hallazgos ni acciones clínicas)
CREATE OR REPLACE VIEW vw_bi_seguimiento_visitas AS
SELECT
  df.estado,
  v.motivo,
  v.estatus,
  DATE_FORMAT(v.fecha_visita, '%Y-%m') AS mes_visita,
  COUNT(*) AS total_visitas
FROM visitas_seguimiento v
JOIN datos_familiares df ON df.id = v.id_familia
GROUP BY df.estado, v.motivo, v.estatus, mes_visita;

-- ============================================================================
-- Usuario MySQL de mínimo privilegio para Looker Studio / Power BI:
-- Solo puede leer las 5 vistas anonimizadas (sin acceso a tablas ni a usuarios).
-- ============================================================================
-- CREATE USER 'bi_reader'@'%' IDENTIFIED BY 'CAMBIAR_CLAVE_SEGURA';
-- GRANT SELECT ON comunidad.vw_bi_indicadores_estado TO 'bi_reader'@'%';
-- GRANT SELECT ON comunidad.vw_bi_vacunacion_resumen TO 'bi_reader'@'%';
-- GRANT SELECT ON comunidad.vw_bi_morbilidad_grupo TO 'bi_reader'@'%';
-- GRANT SELECT ON comunidad.vw_bi_servicios_pobreza TO 'bi_reader'@'%';
-- GRANT SELECT ON comunidad.vw_bi_seguimiento_visitas TO 'bi_reader'@'%';
-- FLUSH PRIVILEGES;
