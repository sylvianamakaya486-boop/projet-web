
document.addEventListener('DOMContentLoaded', function() {
    const newsContainer = document.getElementById('news-container');
    const filterButtons = document.querySelectorAll('.news-filters .filter-btn');
    const loadMoreBtn = document.getElementById('load-more-news');
    
    if (!newsContainer || !filterButtons.length) return;
    
    // Données des articles (normalement viendraient d'une API)
    const allArticles = Array.from(newsContainer.querySelectorAll('.news-card'));
    let currentFilter = 'all';
    let visibleCount = 6; // Nombre d'articles à afficher initialement
    
    // Initialiser le filtrage
    initNewsFiltering();
    
    // Initialiser le bouton "Charger plus"
    if (loadMoreBtn) {
        initLoadMore();
    }
    
    // Initialiser la recherche (si présente)
    const searchInput = document.getElementById('news-search');
    if (searchInput) {
        initNewsSearch(searchInput);
    }
    
    function initNewsFiltering() {
        // Ajouter les événements aux boutons de filtre
        filterButtons.forEach(button => {
            button.addEventListener('click', function() {
                // Mettre à jour le bouton actif
                filterButtons.forEach(btn => btn.classList.remove('active'));
                this.classList.add('active');
                
                // Appliquer le filtre
                currentFilter = this.getAttribute('data-filter');
                filterNews(currentFilter);
                
                // Réinitialiser le compteur pour "Charger plus"
                visibleCount = 6;
                if (loadMoreBtn) {
                    loadMoreBtn.style.display = currentFilter === 'all' ? 'block' : 'none';
                }
            });
        });
        
        // Afficher initialement tous les articles
        filterNews('all');
    }
    
    function filterNews(filter) {
        // Masquer tous les articles
        allArticles.forEach(article => {
            article.style.display = 'none';
        });
        
        // Filtrer les articles
        let filteredArticles;
        if (filter === 'all') {
            filteredArticles = allArticles;
        } else {
            filteredArticles = allArticles.filter(article => 
                article.getAttribute('data-category') === filter
            );
        }
        
        // Afficher les articles filtrés (limités au nombre visible)
        const articlesToShow = filteredArticles.slice(0, visibleCount);
        articlesToShow.forEach(article => {
            article.style.display = 'block';
            article.classList.add('animate-fade-in');
        });
        
        // Gérer le message "Aucun article"
        if (filteredArticles.length === 0) {
            showNoResultsMessage(filter);
        } else {
            removeNoResultsMessage();
        }
        
        // Gérer le bouton "Charger plus"
        if (loadMoreBtn) {
            if (visibleCount >= filteredArticles.length) {
                loadMoreBtn.style.display = 'none';
            } else {
                loadMoreBtn.style.display = 'block';
                loadMoreBtn.textContent = `Charger plus d'articles (${filteredArticles.length - visibleCount} restants)`;
            }
        }
        
        // Animer l'apparition
        animateNewsAppearance();
    }
    
    function initLoadMore() {
        loadMoreBtn.addEventListener('click', function() {
            // Augmenter le nombre d'articles visibles
            visibleCount += 3;
            
            // Re-filtrer avec le nouveau compte
            filterNews(currentFilter);
            
            // Scroll doux vers le nouvel article
            const newArticles = newsContainer.querySelectorAll('.news-card[style*="display: block"]');
            if (newArticles.length > 0) {
                const lastNewArticle = newArticles[newArticles.length - 1];
                setTimeout(() => {
                    lastNewArticle.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                }, 100);
            }
        });
    }
    
    function initNewsSearch(searchInput) {
        const searchBtn = searchInput.nextElementSibling;
        
        function performSearch() {
            const searchTerm = searchInput.value.toLowerCase().trim();
            
            if (searchTerm.length < 2) {
                // Si la recherche est trop courte, réappliquer le filtre courant
                filterNews(currentFilter);
                return;
            }
            
            // Filtrer les articles par terme de recherche
            allArticles.forEach(article => {
                const title = article.querySelector('.news-title').textContent.toLowerCase();
                const excerpt = article.querySelector('.news-excerpt').textContent.toLowerCase();
                const category = article.getAttribute('data-category');
                
                const matchesSearch = title.includes(searchTerm) || excerpt.includes(searchTerm);
                const matchesFilter = currentFilter === 'all' || category === currentFilter;
                
                if (matchesSearch && matchesFilter) {
                    article.style.display = 'block';
                    article.classList.add('animate-fade-in');
                } else {
                    article.style.display = 'none';
                }
            });
            
            // Vérifier s'il y a des résultats
            const visibleArticles = Array.from(allArticles).filter(article => 
                article.style.display !== 'none'
            );
            
            if (visibleArticles.length === 0) {
                showNoResultsMessage('search', searchTerm);
            } else {
                removeNoResultsMessage();
            }
            
            // Cacher le bouton "Charger plus" pendant la recherche
            if (loadMoreBtn) {
                loadMoreBtn.style.display = 'none';
            }
        }
        
        // Recherche à la saisie (avec debounce)
        let searchTimeout;
        searchInput.addEventListener('input', function() {
            clearTimeout(searchTimeout);
            searchTimeout = setTimeout(performSearch, 300);
        });
        
        // Recherche au clic sur le bouton
        if (searchBtn) {
            searchBtn.addEventListener('click', performSearch);
        }
        
        // Recherche avec la touche Entrée
        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                e.preventDefault();
                performSearch();
            }
        });
        
        // Réinitialiser la recherche quand on change de filtre
        filterButtons.forEach(button => {
            button.addEventListener('click', function() {
                searchInput.value = '';
                filterNews(currentFilter);
            });
        });
    }
    
    function showNoResultsMessage(filter, searchTerm = '') {
        removeNoResultsMessage();
        
        const messageContainer = document.createElement('div');
        messageContainer.className = 'no-results-message';
        
        let message = '';
        if (filter === 'search') {
            message = `Aucun article trouvé pour "${searchTerm}". Essayez avec d'autres mots-clés.`;
        } else {
            const filterNames = {
                'technologie': 'Technologie',
                'entreprise': 'Entreprise',
                'projets': 'Projets',
                'evenements': 'Événements'
            };
            message = `Aucun article disponible dans la catégorie "${filterNames[filter] || filter}".`;
        }
        
        messageContainer.innerHTML = `
            <div class="no-results-content">
                <i class="fas fa-search"></i>
                <h3>Aucun résultat</h3>
                <p>${message}</p>
                <button class="btn btn-secondary" id="reset-filter">Voir tous les articles</button>
            </div>
        `;
        
        newsContainer.parentNode.insertBefore(messageContainer, newsContainer.nextSibling);
        
        // Ajouter l'événement au bouton de réinitialisation
        const resetBtn = document.getElementById('reset-filter');
        if (resetBtn) {
            resetBtn.addEventListener('click', function() {
                // Réinitialiser les filtres
                filterButtons.forEach(btn => btn.classList.remove('active'));
                const allBtn = document.querySelector('.filter-btn[data-filter="all"]');
                if (allBtn) {
                    allBtn.classList.add('active');
                    currentFilter = 'all';
                }
                
                // Réinitialiser la recherche
                const searchInput = document.getElementById('news-search');
                if (searchInput) {
                    searchInput.value = '';
                }
                
                // Afficher tous les articles
                filterNews('all');
                
                // Supprimer le message
                removeNoResultsMessage();
            });
        }
    }
    
    function removeNoResultsMessage() {
        const existingMessage = document.querySelector('.no-results-message');
        if (existingMessage) {
            existingMessage.remove();
        }
    }
    
    function animateNewsAppearance() {
        const visibleArticles = newsContainer.querySelectorAll('.news-card[style*="display: block"]');
        
        visibleArticles.forEach((article, index) => {
            // Réinitialiser l'animation
            article.classList.remove('animate-fade-in');
            
            // Appliquer l'animation avec un délai
            setTimeout(() => {
                article.classList.add('animate-fade-in');
            }, index * 100);
        });
    }
    
    // Tri des articles par date (si disponible)
    function sortNewsByDate(order = 'desc') {
        allArticles.sort((a, b) => {
            const dateA = getArticleDate(a);
            const dateB = getArticleDate(b);
            
            if (order === 'desc') {
                return dateB - dateA;
            } else {
                return dateA - dateB;
            }
        });
        
        // Réorganiser les articles dans le DOM
        allArticles.forEach(article => {
            newsContainer.appendChild(article);
        });
        
        // Réappliquer le filtre courant
        filterNews(currentFilter);
    }
    
    function getArticleDate(article) {
        const dateElement = article.querySelector('.news-date');
        if (!dateElement) return new Date();
        
        const dateText = dateElement.textContent;
        const dateMatch = dateText.match(/(\d{1,2})\s(\w+)\s(\d{4})/);
        
        if (dateMatch) {
            const months = {
                'janvier': 0, 'février': 1, 'mars': 2, 'avril': 3,
                'mai': 4, 'juin': 5, 'juillet': 6, 'août': 7,
                'septembre': 8, 'octobre': 9, 'novembre': 10, 'décembre': 11
            };
            
            const day = parseInt(dateMatch[1]);
            const month = months[dateMatch[2].toLowerCase()];
            const year = parseInt(dateMatch[3]);
            
            return new Date(year, month, day);
        }
        
        return new Date();
    }
    
    // Exposer des fonctions utiles globalement
    window.newsFilter = {
        filterByCategory: function(category) {
            const button = document.querySelector(`.filter-btn[data-filter="${category}"]`);
            if (button) {
                button.click();
            }
        },
        
        showAll: function() {
            const allBtn = document.querySelector('.filter-btn[data-filter="all"]');
            if (allBtn) {
                allBtn.click();
            }
        },
        
        sortByDate: function(order) {
            sortNewsByDate(order);
        },
        
        search: function(term) {
            const searchInput = document.getElementById('news-search');
            if (searchInput) {
                searchInput.value = term;
                searchInput.dispatchEvent(new Event('input'));
            }
        }
    };
});

// Styles pour les messages "Aucun résultat"
const newsFilterStyles = `
    .no-results-message {
        text-align: center;
        padding: 3rem 1rem;
        background-color: var(--white);
        border-radius: var(--border-radius);
        box-shadow: var(--shadow-md);
        margin: 2rem 0;
    }
    
    .no-results-content i {
        font-size: 3rem;
        color: var(--light-color);
        margin-bottom: 1rem;
    }
    
    .no-results-content h3 {
        color: var(--text-secondary);
        margin-bottom: 0.5rem;
    }
    
    .no-results-content p {
        color: var(--text-light);
        margin-bottom: 1.5rem;
        max-width: 500px;
        margin-left: auto;
        margin-right: auto;
    }
    
    .news-filters {
        display: flex;
        gap: 0.5rem;
        flex-wrap: wrap;
        justify-content: center;
        margin-bottom: 2rem;
    }
    
    @media (max-width: 768px) {
        .news-filters {
            overflow-x: auto;
            justify-content: flex-start;
            padding-bottom: 0.5rem;
        }
        
        .filter-btn {
            white-space: nowrap;
        }
    }
`;

// Ajouter les styles au document
if (!document.querySelector('#news-filter-styles')) {
    const styleElement = document.createElement('style');
    styleElement.id = 'news-filter-styles';
    styleElement.textContent = newsFilterStyles;
    document.head.appendChild(styleElement);
}