/* =================================================================
   PROYECTO: VICIOUS BURGER EXPERIENCE
   AUTOR: Arthur Sánchez
   DESCRIPCIÓN: Lógica principal para la experiencia interactiva.
   ================================================================= */

// Esperar a que cargue todo
window.addEventListener("load", () => {
    const preloader = document.getElementById("preloader");
    preloader.style.opacity = "0";
    setTimeout(() => { preloader.style.display = "none"; }, 500);
});

/* =========================================
   1. LÓGICA DE SCROLL Y EFECTOS
   ========================================= */
const scrollContainer = document.querySelector(".horizontal-wrapper");
const sandwichImg = document.querySelector(".tall-sandwich-img");
const marquee = document.querySelector(".fixed-marquee");
let totalRotation = 5;

window.addEventListener("wheel", (evt) => {
    // Solo aplicar en PC (pantallas grandes) y si no hay modales abiertos
    if (window.innerWidth > 768) {
        if (document.querySelector(".modal-overlay.active") || document.querySelector(".cart-overlay.open")) return;

        evt.preventDefault();

        const scrollAntes = scrollContainer.scrollLeft;
        scrollContainer.scrollLeft += 2 * evt.deltaY; // Velocidad del scroll

        // Rotación del Sándwich
        if (scrollAntes !== scrollContainer.scrollLeft && sandwichImg) {
            totalRotation += 0.3 * evt.deltaY;
            sandwichImg.style.transform = `rotate(${totalRotation}deg)`;
        }

        // Movimiento de la Marquesina
        if (marquee) {
            const maxScrollX = scrollContainer.scrollWidth - window.innerWidth;
            let progreso = scrollContainer.scrollLeft / maxScrollX;
            progreso = Math.min(1, Math.max(0, progreso));
            let moveY = progreso * 250;
            marquee.style.transform = `translateY(-${moveY}px) rotate(-2deg)`;
        }
    }
}, { passive: false });

/* =========================================
   2. SISTEMA DE MODALES (Popups)
   ========================================= */
const modalOverlay = document.getElementById("burger-modal");
const allModalContents = document.querySelectorAll(".modal-content");
const menuCards = document.querySelectorAll(".burger-card");

function abrirModal(id) {
    allModalContents.forEach(content => content.classList.remove("show"));
    const selectedContent = document.getElementById(`modal-${id}`);
    if (selectedContent) {
        selectedContent.classList.add("show");
        modalOverlay.classList.add("active");
        document.body.classList.add("modal-open");
    }
}

// Eventos Click en las cartas
menuCards.forEach(card => {
    if (!card.classList.contains("drink-card")) {
        card.addEventListener("click", () => {
            abrirModal(card.getAttribute("data-id"));
        });
    }
});

// Función global para cerrar modales
window.cerrarModal = function() {
    modalOverlay.classList.remove("active");
    document.body.classList.remove("modal-open");
    setTimeout(() => {
        allModalContents.forEach(content => content.classList.remove("show"));
    }, 300);
};

// Cerrar al hacer click fuera
if (modalOverlay) {
    modalOverlay.addEventListener("click", (e) => {
        if (e.target === modalOverlay) cerrarModal();
    });
}

/* =========================================
   3. ANIMACIONES Y CURSOR
   ========================================= */
const observerOptions = { root: null, threshold: 0.2 };
const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add("aparecer");
            observer.unobserve(entry.target);
        }
    });
}, observerOptions);

const targets = document.querySelectorAll(".burger-card");
targets.forEach(target => observer.observe(target));

// Cursor personalizado
const cursorDot = document.querySelector(".cursor-dot");
const cursorOutline = document.querySelector(".cursor-outline");

window.addEventListener("mousemove", (e) => {
    const posX = e.clientX;
    const posY = e.clientY;
    cursorDot.style.left = `${posX}px`;
    cursorDot.style.top = `${posY}px`;
    cursorOutline.animate({
        left: `${posX}px`,
        top: `${posY}px`
    }, { duration: 500, fill: "forwards" });
});

/* =========================================
   4. INTERACCIONES EXTRA (Draggable y Salsa)
   ========================================= */
let tituloOriginal = document.title;
document.addEventListener("visibilitychange", () => {
    document.title = document.hidden ? "⚠️ ¡VUELVE COBARDE!" : tituloOriginal;
});

const draggables = document.querySelectorAll(".draggable-item");

function crearMancha(x, y) {
    const splatter = document.createElement("div");
    splatter.classList.add("sauce-splatter");
    const colors = ["#D92414", "#FFC300", "#A31609"];
    const randomColor = colors[Math.floor(Math.random() * colors.length)];
    const randomShape = `polygon(${50 + 20 * Math.random()}% 0%, ${80 + 20 * Math.random()}% ${20 + 20 * Math.random()}%, 100% ${60 + 20 * Math.random()}%, ${70 + 20 * Math.random()}% 100%, ${30 + 20 * Math.random()}% ${80 + 20 * Math.random()}%, 0% ${50 + 20 * Math.random()}%, ${20 + 20 * Math.random()}% ${10 + 20 * Math.random()}%)`;

    splatter.style.left = `${x}px`;
    splatter.style.top = `${y}px`;
    splatter.style.backgroundColor = randomColor;
    splatter.style.clipPath = randomShape;
    splatter.style.setProperty("--rotation", 360 * Math.random() + "deg");

    const size = 40 + 60 * Math.random();
    splatter.style.width = `${size}px`;
    splatter.style.height = `${size}px`;

    document.body.appendChild(splatter);

    setTimeout(() => {
        splatter.style.transition = "opacity 1s";
        splatter.style.opacity = 0;
        setTimeout(() => splatter.remove(), 1000);
    }, 3000);
}

// Lógica de arrastrar elementos (Draggable)
draggables.forEach(item => {
    let startX, startY, isDragging = false, currentX = 0, currentY = 0;

    item.addEventListener("mousedown", (e) => {
        e.preventDefault(); e.stopPropagation();
        isDragging = true;
        startX = e.clientX; startY = e.clientY;
        item.classList.add("is-dragging");
        item.style.transition = "none";
    });

    window.addEventListener("mousemove", (e) => {
        if (!isDragging) return;
        e.preventDefault();
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;
        const x = currentX + dx;
        const y = currentY + dy;
        item.style.transform = `translate(${x}px, ${y}px) rotate(-5deg) scale(1.1)`;
    });

    window.addEventListener("mouseup", (e) => {
        if (!isDragging) return;
        isDragging = false;
        item.style.cursor = "grab";
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;
        currentX += dx;
        currentY += dy;
        item.style.transform = `translate(${currentX}px, ${currentY}px) rotate(0deg) scale(1)`;
    });
});

document.addEventListener("click", (e) => {
    // Evitar crear manchas si hacemos clic en botones o elementos interactivos
    if (e.target.closest("button") || e.target.closest(".burger-card") ||
        e.target.closest(".draggable-item") || e.target.closest(".modal-content") ||
        e.target.closest(".cart-sidebar") || e.target.closest(".checkout-modal")) return;

    crearMancha(e.clientX, e.clientY);
});

/* =========================================
   5. CARRITO Y CHECKOUT
   ========================================= */
let cart = [];
const sidebar = document.getElementById("cart-sidebar");
const overlayCart = document.querySelector(".cart-overlay");
const cartItemsContainer = document.getElementById("cart-items");
const cartTotalElement = document.getElementById("cart-total");
const payAmountElement = document.getElementById("pay-amount");

function renderCart() {
    cartItemsContainer.innerHTML = "";
    let total = 0;
    const upsellSection = document.getElementById("upsell-section");

    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '<div class="empty-msg" style="text-align:center; opacity:0.5; margin-top:50px;">TU ESTÓMAGO ESTÁ VACÍO... 😔</div>';
        if (upsellSection) upsellSection.style.display = "none";
    } else {
        if (upsellSection) upsellSection.style.display = "block";
        cart.forEach((item, index) => {
            total += item.price;
            const itemHTML = `
                <div class="cart-item">
                    <div class="item-info">
                        <h4>${item.title}</h4>
                        <span style="font-size:0.8rem; opacity:0.7;">
                            ${item.price < 5 ? "COMPLEMENTO" : "BURGER BRUTAL"}
                        </span>
                    </div>
                    <div class="item-right">
                        <span class="item-price">${item.price.toFixed(2)}€</span>
                        <div class="remove-btn" onclick="removeItem(${index})">ELIMINAR</div>
                    </div>
                </div>`;
            cartItemsContainer.innerHTML += itemHTML;
        });
    }
    const totalString = total.toFixed(2) + "€";
    if (cartTotalElement) cartTotalElement.innerText = totalString;
    if (payAmountElement) payAmountElement.innerText = totalString;
}

// Configurar botones de "Añadir" en los modales
document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll(".modal-cta").forEach(btn => {
        btn.addEventListener("click", (e) => {
            e.preventDefault();
            const modalInfo = btn.closest(".modal-info-side");
            const title = modalInfo.querySelector(".modal-title").innerText;
            const priceText = btn.innerText.split("-")[1].trim().replace("€", "");
            const price = parseFloat(priceText);
            addToCart(title, price);
            cerrarModal();
            toggleCart();
        });
    });
});

window.addToCart = function(title, price) {
    cart.push({ title, price });
    renderCart();
    crearMancha(window.innerWidth / 2, window.innerHeight / 2);
};

window.removeItem = function(index) {
    cart.splice(index, 1);
    renderCart();
};

window.toggleCart = function() {
    sidebar.classList.toggle("open");
    overlayCart.classList.toggle("open");

    if (sidebar.classList.contains("open")) {
        document.body.classList.add("cart-open");
    } else {
        document.body.classList.remove("cart-open");
    }
};

const checkoutOverlay = document.getElementById("checkout-overlay");
const successScreen = document.getElementById("success-screen");

window.abrirCheckout = function() {
    if (cart.length !== 0) {
        toggleCart();
        checkoutOverlay.classList.add("active");
        document.body.classList.add("checkout-open");
    } else {
        alert("¡No puedes pagar aire! Añade una burger primero.");
    }
};

window.cerrarCheckout = function() {
    window.cerrarTodo();
};

window.realizarPago = function(e) {
    e.preventDefault();
    const btn = document.querySelector(".pay-now-btn");
    const originalText = btn.innerText;

    btn.innerText = "PROCESANDO TARJETA...";
    btn.style.background = "#333";

    setTimeout(() => {
        document.querySelector(".payment-form").style.display = "none";
        successScreen.style.display = "flex";
        btn.innerText = originalText;
        btn.style.background = "var(--rojo-vicio)";
        cart = [];
        renderCart();

        // Celebración
        for (let i = 0; i < 10; i++) {
            setTimeout(() => {
                crearMancha(Math.random() * window.innerWidth, Math.random() * window.innerHeight);
            }, 200 * i);
        }
    }, 2000);
};

window.cerrarTodo = function() {
    checkoutOverlay.classList.remove("active");
    document.body.classList.remove("cart-open");
    document.body.classList.remove("checkout-open");

    setTimeout(() => {
        successScreen.style.display = "none";
        document.querySelector(".payment-form").style.display = "block";
        document.querySelector(".payment-form").reset();
    }, 500);
};

const overlayPago = document.getElementById("checkout-overlay");
if (overlayPago) {
    overlayPago.addEventListener("click", (e) => {
        if (e.target === overlayPago) cerrarTodo();
    });
}