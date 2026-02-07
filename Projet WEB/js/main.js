
// Attendre que le DOM soit complètement chargé
document.addEventListener('DOMContentLoaded', function() {
    console.log('Site Groupe La Passerelle chargé');
    
    // Initialiser toutes les fonctionnalités
    initThemeToggle();
    initScrollToTop();
    initAnimations();
    initCounters();
    initNotifications();
    initTooltips();
    initModals();
    initSmoothScroll();
    initCookieConsent();
    
    // Vérifier si on est sur la page d'accueil pour initialiser le carousel
    if (document.querySelector('.carousel')) {
        initCarousel();
    }
    
    // Vérifier si on est sur la page contact pour initialiser la carte
    if (document.getElementById('map')) {
        initMap();
    }
});

/* ========== GESTION DU THÈME ========== */
function initThemeToggle() {
    const themeToggle = document.getElementById('theme-toggle');
    const themeIcon = themeToggle?.querySelector('i');
    
    if (!themeToggle) return;
    
    // Vérifier le thème stocké ou la préférence système
    const savedTheme = localStorage.getItem('theme');
    const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    
    // Appliquer le thème
    if (savedTheme === 'dark' || (!savedTheme && systemPrefersDark)) {
        document.documentElement.setAttribute('data-theme', 'dark');
        if (themeIcon) themeIcon.className = 'fas fa-sun';
    } else {
        document.documentElement.setAttribute('data-theme', 'light');
        if (themeIcon) themeIcon.className = 'fas fa-moon';
    }
    
    // Gérer le clic sur le bouton de thème
    themeToggle.addEventListener('click', function() {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        
        // Appliquer le nouveau thème
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
        
        // Mettre à jour l'icône
        if (themeIcon) {
            themeIcon.className = newTheme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
        }
        
        // Ajouter une classe de transition pour une animation fluide
        document.body.classList.add('theme-transition');
        setTimeout(() => {
            document.body.classList.remove('theme-transition');
        }, 500);
        
        // Notifier le changement de thème
        showNotification('Thème ' + (newTheme === 'dark' ? 'sombre' : 'clair') + ' activé', 'success');
    });
}

/* ========== SCROLL TO TOP ========== */
function initScrollToTop() {
    // Créer le bouton
    const scrollButton = document.createElement('button');
    scrollButton.className = 'scroll-to-top';
    scrollButton.innerHTML = '<i class="fas fa-chevron-up"></i>';
    scrollButton.setAttribute('aria-label', 'Retour en haut');
    document.body.appendChild(scrollButton);
    
    // Afficher/masquer le bouton selon le scroll
    function toggleScrollButton() {
        if (window.scrollY > 300) {
            scrollButton.classList.add('visible');
        } else {
            scrollButton.classList.remove('visible');
        }
    }
    
    // Scroll vers le haut
    scrollButton.addEventListener('click', function() {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });
    
    // Écouter l'événement scroll
    window.addEventListener('scroll', toggleScrollButton);
    toggleScrollButton(); // Vérifier l'état initial
}

/* ========== ANIMATIONS AU SCROLL ========== */
function initAnimations() {
    const animatedElements = document.querySelectorAll('[data-animate], .animate-on-scroll');
    
    if (!animatedElements.length) return;
    
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.1
    };
    
    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const element = entry.target;
                
                // Pour les éléments avec data-animate
                if (element.hasAttribute('data-animate')) {
                    const animation = element.getAttribute('data-animate');
                    const delay = element.getAttribute('data-delay') || '0';
                    
                    setTimeout(() => {
                        element.classList.add(`animate-${animation}`);
                        element.style.opacity = '1';
                    }, parseInt(delay));
                }
                
                // Pour les éléments avec classe animate-on-scroll
                if (element.classList.contains('animate-on-scroll')) {
                    element.classList.add('animated');
                }
                
                // Arrêter d'observer l'élément une fois animé
                observer.unobserve(element);
            }
        });
    }, observerOptions);
    
    animatedElements.forEach(element => {
        observer.observe(element);
    });
}

/* ========== COMPTEURS ANIMÉS ========== */
function initCounters() {
    const counters = document.querySelectorAll('.stat-number[data-count]');
    
    if (!counters.length) return;
    
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.5
    };
    
    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const counter = entry.target;
                const target = parseInt(counter.getAttribute('data-count'));
                const duration = 2000; // 2 secondes
                const step = target / (duration / 16); // 60fps
                let current = 0;
                
                const updateCounter = () => {
                    current += step;
                    if (current < target) {
                        counter.textContent = Math.floor(current);
                        requestAnimationFrame(updateCounter);
                    } else {
                        counter.textContent = target;
                    }
                };
                
                updateCounter();
                observer.unobserve(counter);
            }
        });
    }, observerOptions);
    
    counters.forEach(counter => {
        observer.observe(counter);
    });
}

/* ========== NOTIFICATIONS ========== */
function initNotifications() {
    // Créer le conteneur de notifications
    const notificationContainer = document.createElement('div');
    notificationContainer.id = 'notification-container';
    document.body.appendChild(notificationContainer);
}

function showNotification(message, type = 'info') {
    const container = document.getElementById('notification-container');
    if (!container) return;
    
    // Créer la notification
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas ${getNotificationIcon(type)}"></i>
            <span>${message}</span>
        </div>
        <button class="notification-close"><i class="fas fa-times"></i></button>
    `;
    
    // Ajouter au conteneur
    container.appendChild(notification);
    
    // Afficher avec animation
    setTimeout(() => {
        notification.classList.add('show');
    }, 10);
    
    // Fermer la notification
    const closeBtn = notification.querySelector('.notification-close');
    closeBtn.addEventListener('click', () => {
        closeNotification(notification);
    });
    
    // Fermer automatiquement après 5 secondes
    setTimeout(() => {
        if (notification.parentNode) {
            closeNotification(notification);
        }
    }, 5000);
    
    return notification;
}

function closeNotification(notification) {
    notification.classList.remove('show');
    setTimeout(() => {
        if (notification.parentNode) {
            notification.parentNode.removeChild(notification);
        }
    }, 300);
}

function getNotificationIcon(type) {
    switch (type) {
        case 'success': return 'fa-check-circle';
        case 'error': return 'fa-exclamation-circle';
        case 'warning': return 'fa-exclamation-triangle';
        case 'info': return 'fa-info-circle';
        default: return 'fa-info-circle';
    }
}

/* ========== TOOLTIPS ========== */
function initTooltips() {
    const tooltipElements = document.querySelectorAll('[data-tooltip]');
    
    tooltipElements.forEach(element => {
        element.classList.add('tooltip');
        
        // Créer le tooltip si nécessaire
        if (!element.querySelector('.tooltip-content')) {
            const tooltipText = element.getAttribute('data-tooltip');
            const tooltip = document.createElement('span');
            tooltip.className = 'tooltip-content';
            tooltip.textContent = tooltipText;
            element.appendChild(tooltip);
        }
    });
}

/* ========== MODALES ========== */
function initModals() {
    // Gérer l'ouverture des modales
    document.querySelectorAll('[data-modal]').forEach(trigger => {
        trigger.addEventListener('click', function(e) {
            e.preventDefault();
            const modalId = this.getAttribute('data-modal');
            const modal = document.getElementById(modalId);
            
            if (modal) {
                openModal(modal);
            }
        });
    });
    
    // Gérer la fermeture des modales
    document.querySelectorAll('.modal-close, .modal-overlay').forEach(closeBtn => {
        closeBtn.addEventListener('click', function() {
            const modal = this.closest('.modal');
            if (modal) {
                closeModal(modal);
            }
        });
    });
    
    // Fermer avec la touche Échap
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            const openModal = document.querySelector('.modal.show');
            if (openModal) {
                closeModal(openModal);
            }
        }
    });
}

function openModal(modal) {
    modal.classList.add('show');
    document.body.style.overflow = 'hidden'; // Empêcher le scroll
}

function closeModal(modal) {
    modal.classList.remove('show');
    document.body.style.overflow = ''; // Rétablir le scroll
}

/* ========== SCROLL DOUX ========== */
function initSmoothScroll() {
    // Gérer les liens internes
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            
            // Ignorer les liens vides
            if (href === '#') return;
            
            const target = document.querySelector(href);
            if (target) {
                e.preventDefault();
                
                // Calculer la position avec offset pour la navbar fixe
                const navbarHeight = document.querySelector('.navbar').offsetHeight;
                const targetPosition = target.offsetTop - navbarHeight;
                
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
                
                // Mettre à jour l'URL sans recharger la page
                history.pushState(null, null, href);
            }
        });
    });
}

/* ========== CONSENTEMENT COOKIES ========== */
function initCookieConsent() {
    const cookieConsent = document.getElementById('cookie-consent');
    
    if (!cookieConsent) return;
    
    // Vérifier si l'utilisateur a déjà donné son consentement
    const hasConsented = localStorage.getItem('cookies-consented');
    
    if (!hasConsented) {
        // Afficher la bannière de cookies après un délai
        setTimeout(() => {
            showCookieBanner();
        }, 2000);
    }
    
    // Gérer le clic sur le lien de politique de cookies
    cookieConsent.addEventListener('click', function(e) {
        e.preventDefault();
        showCookieSettings();
    });
}

function showCookieBanner() {
    const banner = document.createElement('div');
    banner.id = 'cookie-banner';
    banner.className = 'cookie-banner';
    banner.innerHTML = `
        <div class="cookie-content">
            <p>Nous utilisons des cookies pour améliorer votre expérience sur notre site. En continuant à naviguer, vous acceptez notre utilisation des cookies.</p>
            <div class="cookie-buttons">
                <button id="cookie-accept" class="btn btn-primary btn-small">Accepter</button>
                <button id="cookie-settings" class="btn btn-secondary btn-small">Paramètres</button>
                <button id="cookie-reject" class="btn btn-secondary btn-small">Refuser</button>
            </div>
        </div>
    `;
    
    document.body.appendChild(banner);
    
    // Animer l'entrée
    setTimeout(() => {
        banner.classList.add('show');
    }, 100);
    
    // Gérer les boutons
    document.getElementById('cookie-accept').addEventListener('click', () => {
        acceptCookies();
        banner.classList.remove('show');
        setTimeout(() => {
            document.body.removeChild(banner);
        }, 300);
    });
    
    document.getElementById('cookie-reject').addEventListener('click', () => {
        rejectCookies();
        banner.classList.remove('show');
        setTimeout(() => {
            document.body.removeChild(banner);
        }, 300);
    });
    
    document.getElementById('cookie-settings').addEventListener('click', () => {
        showCookieSettings();
    });
}

function showCookieSettings() {
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h3>Paramètres des cookies</h3>
                <button class="modal-close"><i class="fas fa-times"></i></button>
            </div>
            <div class="modal-body">
                <p>Vous pouvez configurer vos préférences de cookies ci-dessous :</p>
                
                <div class="cookie-setting">
                    <label>
                        <input type="checkbox" id="cookie-essential" checked disabled>
                        <strong>Cookies essentiels</strong>
                        <p>Nécessaires au fonctionnement du site. Ne peuvent pas être désactivés.</p>
                    </label>
                </div>
                
                <div class="cookie-setting">
                    <label>
                        <input type="checkbox" id="cookie-analytics">
                        <strong>Cookies analytiques</strong>
                        <p>Nous aident à comprendre comment vous utilisez notre site.</p>
                    </label>
                </div>
                
                <div class="cookie-setting">
                    <label>
                        <input type="checkbox" id="cookie-marketing">
                        <strong>Cookies marketing</strong>
                        <p>Utilisés pour personnaliser les publicités et le contenu.</p>
                    </label>
                </div>
            </div>
            <div class="modal-footer">
                <button id="cookie-save" class="btn btn-primary">Enregistrer les préférences</button>
                <button class="btn btn-secondary modal-close">Annuler</button>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    // Restaurer les préférences existantes
    const preferences = JSON.parse(localStorage.getItem('cookie-preferences') || '{}');
    document.getElementById('cookie-analytics').checked = preferences.analytics !== false;
    document.getElementById('cookie-marketing').checked = preferences.marketing !== false;
    
    openModal(modal);
    
    // Sauvegarder les préférences
    document.getElementById('cookie-save').addEventListener('click', () => {
        const newPreferences = {
            analytics: document.getElementById('cookie-analytics').checked,
            marketing: document.getElementById('cookie-marketing').checked
        };
        
        localStorage.setItem('cookie-preferences', JSON.stringify(newPreferences));
        localStorage.setItem('cookies-consented', 'true');
        
        closeModal(modal);
        showNotification('Préférences de cookies enregistrées', 'success');
    });
    
    // Fermer la modal
    modal.querySelectorAll('.modal-close').forEach(btn => {
        btn.addEventListener('click', () => {
            closeModal(modal);
            setTimeout(() => {
                document.body.removeChild(modal);
            }, 300);
        });
    });
}

function acceptCookies() {
    localStorage.setItem('cookies-consented', 'true');
    localStorage.setItem('cookie-preferences', JSON.stringify({
        analytics: true,
        marketing: true
    }));
    
    showNotification('Préférences de cookies enregistrées', 'success');
}

function rejectCookies() {
    localStorage.setItem('cookies-consented', 'true');
    localStorage.setItem('cookie-preferences', JSON.stringify({
        analytics: false,
        marketing: false
    }));
    
    showNotification('Préférences de cookies enregistrées', 'info');
}

/* ========== CAROUSEL ========== */
function initCarousel() {
    const carousel = document.querySelector('.carousel');
    const slides = carousel?.querySelectorAll('.carousel-slide');
    const prevBtn = document.getElementById('prev-btn');
    const nextBtn = document.getElementById('next-btn');
    const dotsContainer = document.getElementById('carousel-dots');
    
    if (!carousel || !slides.length) return;
    
    let currentSlide = 0;
    let slideInterval;
    
    // Créer les diapositives si elles n'existent pas
    if (slides.length === 0) {
        createTestimonialSlides();
    }
    
    // Créer les points de navigation
    createDots();
    
    // Afficher la première diapositive
    showSlide(currentSlide);
    
    // Démarrer l'autoplay
    startAutoPlay();
    
    // Gérer les boutons précédent/suivant
    if (prevBtn) {
        prevBtn.addEventListener('click', () => {
            prevSlide();
            resetAutoPlay();
        });
    }
    
    if (nextBtn) {
        nextBtn.addEventListener('click', () => {
            nextSlide();
            resetAutoPlay();
        });
    }
    
    // Gérer le clic sur les points
    if (dotsContainer) {
        dotsContainer.addEventListener('click', (e) => {
            if (e.target.classList.contains('carousel-dot')) {
                const index = parseInt(e.target.getAttribute('data-index'));
                goToSlide(index);
                resetAutoPlay();
            }
        });
    }
    
    // Pause au survol
    carousel.addEventListener('mouseenter', () => {
        clearInterval(slideInterval);
    });
    
    carousel.addEventListener('mouseleave', () => {
        startAutoPlay();
    });
    
    // Fonctions du carousel
    function showSlide(index) {
        // Masquer toutes les diapositives
        slides.forEach(slide => {
            slide.classList.remove('active');
        });
        
        // Afficher la diapositive active
        slides[index].classList.add('active');
        
        // Mettre à jour les points
        updateDots(index);
        
        // Mettre à jour l'index courant
        currentSlide = index;
    }
    
    function nextSlide() {
        let nextIndex = currentSlide + 1;
        if (nextIndex >= slides.length) {
            nextIndex = 0;
        }
        showSlide(nextIndex);
    }
    
    function prevSlide() {
        let prevIndex = currentSlide - 1;
        if (prevIndex < 0) {
            prevIndex = slides.length - 1;
        }
        showSlide(prevIndex);
    }
    
    function goToSlide(index) {
        if (index >= 0 && index < slides.length) {
            showSlide(index);
        }
    }
    
    function createDots() {
        if (!dotsContainer) return;
        
        dotsContainer.innerHTML = '';
        for (let i = 0; i < slides.length; i++) {
            const dot = document.createElement('button');
            dot.className = 'carousel-dot';
            if (i === 0) dot.classList.add('active');
            dot.setAttribute('data-index', i);
            dot.setAttribute('aria-label', `Aller à la diapositive ${i + 1}`);
            dotsContainer.appendChild(dot);
        }
    }
    
    function updateDots(index) {
        const dots = dotsContainer?.querySelectorAll('.carousel-dot');
        if (!dots) return;
        
        dots.forEach(dot => {
            dot.classList.remove('active');
        });
        
        if (dots[index]) {
            dots[index].classList.add('active');
        }
    }
    
    function startAutoPlay() {
        clearInterval(slideInterval);
        slideInterval = setInterval(nextSlide, 5000); // Changer toutes les 5 secondes
    }
    
    function resetAutoPlay() {
        startAutoPlay();
    }
    
    function createTestimonialSlides() {
        const testimonials = [
            {
                name: "kengue rodilene",
                role: "Directrice Technique, TechCorp",
                content: "Le Groupe La Passerelle a transformé notre infrastructure réseau avec une expertise remarquable. Leur équipe est réactive et professionnelle.",
                rating: 5
            },
            {
                name: "pemba sylviana",
                role: "CEO, DataSolutions",
                content: "Leur expertise en analyse de données nous a permis d'optimiser nos processus décisionnels. Des résultats concrets en moins de 3 mois.",
                rating: 5
            },
            {
                name: "makaya juliana",
                role: "CTO, InnovSoft",
                content: "Le développement de notre application mobile a été réalisé dans les délais et avec une qualité exceptionnelle. Un partenaire de confiance.",
                rating: 5
            }
        ];
        
        testimonials.forEach((testimonial, index) => {
            const slide = document.createElement('div');
            slide.className = 'carousel-slide';
            slide.innerHTML = `
                <div class="testimonial-content">
                    <div class="testimonial-rating">
                        ${'★'.repeat(testimonial.rating)}${'☆'.repeat(5 - testimonial.rating)}
                    </div>
                    <p class="testimonial-text">"${testimonial.content}"</p>
                    <div class="testimonial-author">
                        <strong>${testimonial.name}</strong>
                        <span>${testimonial.role}</span>
                    </div>
                </div>
            `;
            carousel.appendChild(slide);
        });
    }
}

/* ========== CARTE INTERACTIVE ========== */
function initMap() {
    const mapElement = document.getElementById('map');
    
    if (!mapElement) return;
    
    try {
        // Coordonnées du siège social
        const coordinates = [48.8566, 2.3522]; // POINTE-NOIRE
        
        // Créer la carte
        const map = L.map('map').setView(coordinates, 15);
        
        // Ajouter les tuiles OpenStreetMap
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap contributors',
            maxZoom: 19
        }).addTo(map);
        
        // Ajouter un marqueur
        const marker = L.marker(coordinates).addTo(map);
        marker.bindPopup('<b>Groupe La Passerelle</b><br>123 Avenue de la Technologie<br>75000 POINTE-NOIRE').openPopup();
        
        // Centrer la carte sur le marqueur
        map.setView(coordinates, 15);
        
        // Gérer le redimensionnement
        window.addEventListener('resize', () => {
            map.invalidateSize();
        });
        
    } catch (error) {
        console.error('Erreur lors du chargement de la carte:', error);
        mapElement.innerHTML = `
            <div class="map-error">
                <i class="fas fa-map-marked-alt"></i>
                <p>Impossible de charger la carte. Voici notre adresse :</p>
                <address>
                    <strong>Groupe La Passerelle</strong><br>
                    123 Avenue de la Technologie<br>
                    75000 POINTE-NOIRE
                </address>
            </div>
        `;
    }
}

/* ========== UTILITAIRES ========== */
// Formater les nombres
function formatNumber(number) {
    return number.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}

// Vérifier si un élément est visible dans le viewport
function isInViewport(element) {
    const rect = element.getBoundingClientRect();
    return (
        rect.top >= 0 &&
        rect.left >= 0 &&
        rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) &&
        rect.right <= (window.innerWidth || document.documentElement.clientWidth)
    );
}

// Désactiver les formulaires pendant l'envoi
function disableForm(form, disable = true) {
    const inputs = form.querySelectorAll('input, textarea, select, button');
    inputs.forEach(input => {
        if (disable) {
            input.setAttribute('disabled', 'disabled');
        } else {
            input.removeAttribute('disabled');
        }
    });
}

// Copier du texte dans le presse-papier
function copyToClipboard(text) {
    navigator.clipboard.writeText(text)
        .then(() => {
            showNotification('Texte copié dans le presse-papier', 'success');
        })
        .catch(err => {
            console.error('Erreur lors de la copie:', err);
            showNotification('Erreur lors de la copie', 'error');
        });
}

// Gérer les erreurs de chargement d'images
document.addEventListener('DOMContentLoaded', function() {
    document.querySelectorAll('img').forEach(img => {
        img.addEventListener('error', function() {
            this.src = 'https://via.placeholder.com/400x300?text=Image+non+disponible';
            this.alt = 'Image non disponible';
        });
    });
});