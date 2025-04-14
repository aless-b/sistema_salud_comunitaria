const estadosYmunicipios = {
    "Aguascalientes": ["Aguascalientes", "Asientos", "Calvillo", "Cosío", "Jesús María", "Pabellón de Arteaga", "Rincón de Romos", "San José de Gracia", "Tepezalá", "El Llano", "San Francisco de los Romo"],
    "Baja California": ["Ensenada", "Mexicali", "Tecate", "Tijuana", "Playas de Rosarito"],
    "Baja California Sur": ["Comondu","La Paz","Loreto","Los Cabos","Mulege"],
    "Campeche": ["Calakmul","Calkini","Campeche","Candelaria","Carmen","Champoton","Escarcega","Hecelchakan","Hopelchen","Palizada","Tenabo"],
    "Colima": ["Armeria","Colima","Comala","Coquimatlan","Cuauhtemoc","Ixtlahuacan","Manzanillo","Minatitlan","Tecoman","Villa de Alvarez"],
    "Quintana Roo": ["Bacalar","Benito Juarez","Cozumel","Felipe Carrillo Puerto","Isla Mujeres","Jose Maria Morelos","Lazaro Cardenas","Othon P. Blanco","Puerto Morelos","Solidaridad","Tulum"]
};

const paises = {
    "Estados Unidos": [],
    "Canadá": [],
    "Brasil": [],
    "Alemania": [],
    "NO APLICA": []
};

// Obtener referencias a los selects en el HTML
const estadoSelect = document.getElementById('estado');
const municipioSelect = document.getElementById('municipio');
const procedenciaSelect = document.getElementById('procedencia');
const emigradosSelect = document.getElementById('lugar_emigrados');

window.onload = function() {
    // Cargar los estados en los selects
    for (let estado in estadosYmunicipios) {
        let option = document.createElement('option');
        option.value = estado;
        option.text = estado;
        estadoSelect.add(option); // Agregamos el estado al select de estados

        // Crear una nueva opción para el procedenciaSelect
        let optionProcedencia = document.createElement('option');
        optionProcedencia.value = estado;
        optionProcedencia.text = estado;
        procedenciaSelect.add(optionProcedencia);
    }

    // Cargar los países en el select de país
    for (let pais in paises) {
        let option = document.createElement('option');
        option.value = pais;
        option.text = pais;
        emigradosSelect.add(option); // Agregamos los países al select de emigrados
    }
};

// Manejador de eventos para cambiar el municipio según el estado seleccionado
estadoSelect.addEventListener('change', function() {
    // Reiniciar el select de municipios
    municipioSelect.innerHTML = '<option value="">(seleccione uno)</option>';
    let municipios = estadosYmunicipios[this.value]; // Obtener los municipios del estado seleccionado
    if (municipios) {
        municipios.forEach(function(municipio) {
            let option = document.createElement('option');
            option.value = municipio; // Valor del municipio
            option.text = municipio; // Texto que se mostrará
            municipioSelect.add(option); // Agregar el municipio al select de municipios
        });
    }
});
