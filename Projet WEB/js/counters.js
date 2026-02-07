
document.addEventListener('DOMContentLoaded', function() {
    // Initialiser tous les compteurs
    initCounters();
    
    // Observer les nouveaux compteurs (pour le chargement dynamique)
    observeNewCounters();
});

function initCounters() {
    const counters = document.querySelectorAll('.stat-number[data-count]:not(.initialized)');
    
    if (counters.length === 0) return;
    
    // Options de l'Intersection Observer
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.5 // Déclenche quand 50% de l'élément est visible
    };
    
    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const counter = entry.target;
                
                // Marquer comme initialisé
                counter.classList.add('initialized');
                
                // Lancer le compteur
                animateCounter(counter);
                
                // Arrêter d'observer
                observer.unobserve(counter);
            }
        });
    }, observerOptions);
    
    // Observer chaque compteur
    counters.forEach(counter => {
        observer.observe(counter);
    });
}

function animateCounter(counter) {
    const target = parseFloat(counter.getAttribute('data-count'));
    const suffix = counter.getAttribute('data-suffix') || '';
    const prefix = counter.getAttribute('data-prefix') || '';
    const duration = parseInt(counter.getAttribute('data-duration')) || 2000;
    const decimals = parseInt(counter.getAttribute('data-decimals')) || 0;
    
    let startValue = 0;
    let startTime = null;
    
    // Formatage des nombres
    const formatNumber = (num) => {
        if (decimals > 0) {
            return num.toFixed(decimals);
        }
        return Math.floor(num).toLocaleString('fr-FR');
    };
    
    // Animation frame
    function updateCounter(timestamp) {
        if (!startTime) startTime = timestamp;
        
        const progress = timestamp - startTime;
        const percentage = Math.min(progress / duration, 1);
        
        // Easing function (easeOutCubic)
        const easeOut = 1 - Math.pow(1 - percentage, 3);
        
        // Calculer la valeur courante
        const currentValue = startValue + (target - startValue) * easeOut;
        
        // Mettre à jour l'affichage
        counter.textContent = prefix + formatNumber(currentValue) + suffix;
        
        // Continuer l'animation si pas terminée
        if (percentage < 1) {
            requestAnimationFrame(updateCounter);
        } else {
            // Animation terminée
            counter.textContent = prefix + formatNumber(target) + suffix;
            counter.classList.add('completed');
            
            // Déclencher un événement personnalisé
            counter.dispatchEvent(new CustomEvent('counterComplete', {
                detail: { value: target }
            }));
        }
    }
    
    // Démarrer l'animation
    requestAnimationFrame(updateCounter);
}

function observeNewCounters() {
    // Observer les mutations du DOM pour détecter les nouveaux compteurs
    const observer = new MutationObserver(function(mutations) {
        mutations.forEach(function(mutation) {
            if (mutation.addedNodes.length) {
                mutation.addedNodes.forEach(function(node) {
                    if (node.nodeType === 1) { // Element node
                        const newCounters = node.querySelectorAll ? 
                            node.querySelectorAll('.stat-number[data-count]:not(.initialized)') : [];
                        
                        if (newCounters.length > 0) {
                            initCounters();
                        }
                    }
                });
            }
        });
    });
    
    observer.observe(document.body, {
        childList: true,
        subtree: true
    });
}

/* ========== COMPTEURS DE STATISTIQUES ========== */
class StatisticsCounter {
    constructor(containerId, options = {}) {
        this.container = document.getElementById(containerId);
        this.options = Object.assign({
            animationDuration: 2000,
            decimals: 0,
            separator: ' ',
            suffix: '',
            prefix: '',
            autoStart: true,
            startOnView: true
        }, options);
        
        this.counters = [];
        this.isAnimating = false;
        
        if (this.container) {
            this.init();
        }
    }
    
    init() {
        // Récupérer tous les compteurs dans le conteneur
        const counterElements = this.container.querySelectorAll('.stat-item');
        
        counterElements.forEach((element, index) => {
            const numberElement = element.querySelector('.stat-number');
            const labelElement = element.querySelector('.stat-label');
            
            if (numberElement) {
                const counter = {
                    element: element,
                    numberElement: numberElement,
                    label: labelElement ? labelElement.textContent : '',
                    targetValue: parseFloat(numberElement.getAttribute('data-count') || 
                                           numberElement.textContent.replace(/\D/g, '')),
                    currentValue: 0,
                    duration: parseInt(numberElement.getAttribute('data-duration')) || this.options.animationDuration,
                    delay: parseInt(numberElement.getAttribute('data-delay')) || (index * 200),
                    decimals: parseInt(numberElement.getAttribute('data-decimals')) || this.options.decimals,
                    suffix: numberElement.getAttribute('data-suffix') || this.options.suffix,
                    prefix: numberElement.getAttribute('data-prefix') || this.options.prefix
                };
                
                this.counters.push(counter);
                
                // Initialiser l'affichage
                numberElement.textContent = this.formatNumber(0, counter.decimals, counter.prefix, counter.suffix);
            }
        });
        
        // Démarrer l'animation
        if (this.options.autoStart) {
            if (this.options.startOnView) {
                this.startOnView();
            } else {
                this.start();
            }
        }
    }
    
    formatNumber(number, decimals, prefix, suffix) {
        let formatted = number.toFixed(decimals);
        
        // Ajouter les séparateurs de milliers
        if (decimals === 0) {
            formatted = parseInt(formatted).toLocaleString('fr-FR');
        } else {
            const parts = formatted.split('.');
            parts[0] = parseInt(parts[0]).toLocaleString('fr-FR');
            formatted = parts.join(',');
        }
        
        return prefix + formatted + suffix;
    }
    
    start() {
        if (this.isAnimating || this.counters.length === 0) return;
        
        this.isAnimating = true;
        
        this.counters.forEach(counter => {
            setTimeout(() => {
                this.animateCounter(counter);
            }, counter.delay);
        });
    }
    
    animateCounter(counter) {
        const startTime = performance.now();
        const endValue = counter.targetValue;
        
        const animate = (timestamp) => {
            const elapsed = timestamp - startTime;
            const progress = Math.min(elapsed / counter.duration, 1);
            
            // Easing function (easeOutQuart)
            const easeOut = 1 - Math.pow(1 - progress, 4);
            
            // Calculer la valeur courante
            const currentValue = easeOut * endValue;
            
            // Mettre à jour l'affichage
            counter.numberElement.textContent = this.formatNumber(
                currentValue, 
                counter.decimals, 
                counter.prefix, 
                counter.suffix
            );
            
            // Ajouter une classe pour l'animation
            counter.element.classList.add('animating');
            
            // Continuer l'animation si pas terminée
            if (progress < 1) {
                requestAnimationFrame(animate);
            } else {
                // Animation terminée
                counter.numberElement.textContent = this.formatNumber(
                    endValue, 
                    counter.decimals, 
                    counter.prefix, 
                    counter.suffix
                );
                counter.element.classList.remove('animating');
                counter.element.classList.add('completed');
                
                // Déclencher un événement
                this.onCounterComplete(counter);
            }
        };
        
        requestAnimationFrame(animate);
    }
    
    startOnView() {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting && !this.isAnimating) {
                    this.start();
                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.5
        });
        
        observer.observe(this.container);
    }
    
    reset() {
        this.counters.forEach(counter => {
            counter.numberElement.textContent = this.formatNumber(
                0, 
                counter.decimals, 
                counter.prefix, 
                counter.suffix
            );
            counter.element.classList.remove('completed', 'animating');
        });
        
        this.isAnimating = false;
    }
    
    onCounterComplete(counter) {
        // Événement personnalisé
        const event = new CustomEvent('statisticCounterComplete', {
            detail: {
                counter: counter,
                value: counter.targetValue
            }
        });
        
        this.container.dispatchEvent(event);
    }
    
    // Méthodes publiques
    updateCounter(index, newValue) {
        if (index >= 0 && index < this.counters.length) {
            this.counters[index].targetValue = newValue;
            
            // Si l'animation est en cours, on pourrait la redémarrer
            // Pour l'instant, on met juste à jour la valeur cible
        }
    }
    
    addCounter(config) {
        // Ajouter un nouveau compteur dynamiquement
        const counterElement = document.createElement('div');
        counterElement.className = 'stat-item';
        counterElement.innerHTML = `
            <div class="stat-number" data-count="${config.value}">0</div>
            <div class="stat-label">${config.label}</div>
        `;
        
        this.container.appendChild(counterElement);
        
        // Réinitialiser et redémarrer
        this.reset();
        this.init();
    }
}

/* ========== COMPTEURS DE PROGRESSION ========== */
class ProgressCounter {
    constructor(elementId, options = {}) {
        this.element = document.getElementById(elementId);
        this.options = Object.assign({
            value: 0,
            max: 100,
            duration: 1500,
            color: '#3498db',
            backgroundColor: '#ecf0f1',
            height: '8px',
            showPercentage: true,
            animate: true
        }, options);
        
        if (this.element) {
            this.init();
        }
    }
    
    init() {
        // Créer la structure
        this.element.innerHTML = '';
        this.element.className = 'progress-counter';
        
        // Barre de progression
        this.progressBar = document.createElement('div');
        this.progressBar.className = 'progress-bar';
        this.progressBar.style.backgroundColor = this.options.backgroundColor;
        this.progressBar.style.height = this.options.height;
        this.progressBar.style.borderRadius = '4px';
        this.progressBar.style.overflow = 'hidden';
        
        // Remplissage de la barre
        this.progressFill = document.createElement('div');
        this.progressFill.className = 'progress-fill';
        this.progressFill.style.backgroundColor = this.options.color;
        this.progressFill.style.height = '100%';
        this.progressFill.style.width = '0%';
        this.progressFill.style.transition = this.options.animate ? 
            `width ${this.options.duration}ms ease-out` : 'none';
        this.progressFill.style.borderRadius = '4px';
        
        // Pourcentage
        if (this.options.showPercentage) {
            this.percentageText = document.createElement('div');
            this.percentageText.className = 'progress-percentage';
            this.percentageText.style.textAlign = 'center';
            this.percentageText.style.marginTop = '8px';
            this.percentageText.style.fontSize = '14px';
            this.percentageText.style.fontWeight = '600';
            this.percentageText.style.color = this.options.color;
            this.percentageText.textContent = '0%';
        }
        
        // Assembler
        this.progressBar.appendChild(this.progressFill);
        this.element.appendChild(this.progressBar);
        
        if (this.options.showPercentage) {
            this.element.appendChild(this.percentageText);
        }
        
        // Animer
        if (this.options.animate) {
            this.animate();
        } else {
            this.setValue(this.options.value);
        }
    }
    
    animate() {
        const percentage = (this.options.value / this.options.max) * 100;
        
        // Animer la barre
        setTimeout(() => {
            this.progressFill.style.width = percentage + '%';
        }, 100);
        
        // Animer le pourcentage
        if (this.options.showPercentage) {
            this.animatePercentage(0, percentage, this.options.duration);
        }
    }
    
    animatePercentage(start, end, duration) {
        let startTimestamp = null;
        
        const step = (timestamp) => {
            if (!startTimestamp) startTimestamp = timestamp;
            
            const progress = Math.min((timestamp - startTimestamp) / duration, 1);
            const current = Math.floor(start + (end - start) * progress);
            
            this.percentageText.textContent = current + '%';
            
            if (progress < 1) {
                requestAnimationFrame(step);
            } else {
                this.percentageText.textContent = end + '%';
            }
        };
        
        requestAnimationFrame(step);
    }
    
    setValue(newValue) {
        this.options.value = Math.min(Math.max(newValue, 0), this.options.max);
        const percentage = (this.options.value / this.options.max) * 100;
        
        this.progressFill.style.width = percentage + '%';
        
        if (this.options.showPercentage) {
            this.percentageText.textContent = Math.round(percentage) + '%';
        }
    }
    
    setColor(newColor) {
        this.options.color = newColor;
        this.progressFill.style.backgroundColor = newColor;
        
        if (this.percentageText) {
            this.percentageText.style.color = newColor;
        }
    }
}

/* ========== INITIALISATION GLOBALE ========== */
// Initialiser tous les compteurs de statistiques
document.addEventListener('DOMContentLoaded', function() {
    // Détecter et initialiser les conteneurs de statistiques
    const statContainers = document.querySelectorAll('.stats-grid, .team-stats-grid');
    
    statContainers.forEach(container => {
        if (!container.hasAttribute('data-counter-initialized')) {
            container.setAttribute('data-counter-initialized', 'true');
            
            // Trouver tous les compteurs dans ce conteneur
            const counters = container.querySelectorAll('.stat-number[data-count]');
            
            counters.forEach(counter => {
                if (!counter.classList.contains('initialized')) {
                    // Observer ce compteur individuellement
                    const observer = new IntersectionObserver((entries) => {
                        entries.forEach(entry => {
                            if (entry.isIntersecting) {
                                animateCounter(entry.target);
                                observer.unobserve(entry.target);
                            }
                        });
                    }, { threshold: 0.5 });
                    
                    observer.observe(counter);
                }
            });
        }
    });
    
    // Initialiser les barres de progression
    const progressElements = document.querySelectorAll('.progress-counter');
    
    progressElements.forEach(element => {
        const value = element.getAttribute('data-value') || 0;
        const max = element.getAttribute('data-max') || 100;
        const color = element.getAttribute('data-color') || '#3498db';
        
        const progress = new ProgressCounter(element.id, {
            value: parseFloat(value),
            max: parseFloat(max),
            color: color,
            animate: true
        });
        
        // Stocker la référence
        element.progressInstance = progress;
    });
});

// Exposer les classes globalement
window.StatisticsCounter = StatisticsCounter;
window.ProgressCounter = ProgressCounter;

// API simple pour les compteurs
window.Counters = {
    // Animer un compteur spécifique
    animate: function(selector) {
        const element = document.querySelector(selector);
        if (element && element.hasAttribute('data-count')) {
            animateCounter(element);
        }
    },
    
    // Animer tous les compteurs visibles
    animateAll: function() {
        const counters = document.querySelectorAll('.stat-number[data-count]:not(.initialized)');
        counters.forEach(counter => {
            animateCounter(counter);
        });
    },
    
    // Réinitialiser tous les compteurs
    resetAll: function() {
        const counters = document.querySelectorAll('.stat-number[data-count].initialized');
        counters.forEach(counter => {
            counter.classList.remove('initialized', 'completed');
            counter.textContent = '0';
        });
        
        // Réinitialiser l'observation
        initCounters();
    },
    
    // Créer un nouveau compteur de statistiques
    createStatistics: function(containerId, data) {
        return new StatisticsCounter(containerId, data);
    },
    
    // Créer une nouvelle barre de progression
    createProgress: function(elementId, options) {
        return new ProgressCounter(elementId, options);
    }
};

// Styles pour les compteurs
const counterStyles = `
    .stat-number.completed {
        color: var(--accent-color);
    }
    
    .stat-item.animating {
        animation: pulse 0.5s ease;
    }
    
    .progress-counter {
        margin: 1rem 0;
    }
    
    @keyframes counterPulse {
        0% { transform: scale(1); }
        50% { transform: scale(1.1); }
        100% { transform: scale(1); }
    }
    
    .counter-animating {
        animation: counterPulse 0.3s ease;
    }
    
    /* Styles pour les statistiques de la page présentation */
    .stats-section .stat-number {
        font-size: 3rem;
        font-weight: 700;
        color: var(--secondary-color);
        line-height: 1;
    }
    
    .stats-section .stat-label {
        font-size: 1.25rem;
        color: var(--text-secondary);
        margin-top: 0.5rem;
    }
    
    .stats-section .stat-item p {
        font-size: 0.875rem;
        color: var(--text-light);
        margin-top: 0.5rem;
    }
    
    /* Styles pour les statistiques de l'équipe */
    .team-stats-section .stat-number {
        font-size: 2.5rem;
        font-weight: 700;
        color: var(--secondary-color);
    }
    
    .team-stats-section .stat-label {
        font-size: 1.125rem;
        color: var(--text-secondary);
        margin-top: 0.5rem;
        font-weight: 600;
    }
    
    .team-stats-section .stat-item p {
        font-size: 0.875rem;
        color: var(--text-light);
        margin-top: 0.5rem;
    }
    
    /* Responsive */
    @media (max-width: 768px) {
        .stats-section .stat-number {
            font-size: 2.5rem;
        }
        
        .team-stats-section .stat-number {
            font-size: 2rem;
        }
    }
`;

// Ajouter les styles au document
if (!document.querySelector('#counter-styles')) {
    const styleElement = document.createElement('style');
    styleElement.id = 'counter-styles';
    styleElement.textContent = counterStyles;
    document.head.appendChild(styleElement);
}