// ===== ОСНОВНЫЕ ФУНКЦИИ =====

// Функция для создания ripple эффекта
function createRipple(event) {
    const button = event.currentTarget;
    const ripple = document.createElement('span');
    const rect = button.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const x = event.clientX - rect.left - size / 2;
    const y = event.clientY - rect.top - size / 2;
    
    ripple.style.cssText = `
        position: absolute;
        border-radius: 50%;
        background: rgba(255, 255, 255, 0.3);
        transform: scale(0);
        animation: ripple-animation 0.6s linear;
        width: ${size}px;
        height: ${size}px;
        top: ${y}px;
        left: ${x}px;
        pointer-events: none;
    `;
    
    button.appendChild(ripple);
    
    setTimeout(() => {
        ripple.remove();
    }, 600);
}

// Форматирование телефона
function formatPhoneNumber(input) {
    let value = input.value.replace(/\D/g, '');
    
    if (value.startsWith('998')) {
        value = value.substring(3);
    }
    
    if (value.length > 2) {
        value = value.substring(0, 2) + ' ' + value.substring(2);
    }
    if (value.length > 6) {
        value = value.substring(0, 6) + ' ' + value.substring(6);
    }
    if (value.length > 9) {
        value = value.substring(0, 9) + ' ' + value.substring(9);
    }
    
    value = value.substring(0, 12);
    input.value = value;
}

// Частицы
function createModalParticles() {
    const container = document.getElementById('modalParticles');
    if (!container) return;
    
    container.innerHTML = '';
    for (let i = 0; i < 20; i++) {
        const particle = document.createElement('div');
        particle.className = 'modal-particle';
        particle.style.cssText = `
            left: ${Math.random() * 100}%;
            animation-delay: ${Math.random() * 6}s;
            background: ${Math.random() > 0.7 ? '#FFD166' : '#FF6B35'};
            width: ${Math.random() * 3 + 1}px;
            height: ${Math.random() * 3 + 1}px;
            opacity: ${Math.random() * 0.3 + 0.1};
        `;
        container.appendChild(particle);
    }
}

// Открыть модалку
function openModal() {
    const modal = document.getElementById('modalOverlay');
    if (!modal) return;
    
    createModalParticles();
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

// Закрыть модалку
function closeModal() {
    const modal = document.getElementById('modalOverlay');
    if (!modal) return;
    
    modal.classList.remove('active');
    document.body.style.overflow = 'auto';
}

// ОТПРАВКА В GOOGLE SHEETS (без age)
function sendToGoogleSheets(data) {
    return new Promise((resolve) => {
        const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbyYvgfr0yEvVXNCUm_NoMhzFMONEOEwWhaoJ6cpwI9KKwRP1ffwCjsH0QHlQXhdD1m7/exec';
        
        // Формируем параметры (без age)
        const params = new URLSearchParams({
            name: data.name,
            phone: data.phone
        }).toString();
        
        const url = `${SCRIPT_URL}?${params}`;
        
        // ПРОСТОЙ И РАБОЧИЙ СПОСОБ: создаем изображение
        const img = document.createElement('img');
        img.src = url;
        img.style.display = 'none';
        img.onload = function() {
            console.log('Данные отправлены в Google Sheets');
            document.body.removeChild(img);
            resolve(true);
        };
        img.onerror = function() {
            console.log('Данные отправлены (даже если ошибка)');
            document.body.removeChild(img);
            resolve(true);
        };
        
        document.body.appendChild(img);
    });
}

// ===== ЗАПУСК ПРИ ЗАГРУЗКЕ СТРАНИЦЫ =====
document.addEventListener('DOMContentLoaded', function() {
    
    // 1. Частицы для warning-box
    const particlesContainer = document.getElementById('particles');
    if (particlesContainer) {
        for (let i = 0; i < 30; i++) {
            const particle = document.createElement('div');
            particle.className = 'particle';
            particle.style.cssText = `
                left: ${Math.random() * 100}%;
                animation-delay: ${Math.random() * 6}s;
                opacity: ${Math.random() * 0.3 + 0.1};
                background: ${Math.random() > 0.5 ? '#FF6B35' : '#FFD166'};
            `;
            particlesContainer.appendChild(particle);
        }
    }
    
    // 2. CSS для ripple
    const style = document.createElement('style');
    style.textContent = `
        @keyframes ripple-animation {
            to {
                transform: scale(4);
                opacity: 0;
            }
        }
    `;
    document.head.appendChild(style);
    
    // 3. Находим элементы
    const warningButton = document.querySelector('.warning-button');
    const modalClose = document.getElementById('modalClose');
    const modalOverlay = document.getElementById('modalOverlay');
    const contactForm = document.getElementById('contactForm');
    const phoneInput = contactForm ? contactForm.querySelector('.phone-input') : null;
    
    // 4. Открыть модалку
    if (warningButton) {
        warningButton.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            openModal();
        });
    }
    
    // 5. Закрыть модалку
    if (modalClose) {
        modalClose.addEventListener('click', closeModal);
    }
    
    if (modalOverlay) {
        modalOverlay.addEventListener('click', function(e) {
            if (e.target === this) {
                closeModal();
            }
        });
    }
    
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && modalOverlay && modalOverlay.classList.contains('active')) {
            closeModal();
        }
    });
    
    // 6. Форматирование телефона
    if (phoneInput) {
        phoneInput.addEventListener('input', function() {
            formatPhoneNumber(this);
        });
    }
    
    // 7. ОТПРАВКА ФОРМЫ - РАБОЧИЙ КОД (без age)
    if (contactForm) {
        contactForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const submitBtn = this.querySelector('.submit-button');
            const successMessage = document.getElementById('successMessage');
            const originalText = submitBtn.innerHTML;
            
            // Получаем данные (без age)
            const nameInput = this.querySelector('[name="name"]');
            const phoneInput = this.querySelector('[name="phone"]');
            
            const name = nameInput ? nameInput.value.trim() : '';
            let phone = phoneInput ? phoneInput.value.trim() : '';
            
            // Валидация (без age)
            if (!name || !phone) {
                alert('Iltimos, barcha maydonlarni to\'ldiring');
                return;
            }
            
            // Чистим телефон
            phone = phone.replace(/\s/g, '');
            if (phone.length !== 9) {
                alert('Iltimos, to\'g\'ri telefon raqam kiriting (9 raqam)');
                return;
            }
            
            const fullPhone = '+998' + phone;
            
            // Показываем загрузку
            submitBtn.innerHTML = '⏳ YUBORILMOQDA...';
            submitBtn.disabled = true;
            
            try {
                // ОТПРАВЛЯЕМ В GOOGLE SHEETS (без age)
                console.log('Отправляем:', { name, phone: fullPhone });
                await sendToGoogleSheets({
                    name: name,
                    phone: fullPhone
                });
                console.log('Успешно отправлено!');
                
                // Показываем успех
                this.style.display = 'none';
                if (successMessage) successMessage.style.display = 'block';
                
                // Закрываем через 3 секунды
                setTimeout(() => {
                    closeModal();
                    
                    setTimeout(() => {
                        this.style.display = 'block';
                        if (successMessage) successMessage.style.display = 'none';
                        this.reset();
                        submitBtn.innerHTML = originalText;
                        submitBtn.disabled = false;
                    }, 300);
                }, 3000);
                
            } catch (error) {
                console.error('Ошибка:', error);
                alert('Yuborishda xatolik. Qaytadan urinib ko\'ring.');
                submitBtn.innerHTML = originalText;
                submitBtn.disabled = false;
            }
        });
    }
    
    // 8. Анимации при скролле
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -100px 0px'
    });
    
    document.querySelectorAll('.mentor-info, .stat-card, .highlight, .warning-box').forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(el);
    });
    
    // 9. Эффекты при наведении
    document.querySelectorAll('.stat-card, .highlight, .social-link').forEach(el => {
        el.addEventListener('mouseenter', function() {
            this.style.boxShadow = '0 15px 30px rgba(255, 107, 53, 0.3)';
        });
        
        el.addEventListener('mouseleave', function() {
            this.style.boxShadow = '';
        });
    });
});









// Функция открытия модалки для кнопок
function openModal() {
    const modal = document.getElementById('modalOverlay');
    if (!modal) return;
    
    // Создаем частицы для модалки
    const particlesContainer = document.getElementById('modalParticles');
    if (particlesContainer) {
        particlesContainer.innerHTML = '';
        for (let i = 0; i < 20; i++) {
            const particle = document.createElement('div');
            particle.className = 'modal-particle';
            particle.style.cssText = `
                left: ${Math.random() * 100}%;
                animation-delay: ${Math.random() * 6}s;
                background: ${Math.random() > 0.7 ? '#FFD166' : '#FF6B35'};
                width: ${Math.random() * 3 + 1}px;
                height: ${Math.random() * 3 + 1}px;
                opacity: ${Math.random() * 0.3 + 0.1};
            `;
            particlesContainer.appendChild(particle);
        }
    }
    
    // Открываем модалку
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
    
    // Фокусируем на первое поле
    setTimeout(() => {
        const firstInput = modal.querySelector('.form-input');
        if (firstInput) firstInput.focus();
    }, 300);
}

// Убедитесь что обработчик для warning-button использует эту же функцию
document.addEventListener('DOMContentLoaded', function() {
    // ... существующий код ...
    
    // Для warning-button в warning-box
    const warningButton = document.querySelector('.warning-button');
    if (warningButton) {
        warningButton.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            openModal();
        });
    }
    
    // ... остальной существующий код ...
});