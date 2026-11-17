import React from 'react';
import { ShieldCheck, X, FileText, Lock, Building2, ExternalLink, Printer } from 'lucide-react';

export default function AvisoPrivacidadModal({ isOpen, onClose }) {
  if (!isOpen) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 animate-fade-in">
      <div className="bg-white w-full max-w-3xl rounded-3xl shadow-2xl border border-sky-100 flex flex-col max-h-[90vh] overflow-hidden">
        {/* Cabecera del Modal */}
        <div className="bg-gradient-to-r from-[#1a3b5d] to-[#085a8d] text-white p-6 flex items-start justify-between relative">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center text-[#f0c483] border border-white/20">
              <ShieldCheck className="w-7 h-7" />
            </div>
            <div>
              <span className="text-xs uppercase font-extrabold tracking-widest text-[#f0c483]">
                Marco Legal y Normativo • LFPDPPP / LGPDPPSO
              </span>
              <h2 className="text-xl sm:text-2xl font-bold leading-tight">
                Aviso de Privacidad Integral
              </h2>
              <p className="text-xs text-sky-100 mt-0.5">
                Sistema Integral de Información Epidemiológica y Censo Familiar
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-white/80 hover:text-white hover:bg-white/10 transition"
            title="Cerrar ventana"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Contenido Desplazable del Aviso */}
        <div className="p-6 sm:p-8 overflow-y-auto text-slate-700 text-sm leading-relaxed space-y-6">
          {/* Identidad del Responsable */}
          <section className="space-y-2 border-b border-slate-100 pb-5">
            <div className="flex items-center space-x-2 text-[#1a3b5d] font-bold text-base">
              <Building2 className="w-5 h-5 text-[#74a1a8]" />
              <h3>1. Identidad y Domicilio del Responsable</h3>
            </div>
            <p>
              La <strong>Universidad Autónoma de Aguascalientes (UAA)</strong>, a través del 
              <strong> Centro de Ciencias de la Salud</strong> y el <strong>Departamento de Enfermería y Salud Pública</strong>, 
              con domicilio oficial en Av. Universidad No. 940, Ciudad Universitaria, C.P. 20131, Aguascalientes, Ags., México, 
              es el sujeto obligado y responsable del tratamiento legítimo, controlado e informado de los datos personales y datos 
              personales sensibles que se recaben con motivo del levantamiento del <em>Censo Familiar y Diagnóstico de Salud Comunitaria</em>.
            </p>
          </section>

          {/* Datos Personales Sensibles Recabados */}
          <section className="space-y-2 border-b border-slate-100 pb-5">
            <div className="flex items-center space-x-2 text-[#1a3b5d] font-bold text-base">
              <Lock className="w-5 h-5 text-[#74a1a8]" />
              <h3>2. Datos Personales y Datos Personales Sensibles Recabados</h3>
            </div>
            <p>
              Para cumplir con las finalidades de diagnóstico en salud comunitaria y epidemiología, se recaban las siguientes categorías de datos:
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm text-slate-600">
              <li>
                <strong>Datos de Identificación y Domicilio:</strong> Nombre de integrantes del hogar, relación de parentesco, edad, sexo, escolaridad, domicilio georreferenciado (estado, municipio, vialidad).
              </li>
              <li>
                <strong>Datos de Estado de Salud (Sensibles):</strong> Diagnóstico de enfermedades crónicas (diabetes mellitus, hipertensión arterial, cardiopatías), antecedentes patológicos, somatometría (peso, talla, cálculo de Índice de Masa Corporal - IMC).
              </li>
              <li>
                <strong>Datos de Salud Infantil y Vacunación (Sensibles):</strong> Esquemas universales de vacunación en menores de 0 a 9 años (BCG, Hepatitis B, Hexavalente, Rotavirus, Neumococo, Influenza, SRP) y adultos mayores de 9 años.
              </li>
              <li>
                <strong>Datos de Mortalidad Familiar (Sensibles):</strong> Defunciones ocurridas en el núcleo familiar, edades al fallecer y causas reportadas.
              </li>
              <li>
                <strong>Condiciones Socioeconómicas y Determinantes Sociales (Sensibles):</strong> Percepción de problemáticas comunitarias (pobreza, adicciones, violencia, vandalismo), características de la vivienda y disponibilidad de saneamiento básico (fuente de agua, tipo de combustible, desecho de excretas).
              </li>
            </ul>
          </section>

          {/* Finalidades del Tratamiento */}
          <section className="space-y-2 border-b border-slate-100 pb-5">
            <div className="flex items-center space-x-2 text-[#1a3b5d] font-bold text-base">
              <FileText className="w-5 h-5 text-[#74a1a8]" />
              <h3>3. Finalidades del Tratamiento</h3>
            </div>
            <p className="font-semibold text-slate-800">Finalidades Primarias (necesarias para el servicio y práctica comunitaria):</p>
            <ol className="list-decimal pl-5 space-y-1 text-xs sm:text-sm text-slate-600">
              <li>Formación clínica y comunitaria de los estudiantes de las licenciaturas en Enfermería y Ciencias de la Salud de la UAA.</li>
              <li>Elaboración de diagnósticos de salud familiar y detección de factores de riesgo epidemiológico en comunidades asignadas.</li>
              <li>Planificación y ejecución de programas de prevención, promoción de la salud y canalización institucional de familias vulnerables.</li>
            </ol>
            <p className="font-semibold text-slate-800 pt-2">Finalidades Secundarias (académicas y de investigación):</p>
            <p className="text-xs sm:text-sm text-slate-600">
              Generación de estadísticas epidemiológicas universitarias, investigación en salud pública y mapas geoestadísticos de determinantes de la salud. 
              <strong> En ningún reporte secundario o público se publicarán nombres de personas ni direcciones exactas; toda la información se difunde de manera disociada y agregada (anonimizada).</strong>
            </p>
          </section>

          {/* Fundamento Legal */}
          <section className="space-y-2 border-b border-slate-100 pb-5">
            <div className="flex items-center space-x-2 text-[#1a3b5d] font-bold text-base">
              <ShieldCheck className="w-5 h-5 text-[#74a1a8]" />
              <h3>4. Fundamento Legal del Tratamiento (LFPDPPP y LGPDPPSO)</h3>
            </div>
            <p className="text-xs sm:text-sm text-slate-600">
              El tratamiento y resguardo de sus datos personales y sensibles se fundamenta en los artículos 6° apartado A y 16 segundo párrafo de la Constitución Política de los Estados Unidos Mexicanos; 
              artículos 3 (fracciones VI y X), 8, 9, 12, 13, 14, 15, 16 y 22 al 35 de la <strong>Ley Federal de Protección de Datos Personales en Posesión de los Particulares (LFPDPPP)</strong> y su Reglamento; 
              los artículos 3 fracción X, 16, 17, 18, 21, 26, 27 y 28 de la <strong>Ley General de Protección de Datos Personales en Posesión de Sujetos Obligados (LGPDPPSO)</strong>; 
              la Ley de Protección de Datos Personales en Posesión de los Sujetos Obligados del Estado de Aguascalientes y sus Municipios; y la Norma Oficial Mexicana 
              <strong> NOM-004-SSA3-2012</strong>, del expediente clínico y práctica comunitaria de salud.
            </p>
          </section>

          {/* Medidas de Seguridad y Protección Tecnológica */}
          <section className="space-y-2 border-b border-slate-100 pb-5">
            <div className="flex items-center space-x-2 text-[#1a3b5d] font-bold text-base">
              <Lock className="w-5 h-5 text-[#74a1a8]" />
              <h3>5. Medidas de Seguridad Tecnológica</h3>
            </div>
            <p className="text-xs sm:text-sm text-slate-600">
              La plataforma implementa controles técnicos y administrativos de nivel institucional:
            </p>
            <ul className="list-disc pl-5 space-y-1 text-xs sm:text-sm text-slate-600">
              <li><strong>Control de Acceso basado en Roles (RBAC):</strong> Los alumnos únicamente tienen autorización para la captura de información; los profesores y administradores cuentan con accesos diferenciados para supervisión.</li>
              <li><strong>Encriptación Criptográfica:</strong> Las credenciales se encuentran protegidas mediante funciones hash irreversibles (bcrypt) y la sesión se autentica mediante tokens JWT firmados.</li>
              <li><strong>Trazabilidad y Auditoría:</strong> Registro estricto de marcas de tiempo (timestamp) en la creación de registros y usuarios.</li>
            </ul>
          </section>

          {/* Ejercicio de Derechos ARCO */}
          <section className="space-y-2">
            <div className="flex items-center space-x-2 text-[#1a3b5d] font-bold text-base">
              <ExternalLink className="w-5 h-5 text-[#74a1a8]" />
              <h3>6. Ejercicio de Derechos ARCO (Acceso, Rectificación, Cancelación y Oposición)</h3>
            </div>
            <p className="text-xs sm:text-sm text-slate-600">
              El titular de los datos personales o su representante legal debidamente acreditado podrá ejercer en cualquier momento sus derechos de 
              <strong> Acceso, Rectificación, Cancelación u Oposición (ARCO)</strong>, o revocar su consentimiento, presentando una solicitud formal ante la:
            </p>
            <div className="p-3.5 rounded-2xl bg-sky-50 border border-sky-200 text-xs text-slate-700 space-y-1">
              <p className="font-bold text-[#1a3b5d]">Unidad de Transparencia de la Universidad Autónoma de Aguascalientes</p>
              <p>Edificio 1-B, Ciudad Universitaria, Aguascalientes, Ags.</p>
              <p>Sitio web oficial: <a href="https://www.uaa.mx" target="_blank" rel="noreferrer" className="text-[#085a8d] underline font-semibold">www.uaa.mx/transparencia</a></p>
              <p>Plataforma Nacional de Transparencia: <a href="https://www.plataformadetransparencia.org.mx" target="_blank" rel="noreferrer" className="text-[#085a8d] underline font-semibold">www.plataformadetransparencia.org.mx</a></p>
            </div>
          </section>
        </div>

        {/* Pie del Modal con Acciones */}
        <div className="bg-slate-50 border-t border-sky-100 p-4 px-6 flex flex-col sm:flex-row justify-between items-center gap-3">
          <span className="text-xs text-slate-400 font-medium text-center sm:text-left">
            Última actualización: Noviembre 2026 • Versión Oficial UAA-CCS-ENF
          </span>

          <div className="flex items-center space-x-2 w-full sm:w-auto justify-end">
            <button
              onClick={handlePrint}
              type="button"
              className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-xl bg-white border border-slate-300 text-slate-700 hover:bg-slate-100 transition shadow-sm"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Imprimir</span>
            </button>

            <button
              onClick={onClose}
              type="button"
              className="flex items-center gap-1.5 px-6 py-2 text-xs font-bold rounded-xl bg-[#1a3b5d] hover:bg-[#11263d] text-white transition shadow-sm"
            >
              <span>Entendido y Aceptar</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
