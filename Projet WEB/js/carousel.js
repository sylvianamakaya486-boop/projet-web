
class Carousel {
    constructor(container) {
        this.container = container;
        this.carousel = this.container.querySelector('.carousel');
        this.slides = this.carousel.querySelectorAll('.carousel-slide');
        this.prevBtn = this.container.querySelector('.carousel-btn.prev');
        this.nextBtn = this.container.querySelector('.carousel-btn.next');
        this.dotsContainer = this.container.querySelector('.carousel-dots');
        
        this.currentSlide = 0;
        this.slideInterval = null;
        this.isPaused = false;
        
        this.init();
    }
    
    init() {
        // Vérifier s'il y a des slides
        if (this.slides.length === 0) {
            this.createDefaultSlides();
        }
        
        // Initialiser les slides
        this.slides.forEach((slide, index) => {
            slide.setAttribute('data-index', index);
            slide.setAttribute('aria-hidden', index !== 0);
        });
        
        // Créer les dots de navigation
        this.createDots();
        
        // Afficher la première slide
        this.showSlide(this.currentSlide);
        
        // Démarrer l'autoplay
        this.startAutoPlay();
        
        // Ajouter les événements
        this.addEventListeners();
        
        // Mettre à jour l'accessibilité
        this.updateAccessibility();
    }
    
    createDefaultSlides() {
        const defaultSlides = [
            {
                title: "Expertise Réseaux",
                description: "Des solutions réseau performantes et sécurisées pour votre entreprise.",
                icon: "fas fa-network-wired"
            },
            {
                title: "Analyse de Données",
                description: "Transformez vos données en insights actionnables pour une meilleure prise de décision.",
                icon: "fas fa-chart-line"
            },
            {
                title: "Développement Logiciel",
                description: "Applications sur mesure pour répondre à vos besoins spécifiques.",
                icon: "fas fa-code"
            },
            {
                title: "Sécurité Informatique",
                description: "Protégez vos actifs numériques avec nos solutions de cybersécurité avancées.",
                icon: "fas fa-shield-alt"
            }
        ];
        
        defaultSlides.forEach((slideData, index) => {
            const slide = document.createElement('div');
            slide.className = 'carousel-slide';
            slide.innerHTML = `
                <div class="slide-content">
                    <div class="slide-icon">
                        <i class="${slideData.icon}"></i>
                    </div>
                    <h3>${slideData.title}</h3>
                    <p>${slideData.description}</p>
                </div>
            `;
            this.carousel.appendChild(slide);
        });
        
        // Mettre à jour la référence aux slides
        this.slides = this.carousel.querySelectorAll('.carousel-slide');
    }
    
    createDots() {
        if (!this.dotsContainer) return;
        
        this.dotsContainer.innerHTML = '';
        
        for (let i = 0; i < this.slides.length; i++) {
            const dot = document.createElement('button');
            dot.className = 'carousel-dot';
            dot.setAttribute('data-index', i);
            dot.setAttribute('aria-label', `Aller à la diapositive ${i + 1}`);
            
            if (i === this.currentSlide) {
                dot.classList.add('active');
            }
            
            this.dotsContainer.appendChild(dot);
        }
    }
    
    showSlide(index) {
        // Masquer toutes les slides
        this.slides.forEach(slide => {
            slide.classList.remove('active');
            slide.setAttribute('aria-hidden', 'true');
        });
        
        // Afficher la slide active
        this.slides[index].classList.add('active');
        this.slides[index].setAttribute('aria-hidden', 'false');
        
        // Mettre à jour les dots
        this.updateDots(index);
        
        // Mettre à jour l'index courant
        this.currentSlide = index;
        
        // Mettre à jour l'accessibilité
        this.updateAccessibility();
    }
    
    nextSlide() {
        let nextIndex = this.currentSlide + 1;
        if (nextIndex >= this.slides.length) {
            nextIndex = 0;
        }
        this.showSlide(nextIndex);
    }
    
    prevSlide() {
        let prevIndex = this.currentSlide - 1;
        if (prevIndex < 0) {
            prevIndex = this.slides.length - 1;
        }
        this.showSlide(prevIndex);
    }
    
    goToSlide(index) {
        if (index >= 0 && index < this.slides.length) {
            this.showSlide(index);
        }
    }
    
    updateDots(index) {
        const dots = this.dotsContainer?.querySelectorAll('.carousel-dot');
        if (!dots) return;
        
        dots.forEach(dot => {
            dot.classList.remove('active');
        });
        
        if (dots[index]) {
            dots[index].classList.add('active');
        }
    }
    
    startAutoPlay() {
        this.stopAutoPlay();
        this.slideInterval = setInterval(() => {
            if (!this.isPaused) {
                this.nextSlide();
            }
        }, 5000); // 5 secondes
    }
    
    stopAutoPlay() {
        if (this.slideInterval) {
            clearInterval(this.slideInterval);
            this.slideInterval = null;
        }
    }
    
    pauseAutoPlay() {
        this.isPaused = true;
    }
    
    resumeAutoPlay() {
        this.isPaused = false;
    }
    
    addEventListeners() {
        // Boutons précédent/suivant
        if (this.prevBtn) {
            this.prevBtn.addEventListener('click', () => {
                this.prevSlide();
                this.resetAutoPlay();
            });
        }
        
        if (this.nextBtn) {
            this.nextBtn.addEventListener('click', () => {
                this.nextSlide();
                this.resetAutoPlay();
            });
        }
        
        // Dots de navigation
        if (this.dotsContainer) {
            this.dotsContainer.addEventListener('click', (e) => {
                if (e.target.classList.contains('carousel-dot')) {
                    const index = parseInt(e.target.getAttribute('data-index'));
                    this.goToSlide(index);
                    this.resetAutoPlay();
                }
            });
        }
        
        // Pause au survol
        this.container.addEventListener('mouseenter', () => {
            this.pauseAutoPlay();
        });
        
        this.container.addEventListener('mouseleave', () => {
            this.resumeAutoPlay();
        });
        
        // Touches du clavier
        document.addEventListener('keydown', (e) => {
            if (this.container.contains(document.activeElement)) {
                switch (e.key) {
                    case 'ArrowLeft':
                        e.preventDefault();
                        this.prevSlide();
                        this.resetAutoPlay();
                        break;
                    case 'ArrowRight':
                        e.preventDefault();
                        this.nextSlide();
                        this.resetAutoPlay();
                        break;
                    case 'Home':
                        e.preventDefault();
                        this.goToSlide(0);
                        this.resetAutoPlay();
                        break;
                    case 'End':
                        e.preventDefault();
                        this.goToSlide(this.slides.length - 1);
                        this.resetAutoPlay();
                        break;
                }
            }
        });
        
        // Swipe sur mobile
        this.setupSwipe();
    }
    
    setupSwipe() {
        let startX = 0;
        let endX = 0;
        const swipeThreshold = 50;
        
        this.carousel.addEventListener('touchstart', (e) => {
            startX = e.touches[0].clientX;
        }, { passive: true });
        
        this.carousel.addEventListener('touchmove', (e) => {
            endX = e.touches[0].clientX;
        }, { passive: true });
        
        this.carousel.addEventListener('touchend', () => {
            const diff = startX - endX;
            
            if (Math.abs(diff) > swipeThreshold) {
                if (diff > 0) {
                    // Swipe gauche
                    this.nextSlide();
                } else {
                    // Swipe droite
                    this.prevSlide();
                }
                this.resetAutoPlay();
            }
        });
    }
    
    resetAutoPlay() {
        this.stopAutoPlay();
        this.startAutoPlay();
    }
    
    updateAccessibility() {
        // Mettre à jour les labels ARIA
        this.slides.forEach((slide, index) => {
            const slideLabel = slide.querySelector('h3')?.textContent || `Diapositive ${index + 1}`;
            slide.setAttribute('aria-label', slideLabel);
        });
        
        // Mettre à jour les boutons
        if (this.prevBtn) {
            this.prevBtn.setAttribute('aria-label', 'Diapositive précédente');
        }
        
        if (this.nextBtn) {
            this.nextBtn.setAttribute('aria-label', 'Diapositive suivante');
        }
    }
    
    // Méthodes publiques
    destroy() {
        this.stopAutoPlay();
        
        // Supprimer les événements
        if (this.prevBtn) {
            this.prevBtn.replaceWith(this.prevBtn.cloneNode(true));
        }
        
        if (this.nextBtn) {
            this.nextBtn.replaceWith(this.nextBtn.cloneNode(true));
        }
        
        if (this.dotsContainer) {
            this.dotsContainer.replaceWith(this.dotsContainer.cloneNode(true));
        }
    }
    
    updateSlides(newSlidesHTML) {
        // Remplacer le contenu du carousel
        this.carousel.innerHTML = newSlidesHTML;
        
        // Mettre à jour les références
        this.slides = this.carousel.querySelectorAll('.carousel-slide');
        
        // Réinitialiser
        this.currentSlide = 0;
        this.createDots();
        this.showSlide(0);
        this.resetAutoPlay();
    }
}

// Initialiser tous les carousels sur la page
document.addEventListener('DOMContentLoaded', function() {
    const carouselContainers = document.querySelectorAll('.carousel-container');
    const carousels = [];
    
    carouselContainers.forEach(container => {
        const carousel = new Carousel(container);
        carousels.push(carousel);
        
        // Exposer l'instance carousel sur l'élément
        container.carouselInstance = carousel;
    });
    
    // Exposer l'API carousel globalement
    window.CarouselAPI = {
        instances: carousels,
        
        pauseAll: function() {
            this.instances.forEach(carousel => {
                carousel.pauseAutoPlay();
            });
        },
        
        resumeAll: function() {
            this.instances.forEach(carousel => {
                carousel.resumeAutoPlay();
            });
        },
        
        destroyAll: function() {
            this.instances.forEach(carousel => {
                carousel.destroy();
            });
            this.instances = [];
        }
    };
    
    // Pause automatique quand la page n'est pas visible
    document.addEventListener('visibilitychange', function() {
        if (document.hidden) {
            window.CarouselAPI?.pauseAll();
        } else {
            window.CarouselAPI?.resumeAll();
        }
    });
});

// Fonction utilitaire pour créer un carousel
function createCarousel(containerId, slidesData) {
    const container = document.getElementById(containerId);
    if (!container) return null;
    
    // Créer la structure HTML
    container.innerHTML = `
        <div class="carousel" role="region" aria-label="Carousel d'images">
            <!-- Les slides seront ajoutées dynamiquement -->
        </div>
        <button class="carousel-btn prev" aria-label="Diapositive précédente">
            <i class="fas fa-chevron-left"></i>
        </button>
        <button class="carousel-btn next" aria-label="Diapositive suivante">
            <i class="fas fa-chevron-right"></i>
        </button>
        <div class="carousel-dots" role="tablist"></div>
    `;
    
    const carouselElement = container.querySelector('.carousel');
    
    // Ajouter les slides
    slidesData.forEach((slide, index) => {
        const slideElement = document.createElement('div');
        slideElement.className = 'carousel-slide';
        slideElement.setAttribute('role', 'tabpanel');
        slideElement.setAttribute('aria-hidden', index !== 0);
        slideElement.innerHTML = slide.content;
        carouselElement.appendChild(slideElement);
    });
    
    // Initialiser le carousel
    return new Carousel(container);
}