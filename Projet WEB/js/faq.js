
document.addEventListener('DOMContentLoaded', function() {
    const faqContainer = document.querySelector('.faq-container');
    
    if (!faqContainer) return;
    
    // Initialiser les FAQ
    initFAQ();
    
    // Initialiser la recherche FAQ si présente
    const faqSearch = document.getElementById('faq-search');
    if (faqSearch) {
        initFAQSearch(faqSearch);
    }
    
    // Initialiser le tri FAQ si présent
    const faqSort = document.getElementById('faq-sort');
    if (faqSort) {
        initFAQSort(faqSort);
    }
});

function initFAQ() {
    const faqItems = document.querySelectorAll('.faq-item');
    
    if (faqItems.length === 0) return;
    
    // Ajouter les événements aux questions
    faqItems.forEach(item => {
        const question = item.querySelector('.faq-question');
        const answer = item.querySelector('.faq-answer');
        
        if (!question || !answer) return;
        
        // Ajouter un ID unique si nécessaire
        if (!item.id) {
            item.id = 'faq-' + Math.random().toString(36).substr(2, 9);
        }
        
        // Ajouter les attributs ARIA
        question.setAttribute('aria-expanded', 'false');
        question.setAttribute('aria-controls', answer.id || item.id + '-answer');
        
        if (!answer.id) {
            answer.id = item.id + '-answer';
        }
        answer.setAttribute('aria-labelledby', question.id || item.id + '-question');
        answer.setAttribute('role', 'region');
        
        if (!question.id) {
            question.id = item.id + '-question';
        }
        
        // Ajouter l'événement de clic
        question.addEventListener('click', function(e) {
            e.preventDefault();
            toggleFAQItem(item);
        });
        
        // Ajouter l'événement du clavier
        question.addEventListener('keydown', function(e) {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                toggleFAQItem(item);
            }
            
            // Navigation au clavier
            if (e.key === 'ArrowDown') {
                e.preventDefault();
                const nextItem = item.nextElementSibling;
                if (nextItem && nextItem.classList.contains('faq-item')) {
                    nextItem.querySelector('.faq-question').focus();
                }
            }
            
            if (e.key === 'ArrowUp') {
                e.preventDefault();
                const prevItem = item.previousElementSibling;
                if (prevItem && prevItem.classList.contains('faq-item')) {
                    prevItem.querySelector('.faq-question').focus();
                }
            }
            
            if (e.key === 'Home') {
                e.preventDefault();
                const firstItem = faqItems[0];
                if (firstItem) {
                    firstItem.querySelector('.faq-question').focus();
                }
            }
            
            if (e.key === 'End') {
                e.preventDefault();
                const lastItem = faqItems[faqItems.length - 1];
                if (lastItem) {
                    lastItem.querySelector('.faq-question').focus();
                }
            }
        });
    });
    
    // Ouvrir la première FAQ par défaut
    if (faqItems.length > 0) {
        setTimeout(() => {
            toggleFAQItem(faqItems[0], false);
        }, 1000);
    }
    
    // Initialiser les groupes FAQ si présents
    const faqGroups = document.querySelectorAll('.faq-group');
    faqGroups.forEach(group => {
        initFAQGroup(group);
    });
}

function toggleFAQItem(item, animate = true) {
    const question = item.querySelector('.faq-question');
    const answer = item.querySelector('.faq-answer');
    const icon = question.querySelector('i');
    
    if (!answer) return;
    
    const isExpanded = question.classList.contains('active');
    
    // Fermer toutes les autres FAQ (mode accordéon)
    if (!isExpanded && document.querySelector('.faq-accordion')) {
        closeAllFAQItems(item);
    }
    
    // Basculer l'état
    if (isExpanded) {
        closeFAQItem(item, answer, question, icon, animate);
    } else {
        openFAQItem(item, answer, question, icon, animate);
    }
}

function openFAQItem(item, answer, question, icon, animate = true) {
    // Mettre à jour les classes
    question.classList.add('active');
    item.classList.add('active');
    
    // Mettre à jour les attributs ARIA
    question.setAttribute('aria-expanded', 'true');
    
    // Mettre à jour l'icône
    if (icon) {
        icon.style.transform = 'rotate(180deg)';
    }
    
    // Animer l'ouverture
    if (animate) {
        answer.style.maxHeight = '0';
        answer.classList.add('active');
        
        // Calculer la hauteur réelle
        const scrollHeight = answer.scrollHeight + 'px';
        
        // Animer
        requestAnimationFrame(() => {
            answer.style.maxHeight = scrollHeight;
            
            // Une fois l'animation terminée
            setTimeout(() => {
                answer.style.maxHeight = 'none';
            }, 300);
        });
        
        // Scroll doux vers la FAQ ouverte
        setTimeout(() => {
            const rect = item.getBoundingClientRect();
            const isInViewport = (
                rect.top >= 0 &&
                rect.left >= 0 &&
                rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) &&
                rect.right <= (window.innerWidth || document.documentElement.clientWidth)
            );
            
            if (!isInViewport) {
                item.scrollIntoView({
                    behavior: 'smooth',
                    block: 'center'
                });
            }
        }, 100);
    } else {
        answer.classList.add('active');
        answer.style.maxHeight = 'none';
    }
}

function closeFAQItem(item, answer, question, icon, animate = true) {
    // Mettre à jour les classes
    question.classList.remove('active');
    item.classList.remove('active');
    
    // Mettre à jour les attributs ARIA
    question.setAttribute('aria-expanded', 'false');
    
    // Mettre à jour l'icône
    if (icon) {
        icon.style.transform = 'rotate(0deg)';
    }
    
    // Animer la fermeture
    if (animate) {
        const scrollHeight = answer.scrollHeight + 'px';
        answer.style.maxHeight = scrollHeight;
        
        requestAnimationFrame(() => {
            answer.style.maxHeight = '0';
            
            // Une fois l'animation terminée
            setTimeout(() => {
                answer.classList.remove('active');
            }, 300);
        });
    } else {
        answer.classList.remove('active');
        answer.style.maxHeight = '0';
    }
}

function closeAllFAQItems(exceptItem = null) {
    const faqItems = document.querySelectorAll('.faq-item');
    
    faqItems.forEach(item => {
        if (exceptItem && item === exceptItem) return;
        
        const question = item.querySelector('.faq-question');
        const answer = item.querySelector('.faq-answer');
        const icon = question?.querySelector('i');
        
        if (question && question.classList.contains('active')) {
            closeFAQItem(item, answer, question, icon, true);
        }
    });
}

function initFAQGroup(group) {
    const groupToggle = group.querySelector('.faq-group-toggle');
    const groupItems = group.querySelectorAll('.faq-item');
    
    if (!groupToggle || !groupItems.length) return;
    
    groupToggle.addEventListener('click', function() {
        const isExpanded = this.getAttribute('aria-expanded') === 'true';
        const icon = this.querySelector('i');
        
        if (isExpanded) {
            // Fermer le groupe
            this.setAttribute('aria-expanded', 'false');
            if (icon) {
                icon.style.transform = 'rotate(0deg)';
            }
            
            // Fermer toutes les FAQ du groupe
            groupItems.forEach(item => {
                const question = item.querySelector('.faq-question');
                const answer = item.querySelector('.faq-answer');
                const itemIcon = question?.querySelector('i');
                
                if (question && question.classList.contains('active')) {
                    closeFAQItem(item, answer, question, itemIcon, true);
                }
            });
        } else {
            // Ouvrir le groupe
            this.setAttribute('aria-expanded', 'true');
            if (icon) {
                icon.style.transform = 'rotate(180deg)';
            }
            
            // Ouvrir la première FAQ du groupe
            if (groupItems.length > 0) {
                const firstItem = groupItems[0];
                const question = firstItem.querySelector('.faq-question');
                const answer = firstItem.querySelector('.faq-answer');
                const itemIcon = question?.querySelector('i');
                
                openFAQItem(firstItem, answer, question, itemIcon, true);
            }
        }
    });
}

function initFAQSearch(searchInput) {
    const faqItems = document.querySelectorAll('.faq-item');
    const faqContainer = document.querySelector('.faq-container');
    
    if (!faqItems.length || !faqContainer) return;
    
    // Créer l'élément de résultats
    const resultsElement = document.createElement('div');
    resultsElement.className = 'faq-search-results';
    resultsElement.style.display = 'none';
    faqContainer.parentNode.insertBefore(resultsElement, faqContainer);
    
    // Créer le compteur de résultats
    const counterElement = document.createElement('div');
    counterElement.className = 'faq-search-counter';
    faqContainer.parentNode.insertBefore(counterElement, faqContainer);
    
    function performSearch() {
        const searchTerm = searchInput.value.toLowerCase().trim();
        
        if (searchTerm.length < 2) {
            // Afficher toutes les FAQ
            showAllFAQItems();
            resultsElement.style.display = 'none';
            counterElement.style.display = 'none';
            return;
        }
        
        let matchCount = 0;
        const searchResults = [];
        
        // Rechercher dans les FAQ
        faqItems.forEach(item => {
            const question = item.querySelector('.faq-question span')?.textContent || '';
            const answer = item.querySelector('.faq-answer p')?.textContent || '';
            
            const questionMatch = question.toLowerCase().includes(searchTerm);
            const answerMatch = answer.toLowerCase().includes(searchTerm);
            
            if (questionMatch || answerMatch) {
                matchCount++;
                
                // Ouvrir cette FAQ
                const questionEl = item.querySelector('.faq-question');
                const answerEl = item.querySelector('.faq-answer');
                const icon = questionEl?.querySelector('i');
                
                if (questionEl && !questionEl.classList.contains('active')) {
                    openFAQItem(item, answerEl, questionEl, icon, false);
                }
                
                // Surligner le texte correspondant
                highlightText(item, searchTerm);
                
                // Ajouter aux résultats
                searchResults.push({
                    item: item,
                    question: question,
                    excerpt: getExcerpt(answer, searchTerm)
                });
            } else {
                // Cacher cette FAQ
                item.style.display = 'none';
                
                // Fermer cette FAQ
                const questionEl = item.querySelector('.faq-question');
                const answerEl = item.querySelector('.faq-answer');
                const icon = questionEl?.querySelector('i');
                
                if (questionEl && questionEl.classList.contains('active')) {
                    closeFAQItem(item, answerEl, questionEl, icon, false);
                }
            }
        });
        
        // Afficher les résultats
        if (matchCount > 0) {
            displaySearchResults(searchResults, searchTerm);
            resultsElement.style.display = 'block';
            counterElement.textContent = `${matchCount} résultat${matchCount > 1 ? 's' : ''} trouvé${matchCount > 1 ? 's' : ''}`;
            counterElement.style.display = 'block';
        } else {
            showNoResults(searchTerm);
            resultsElement.style.display = 'block';
            counterElement.style.display = 'none';
        }
    }
    
    function showAllFAQItems() {
        faqItems.forEach(item => {
            item.style.display = 'block';
            removeHighlights(item);
        });
    }
    
    function highlightText(element, searchTerm) {
        // Supprimer les surlignages précédents
        removeHighlights(element);
        
        // Surligner dans la question
        const questionText = element.querySelector('.faq-question span');
        if (questionText) {
            const highlighted = highlightInText(questionText.textContent, searchTerm);
            questionText.innerHTML = highlighted;
        }
        
        // Surligner dans la réponse
        const answerText = element.querySelector('.faq-answer p');
        if (answerText) {
            const highlighted = highlightInText(answerText.textContent, searchTerm);
            answerText.innerHTML = highlighted;
        }
    }
    
    function highlightInText(text, searchTerm) {
        const regex = new RegExp(`(${searchTerm})`, 'gi');
        return text.replace(regex, '<mark>$1</mark>');
    }
    
    function removeHighlights(element) {
        const marks = element.querySelectorAll('mark');
        marks.forEach(mark => {
            const parent = mark.parentNode;
            parent.replaceChild(document.createTextNode(mark.textContent), mark);
            parent.normalize();
        });
    }
    
    function getExcerpt(text, searchTerm, length = 100) {
        const index = text.toLowerCase().indexOf(searchTerm);
        
        if (index === -1) {
            return text.substring(0, length) + (text.length > length ? '...' : '');
        }
        
        const start = Math.max(0, index - 50);
        const end = Math.min(text.length, index + searchTerm.length + 50);
        
        let excerpt = '';
        if (start > 0) excerpt += '...';
        excerpt += text.substring(start, end);
        if (end < text.length) excerpt += '...';
        
        return excerpt;
    }
    
    function displaySearchResults(results, searchTerm) {
        resultsElement.innerHTML = `
            <div class="faq-results-header">
                <h3>Résultats pour "${searchTerm}"</h3>
                <button class="btn btn-small" id="clear-search">Effacer la recherche</button>
            </div>
            <div class="faq-results-list">
                ${results.map((result, index) => `
                    <div class="faq-result-item" data-index="${index}">
                        <h4>${result.question}</h4>
                        <p>${result.excerpt}</p>
                        <button class="btn btn-text" data-goto="${result.item.id}">
                            Voir la réponse <i class="fas fa-arrow-right"></i>
                        </button>
                    </div>
                `).join('')}
            </div>
        `;
        
        // Ajouter les événements
        const clearBtn = document.getElementById('clear-search');
        if (clearBtn) {
            clearBtn.addEventListener('click', function() {
                searchInput.value = '';
                showAllFAQItems();
                resultsElement.style.display = 'none';
                counterElement.style.display = 'none';
                searchInput.focus();
            });
        }
        
        const gotoButtons = resultsElement.querySelectorAll('[data-goto]');
        gotoButtons.forEach(button => {
            button.addEventListener('click', function() {
                const itemId = this.getAttribute('data-goto');
                const item = document.getElementById(itemId);
                
                if (item) {
                    // Scroll vers l'élément
                    item.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    
                    // Ouvrir l'élément si nécessaire
                    const question = item.querySelector('.faq-question');
                    if (question && !question.classList.contains('active')) {
                        question.click();
                    }
                    
                    // Focus sur la question
                    question.focus();
                }
            });
        });
    }
    
    function showNoResults(searchTerm) {
        resultsElement.innerHTML = `
            <div class="faq-no-results">
                <i class="fas fa-search"></i>
                <h3>Aucun résultat trouvé</h3>
                <p>Aucune FAQ ne correspond à "${searchTerm}".</p>
                <p>Essayez avec d'autres mots-clés ou <button class="btn btn-text" id="show-all-faq">affichez toutes les FAQ</button>.</p>
            </div>
        `;
        
        const showAllBtn = document.getElementById('show-all-faq');
        if (showAllBtn) {
            showAllBtn.addEventListener('click', function() {
                searchInput.value = '';
                showAllFAQItems();
                resultsElement.style.display = 'none';
                searchInput.focus();
            });
        }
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
            showAllFAQItems();
            resultsElement.style.display = 'none';
            counterElement.style.display = 'none';
        }
    });
}

function initFAQSort(sortSelect) {
    const faqContainer = document.querySelector('.faq-container');
    const faqItems = Array.from(faqContainer.querySelectorAll('.faq-item'));
    
    if (!faqItems.length) return;
    
    sortSelect.addEventListener('change', function() {
        const sortBy = this.value;
        
        switch(sortBy) {
            case 'alphabetical':
                sortFAQAlphabetically(faqItems, faqContainer);
                break;
            case 'popularity':
                sortFAQByPopularity(faqItems, faqContainer);
                break;
            case 'recent':
                sortFAQByRecent(faqItems, faqContainer);
                break;
            default:
                resetFAQOrder(faqItems, faqContainer);
        }
        
        // Re-animer
        setTimeout(() => {
            faqItems.forEach((item, index) => {
                item.style.opacity = '0';
                item.style.transform = 'translateY(20px)';
                
                setTimeout(() => {
                    item.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
                    item.style.opacity = '1';
                    item.style.transform = 'translateY(0)';
                }, index * 50);
            });
        }, 100);
    });
}

function sortFAQAlphabetically(items, container) {
    items.sort((a, b) => {
        const textA = a.querySelector('.faq-question span')?.textContent || '';
        const textB = b.querySelector('.faq-question span')?.textContent || '';
        return textA.localeCompare(textB);
    });
    
    // Réorganiser dans le DOM
    items.forEach(item => {
        container.appendChild(item);
    });
}

function sortFAQByPopularity(items, container) {
    // Cette fonction nécessiterait des données de popularité
    // Pour l'instant, on simule avec un ordre aléatoire
    items.sort(() => Math.random() - 0.5);
    
    // Réorganiser dans le DOM
    items.forEach(item => {
        container.appendChild(item);
    });
}

function sortFAQByRecent(items, container) {
    // Cette fonction nécessiterait des dates de création
    // Pour l'instant, on inverse l'ordre
    items.reverse();
    
    // Réorganiser dans le DOM
    items.forEach(item => {
        container.appendChild(item);
    });
}

function resetFAQOrder(items, container) {
    // Remettre dans l'ordre original (basé sur l'ordre du DOM original)
    items.sort((a, b) => {
        return Array.from(container.children).indexOf(a) - Array.from(container.children).indexOf(b);
    });
    
    // Réorganiser dans le DOM
    items.forEach(item => {
        container.appendChild(item);
    });
}

// Exposer l'API FAQ globalement
window.FAQ = {
    openAll: function() {
        const faqItems = document.querySelectorAll('.faq-item');
        faqItems.forEach(item => {
            const question = item.querySelector('.faq-question');
            if (question && !question.classList.contains('active')) {
                question.click();
            }
        });
    },
    
    closeAll: function() {
        const faqItems = document.querySelectorAll('.faq-item');
        faqItems.forEach(item => {
            const question = item.querySelector('.faq-question');
            if (question && question.classList.contains('active')) {
                question.click();
            }
        });
    },
    
    openItem: function(index) {
        const faqItems = document.querySelectorAll('.faq-item');
        if (faqItems[index]) {
            const question = faqItems[index].querySelector('.faq-question');
            if (question) {
                question.click();
            }
        }
    },
    
    search: function(term) {
        const searchInput = document.getElementById('faq-search');
        if (searchInput) {
            searchInput.value = term;
            searchInput.dispatchEvent(new Event('input'));
        }
    }
};

// Styles pour la FAQ
const faqStyles = `
    .faq-search-results {
        background: var(--white);
        border-radius: var(--border-radius);
        box-shadow: var(--shadow-md);
        margin-bottom: 2rem;
        padding: 1.5rem;
    }
    
    .faq-results-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 1.5rem;
        padding-bottom: 1rem;
        border-bottom: 1px solid var(--light-color);
    }
    
    .faq-results-header h3 {
        margin: 0;
        color: var(--primary-color);
        font-size: 1.25rem;
    }
    
    .faq-results-list {
        display: flex;
        flex-direction: column;
        gap: 1rem;
    }
    
    .faq-result-item {
        padding: 1rem;
        background: var(--light-color);
        border-radius: var(--border-radius);
        border-left: 4px solid var(--secondary-color);
        transition: all var(--transition-fast);
    }
    
    .faq-result-item:hover {
        background: #e8f4fc;
        transform: translateX(5px);
    }
    
    .faq-result-item h4 {
        margin: 0 0 0.5rem 0;
        color: var(--primary-color);
        font-size: 1rem;
    }
    
    .faq-result-item p {
        margin: 0 0 0.5rem 0;
        color: var(--text-secondary);
        font-size: 0.875rem;
        line-height: 1.4;
    }
    
    .faq-no-results {
        text-align: center;
        padding: 2rem 1rem;
    }
    
    .faq-no-results i {
        font-size: 3rem;
        color: var(--light-color);
        margin-bottom: 1rem;
    }
    
    .faq-no-results h3 {
        color: var(--text-secondary);
        margin-bottom: 0.5rem;
    }
    
    .faq-no-results p {
        color: var(--text-light);
        margin-bottom: 0.5rem;
    }
    
    .faq-search-counter {
        text-align: center;
        padding: 0.5rem;
        background: var(--light-color);
        border-radius: var(--border-radius);
        margin-bottom: 1rem;
        color: var(--text-secondary);
        font-weight: 600;
    }
    
    .btn-text {
        background: none;
        border: none;
        color: var(--secondary-color);
        padding: 0;
        font-size: inherit;
        cursor: pointer;
        text-decoration: underline;
    }
    
    .btn-text:hover {
        color: var(--accent-color);
    }
    
    mark {
        background-color: #fff3cd;
        color: #856404;
        padding: 0 2px;
        border-radius: 2px;
    }
    
    .faq-group {
        margin-bottom: 2rem;
        border: 1px solid var(--light-color);
        border-radius: var(--border-radius);
        overflow: hidden;
    }
    
    .faq-group-header {
        background: var(--light-color);
        padding: 1rem 1.5rem;
        display: flex;
        justify-content: space-between;
        align-items: center;
        cursor: pointer;
    }
    
    .faq-group-header h3 {
        margin: 0;
        color: var(--primary-color);
    }
    
    .faq-group-toggle {
        background: none;
        border: none;
        color: var(--secondary-color);
        cursor: pointer;
        font-size: 1.25rem;
        padding: 0.5rem;
    }
    
    .faq-group-content {
        padding: 1.5rem;
    }
    
    @media (max-width: 768px) {
        .faq-results-header {
            flex-direction: column;
            align-items: flex-start;
            gap: 1rem;
        }
        
        .faq-group-header {
            flex-direction: column;
            align-items: flex-start;
            gap: 1rem;
        }
        
        .faq-group-toggle {
            align-self: flex-end;
        }
    }
`;

// Ajouter les styles au document
if (!document.querySelector('#faq-styles')) {
    const styleElement = document.createElement('style');
    styleElement.id = 'faq-styles';
    styleElement.textContent = faqStyles;
    document.head.appendChild(styleElement);
}