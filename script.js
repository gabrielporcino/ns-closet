// ========================================
// NS CLOSET - Moda Feminina | JavaScript
// ========================================

document.addEventListener('DOMContentLoaded', function() {
    
    // ========================================
    // Cart System
    // ========================================
    let cart = [];
    const cartModal = document.getElementById('cartModal');
    const cartBtn = document.getElementById('cartBtn');
    const cartClose = document.getElementById('cartClose');
    const cartItemsContainer = document.getElementById('cartItems');
    const cartTotalElement = document.getElementById('cartTotal');
    const checkoutBtn = document.getElementById('checkoutBtn');
    const cartCountElement = document.querySelector('.cart-count');
    
    // Open cart modal
    if (cartBtn) {
        cartBtn.addEventListener('click', function(e) {
            e.preventDefault();
            cartModal.classList.add('active');
            document.body.style.overflow = 'hidden';
        });
    }
    
    // Close cart modal
    if (cartClose) {
        cartClose.addEventListener('click', function() {
            cartModal.classList.remove('active');
            document.body.style.overflow = '';
        });
    }
    
    // Close on outside click
    if (cartModal) {
        cartModal.addEventListener('click', function(e) {
            if (e.target === cartModal) {
                cartModal.classList.remove('active');
                document.body.style.overflow = '';
            }
        });
    }
    
    // ========================================
    // Add to Cart Functionality
    // ========================================
    const addToCartButtons = document.querySelectorAll('.add-to-cart');
    
    addToCartButtons.forEach(button => {
        button.addEventListener('click', function(e) {
            e.preventDefault();
            
            // Get product info
            const productCard = this.closest('.product-card');
            const productName = productCard.querySelector('.product-name').textContent;
            const productPriceText = productCard.querySelector('.product-price').textContent;
            const productImage = productCard.querySelector('.product-image img').src;
            
            // Parse price (remove R$ and convert to number)
            const productPrice = parseFloat(productPriceText.replace('R$ ', '').replace(',', '.'));
            
            // Add to cart array
            const existingItem = cart.find(item => item.name === productName);
            if (existingItem) {
                existingItem.quantity++;
            } else {
                cart.push({
                    name: productName,
                    price: productPrice,
                    image: productImage,
                    quantity: 1,
                    size: 'M' // default size
                });
            }
            
            // Update cart UI
            updateCartUI();
            
            // Show notification
            showNotification(`${productName} adicionado ao carrinho!`);
            
            // Add animation to cart button
            cartBtn.style.transform = 'scale(1.2)';
            setTimeout(() => {
                cartBtn.style.transform = 'scale(1)';
            }, 200);
        });
    });
    
    // Update Cart UI
    function updateCartUI() {
        // Update cart count
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        cartCountElement.textContent = totalItems;
        
        // Update cart items
        if (cart.length === 0) {
            cartItemsContainer.innerHTML = '<p class="cart-empty">Seu carrinho está vazio</p>';
            cartTotalElement.textContent = 'R$ 0,00';
            if (checkoutBtn) checkoutBtn.disabled = true;
        } else {
            cartItemsContainer.innerHTML = cart.map((item, index) => `
                <div class="cart-item">
                    <img src="${item.image}" alt="${item.name}" class="cart-item-image">
                    <div class="cart-item-info">
                        <h4 class="cart-item-name">${item.name}</h4>
                        <p class="cart-item-price">R$ ${item.price.toFixed(2).replace('.', ',')}</p>
                        <p class="cart-item-size">Tamanho: ${item.size}</p>
                        <div class="cart-item-quantity">
                            <button onclick="updateQuantity(${index}, -1)">-</button>
                            <span>${item.quantity}</span>
                            <button onclick="updateQuantity(${index}, 1)">+</button>
                        </div>
                    </div>
                    <button class="cart-item-remove" onclick="removeFromCart(${index})">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            `).join('');
            
            // Update total
            const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
            cartTotalElement.textContent = `R$ ${total.toFixed(2).replace('.', ',')}`;
            
            if (checkoutBtn) {
                checkoutBtn.disabled = false;
                checkoutBtn.addEventListener('click', openCheckout);
            }
        }
    }
    
    // Make functions globally available
    window.updateQuantity = function(index, change) {
        cart[index].quantity += change;
        if (cart[index].quantity <= 0) {
            cart.splice(index, 1);
        }
        updateCartUI();
        updateCheckoutSummary();
    };
    
    window.removeFromCart = function(index) {
        cart.splice(index, 1);
        updateCartUI();
        updateCheckoutSummary();
    };
    
    // ========================================
    // Checkout Modal
    // ========================================
    const checkoutModal = document.getElementById('checkoutModal');
    const checkoutClose = document.getElementById('checkoutClose');
    const checkoutForm = document.getElementById('checkoutForm');
    
    function openCheckout() {
        cartModal.classList.remove('active');
        checkoutModal.classList.add('active');
        document.body.style.overflow = 'hidden';
        updateCheckoutSummary();
    }
    
    if (checkoutClose) {
        checkoutClose.addEventListener('click', function() {
            checkoutModal.classList.remove('active');
            document.body.style.overflow = '';
        });
    }
    
    if (checkoutModal) {
        checkoutModal.addEventListener('click', function(e) {
            if (e.target === checkoutModal) {
                checkoutModal.classList.remove('active');
                document.body.style.overflow = '';
            }
        });
    }
    
    // ========================================
    // Freight Selection
    // ========================================
    const freightOptions = document.querySelectorAll('input[name="frete"]');
    const summaryFrete = document.getElementById('summaryFrete');
    
    freightOptions.forEach(option => {
        option.addEventListener('change', function() {
            updateCheckoutSummary();
        });
    });
    
    // ========================================
    // Payment Method Toggle
    // ========================================
    const paymentOptions = document.querySelectorAll('input[name="pagamento"]');
    const cartaoFields = document.getElementById('cartaoFields');
    
    paymentOptions.forEach(option => {
        option.addEventListener('change', function() {
            if (this.value === 'cartao') {
                cartaoFields.style.display = 'block';
            } else {
                cartaoFields.style.display = 'none';
            }
            updateCheckoutSummary();
        });
    });
    
    // ========================================
    // Update Checkout Summary
    // ========================================
    function updateCheckoutSummary() {
        const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        
        // Get selected freight
        const selectedFreight = document.querySelector('input[name="frete"]:checked');
        const freightPrice = selectedFreight ? parseFloat(selectedFreight.dataset.price) : 25.00;
        
        const total = subtotal + freightPrice;
        
        // Update summary
        document.getElementById('summarySubtotal').textContent = `R$ ${subtotal.toFixed(2).replace('.', ',')}`;
        document.getElementById('summaryFrete').textContent = freightPrice === 0 ? 'Grátis' : `R$ ${freightPrice.toFixed(2).replace('.', ',')}`;
        document.getElementById('summaryTotal').textContent = `R$ ${total.toFixed(2).replace('.', ',')}`;
    }
    
    // ========================================
    // Checkout Form Submission
    // ========================================
    if (checkoutForm) {
        checkoutForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // Get form data
            const formData = new FormData(this);
            const nome = formData.get('nome');
            const cpf = formData.get('cpf');
            const email = formData.get('email');
            const telefone = formData.get('telefone');
            const cep = formData.get('cep');
            const rua = formData.get('rua');
            const numero = formData.get('numero');
            const complemento = formData.get('complemento');
            const bairro = formData.get('bairro');
            const cidade = formData.get('cidade');
            const estado = formData.get('estado');
            const freight = document.querySelector('input[name="frete"]:checked');
            const pagamento = document.querySelector('input[name="pagamento"]:checked');
            
            // Get totals
            const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
            const freightPrice = freight ? parseFloat(freight.dataset.price) : 25.00;
            const total = subtotal + freightPrice;
            
            // Build order summary
            let orderItems = cart.map(item => `- ${item.name} (${item.size}) x${item.quantity}: R$ ${(item.price * item.quantity).toFixed(2).replace('.', ',')}`).join('\n');
            
            // Build delivery address
            let deliveryAddress = `${rua}, ${numero}${complemento ? ', ' + complemento : ''}\n${bairro} - ${cidade}/${estado}\nCEP: ${cep}`;
            
            // Show success message
            const message = `✅ *PEDIDO CONFIRMADO - NS CLOSET*\n\n` +
                `📋 *Dados do Cliente:*\n` +
                `Nome: ${nome}\n` +
                `CPF: ${cpf}\n` +
                `E-mail: ${email}\n` +
                `Telefone: ${telefone}\n\n` +
                `📦 *Endereço de Entrega:*\n${deliveryAddress}\n\n` +
                `🚚 *Frete:* ${freight ? freight.nextElementSibling.querySelector('.frete-nome').textContent : 'SEDEX'} (${freightPrice === 0 ? 'Grátis' : 'R$ ' + freightPrice.toFixed(2).replace('.', ',')})\n\n` +
                `💳 *Pagamento:* ${pagamento ? pagamento.nextElementSibling.textContent.trim() : 'Cartão'}\n\n` +
                `🛒 *Itens do Pedido:*\n${orderItems}\n\n` +
                `💰 *Total:* R$ ${total.toFixed(2).replace('.', ',')}\n\n` +
                `Obrigado pela compra! Em breve você receberá Updates sobre o entrega.`;
            
            // Show notification with order details
            showNotification('Pedido confirmado! Verifique os detalhes.');
            
            // Display order confirmation
            alert(`PEDIDO REALIZADO COM SUCESSO!\n\n` +
                `Cliente: ${nome}\n` +
                `E-mail: ${email}\n\n` +
                `Endereço de entrega:\n${deliveryAddress}\n\n` +
                `Frete: ${freight ? freight.nextElementSibling.querySelector('.frete-nome').textContent : 'SEDEX'}\n` +
                `Pagamento: ${pagamento ? pagamento.nextElementSibling.textContent.trim() : 'Cartão'}\n\n` +
                `ITENS:\n${orderItems}\n\n` +
                `TOTAL: R$ ${total.toFixed(2).replace('.', ',')}\n\n` +
                `Obrigado pela compra!`);
            
            // Reset cart and forms
            cart = [];
            updateCartUI();
            checkoutForm.reset();
            checkoutModal.classList.remove('active');
            document.body.style.overflow = '';
        });
    }
    
    // ========================================
    // Input Masks
    // ========================================
    const cpfInput = document.getElementById('cpf');
    const telefoneInput = document.getElementById('telefone');
    const cepInput = document.getElementById('cep');
    const numeroCartaoInput = document.getElementById('numeroCartao');
    const validadeInput = document.getElementById('validade');
    
    if (cpfInput) {
        cpfInput.addEventListener('input', function(e) {
            let value = e.target.value.replace(/\D/g, '');
            if (value.length > 11) value = value.slice(0, 11);
            value = value.replace(/(\d{3})(\d)/, '$1.$2');
            value = value.replace(/(\d{3})(\d)/, '$1.$2');
            value = value.replace(/(\d{3})(\d{1,2})$/, '$1-$2');
            e.target.value = value;
        });
    }
    
    if (telefoneInput) {
        telefoneInput.addEventListener('input', function(e) {
            let value = e.target.value.replace(/\D/g, '');
            if (value.length > 11) value = value.slice(0, 11);
            value = value.replace(/(\d{2})(\d)/, '($1) $2');
            value = value.replace(/(\d{5})(\d{1,4})$/, '$1-$2');
            e.target.value = value;
        });
    }
    
    if (cepInput) {
        cepInput.addEventListener('input', function(e) {
            let value = e.target.value.replace(/\D/g, '');
            if (value.length > 8) value = value.slice(0, 8);
            value = value.replace(/(\d{5})(\d)/, '$1-$2');
            e.target.value = value;
        });
    }
    
    if (numeroCartaoInput) {
        numeroCartaoInput.addEventListener('input', function(e) {
            let value = e.target.value.replace(/\D/g, '');
            if (value.length > 16) value = value.slice(0, 16);
            value = value.replace(/(\d{4})(\d)/, '$1 $2');
            value = value.replace(/(\d{4}) (\d{4})(\d)/, '$1 $2 $3');
            value = value.replace(/(\d{4}) (\d{4}) (\d{4})(\d)/, '$1 $2 $3 $4');
            e.target.value = value;
        });
    }
    
    if (validadeInput) {
        validadeInput.addEventListener('input', function(e) {
            let value = e.target.value.replace(/\D/g, '');
            if (value.length > 4) value = value.slice(0, 4);
            value = value.replace(/(\d{2})(\d)/, '$1/$2');
            e.target.value = value;
        });
    }
    
    // ========================================
    // Header Scroll Effect
    // ========================================
    window.addEventListener('scroll', function() {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });

    // ========================================
    // Mobile Menu Toggle
    // ========================================
    const menuToggle = document.getElementById('menuToggle');
    const mobileMenu = document.getElementById('mobileMenu');
    
    if (menuToggle) {
        menuToggle.addEventListener('click', function() {
            mobileMenu.classList.toggle('active');
            
            const icon = menuToggle.querySelector('i');
            if (mobileMenu.classList.contains('active')) {
                icon.classList.remove('fa-bars');
                icon.classList.add('fa-times');
            } else {
                icon.classList.remove('fa-times');
                icon.classList.add('fa-bars');
            }
        });
    }

    // Close mobile menu when clicking on a link
    const mobileLinks = document.querySelectorAll('.mobile-nav-list a');
    mobileLinks.forEach(link => {
        link.addEventListener('click', function() {
            mobileMenu.classList.remove('active');
            const icon = menuToggle.querySelector('i');
            icon.classList.remove('fa-times');
            icon.classList.add('fa-bars');
        });
    });

    // ========================================
    // Smooth Scroll for Navigation Links
    // ========================================
    const navLinksAll = document.querySelectorAll('a[href^="#"]');
    
    navLinksAll.forEach(link => {
        link.addEventListener('click', function(e) {
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                const headerHeight = header.offsetHeight;
                const targetPosition = targetElement.offsetTop - headerHeight;
                
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });

    // ========================================
    // Product Quick View (Modal)
    // ========================================
    const quickViewButtons = document.querySelectorAll('.quick-view');
    
    quickViewButtons.forEach(button => {
        button.addEventListener('click', function(e) {
            e.preventDefault();
            
            const productCard = this.closest('.product-card');
            const productName = productCard.querySelector('.product-name').textContent;
            const productCategory = productCard.querySelector('.product-category').textContent;
            const productPrice = productCard.querySelector('.product-price').textContent;
            const productImage = productCard.querySelector('.product-image img').src;
            
            const modal = createProductModal(productName, productCategory, productPrice, productImage);
            document.body.appendChild(modal);
            
            setTimeout(() => {
                modal.classList.add('active');
            }, 10);
            
            const closeBtn = modal.querySelector('.modal-close');
            closeBtn.addEventListener('click', () => {
                modal.classList.remove('active');
                setTimeout(() => {
                    modal.remove();
                }, 300);
            });
            
            modal.addEventListener('click', function(e) {
                if (e.target === modal) {
                    modal.classList.remove('active');
                    setTimeout(() => {
                        modal.remove();
                    }, 300);
                }
            });
        });
    });

    // ========================================
    // Newsletter Form Submission
    // ========================================
    const newsletterForm = document.querySelector('.newsletter-form');
    
    if (newsletterForm) {
        newsletterForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const emailInput = this.querySelector('input[type="email"]');
            const email = emailInput.value;
            
            if (email) {
                showNotification('Obrigado! Você receberá nossas novidades em breve.');
                emailInput.value = '';
            }
        });
    }

    // ========================================
    // Contact Form Submission
    // ========================================
    const contactForm = document.querySelector('.contact-form');
    
    if (contactForm) {
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const formData = new FormData(this);
            const name = formData.get('name') || this.querySelector('input[type="text"]').value;
            
            showNotification(`Obrigado, ${name}! Sua mensagem foi enviada com sucesso.`);
            this.reset();
        });
    }

    // ========================================
    // Product Card Hover Animation
    // ========================================
    const productCards = document.querySelectorAll('.product-card');
    
    productCards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-5px)';
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0)';
        });
    });

    // ========================================
    // Scroll Reveal Animation
    // ========================================
    const revealElements = document.querySelectorAll('.products-grid, .about-grid, .features-grid, .contact-grid');
    
    const revealOnScroll = () => {
        revealElements.forEach(element => {
            const elementTop = element.getBoundingClientRect().top;
            const windowHeight = window.innerHeight;
            
            if (elementTop < windowHeight - 100) {
                element.style.opacity = '1';
                element.style.transform = 'translateY(0)';
            }
        });
    };
    
    revealElements.forEach(element => {
        element.style.opacity = '0';
        element.style.transform = 'translateY(30px)';
        element.style.transition = 'all 0.6s ease';
    });
    
    window.addEventListener('scroll', revealOnScroll);
    revealOnScroll();

});

// ========================================
// Helper Functions
// ========================================

// Create Product Modal
function createProductModal(name, category, price, image) {
    const modal = document.createElement('div');
    modal.className = 'product-modal';
    modal.innerHTML = `
        <div class="modal-content">
            <button class="modal-close">&times;</button>
            <div class="modal-grid">
                <div class="modal-image">
                    <img src="${image}" alt="${name}">
                </div>
                <div class="modal-info">
                    <span class="modal-category">${category}</span>
                    <h2 class="modal-title">${name}</h2>
                    <p class="modal-price">${price}</p>
                    <p class="modal-description">
                        Esta peça foi cuidadosamente selecionada para garantir 
                        qualidade e estilo. Perfeita para diversas ocasiões.
                    </p>
                    <div class="modal-sizes">
                        <span>Tamanho:</span>
                        <button class="size-btn">P</button>
                        <button class="size-btn">M</button>
                        <button class="size-btn">G</button>
                        <button class="size-btn">GG</button>
                    </div>
                    <div class="modal-quantity">
                        <span>Quantidade:</span>
                        <button class="qty-btn minus">-</button>
                        <input type="number" value="1" min="1" max="10">
                        <button class="qty-btn plus">+</button>
                    </div>
                    <button class="btn btn-primary modal-add-btn">Adicionar ao Carrinho</button>
                </div>
            </div>
        </div>
    `;
    
    const style = document.createElement('style');
    style.textContent = `
        .product-modal {
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background-color: rgba(0, 0, 0, 0.7);
            z-index: 2000;
            display: flex;
            align-items: center;
            justify-content: center;
            opacity: 0;
            visibility: hidden;
            transition: all 0.3s ease;
            padding: 20px;
        }
        
        .product-modal.active {
            opacity: 1;
            visibility: visible;
        }
        
        .modal-content {
            background-color: #fff;
            max-width: 800px;
            width: 100%;
            max-height: 90vh;
            overflow-y: auto;
            position: relative;
            transform: scale(0.9);
            transition: all 0.3s ease;
        }
        
        .product-modal.active .modal-content {
            transform: scale(1);
        }
        
        .modal-close {
            position: absolute;
            top: 15px;
            right: 20px;
            font-size: 32px;
            color: #1a1a1a;
            z-index: 10;
            background: none;
            border: none;
            cursor: pointer;
            line-height: 1;
        }
        
        .modal-close:hover {
            color: #9b59b6;
        }
        
        .modal-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
        }
        
        .modal-image img {
            width: 100%;
            height: 100%;
            object-fit: cover;
            min-height: 400px;
        }
        
        .modal-info {
            padding: 40px;
            display: flex;
            flex-direction: column;
            justify-content: center;
        }
        
        .modal-category {
            font-size: 13px;
            text-transform: uppercase;
            letter-spacing: 2px;
            color: #666;
            margin-bottom: 10px;
        }
        
        .modal-title {
            font-family: 'Playfair Display', serif;
            font-size: 28px;
            font-weight: 600;
            color: #1a1a1a;
            margin-bottom: 15px;
        }
        
        .modal-price {
            font-size: 24px;
            font-weight: 600;
            color: #9b59b6;
            margin-bottom: 20px;
        }
        
        .modal-description {
            font-size: 15px;
            color: #666;
            line-height: 1.7;
            margin-bottom: 25px;
        }
        
        .modal-sizes, .modal-quantity {
            display: flex;
            align-items: center;
            gap: 10px;
            margin-bottom: 20px;
        }
        
        .modal-sizes span, .modal-quantity span {
            font-size: 14px;
            font-weight: 500;
            color: #1a1a1a;
            min-width: 90px;
        }
        
        .size-btn, .qty-btn {
            width: 40px;
            height: 40px;
            border: 1px solid #e5e5e5;
            background: #fff;
            cursor: pointer;
            transition: all 0.3s ease;
            font-size: 14px;
        }
        
        .size-btn:hover, .qty-btn:hover {
            border-color: #9b59b6;
            background: #9b59b6;
            color: #fff;
        }
        
        .modal-quantity input {
            width: 50px;
            height: 40px;
            text-align: center;
            border: 1px solid #e5e5e5;
            font-size: 16px;
        }
        
        .modal-add-btn {
            width: 100%;
        }
        
        @media (max-width: 768px) {
            .modal-grid {
                grid-template-columns: 1fr;
            }
            
            .modal-image img {
                min-height: 300px;
            }
            
            .modal-info {
                padding: 30px 20px;
            }
        }
    `;
    document.head.appendChild(style);
    
    setTimeout(() => {
        const minusBtn = modal.querySelector('.minus');
        const plusBtn = modal.querySelector('.plus');
        const input = modal.querySelector('.modal-quantity input');
        
        minusBtn.addEventListener('click', () => {
            if (input.value > 1) {
                input.value = parseInt(input.value) - 1;
            }
        });
        
        plusBtn.addEventListener('click', () => {
            if (input.value < 10) {
                input.value = parseInt(input.value) + 1;
            }
        });
        
        const addBtn = modal.querySelector('.modal-add-btn');
        addBtn.addEventListener('click', () => {
            const cartCountElement = document.querySelector('.cart-count');
            let cartCount = parseInt(cartCountElement.textContent) || 0;
            cartCount += parseInt(input.value);
            cartCountElement.textContent = cartCount;
            
            showNotification(`${name} adicionado ao carrinho!`);
            
            modal.classList.remove('active');
            setTimeout(() => {
                modal.remove();
            }, 300);
        });
    }, 100);
    
    return modal;
}

// Show Notification
function showNotification(message) {
    const existingNotification = document.querySelector('.notification');
    if (existingNotification) {
        existingNotification.remove();
    }
    
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.innerHTML = `
        <i class="fas fa-check-circle"></i>
        <span>${message}</span>
    `;
    
    const style = document.createElement('style');
    style.textContent = `
        .notification {
            position: fixed;
            bottom: 30px;
            right: 30px;
            background-color: #1a1a1a;
            color: #fff;
            padding: 15px 25px;
            border-radius: 5px;
            display: flex;
            align-items: center;
            gap: 12px;
            z-index: 3000;
            animation: slideIn 0.3s ease, slideOut 0.3s ease 2.7s;
            box-shadow: 0 5px 20px rgba(0, 0, 0, 0.2);
        }
        
        .notification i {
            font-size: 20px;
            color: #9b59b6;
        }
        
        .notification span {
            font-size: 14px;
        }
        
        @keyframes slideIn {
            from {
                transform: translateX(100%);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }
        
        @keyframes slideOut {
            from {
                transform: translateX(0);
                opacity: 1;
            }
            to {
                transform: translateX(100%);
                opacity: 0;
            }
        }
        
        @media (max-width: 480px) {
            .notification {
                left: 20px;
                right: 20px;
                bottom: 20px;
            }
        }
    `;
    document.head.appendChild(style);
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

