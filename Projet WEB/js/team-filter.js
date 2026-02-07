
document.addEventListener('DOMContentLoaded', function() {
    const teamContainer = document.getElementById('team-container');
    const filterButtons = document.querySelectorAll('.team-filters .filter-btn');
    const loadMoreBtn = document.getElementById('load-more-members');
    
    if (!teamContainer || !filterButtons.length) return;
    
    // Données des membres de l'équipe
    const allMembers = Array.from(teamContainer.querySelectorAll('.team-member-card'));
    let currentFilter = 'all';
    let visibleCount = 8; // Nombre de membres à afficher initialement
    
    // Initialiser le filtrage
    initTeamFiltering();
    
    // Initialiser le bouton "Voir plus"
    if (loadMoreBtn) {
        initLoadMore();
    }
    
    // Initialiser la recherche (si présente)
    const searchInput = document.getElementById('team-search');
    if (searchInput) {
        initTeamSearch(searchInput);
    }
    
    function initTeamFiltering() {
        // Ajouter les événements aux boutons de filtre
        filterButtons.forEach(button => {
            button.addEventListener('click', function() {
                // Mettre à jour le bouton actif
                filterButtons.forEach(btn => btn.classList.remove('active'));
                this.classList.add('active');
                
                // Appliquer le filtre
                currentFilter = this.getAttribute('data-department');
                filterTeam(currentFilter);
                
                // Réinitialiser le compteur pour "Voir plus"
                visibleCount = 8;
                if (loadMoreBtn) {
                    loadMoreBtn.style.display = currentFilter === 'all' ? 'block' : 'none';
                }
            });
        });
        
        // Afficher initialement tous les membres
        filterTeam('all');
    }
    
    function filterTeam(filter) {
        // Masquer tous les membres
        allMembers.forEach(member => {
            member.style.display = 'none';
        });
        
        // Filtrer les membres
        let filteredMembers;
        if (filter === 'all') {
            filteredMembers = allMembers;
        } else {
            filteredMembers = allMembers.filter(member => 
                member.getAttribute('data-department') === filter
            );
        }
        
        // Afficher les membres filtrés (limités au nombre visible)
        const membersToShow = filteredMembers.slice(0, visibleCount);
        membersToShow.forEach(member => {
            member.style.display = 'block';
            member.classList.add('animate-fade-in');
        });
        
        // Gérer le message "Aucun membre"
        if (filteredMembers.length === 0) {
            showNoMembersMessage(filter);
        } else {
            removeNoMembersMessage();
        }
        
        // Gérer le bouton "Voir plus"
        if (loadMoreBtn) {
            if (visibleCount >= filteredMembers.length) {
                loadMoreBtn.style.display = 'none';
            } else {
                loadMoreBtn.style.display = 'block';
                loadMoreBtn.textContent = `Voir plus de membres (${filteredMembers.length - visibleCount} restants)`;
            }
        }
        
        // Animer l'apparition
        animateTeamAppearance();
    }
    
    function initLoadMore() {
        loadMoreBtn.addEventListener('click', function() {
            // Augmenter le nombre de membres visibles
            visibleCount += 4;
            
            // Re-filtrer avec le nouveau compte
            filterTeam(currentFilter);
            
            // Scroll doux vers le nouveau membre
            const newMembers = teamContainer.querySelectorAll('.team-member-card[style*="display: block"]');
            if (newMembers.length > 0) {
                const lastNewMember = newMembers[newMembers.length - 1];
                setTimeout(() => {
                    lastNewMember.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                }, 100);
            }
        });
    }
    
    function initTeamSearch(searchInput) {
        function performSearch() {
            const searchTerm = searchInput.value.toLowerCase().trim();
            
            if (searchTerm.length < 2) {
                // Si la recherche est trop courte, réappliquer le filtre courant
                filterTeam(currentFilter);
                return;
            }
            
            // Filtrer les membres par terme de recherche
            allMembers.forEach(member => {
                const name = member.querySelector('.member-name').textContent.toLowerCase();
                const position = member.querySelector('.member-position').textContent.toLowerCase();
                const bio = member.querySelector('.member-bio').textContent.toLowerCase();
                const skills = Array.from(member.querySelectorAll('.skill-tag'))
                    .map(skill => skill.textContent.toLowerCase())
                    .join(' ');
                const department = member.getAttribute('data-department');
                
                const matchesSearch = name.includes(searchTerm) || 
                                    position.includes(searchTerm) || 
                                    bio.includes(searchTerm) || 
                                    skills.includes(searchTerm);
                const matchesFilter = currentFilter === 'all' || department === currentFilter;
                
                if (matchesSearch && matchesFilter) {
                    member.style.display = 'block';
                    member.classList.add('animate-fade-in');
                } else {
                    member.style.display = 'none';
                }
            });
            
            // Vérifier s'il y a des résultats
            const visibleMembers = Array.from(allMembers).filter(member => 
                member.style.display !== 'none'
            );
            
            if (visibleMembers.length === 0) {
                showNoMembersMessage('search', searchTerm);
            } else {
                removeNoMembersMessage();
            }
            
            // Cacher le bouton "Voir plus" pendant la recherche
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
                filterTeam(currentFilter);
            });
        });
    }
    
    function showNoMembersMessage(filter, searchTerm = '') {
        removeNoMembersMessage();
        
        const messageContainer = document.createElement('div');
        messageContainer.className = 'no-members-message';
        
        let message = '';
        if (filter === 'search') {
            message = `Aucun membre trouvé pour "${searchTerm}". Essayez avec d'autres mots-clés.`;
        } else {
            const departmentNames = {
                'direction': 'Direction',
                'developpement': 'Développement',
                'infrastructure': 'Infrastructure & Réseaux',
                'data': 'Data & IA',
                'securite': 'Sécurité',
                'consulting': 'Consulting'
            };
            message = `Aucun membre disponible dans le département "${departmentNames[filter] || filter}".`;
        }
        
        messageContainer.innerHTML = `
            <div class="no-members-content">
                <i class="fas fa-users"></i>
                <h3>Aucun membre trouvé</h3>
                <p>${message}</p>
                <button class="btn btn-secondary" id="reset-team-filter">Voir toute l'équipe</button>
            </div>
        `;
        
        teamContainer.parentNode.insertBefore(messageContainer, teamContainer.nextSibling);
        
        // Ajouter l'événement au bouton de réinitialisation
        const resetBtn = document.getElementById('reset-team-filter');
        if (resetBtn) {
            resetBtn.addEventListener('click', function() {
                // Réinitialiser les filtres
                filterButtons.forEach(btn => btn.classList.remove('active'));
                const allBtn = document.querySelector('.filter-btn[data-department="all"]');
                if (allBtn) {
                    allBtn.classList.add('active');
                    currentFilter = 'all';
                }
                
                // Réinitialiser la recherche
                const searchInput = document.getElementById('team-search');
                if (searchInput) {
                    searchInput.value = '';
                }
                
                // Afficher tous les membres
                filterTeam('all');
                
                // Supprimer le message
                removeNoMembersMessage();
            });
        }
    }
    
    function removeNoMembersMessage() {
        const existingMessage = document.querySelector('.no-members-message');
        if (existingMessage) {
            existingMessage.remove();
        }
    }
    
    function animateTeamAppearance() {
        const visibleMembers = teamContainer.querySelectorAll('.team-member-card[style*="display: block"]');
        
        visibleMembers.forEach((member, index) => {
            // Réinitialiser l'animation
            member.classList.remove('animate-fade-in');
            
            // Appliquer l'animation avec un délai
            setTimeout(() => {
                member.classList.add('animate-fade-in');
            }, index * 100);
        });
    }
    
    // Fonction pour trier les membres par ordre alphabétique
    function sortTeamByName(order = 'asc') {
        allMembers.sort((a, b) => {
            const nameA = a.querySelector('.member-name').textContent.toLowerCase();
            const nameB = b.querySelector('.member-name').textContent.toLowerCase();
            
            if (order === 'asc') {
                return nameA.localeCompare(nameB);
            } else {
                return nameB.localeCompare(nameA);
            }
        });
        
        // Réorganiser les membres dans le DOM
        allMembers.forEach(member => {
            teamContainer.appendChild(member);
        });
        
        // Réappliquer le filtre courant
        filterTeam(currentFilter);
    }
    
    // Fonction pour trier les membres par département
    function sortTeamByDepartment() {
        const departmentOrder = ['direction', 'developpement', 'infrastructure', 'data', 'securite', 'consulting'];
        
        allMembers.sort((a, b) => {
            const deptA = a.getAttribute('data-department');
            const deptB = b.getAttribute('data-department');
            
            const indexA = departmentOrder.indexOf(deptA);
            const indexB = departmentOrder.indexOf(deptB);
            
            return indexA - indexB;
        });
        
        // Réorganiser les membres dans le DOM
        allMembers.forEach(member => {
            teamContainer.appendChild(member);
        });
        
        // Réappliquer le filtre courant
        filterTeam(currentFilter);
    }
    
    // Exposer des fonctions utiles globalement
    window.teamFilter = {
        filterByDepartment: function(department) {
            const button = document.querySelector(`.filter-btn[data-department="${department}"]`);
            if (button) {
                button.click();
            }
        },
        
        showAll: function() {
            const allBtn = document.querySelector('.filter-btn[data-department="all"]');
            if (allBtn) {
                allBtn.click();
            }
        },
        
        sortByName: function(order) {
            sortTeamByName(order);
        },
        
        sortByDepartment: function() {
            sortTeamByDepartment();
        },
        
        search: function(term) {
            const searchInput = document.getElementById('team-search');
            if (searchInput) {
                searchInput.value = term;
                searchInput.dispatchEvent(new Event('input'));
            }
        }
    };
});

// Styles pour le filtrage de l'équipe
const teamFilterStyles = `
    .no-members-message {
        text-align: center;
        padding: 3rem 1rem;
        background-color: var(--white);
        border-radius: var(--border-radius);
        box-shadow: var(--shadow-md);
        margin: 2rem 0;
        grid-column: 1 / -1;
    }
    
    .no-members-content i {
        font-size: 3rem;
        color: var(--light-color);
        margin-bottom: 1rem;
    }
    
    .no-members-content h3 {
        color: var(--text-secondary);
        margin-bottom: 0.5rem;
    }
    
    .no-members-content p {
        color: var(--text-light);
        margin-bottom: 1.5rem;
        max-width: 500px;
        margin-left: auto;
        margin-right: auto;
    }
    
    .team-filters {
        display: flex;
        gap: 0.5rem;
        flex-wrap: wrap;
        justify-content: center;
        margin-bottom: 2rem;
    }
    
    @media (max-width: 768px) {
        .team-filters {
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
if (!document.querySelector('#team-filter-styles')) {
    const styleElement = document.createElement('style');
    styleElement.id = 'team-filter-styles';
    styleElement.textContent = teamFilterStyles;
    document.head.appendChild(styleElement);
}