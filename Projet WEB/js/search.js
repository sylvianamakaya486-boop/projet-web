
document.addEventListener('DOMContentLoaded', function() {
    const searchInput = document.getElementById('sitemap-search');
    const searchBtn = document.getElementById('sitemap-search-btn');
    const resultsContainer = document.getElementById('search-results');
    const resultsList = document.getElementById('results-list');
    
    if (!searchInput || !resultsContainer || !resultsList) return;
    
    // Données de recherche (pages du site)
    const sitePages = [
        { title: 'Accueil', url: 'Acceui.html', description: 'Page d\'accueil et présentation générale du Groupe La Passerelle', category: 'principal' },
        { title: 'Présentation', url: 'presentation.html', description: 'Historique, équipe et valeurs de l\'entreprise', category: 'principal' },
        { title: 'Expertise Réseaux', url: 'reseaux.html', description: 'Installation, configuration et maintenance de vos infrastructures réseau', category: 'expertise' },
        { title: 'Expertise Analyse de données', url: 'donnee.html', description: 'Big Data, Business Intelligence et statistiques pour une prise de décision éclairée', category: 'expertise' },
        { title: 'Expertise Programmation', url: 'programmation.html', description: 'Développement web, mobile et logiciel sur mesure pour tous vos projets', category: 'expertise' },
        { title: 'Expertise Bases de données', url: 'bdd.html', description: 'Modélisation, administration et optimisation SQL/NoSQL pour vos données', category: 'expertise' },
        { title: 'Expertise Sécurité', url: 'securite.html', description: 'Audit, cybersécurité et protection de vos informations sensibles', category: 'expertise' },
        { title: 'Actualités', url: 'actualites.html', description: 'Articles sur les nouvelles technologies et les projets du groupe', category: 'principal' },
        { title: 'Recrutement', url: 'recrutement.html', description: 'Offres d\'emploi et candidature pour rejoindre notre équipe', category: 'principal' },
        { title: 'Contact', url: 'contact.html', description: 'Formulaire interactif et coordonnées complètes', category: 'principal' },
        { title: 'Mentions légales', url: 'legale.html', description: 'Informations légales et conditions d\'utilisation du site', category: 'info' },
        { title: 'Plan du site', url: 'plan.html', description: 'Navigation structurée à travers toutes les pages du site', category: 'info' },
        { title: 'Notre équipe', url: 'equipe.html', description: 'Présentation détaillée des collaborateurs et experts du groupe', category: 'info' }
    ];
    
    // Initialiser la recherche
    initSitemapSearch();
    
    function initSitemapSearch() {
        // Recherche au clic sur le bouton
        if (searchBtn) {
            searchBtn.addEventListener('click', performSearch);
        }
        
        // Recherche à la saisie (avec debounce)
        let searchTimeout;
        searchInput.addEventListener('input', function() {
            clearTimeout(searchTimeout);
            searchTimeout = setTimeout(performSearch, 300);
        });
        
        // Recherche avec la touche Entrée
        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                e.preventDefault();
                performSearch();
            }
        });
        
        // Effacer la recherche avec la touche Échap
        searchInput.addEventListener('keydown', function(e) {
            if (e.key === 'Escape') {
                this.value = '';
                clearResults();
            }
        });
    }
    
    function performSearch() {
        const searchTerm = searchInput.value.trim().toLowerCase();
        
        if (searchTerm.length < 2) {
            clearResults();
            return;
        }
        
        // Filtrer les pages
        const filteredPages = sitePages.filter(page => {
            const inTitle = page.title.toLowerCase().includes(searchTerm);
            const inDescription = page.description.toLowerCase().includes(searchTerm);
            const inUrl = page.url.toLowerCase().includes(searchTerm);
            
            return inTitle || inDescription || inUrl;
        });
        
        // Afficher les résultats
        displayResults(filteredPages, searchTerm);
    }
    
    function displayResults(pages, searchTerm) {
        if (pages.length === 0) {
            showNoResults(searchTerm);
            return;
        }
        
        // Trier par pertinence (titre > description > URL)
        pages.sort((a, b) => {
            const aTitleMatch = a.title.toLowerCase().includes(searchTerm);
            const bTitleMatch = b.title.toLowerCase().includes(searchTerm);
            
            if (aTitleMatch && !bTitleMatch) return -1;
            if (!aTitleMatch && bTitleMatch) return 1;
            
            const aDescMatch = a.description.toLowerCase().includes(searchTerm);
            const bDescMatch = b.description.toLowerCase().includes(searchTerm);
            
            if (aDescMatch && !bDescMatch) return -1;
            if (!aDescMatch && bDescMatch) return 1;
            
            return 0;
        });
        
        // Générer le HTML des résultats
        resultsList.innerHTML = '';
        
        pages.forEach(page => {
            const li = document.createElement('li');
            li.className = 'search-result-item';
            
            // Surligner le terme de recherche
            const highlightedTitle = highlightText(page.title, searchTerm);
            const highlightedDesc = highlightText(page.description, searchTerm);
            
            li.innerHTML = `
                <div class="result-content">
                    <h4>${highlightedTitle}</h4>
                    <p>${highlightedDesc}</p>
                    <div class="result-meta">
                        <span class="result-category ${page.category}">${getCategoryLabel(page.category)}</span>
                        <span class="result-url">${page.url}</span>
                    </div>
                </div>
                <a href="${page.url}" class="btn btn-small btn-primary">Visiter</a>
            `;
            
            resultsList.appendChild(li);
        });
        
        // Afficher le conteneur de résultats
        resultsContainer.classList.remove('hidden');
        
        // Animer l'apparition
        setTimeout(() => {
            const items = resultsList.querySelectorAll('.search-result-item');
            items.forEach((item, index) => {
                item.style.opacity = '0';
                item.style.transform = 'translateY(10px)';
                
                setTimeout(() => {
                    item.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
                    item.style.opacity = '1';
                    item.style.transform = 'translateY(0)';
                }, index * 100);
            });
        }, 10);
    }
    
    function showNoResults(searchTerm) {
        resultsList.innerHTML = '';
        
        const li = document.createElement('li');
        li.className = 'no-results-item';
        li.innerHTML = `
            <div class="no-results-content">
                <i class="fas fa-search"></i>
                <h4>Aucun résultat trouvé</h4>
                <p>Aucune page ne correspond à "${searchTerm}".</p>
                <p>Essayez avec d'autres mots-clés ou parcourez le plan du site ci-dessous.</p>
            </div>
        `;
        
        resultsList.appendChild(li);
        resultsContainer.classList.remove('hidden');
    }
    
    function clearResults() {
        resultsList.innerHTML = '';
        resultsContainer.classList.add('hidden');
    }
    
    function highlightText(text, searchTerm) {
        if (!searchTerm) return text;
        
        const regex = new RegExp(`(${escapeRegExp(searchTerm)})`, 'gi');
        return text.replace(regex, '<mark>$1</mark>');
    }
    
    function escapeRegExp(string) {
        return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }
    
    function getCategoryLabel(category) {
        const labels = {
            'principal': 'Page principale',
            'expertise': 'Expertise',
            'info': 'Information'
        };
        
        return labels[category] || category;
    }
    
    // Recherche avancée (filtres par catégorie)
    function initAdvancedSearch() {
        const advancedSearchBtn = document.getElementById('advanced-search-toggle');
        const advancedSearchPanel = document.getElementById('advanced-search-panel');
        
        if (!advancedSearchBtn || !advancedSearchPanel) return;
        
        advancedSearchBtn.addEventListener('click', function() {
            advancedSearchPanel.classList.toggle('hidden');
            this.innerHTML = advancedSearchPanel.classList.contains('hidden') 
                ? '<i class="fas fa-sliders-h"></i> Options avancées' 
                : '<i class="fas fa-times"></i> Fermer';
        });
        
        // Initialiser les filtres de catégorie
        const categoryFilters = advancedSearchPanel.querySelectorAll('input[type="checkbox"]');
        categoryFilters.forEach(filter => {
            filter.addEventListener('change', performSearch);
        });
        
        // Bouton de réinitialisation
        const resetBtn = advancedSearchPanel.querySelector('#reset-filters');
        if (resetBtn) {
            resetBtn.addEventListener('click', function() {
                categoryFilters.forEach(filter => {
                    filter.checked = true;
                });
                performSearch();
            });
        }
    }
    
    // Initialiser la recherche avancée si présente
    setTimeout(initAdvancedSearch, 100);
    
    // Recherche rapide par URL
    function quickSearchByUrl() {
        const urlParams = new URLSearchParams(window.location.search);
        const quickSearch = urlParams.get('search');
        
        if (quickSearch) {
            searchInput.value = quickSearch;
            setTimeout(() => {
                performSearch();
                searchInput.focus();
            }, 500);
        }
    }
    
    quickSearchByUrl();
    
    // Exposer l'API de recherche
    window.sitemapSearch = {
        search: function(term) {
            searchInput.value = term;
            performSearch();
        },
        
        clear: clearResults,
        
        getResults: function() {
            return Array.from(resultsList.querySelectorAll('.search-result-item')).map(item => ({
                title: item.querySelector('h4').textContent,
                url: item.querySelector('a').href,
                description: item.querySelector('p').textContent
            }));
        }
    };
});

// Styles pour la recherche du plan du site
const sitemapSearchStyles = `
    .search-box {
        display: flex;
        gap: 0.5rem;
        margin-bottom: 1rem;
    }
    
    .search-box input {
        flex: 1;
        padding: 0.75rem 1rem;
        border: 1px solid var(--light-color);
        border-radius: var(--border-radius);
        font-size: 1rem;
        transition: all var(--transition-fast);
    }
    
    .search-box input:focus {
        outline: none;
        border-color: var(--secondary-color);
        box-shadow: 0 0 0 3px rgba(52, 152, 219, 0.1);
    }
    
    .search-box button {
        padding: 0.75rem 1.5rem;
        background-color: var(--secondary-color);
        color: white;
        border: none;
        border-radius: var(--border-radius);
        cursor: pointer;
        transition: all var(--transition-fast);
    }
    
    .search-box button:hover {
        background-color: #2980b9;
        transform: translateY(-2px);
    }
    
    #search-results {
        margin-top: 2rem;
        animation: fadeIn 0.3s ease;
    }
    
    #results-list {
        list-style: none;
        padding: 0;
        margin: 0;
    }
    
    .search-result-item {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 1.5rem;
        background-color: var(--white);
        border-radius: var(--border-radius);
        margin-bottom: 1rem;
        box-shadow: var(--shadow-sm);
        transition: all var(--transition-fast);
    }
    
    .search-result-item:hover {
        transform: translateY(-2px);
        box-shadow: var(--shadow-md);
    }
    
    .result-content {
        flex: 1;
        margin-right: 1rem;
    }
    
    .result-content h4 {
        margin: 0 0 0.5rem 0;
        color: var(--primary-color);
        font-size: 1.125rem;
    }
    
    .result-content p {
        margin: 0 0 0.75rem 0;
        color: var(--text-secondary);
        font-size: 0.875rem;
        line-height: 1.4;
    }
    
    .result-meta {
        display: flex;
        gap: 1rem;
        font-size: 0.75rem;
    }
    
    .result-category {
        padding: 0.25rem 0.5rem;
        border-radius: 2px;
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.5px;
    }
    
    .result-category.principal {
        background-color: #e8f4fc;
        color: #2980b9;
    }
    
    .result-category.expertise {
        background-color: #e8f7f0;
        color: #27ae60;
    }
    
    .result-category.info {
        background-color: #fef5e7;
        color: #f39c12;
    }
    
    .result-url {
        color: var(--text-light);
        font-family: monospace;
    }
    
    .no-results-item {
        text-align: center;
        padding: 3rem 1rem;
        background-color: var(--white);
        border-radius: var(--border-radius);
        box-shadow: var(--shadow-sm);
    }
    
    .no-results-content i {
        font-size: 3rem;
        color: var(--light-color);
        margin-bottom: 1rem;
    }
    
    .no-results-content h4 {
        color: var(--text-secondary);
        margin-bottom: 0.5rem;
    }
    
    .no-results-content p {
        color: var(--text-light);
        margin-bottom: 0.5rem;
        max-width: 400px;
        margin-left: auto;
        margin-right: auto;
    }
    
    mark {
        background-color: #fff3cd;
        color: #856404;
        padding: 0 2px;
        border-radius: 2px;
    }
    
    .advanced-search {
        margin-bottom: 2rem;
    }
    
    .advanced-search-toggle {
        display: inline-flex;
        align-items: center;
        gap: 0.5rem;
        background: none;
        border: none;
        color: var(--secondary-color);
        cursor: pointer;
        font-size: 0.875rem;
        padding: 0.5rem;
        margin-bottom: 1rem;
    }
    
    .advanced-search-panel {
        background-color: var(--white);
        border-radius: var(--border-radius);
        padding: 1.5rem;
        box-shadow: var(--shadow-sm);
        margin-bottom: 1.5rem;
    }
    
    .advanced-search-panel h4 {
        margin: 0 0 1rem 0;
        color: var(--primary-color);
        font-size: 1rem;
    }
    
    .category-filters {
        display: flex;
        flex-wrap: wrap;
        gap: 1rem;
        margin-bottom: 1.5rem;
    }
    
    .category-filter {
        display: flex;
        align-items: center;
        gap: 0.5rem;
    }
    
    .category-filter label {
        font-size: 0.875rem;
        color: var(--text-secondary);
        cursor: pointer;
    }
    
    .advanced-search-actions {
        display: flex;
        gap: 1rem;
    }
    
    @media (max-width: 768px) {
        .search-result-item {
            flex-direction: column;
            align-items: flex-start;
            gap: 1rem;
        }
        
        .result-content {
            margin-right: 0;
        }
        
        .search-result-item .btn {
            align-self: flex-end;
        }
        
        .category-filters {
            flex-direction: column;
            gap: 0.75rem;
        }
    }
`;

// Ajouter les styles au document
if (!document.querySelector('#sitemap-search-styles')) {
    const styleElement = document.createElement('style');
    styleElement.id = 'sitemap-search-styles';
    styleElement.textContent = sitemapSearchStyles;
    document.head.appendChild(styleElement);
}