
document.addEventListener('DOMContentLoaded', function() {
    // Initialiser la navigation mobile
    initMobileNavigation();
    
    // Initialiser la navigation sticky
    initStickyNavigation();
    
    // Initialiser les dropdowns
    initDropdowns();
    
    // Initialiser les liens actifs
    initActiveLinks();
    
    // Initialiser les ancres smooth
    initAnchorLinks();
});

/* ========== NAVIGATION MOBILE ========== */
function initMobileNavigation() {
    const burgerMenu = document.getElementById('burger-menu');
    const mobileMenu = document.getElementById('mobile-menu');
    const mobileMenuLinks = mobileMenu?.querySelectorAll('a');
    
    if (!burgerMenu || !mobileMenu) return;
    
    // Ouvrir/fermer le menu mobile
    burgerMenu.addEventListener('click', function(e) {
        e.stopPropagation();
        toggleMobileMenu();
    });
    
    // Fermer le menu en cliquant à l'extérieur
    document.addEventListener('click', function(e) {
        if (!mobileMenu.contains(e.target) && !burgerMenu.contains(e.target)) {
            closeMobileMenu();
        }
    });
    
    // Fermer le menu en cliquant sur un lien
    if (mobileMenuLinks) {
        mobileMenuLinks.forEach(link => {
            link.addEventListener('click', () => {
                closeMobileMenu();
            });
        });
    }
    
    // Fermer avec la touche Échap
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && mobileMenu.classList.contains('active')) {
            closeMobileMenu();
        }
    });
    
    // Fonctions
    function toggleMobileMenu() {
        if (mobileMenu.classList.contains('active')) {
            closeMobileMenu();
        } else {
            openMobileMenu();
        }
    }
    
    function openMobileMenu() {
        mobileMenu.classList.add('active');
        burgerMenu.classList.add('active');
        burgerMenu.innerHTML = '<i class="fas fa-times"></i>';
        document.body.style.overflow = 'hidden'; // Empêcher le scroll
    }
    
    function closeMobileMenu() {
        mobileMenu.classList.remove('active');
        burgerMenu.classList.remove('active');
        burgerMenu.innerHTML = '<i class="fas fa-bars"></i>';
        document.body.style.overflow = ''; // Rétablir le scroll
    }
}

/* ========== NAVIGATION STICKY ========== */
function initStickyNavigation() {
    const navbar = document.querySelector('.navbar');
    if (!navbar) return;
    
    let lastScroll = 0;
    const navbarHeight = navbar.offsetHeight;
    
    // Ajouter un padding au body pour compenser la navbar fixe
    document.body.style.paddingTop = navbarHeight + 'px';
    
    window.addEventListener('scroll', function() {
        const currentScroll = window.pageYOffset;
        
        // Gérer l'apparition/disparition de la navbar
        if (currentScroll > lastScroll && currentScroll > navbarHeight) {
            // Scroll vers le bas - masquer la navbar
            navbar.style.transform = 'translateY(-100%)';
        } else {
            // Scroll vers le haut - afficher la navbar
            navbar.style.transform = 'translateY(0)';
        }
        
        // Ajouter une ombre quand on scroll
        if (currentScroll > 10) {
            navbar.style.boxShadow = 'var(--shadow-md)';
        } else {
            navbar.style.boxShadow = 'var(--shadow-sm)';
        }
        
        lastScroll = currentScroll;
    });
    
    // Réinitialiser au redimensionnement
    window.addEventListener('resize', function() {
        document.body.style.paddingTop = navbar.offsetHeight + 'px';
    });
}

/* ========== DROPDOWNS ========== */
function initDropdowns() {
    const dropdowns = document.querySelectorAll('.dropdown');
    
    dropdowns.forEach(dropdown => {
        const trigger = dropdown.querySelector('a');
        const content = dropdown.querySelector('.dropdown-content');
        
        if (!trigger || !content) return;
        
        // Ouvrir/fermer au clic sur mobile
        trigger.addEventListener('click', function(e) {
            if (window.innerWidth <= 768) {
                e.preventDefault();
                e.stopPropagation();
                
                // Fermer les autres dropdowns
                closeAllDropdownsExcept(dropdown);
                
                // Basculer l'état du dropdown courant
                dropdown.classList.toggle('open');
            }
        });
        
        // Fermer au clic à l'extérieur
        document.addEventListener('click', function(e) {
            if (!dropdown.contains(e.target)) {
                dropdown.classList.remove('open');
            }
        });
        
        // Gérer les sous-menus imbriqués
        const submenus = content.querySelectorAll('.dropdown');
        submenus.forEach(submenu => {
            const subTrigger = submenu.querySelector('a');
            
            subTrigger.addEventListener('click', function(e) {
                if (window.innerWidth <= 768) {
                    e.preventDefault();
                    e.stopPropagation();
                    submenu.classList.toggle('open');
                }
            });
        });
    });
    
    // Fermer tous les dropdowns sauf celui spécifié
    function closeAllDropdownsExcept(exceptDropdown) {
        dropdowns.forEach(dropdown => {
            if (dropdown !== exceptDropdown) {
                dropdown.classList.remove('open');
            }
        });
    }
}

/* ========== LIENS ACTIFS ========== */
function initActiveLinks() {
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    const navLinks = document.querySelectorAll('.nav-menu a, .mobile-menu a');
    
    // Retirer la classe active de tous les liens
    navLinks.forEach(link => {
        link.classList.remove('active');
        
        // Vérifier si le lien correspond à la page courante
        const linkHref = link.getAttribute('href');
        if (linkHref === currentPage) {
            link.classList.add('active');
        }
        
        // Gérer les pages d'expertises
        if (currentPage.includes('expertise-') && linkHref.includes('expertise-')) {
            if (currentPage === linkHref) {
                link.classList.add('active');
            }
        }
        
        // Gérer la page d'accueil
        if (currentPage === 'index.html' || currentPage === '') {
            if (linkHref === 'index.html' || linkHref === './') {
                link.classList.add('active');
            }
        }
    });
    
    // Mettre à jour les liens actifs au scroll pour les ancres
    if (window.location.hash) {
        const hash = window.location.hash;
        const targetLink = document.querySelector(`a[href="${hash}"]`);
        if (targetLink) {
            targetLink.classList.add('active');
        }
    }
}

/* ========== LIENS ANCRES ========== */
function initAnchorLinks() {
    const anchorLinks = document.querySelectorAll('a[href^="#"]');
    
    anchorLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            
            // Ignorer les liens vides
            if (href === '#') return;
            
            const target = document.querySelector(href);
            if (target) {
                e.preventDefault();
                
                // Calculer la position avec offset pour la navbar
                const navbar = document.querySelector('.navbar');
                const navbarHeight = navbar ? navbar.offsetHeight : 0;
                const targetPosition = target.offsetTop - navbarHeight - 20;
                
                // Scroll doux
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
                
                // Mettre à jour l'URL
                history.pushState(null, null, href);
                
                // Mettre à jour les liens actifs
                updateActiveAnchorLinks(href);
            }
        });
    });
    
    // Mettre à jour les liens actifs au scroll
    window.addEventListener('scroll', debounce(function() {
        const sections = document.querySelectorAll('section[id]');
        const scrollPos = window.scrollY + 100;
        
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.offsetHeight;
            const sectionId = section.getAttribute('id');
            
            if (scrollPos >= sectionTop && scrollPos < sectionTop + sectionHeight) {
                updateActiveAnchorLinks(`#${sectionId}`);
            }
        });
    }, 100));
}

function updateActiveAnchorLinks(hash) {
    const anchorLinks = document.querySelectorAll('a[href^="#"]');
    
    anchorLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === hash) {
            link.classList.add('active');
        }
    });
}

/* ========== UTILITAIRES ========== */
// Fonction debounce pour limiter les appels de fonction
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Détecter le type d'appareil
function isMobile() {
    return window.innerWidth <= 768;
}

function isTablet() {
    return window.innerWidth > 768 && window.innerWidth <= 1024;
}

function isDesktop() {
    return window.innerWidth > 1024;
}

// Gérer le redimensionnement
let resizeTimer;
window.addEventListener('resize', function() {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function() {
        // Réinitialiser les dropdowns sur mobile
        if (isMobile()) {
            document.querySelectorAll('.dropdown').forEach(dropdown => {
                dropdown.classList.remove('open');
            });
        }
    }, 250);
});

// Initialiser les tooltips de navigation
document.addEventListener('DOMContentLoaded', function() {
    const navItems = document.querySelectorAll('.nav-menu li, .mobile-menu li');
    
    navItems.forEach(item => {
        if (item.querySelector('.dropdown-content')) {
            item.setAttribute('data-tooltip', 'Cliquez pour voir les options');
        }
    });
});