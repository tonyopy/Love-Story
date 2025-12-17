// Product Configuration
const products = [
    {
        id: 'hand-towel',
        name: 'Hand Towel',
        desc: '15 × 25 inches. Premium woven fabric.',
        basePrice: 85,
        hasOptions: true,
        options: [
            { name: 'With Paper Sleeves', price: 85 },
            { name: 'With Ribbon + Tag', price: 95 }
        ],
        minQty: 10,
        image: 'https://placehold.co/300x250?text=Hand+Towel'
    },
    {
        id: 'body-towel',
        name: 'Body Towel',
        desc: '30 × 60 inches. Soft and absorbent.',
        basePrice: 300,
        hasOptions: false,
        image: 'https://placehold.co/300x250?text=Body+Towel'
    },
    {
        id: 'shawl',
        name: 'Shawl',
        desc: '30 × 60 inches. Elegant and warm.',
        basePrice: 350,
        hasOptions: false,
        image: 'https://placehold.co/300x250?text=Shawl'
    },
    {
        id: 'table-runner',
        name: 'Table Runner (Preorder)',
        desc: 'Beautiful woven runners for your dining table.',
        basePrice: 280,
        hasOptions: true,
        options: [
            { name: '1.5m', price: 280 },
            { name: '2.0m', price: 350 },
            { name: '2.5m', price: 430 }
        ],
        image: 'https://placehold.co/300x250?text=Table+Runner'
    },
    {
        id: 'blanket-double',
        name: 'Blanket - Double (Preorder)',
        desc: 'Comfortable woven blanket for double beds.',
        basePrice: 700,
        hasOptions: true,
        options: [
            { name: 'Plecos Edge', price: 700 },
            { name: 'With Tassels', price: 850 }
        ],
        image: 'https://placehold.co/300x250?text=Double+Blanket'
    },
    {
        id: 'blanket-queen',
        name: 'Blanket - Queen (Preorder)',
        desc: 'Luxurious woven blanket for queen beds.',
        basePrice: 900,
        hasOptions: true,
        options: [
            { name: 'Plecos Edge', price: 900 },
            { name: 'With Tassels', price: 1200 }
        ],
        image: 'https://placehold.co/300x250?text=Queen+Blanket'
    }
];

// Cart State
let cart = [];

// Initialize Shop
document.addEventListener('DOMContentLoaded', () => {
    renderProducts();
    updateCartUI();
    setupScrollAnimations();
});

// Render Products to DOM
function renderProducts() {
    const container = document.getElementById('product-container');
    
    products.forEach((product, index) => {
        const card = document.createElement('div');
        card.className = 'product-card animate-on-scroll';
        // Stagger animation delay slightly for grid items
        card.style.transitionDelay = `${index * 100}ms`; 
        
        // Generate Options HTML if product has variants
        let optionsHtml = '';
        if (product.hasOptions) {
            optionsHtml = `
                <div class="product-options">
                    <select id="select-${product.id}" onchange="updatePrice('${product.id}', this.value)">
                        ${product.options.map((opt, index) => 
                            `<option value="${index}" data-price="${opt.price}">${opt.name} - Php ${opt.price}</option>`
                        ).join('')}
                    </select>
                </div>
            `;
        }

        // Generate Min Qty Note
        const minQtyHtml = product.minQty ? `<p style="font-size:0.8rem; color:red; margin-bottom:5px;">Min. Order: ${product.minQty} pcs</p>` : '';

        card.innerHTML = `
            <div class="product-image">
                <img src="${product.image}" alt="${product.name}">
            </div>
            <div class="product-info">
                <h3 class="product-name">${product.name}</h3>
                <p class="product-desc">${product.desc}</p>
                ${minQtyHtml}
                ${optionsHtml}
                <div class="product-price" id="price-${product.id}">Php ${product.basePrice.toFixed(2)}</div>
                <button class="add-btn" onclick="addToCart('${product.id}')">Add to Cart</button>
            </div>
        `;
        
        container.appendChild(card);
    });
}

// Update displayed price when option changes
function updatePrice(productId, optionIndex) {
    const product = products.find(p => p.id === productId);
    if (!product || !product.hasOptions) return;
    
    const newPrice = product.options[optionIndex].price;
    document.getElementById(`price-${productId}`).textContent = `Php ${newPrice.toFixed(2)}`;
}

// Add Item to Cart
function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    let selectedOption = null;
    let finalPrice = product.basePrice;
    let variantName = '';

    // Check options
    if (product.hasOptions) {
        const select = document.getElementById(`select-${productId}`);
        const optionIndex = select.value;
        selectedOption = product.options[optionIndex];
        finalPrice = selectedOption.price;
        variantName = selectedOption.name;
    }

    // Check Min Qty (Simple check, assumes adding 1 set matches min qty or user increases later. 
    // For this simple version, we'll force min qty on first add)
    let quantityToAdd = 1;
    if (product.minQty && !cart.find(item => item.productId === productId && item.variantName === variantName)) {
        quantityToAdd = product.minQty;
        alert(`Note: ${product.name} has a minimum order of ${product.minQty} pieces. Adding ${product.minQty} to cart.`);
    }

    // Check if item already in cart
    const existingItem = cart.find(item => item.productId === productId && item.variantName === variantName);

    if (existingItem) {
        existingItem.qty += 1;
    } else {
        cart.push({
            productId: product.id,
            name: product.name,
            variantName: variantName,
            price: finalPrice,
            qty: quantityToAdd,
            minQty: product.minQty || 1
        });
    }

    updateCartUI();
    toggleCart(true); // Open cart to show user
}

// Update Cart UI
function updateCartUI() {
    const cartItemsContainer = document.getElementById('cart-items');
    const cartCount = document.getElementById('cart-count');
    const cartTotal = document.getElementById('cart-total');
    
    cartItemsContainer.innerHTML = '';
    
    let total = 0;
    let count = 0;

    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '<p class="empty-cart-msg">Your cart is empty.</p>';
    } else {
        cart.forEach((item, index) => {
            const itemTotal = item.price * item.qty;
            total += itemTotal;
            count += item.qty;

            cartItemsContainer.innerHTML += `
                <div class="cart-item">
                    <div class="item-details">
                        <h4>${item.name}</h4>
                        <p>${item.variantName ? item.variantName : ''}</p>
                        <p>Php ${item.price} x ${item.qty} = <strong>Php ${itemTotal.toFixed(2)}</strong></p>
                    </div>
                    <div class="item-actions">
                        <span class="item-remove" onclick="removeItem(${index})">Remove</span>
                    </div>
                </div>
            `;
        });
    }

    cartCount.textContent = count;
    cartTotal.textContent = `Php ${total.toFixed(2)}`;
}

// Remove Item
function removeItem(index) {
    cart.splice(index, 1);
    updateCartUI();
}

// Toggle Cart Sidebar
function toggleCart(forceOpen = false) {
    const sidebar = document.getElementById('cart-sidebar');
    const overlay = document.getElementById('cart-overlay');
    
    if (forceOpen) {
        sidebar.classList.add('open');
        overlay.classList.add('open');
    } else {
        sidebar.classList.toggle('open');
        overlay.classList.toggle('open');
    }
}

// Checkout Function - Sends to Facebook Messenger
function checkout() {
    if (cart.length === 0) {
        alert("Your cart is empty!");
        return;
    }

    let message = "Hi Love Story! I would like to place an order:\n\n";
    let total = 0;

    cart.forEach(item => {
        message += `• ${item.name} (${item.variantName || 'Standard'}) - Qty: ${item.qty} - Php ${(item.price * item.qty).toFixed(2)}\n`;
        total += item.price * item.qty;
    });

    message += `\nTotal: Php ${total.toFixed(2)}`;
    message += `\n\nI can pick up at (Calamba/BGC) or arrange delivery. Please confirm.`;

    // Encode for URL
    const encodedMessage = encodeURIComponent(message);
    
    // Replace with your actual Page ID or username if known. 
    // Using generic m.me link format.
    // If you have the numeric page ID, use: https://m.me/<PAGE_ID>?text=...
    // Or just open messenger and let user paste, but link with text is better.
    // Note: m.me links with pre-filled text sometimes require specific setup or just using WhatsApp api is easier.
    // Let's try the sharer method or direct link.
    // Since direct text injection to m.me is restricted sometimes, we can also use WhatsApp if they have it.
    // For now, let's assume we copy to clipboard or try a mailto fallback if m.me fails, 
    // BUT the best "web" way for FB is often just directing them to the page message window.
    
    // Standard Messenger Link (User has to type, but we can try to copy to clipboard first)
    alert("Order details copied! Please paste them into the chat window that opens.");
    
    // Using the full Facebook Messages link which is often more reliable on desktop
    const messengerUrl = 'https://www.facebook.com/messages/t/becsshop.ph';

    navigator.clipboard.writeText(message).then(() => {
        window.open(messengerUrl, '_blank'); 
    }).catch(err => {
        // Fallback if clipboard fails
        window.open(messengerUrl, '_blank');
    });
}

function inquireBundle() {
    const msg = "Hi! I am interested in the Ultimate Selfie Bundle (Mirror + Hanging) for an event.";
    navigator.clipboard.writeText(msg);
    alert("Inquiry copied! Please paste it in the chat.");
    window.open('https://www.facebook.com/messages/t/becsshop.ph', '_blank');
}

// Scroll Animation Observer
function setupScrollAnimations() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
            }
        });
    }, {
        threshold: 0.1, // Trigger when 10% of the element is visible
        rootMargin: "0px 0px -50px 0px" // Offset slightly so it triggers before bottom
    });

    const animatedElements = document.querySelectorAll('.animate-on-scroll');
    animatedElements.forEach((el) => observer.observe(el));
}
