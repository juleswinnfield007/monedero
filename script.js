// ==============================================
// 🚀 CONFIGURACIÓN GLOBAL Y VARIABLES DE ENTORNO
// ==============================================

// !!! IMPORTANTE: Reemplaza estas cadenas con tus datos reales de Supabase !!!
const SUPABASE_URL = 'https://rirzbzovehaphonwiquo.supabase.co'; 
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJpcnpiem92ZWhhcGhvbndpcXVvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODI4NDg0MTksImV4cCI6MjA5ODQyNDQxOX0.YpcDaFSXOkRK8q62xIC8klWGLVdhGHAtfalQdKwC8hE';

// Inicializa el cliente de Supabase
const supabase = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Elementos del DOM (para mayor claridad)
const ingresosForm = document.getElementById('ingresostorm');
const gastosForm = document.getElementById('gastostorm');
const transaccionesList = document.getElementById('transacciones-list');
const themeToggle = document.getElementById('theme-toggle');
const body = document.body;

// ==============================================
// 🔌 FUNCIONALIDAD DEL MODO OSCURO (DARK MODE)
// ==============================================

/** Alterna la clase 'dark-mode' en el body */
function toggleDarkMode() {
    body.classList.toggle('dark-mode');
    const isDark = body.classList.contains('dark-mode');
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
    themeToggle.textContent = isDark ? '☀️' : '🌙';
}

// 1. Inicialización del Tema
function initTheme() {
    const storedTheme = localStorage.getItem('theme') || 'light';
    if (storedTheme === 'dark') {
        body.classList.add('dark-mode');
        themeToggle.textContent = '☀️';
    } else {
         // Asegura que el botón refleje la luz inicial
        themeToggle.textContent = '🌙'; 
    }
}

themeToggle.addEventListener('click', toggleDarkMode);


// ==============================================
// 💾 FUNCIÓN DE GESTIÓN DE CATEGORÍAS Y DATOS
// ==============================================

/** Carga categorías y actualiza los selectores de formulario */
async function loadCategories() {
    const categorias = await supabase.from('categorias').select('nombre');
    let opcionesHTML = '';
    let nombresCategorias = []; // Array para el dropdown de Ingreso/Gasto

    if (categorias.error) {
        console.error("Error al cargar categorías:", categorias.error);
        return;
    }

    const data = categorias.data;
    nombresCategorias = data.map(row => row.nombre);


    // Generar las opciones para ambos selectores (Ingreso y Gasto)
    for (let i = 0; i < nombresCategorias.length; i++) {
        const option = document.createElement('option');
        option.value = nombresCategorias[i];
        option.textContent = nombresCategorias[i];
        opcionesHTML += `<option value="${nombresCategorias[i]}">${nombresCategorias[i]}</option>`;
    }

    document.getElementById('ingreso_categoria').innerHTML = opcionesHTML;
    document.getElementById('gasto_categoria').innerHTML = opcionesHTML;
}


// ==============================================
// 💸 MANEJO DE FORMULARIOS (INGRESO Y GASTO)
// ==============================================

/** Función principal para registrar transacciones */
async function handleSubmit(e, type) {
    e.preventDefault();
    let monto, categoria, descripcion;

    if (type === 'ingreso') {
        monto = parseFloat(document.getElementById('ingreso_monto').value);
        categoria = document.getElementById('ingreso_categoria').value;
        descripcion = ''; // Sin descripción específica para ingresos simples
    } else { // Gasto
        monto = parseFloat(document.getElementById('gasto_monto').value);
        categoria = document.getElementById('gasto_categoria').value;

        // Comprobación de Nueva Categoría (Este es un ejemplo simplificado)
        if (document.getElementById('nueva-categoria').style.display !== 'none') {
            descripcion = document.getElementById('nueva-categoria').value;
        } else {
             descripcion = 'Gasto mensual';
        }
    }

    // 1. GUARDAR LA TRANSACCIÓN EN SUPABASE
    const { error: transError } = await supabase
        .from('transacciones')
        .insert([
            {
                fecha: new Date().toISOString(), // Usamos la fecha actual por defecto
                tipo: type, // 'Ingreso' o 'Egreso'
                monto: monto,
                categoria: categoria || 'Sin Categoría', 
                descripcion: descripcion
            }
        ]);

    if (transError) {
        alert("❌ Error al guardar la transacción. Revisa tu consola y las claves de Supabase.");
        console.error(transError);
        return;
    }

    // Limpiar formulario y actualizar UI
    e.target.reset();
    await loadTransactions(); 
    loadStatsAndHistory();
    alert(`✅ ${type === 'ingreso' ? 'Ingreso' : 'Gasto'} de $${monto.toFixed(2)} registrado con éxito.`);
}

// Event Listeners para los formularios
ingresosForm.addEventListener('submit', (e) => handleSubmit(e, 'ingreso'));
gastosForm.addEventListener('submit', (e) => handleSubmit(e, 'gasto'));


// ==============================================
// 📈 CÁLCULOS Y VISUALIZACIÓN DE DATOS
// ==============================================

/** Obtiene y muestra las estadísticas de Ingresos, Egresos y Balance */
async function loadStatsAndHistory() {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');

    // 1. CONSULTA DE INGRESOS Y EGRESOS DEL MES ACTUAL
    // Nota: La columna de fecha debe ser tipeada como DATE en Supabase
    const { data: transaccionesData, error } = await supabase
        .from('transacciones')
        .select('*')
        .gte('fecha', `${year}-${month}-01`) // Desde el día 1 del mes actual
        .lte('fecha', `${year}-${month}-31`) // Hasta el día máximo del mes actual
        .order('fecha', { ascending: false });

    if (error) {
        console.error("Error al cargar transacciones:", error);
        return;
    }

    // 2. CALCULAR SUMAS TOTALES
    let totalIngresos = 0;
    let totalEgresos = 0;

    transaccionesData.forEach(t => {
        const montoFloat = parseFloat(t.monto);
        if (t.tipo === 'Ingreso') {
            totalIngresos += montoFloat;
        } else if (t.tipo === 'Egreso') {
            totalEgresos += montoFloat;
        }
    });

    const balanceNeto = totalIngresos - totalEgresos;

    // 3. ACTUALIZAR EL DOM
    document.getElementById('total-ingresos').textContent = `$${totalIngresos.toFixed(2)}`;
    document.getElementById('total-egresos').textContent = `$${totalEgresos.toFixed(2)}`;
    
    const balanceElement = document.getElementById('balance-neto');
    balanceElement.textContent = `$${balanceNeto.toFixed(2)}`;
    
    // Cambiar color del balance si es negativo (opcional)
    balanceElement.style.color = balanceNeto >= 0 ? 'var(--color-primary)' : '#ef4444';


    // 4. MOSTRAR HISTORIAL DE TRANSACCIONES
    displayTransactions(transaccionesData);
}

/** Renderiza las transacciones en la tabla */
function displayTransactions(data) {
    transaccionesList.innerHTML = ''; // Limpiar el historial antes de dibujar
    if (!data || data.length === 0) {
        transaccionesList.innerHTML = '<tr><td colspan="5" style="text-align: center; color:#999;">Aún no hay transacciones registradas.</td></tr>';
        return;
    }

    data.forEach(t => {
        const row = document.createElement('tr');
        const tipoClase = t.tipo === 'Ingreso' ? 'texto-ingreso' : 'texto-egreso';
        let montoTexto = `$${parseFloat(t.monto).toFixed(2)}`;

        row.innerHTML = `
            <td>${new Date(t.fecha).toLocaleDateString('es-ES')}</td>
            <td class="${tipoClase}">${t.tipo}</td>
            <td><strong>${t.categoria}</strong></td>
            <td>${t.descripcion}</td>
            <td style="font-weight: bold; color: var(--color-${t.tipo.toLowerCase()}-primary);">${montoTexto}</td>
        `;
        transaccionesList.appendChild(row);
    });
}

// ==============================================
// 🌐 API DE COTIZACIÓN DEL DÓLAR (API EXTERNA)
// ==============================================

/** Obtiene la cotización del dólar */
async function fetchDollarRate() {
    // Usaremos una API de prueba o un servicio conocido y gratuito.
    // NOTA: Las APIs reales requieren claves e infraestructura, aquí usamos una simulación de llamada Fetch.
    const apiUrl = `https://api.exchangerate-api.com/v4/latest/USD`; 

    try {
        const response = await fetch(apiUrl);
        if (!response.ok) {
            throw new Error(`Error HTTP: ${response.status}`);
        }
        const data = await response.json();
        
        // Asumimos que la tasa a tu moneda local (Ejemplo: MXN si estás en México) es 'MXN'
        const usdValue = data.rates['MXN'] ? data.rates['MXN'].toFixed(2) : "N/A"; 
        document.getElementById('usd-value').textContent = `${usdValue} ${data.base}`;

    } catch (error) {
        console.error("Error al obtener la cotización del dólar:", error);
        document.getElementById('usd-value').textContent = "Falló la conexión";
    }
}


// ==============================================
// 🚀 INICIALIZACIÓN DEL PROGRAMA
// ==============================================

async function initializeApp() {
    initTheme(); // Primero, establecer el tema correcto
    await loadCategories(); // Luego, cargar las categorías para los formularios
    await fetchDollarRate(); // Obtener la cotización del dólar
    loadStatsAndHistory(); // Finalmente, cargar y mostrar todos los datos históricos
}

// Llamar a la función principal cuando se cargue el DOM
document.addEventListener('DOMContentLoaded', initializeApp);

