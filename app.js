document.addEventListener('DOMContentLoaded', () => {
    // --- BASE DE DATOS SIMULADA Y ESTADO ---
    const initialDB = {
        admin: {
            username: "admin",
            password: "password123"
        },
        products: [
            {
                id: 1,
                name: "Llavero de Madera Personalizado",
                description: "Llavero de madera grabado con el diseño que elijas. Perfecto para regalos.",
                price: 5.99,
                image: "images/llavero.jpg"
            },
            {
                id: 2,
                name: "Caja de Regalo Grabada",
                description: "Caja de madera grabada con láser, ideal para guardar joyas o como un regalo especial.",
                price: 19.99,
                image: "images/caja.jpg"
            }
        ]
    };

    // Inicializar la base de datos en localStorage si no existe
    if (!localStorage.getItem('laserDB')) {
        localStorage.setItem('laserDB', JSON.stringify(initialDB));
    }

    // Función para leer la "base de datos" desde localStorage
    const getDB = () => JSON.parse(localStorage.getItem('laserDB'));

    // Función para escribir en la "base de datos"
    const saveDB = (db) => localStorage.setItem('laserDB', JSON.stringify(db));

    // --- LÓGICA DE AUTENTICACIÓN ---
    const isLoggedIn = () => sessionStorage.getItem('isAdminLoggedIn') === 'true';

    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const username = e.target.username.value;
            const password = e.target.password.value;
            const db = getDB();

            if (username === db.admin.username && password === db.admin.password) {
                sessionStorage.setItem('isAdminLoggedIn', 'true');
                window.location.href = 'admin.html';
            } else {
                const errorEl = document.getElementById('login-error');
                errorEl.textContent = 'Usuario o contraseña incorrectos.';
            }
        });
    }

    // --- LÓGICA DEL PANEL DE ADMINISTRACIÓN ---
    if (window.location.pathname.endsWith('admin.html')) {
        if (!isLoggedIn()) {
            window.location.href = 'login.html';
            return;
        }

        const productForm = document.getElementById('product-form');
        const adminProductList = document.getElementById('admin-products');
        const cancelEditBtn = document.getElementById('cancel-edit-btn');

        // Renderizar productos en el panel de admin
        const renderAdminProducts = () => {
            const db = getDB();
            adminProductList.innerHTML = '';
            db.products.forEach(product => {
                const card = document.createElement('div');
                card.className = 'admin-product-card';
                card.innerHTML = `
                    <h4>${product.name}</h4>
                    <p>ID: ${product.id}</p>
                    <div class="actions">
                        <button class="btn-edit" data-id="${product.id}">Editar</button>
                        <button class="btn-delete" data-id="${product.id}">Eliminar</button>
                    </div>
                `;
                adminProductList.appendChild(card);
            });
        };

        // Manejar envío del formulario (Añadir/Editar)
        productForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const db = getDB();
            const product = {
                id: document.getElementById('product-id').value,
                name: document.getElementById('product-name').value,
                description: document.getElementById('product-description').value,
                price: parseFloat(document.getElementById('product-price').value),
                image: document.getElementById('product-image').value
            };

            if (product.id) { // Editar
                const index = db.products.findIndex(p => p.id == product.id);
                product.id = parseInt(product.id);
                db.products[index] = product;
            } else { // Añadir
                product.id = db.products.length > 0 ? Math.max(...db.products.map(p => p.id)) + 1 : 1;
                db.products.push(product);
            }

            saveDB(db);
            productForm.reset();
            cancelEditBtn.style.display = 'none';
            renderAdminProducts();
        });

        // Manejar clicks en botones de editar/eliminar
        adminProductList.addEventListener('click', (e) => {
            const id = e.target.dataset.id;
            if (e.target.classList.contains('btn-edit')) {
                const db = getDB();
                const product = db.products.find(p => p.id == id);
                document.getElementById('product-id').value = product.id;
                document.getElementById('product-name').value = product.name;
                document.getElementById('product-description').value = product.description;
                document.getElementById('product-price').value = product.price;
                document.getElementById('product-image').value = product.image;
                cancelEditBtn.style.display = 'inline-block';
            } else if (e.target.classList.contains('btn-delete')) {
                if (confirm('¿Estás seguro de que quieres eliminar este producto?')) {
                    let db = getDB();
                    db.products = db.products.filter(p => p.id != id);
                    saveDB(db);
                    renderAdminProducts();
                }
            }
        });

        // Botón para cancelar edición
        cancelEditBtn.addEventListener('click', () => {
            productForm.reset();
            cancelEditBtn.style.display = 'none';
        });

        // Botón de cerrar sesión
        document.getElementById('logout-button').addEventListener('click', () => {
            sessionStorage.removeItem('isAdminLoggedIn');
            window.location.href = 'index.html';
        });

        renderAdminProducts();
    }

    // --- LÓGICA DE LA PÁGINA PRINCIPAL ---
    if (window.location.pathname.endsWith('index.html') || window.location.pathname === '/') {
        const productList = document.getElementById('product-list');

        const renderPublicProducts = () => {
            const db = getDB();
            productList.innerHTML = '';
            db.products.forEach(product => {
                const card = document.createElement('div');
                card.className = 'product-card';
                card.innerHTML = `
                    <img src="${product.image}" alt="${product.name}">
                    <h3>${product.name}</h3>
                    <p>${product.description}</p>
                    <span>$${product.price.toFixed(2)}</span>
                `;
                productList.appendChild(card);
            });
        };

        if(productList) {
            renderPublicProducts();
        }
    }
});