// ==============================================================
// 🚀 1. VARIABLES Y REFERENCIAS DOM (Conectamos el JS con el HTML)
// ==============================================================

const expenseForm = document.getElementById('expense-form');
const expenseListContainer = document.getElementById('expense-list');
const totalSpentElement = document.getElementById('total-spent');
const categorySummaryList = document.getElementById('category-summary');


// Inicializamos el array de gastos que será nuestra fuente de verdad.
let expenses = []; 

// Función auxiliar para formatear números a moneda (Ej: 123.45 -> $123.45)
const formatCurrency = (amount) => {
    return new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'USD' }).format(Math.abs(amount));
};


// ==============================================================
// 💾 2. FUNCIONES DE MANEJO DE DATOS (Local Storage)
// ==============================================================

/**
 * Obtiene la lista de gastos del localStorage o devuelve un array vacío si no existe.
 */
const getExpensesFromLocalStorage = () => {
    const storedExpenses = localStorage.getItem('monederoExpenses');
    return storedExpenses ? JSON.parse(storedExpenses) : [];
}

/**
 * Guarda el estado actual de gastos en el localStorage.
 */
const saveExpensesToLocalStorage = () => {
    localStorage.setItem('monederoExpenses', JSON.stringify(expenses));
}


// ==============================================================
// ✨ 3. LÓGICA DE RENDERING (Mostrar todo en la web)
// ==============================================================

/**
 * Limpia los cálculos de resumen y genera la lista completa de gastos,
 * actualizando el total gastado y las categorías por separado.
 */
const renderExpenses = () => {
    // 1. Limpiar el DOM antes de dibujar
    expenseListContainer.innerHTML = '';
    categorySummaryList.innerHTML = '';
    
    let totalSpent = 0;
    const categoryTotals = {}; // Usaremos un objeto para guardar subtotal por categoría

    // Resetear los cálculos de resumen
    Object.keys(categoryTotals).forEach(key => delete categoryTotals[key]);


    if (expenses.length === 0) {
        expenseListContainer.innerHTML = '<p style="text-align: center; padding: 20px; color: #888;">¡No has registrado gastos aún! Empieza a añadir el primer ítem.</p>';
    }

    // 2. Recorrer cada gasto para calcular y renderizar
    expenses.forEach((expense, index) => {
        const amount = parseFloat(expense.amount);
        totalSpent += amount;
        
        // Actualizar subtotal de categoría
        if (!categoryTotals[expense.category]) {
            categoryTotals[expense.category] = 0;
        }
        categoryTotals[expense.category] += amount;

        // Crear la tarjeta HTML (el DOM)
        const card = document.createElement('div');
        card.classList.add('expense-card');
        card.dataset.index = index; // Usamos el índice como identificador único para eliminarlo después

        card.innerHTML = `
            <p class="category">${expense.category}</p>
            <h3>${expense.description}</h3>
            <div style="display: flex; align-items: center;">
                <span class="amount">-${formatCurrency(amount)}</span>
                <button class="delete-btn" data-index="${index}">✖ Eliminar</button>
            </div>
        `;

        expenseListContainer.appendChild(card);
    });


    // 3. Actualizar la sección de Resumen (Dashboard)
    totalSpentElement.textContent = formatCurrency(totalSpent);

    let summaryHTML = '';
    for (const category in categoryTotals) {
        summaryHTML += `
            <li>${category} <span style="color: #ef4444;">-${formatCurrency(categoryTotals[category])}</span></li>
        `;
    }
    categorySummaryList.innerHTML = summaryHTML;

};


// ==============================================================
// ⚙️ 4. MANEJADORES DE EVENTOS (La Interacción con el Usuario)
// ==============================================================

/**
 * Maneja la adición de un gasto cuando se envía el formulario.
 */
const addExpense = (e) => {
    e.preventDefault(); // Evita que la página haga un refresh completo

    const amountInput = document.getElementById('amount');
    const descriptionInput = document.getElementById('description');
    const categorySelect = document.getElementById('category');

    const amount = parseFloat(amountInput.value);
    const description = descriptionInput.value.trim();
    const category = categorySelect.value;

    // Validación básica
    if (isNaN(amount) || amount <= 0 || !description || !category) {
        alert('Por favor, rellena todos los campos correctamente con un monto positivo.');
        return;
    }


    // Crear el nuevo objeto de gasto
    const newExpense = {
        id: Date.now(), // ID único basado en la marca de tiempo
        amount: amount,
        description: description,
        category: category,
        date: new Date().toLocaleDateString('es-CL')
    };

    // 1. Actualizar el estado (el array)
    expenses.unshift(newExpense); // Usamos unshift para ponerlo siempre al principio de la lista

    // 2. Guardar en Local Storage
    saveExpensesToLocalStorage();

    // 3. Volver a renderizar toda la UI
    renderExpenses();

    // 4. Limpiar el formulario para el siguiente gasto
    expenseForm.reset();
};


/**
 * Maneja la eliminación de un gasto específico (usando Event Delegation).
 * @param {Event} e - El evento click que se disparó.
 */
const deleteExpense = (e) => {
    // Verificamos si el botón clicado es un botón 'Eliminar'
    if (!e.target.classList.contains('delete-btn')) return;

    // Obtener el índice del gasto a eliminar usando data-index
    // Nota: Dado que reordenamos los gastos con unshift, confiamos en el orden actual de la lista (el DOM).
    const cardElement = e.target.closest('.expense-card');
    if (!cardElement) return;

    // En lugar de depender del data-index (que se rompe si borramos), 
    // buscamos el gasto completo en nuestro array original para asegurar la eliminación correcta.
    const indexToDelete = Array.from(cardElement.parentNode.children).indexOf(cardElement);
    if (indexToDelete === -1) return;


    // Eliminar del array y actualizar el estado
    expenses.splice(indexToDelete, 1);

    // Guardar y volver a renderizar para que la UI refleje la eliminación
    saveExpensesToLocalStorage();
    renderExpenses();
};


// ==============================================================
// 🚀 5. INICIALIZACIÓN DEL PROYECTO (El punto de partida)
// ==============================================================

document.addEventListener('DOMContentLoaded', () => {
    // 1. Cargar datos al arrancar la aplicación
    expenses = getExpensesFromLocalStorage();
    
    // 2. Asignar los manejadores de eventos
    expenseForm.addEventListener('submit', addExpense);
    expenseListContainer.addEventListener('click', deleteExpense); // Event Delegation para el botón 'Eliminar'

    // 3. Dibujar la interfaz con los datos cargados
    renderExpenses();
});
// ==============================================================
// 🚀 1. VARIABLES Y REFERENCIAS DOM (Conectamos el JS con el HTML)
// ==============================================================

const expenseForm = document.getElementById('expense-form');
const expenseListContainer = document.getElementById('expense-list');
const totalSpentElement = document.getElementById('total-spent');
const categorySummaryList = document.getElementById('category-summary');


// Inicializamos el array de gastos que será nuestra fuente de verdad.
let expenses = []; 

// Función auxiliar para formatear números a moneda (Ej: 123.45 -> $123.45)
const formatCurrency = (amount) => {
    return new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'USD' }).format(Math.abs(amount));
};


// ==============================================================
// 💾 2. FUNCIONES DE MANEJO DE DATOS (Local Storage)
// ==============================================================

/**
 * Obtiene la lista de gastos del localStorage o devuelve un array vacío si no existe.
 */
const getExpensesFromLocalStorage = () => {
    const storedExpenses = localStorage.getItem('monederoExpenses');
    return storedExpenses ? JSON.parse(storedExpenses) : [];
}

/**
 * Guarda el estado actual de gastos en el localStorage.
 */
const saveExpensesToLocalStorage = () => {
    localStorage.setItem('monederoExpenses', JSON.stringify(expenses));
}


// ==============================================================
// ✨ 3. LÓGICA DE RENDERING (Mostrar todo en la web)
// ==============================================================

/**
 * Limpia los cálculos de resumen y genera la lista completa de gastos,
 * actualizando el total gastado y las categorías por separado.
 */
const renderExpenses = () => {
    // 1. Limpiar el DOM antes de dibujar
    expenseListContainer.innerHTML = '';
    categorySummaryList.innerHTML = '';
    
    let totalSpent = 0;
    const categoryTotals = {}; // Usaremos un objeto para guardar subtotal por categoría

    // Resetear los cálculos de resumen
    Object.keys(categoryTotals).forEach(key => delete categoryTotals[key]);


    if (expenses.length === 0) {
        expenseListContainer.innerHTML = '<p style="text-align: center; padding: 20px; color: #888;">¡No has registrado gastos aún! Empieza a añadir el primer ítem.</p>';
    }

    // 2. Recorrer cada gasto para calcular y renderizar
    expenses.forEach((expense, index) => {
        const amount = parseFloat(expense.amount);
        totalSpent += amount;
        
        // Actualizar subtotal de categoría
        if (!categoryTotals[expense.category]) {
            categoryTotals[expense.category] = 0;
        }
        categoryTotals[expense.category] += amount;

        // Crear la tarjeta HTML (el DOM)
        const card = document.createElement('div');
        card.classList.add('expense-card');
        card.dataset.index = index; // Usamos el índice como identificador único para eliminarlo después

        card.innerHTML = `
            <p class="category">${expense.category}</p>
            <h3>${expense.description}</h3>
            <div style="display: flex; align-items: center;">
                <span class="amount">-${formatCurrency(amount)}</span>
                <button class="delete-btn" data-index="${index}">✖ Eliminar</button>
            </div>
        `;

        expenseListContainer.appendChild(card);
    });


    // 3. Actualizar la sección de Resumen (Dashboard)
    totalSpentElement.textContent = formatCurrency(totalSpent);

    let summaryHTML = '';
    for (const category in categoryTotals) {
        summaryHTML += `
            <li>${category} <span style="color: #ef4444;">-${formatCurrency(categoryTotals[category])}</span></li>
        `;
    }
    categorySummaryList.innerHTML = summaryHTML;

};


// ==============================================================
// ⚙️ 4. MANEJADORES DE EVENTOS (La Interacción con el Usuario)
// ==============================================================

/**
 * Maneja la adición de un gasto cuando se envía el formulario.
 */
const addExpense = (e) => {
    e.preventDefault(); // Evita que la página haga un refresh completo

    const amountInput = document.getElementById('amount');
    const descriptionInput = document.getElementById('description');
    const categorySelect = document.getElementById('category');

    const amount = parseFloat(amountInput.value);
    const description = descriptionInput.value.trim();
    const category = categorySelect.value;

    // Validación básica
    if (isNaN(amount) || amount <= 0 || !description || !category) {
        alert('Por favor, rellena todos los campos correctamente con un monto positivo.');
        return;
    }


    // Crear el nuevo objeto de gasto
    const newExpense = {
        id: Date.now(), // ID único basado en la marca de tiempo
        amount: amount,
        description: description,
        category: category,
        date: new Date().toLocaleDateString('es-CL')
    };

    // 1. Actualizar el estado (el array)
    expenses.unshift(newExpense); // Usamos unshift para ponerlo siempre al principio de la lista

    // 2. Guardar en Local Storage
    saveExpensesToLocalStorage();

    // 3. Volver a renderizar toda la UI
    renderExpenses();

    // 4. Limpiar el formulario para el siguiente gasto
    expenseForm.reset();
};


/**
 * Maneja la eliminación de un gasto específico (usando Event Delegation).
 * @param {Event} e - El evento click que se disparó.
 */
const deleteExpense = (e) => {
    // Verificamos si el botón clicado es un botón 'Eliminar'
    if (!e.target.classList.contains('delete-btn')) return;

    // Obtener el índice del gasto a eliminar usando data-index
    // Nota: Dado que reordenamos los gastos con unshift, confiamos en el orden actual de la lista (el DOM).
    const cardElement = e.target.closest('.expense-card');
    if (!cardElement) return;

    // En lugar de depender del data-index (que se rompe si borramos), 
    // buscamos el gasto completo en nuestro array original para asegurar la eliminación correcta.
    const indexToDelete = Array.from(cardElement.parentNode.children).indexOf(cardElement);
    if (indexToDelete === -1) return;


    // Eliminar del array y actualizar el estado
    expenses.splice(indexToDelete, 1);

    // Guardar y volver a renderizar para que la UI refleje la eliminación
    saveExpensesToLocalStorage();
    renderExpenses();
};


// ==============================================================
// 🚀 5. INICIALIZACIÓN DEL PROYECTO (El punto de partida)
// ==============================================================

document.addEventListener('DOMContentLoaded', () => {
    // 1. Cargar datos al arrancar la aplicación
    expenses = getExpensesFromLocalStorage();
    
    // 2. Asignar los manejadores de eventos
    expenseForm.addEventListener('submit', addExpense);
    expenseListContainer.addEventListener('click', deleteExpense); // Event Delegation para el botón 'Eliminar'

    // 3. Dibujar la interfaz con los datos cargados
    renderExpenses();
});
