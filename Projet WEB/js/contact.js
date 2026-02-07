
document.addEventListener('DOMContentLoaded', function() {
    const mapElement = document.getElementById('map');
    
    if (!mapElement) return;
    
    // Initialiser la carte
    initMap();
    
    // Initialiser les fonctionnalités supplémentaires
    initMapFeatures();
});

function initMap() {
    const mapElement = document.getElementById('map');
    
    try {
        // Vérifier si Leaflet est chargé
        if (typeof L === 'undefined') {
            throw new Error('Leaflet n\'est pas chargé');
        }
        
        // Coordonnées du siège social (Pointe-noire)
        const coordinates = [48.8566, 2.3522];
        
        // Créer la carte
        const map = L.map('map', {
            center: coordinates,
            zoom: 15,
            scrollWheelZoom: false,
            zoomControl: true,
            attributionControl: true
        });
        
        // Ajouter les tuiles OpenStreetMap
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
            maxZoom: 19,
            minZoom: 10
        }).addTo(map);
        
        // Icône personnalisée pour le marqueur
        const customIcon = L.divIcon({
            className: 'custom-marker',
            html: '<div class="marker-pin"></div><i class="fas fa-map-marker-alt marker-icon"></i>',
            iconSize: [40, 40],
            iconAnchor: [20, 40],
            popupAnchor: [0, -40]
        });
        
        // Ajouter un marqueur
        const marker = L.marker(coordinates, {
            icon: customIcon,
            title: 'Groupe La Passerelle',
            alt: 'Siège social du Groupe La Passerelle'
        }).addTo(map);
        
        // Contenu de la popup
        const popupContent = `
            <div class="map-popup">
                <h3>Groupe La Passerelle</h3>
                <p><i class="fas fa-map-marker-alt"></i> 123 Rue KENGUE PEMBA</p>
                <p>75000 pointe-noire, CONGO</p>
                <div class="popup-actions">
                    <button class="btn btn-small btn-primary" id="get-directions">
                        <i class="fas fa-directions"></i> Itinéraire
                    </button>
                    <button class="btn btn-small btn-secondary" id="copy-address">
                        <i class="fas fa-copy"></i> Copier l'adresse
                    </button>
                </div>
            </div>
        `;
        
        // Ajouter la popup
        marker.bindPopup(popupContent, {
            maxWidth: 300,
            className: 'custom-popup'
        }).openPopup();
        
        // Ajouter des contrôles personnalisés
        addCustomControls(map);
        
        // Gérer le redimensionnement
        window.addEventListener('resize', () => {
            map.invalidateSize();
        });
        
        // Centrer la carte sur le marqueur
        map.setView(coordinates, 15);
        
        // Stocker la référence de la carte
        window.contactMap = map;
        
        // Événements de la popup
        map.on('popupopen', function(e) {
            const popup = e.popup;
            
            // Itinéraire
            const directionsBtn = document.getElementById('get-directions');
            if (directionsBtn) {
                directionsBtn.addEventListener('click', function() {
                    getDirections();
                });
            }
            
            // Copier l'adresse
            const copyBtn = document.getElementById('copy-address');
            if (copyBtn) {
                copyBtn.addEventListener('click', function() {
                    copyAddress();
                });
            }
        });
        
    } catch (error) {
        console.error('Erreur lors du chargement de la carte:', error);
        showMapError(error.message);
    }
}

function addCustomControls(map) {
    // Bouton de localisation
    const locateControl = L.control({ position: 'topleft' });
    
    locateControl.onAdd = function() {
        const div = L.DomUtil.create('div', 'leaflet-bar leaflet-control leaflet-control-custom');
        div.innerHTML = '<button title="Me localiser"><i class="fas fa-location-arrow"></i></button>';
        
        L.DomEvent.disableClickPropagation(div);
        
        div.addEventListener('click', function() {
            locateUser(map);
        });
        
        return div;
    };
    
    locateControl.addTo(map);
    
    // Bouton de plein écran
    const fullscreenControl = L.control({ position: 'topleft' });
    
    fullscreenControl.onAdd = function() {
        const div = L.DomUtil.create('div', 'leaflet-bar leaflet-control leaflet-control-custom');
        div.innerHTML = '<button title="Plein écran"><i class="fas fa-expand"></i></button>';
        
        L.DomEvent.disableClickPropagation(div);
        
        div.addEventListener('click', function() {
            toggleFullscreen(map);
        });
        
        return div;
    };
    
    fullscreenControl.addTo(map);
    
    // Échelle
    L.control.scale({ imperial: false }).addTo(map);
}

function locateUser(map) {
    if (!navigator.geolocation) {
        alert('La géolocalisation n\'est pas supportée par votre navigateur.');
        return;
    }
    
    const locateBtn = document.querySelector('.leaflet-control-custom button[title="Me localiser"]');
    const originalIcon = locateBtn.innerHTML;
    locateBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i>';
    locateBtn.disabled = true;
    
    navigator.geolocation.getCurrentPosition(
        function(position) {
            const userCoords = [position.coords.latitude, position.coords.longitude];
            
            // Ajouter un marqueur pour la position de l'utilisateur
            const userIcon = L.divIcon({
                className: 'user-marker',
                html: '<div class="user-pin"></div><i class="fas fa-user marker-icon"></i>',
                iconSize: [40, 40],
                iconAnchor: [20, 40]
            });
            
            const userMarker = L.marker(userCoords, {
                icon: userIcon,
                title: 'Votre position'
            }).addTo(map);
            
            userMarker.bindPopup('Vous êtes ici').openPopup();
            
            // Afficher l'itinéraire
            showRoute(map, userCoords, [48.8566, 2.3522]);
            
            // Réinitialiser le bouton
            locateBtn.innerHTML = originalIcon;
            locateBtn.disabled = false;
        },
        function(error) {
            console.error('Erreur de géolocalisation:', error);
            
            let message = 'Impossible de vous localiser. ';
            switch(error.code) {
                case error.PERMISSION_DENIED:
                    message += 'Vous avez refusé la demande de géolocalisation.';
                    break;
                case error.POSITION_UNAVAILABLE:
                    message += 'Les informations de localisation ne sont pas disponibles.';
                    break;
                case error.TIMEOUT:
                    message += 'La demande de localisation a expiré.';
                    break;
                default:
                    message += 'Une erreur inconnue est survenue.';
            }
            
            alert(message);
            
            // Réinitialiser le bouton
            locateBtn.innerHTML = originalIcon;
            locateBtn.disabled = false;
        },
        {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 0
        }
    );
}

function showRoute(map, fromCoords, toCoords) {
    // Supprimer les itinéraires existants
    if (window.currentRoute) {
        map.removeLayer(window.currentRoute);
    }
    
    // Utiliser le service de routage OSRM (Open Source Routing Machine)
    const routeUrl = `https://router.project-osrm.org/route/v1/driving/${fromCoords[1]},${fromCoords[0]};${toCoords[1]},${toCoords[0]}?overview=full&geometries=geojson`;
    
    fetch(routeUrl)
        .then(response => response.json())
        .then(data => {
            if (data.routes && data.routes.length > 0) {
                const route = data.routes[0];
                const routeCoordinates = route.geometry.coordinates.map(coord => [coord[1], coord[0]]);
                
                // Créer la ligne d'itinéraire
                window.currentRoute = L.polyline(routeCoordinates, {
                    color: '#3498db',
                    weight: 4,
                    opacity: 0.7,
                    dashArray: '10, 10'
                }).addTo(map);
                
                // Ajuster la vue pour afficher l'itinéraire complet
                map.fitBounds(window.currentRoute.getBounds(), {
                    padding: [50, 50]
                });
                
                // Afficher les informations de l'itinéraire
                const distance = (route.distance / 1000).toFixed(1); // km
                const duration = Math.round(route.duration / 60); // minutes
                
                const routeInfo = `
                    <div class="route-info">
                        <h4>Itinéraire</h4>
                        <p><i class="fas fa-route"></i> Distance: ${distance} km</p>
                        <p><i class="fas fa-clock"></i> Durée: ${duration} min</p>
                    </div>
                `;
                
                // Créer un contrôle pour afficher les infos
                const routeControl = L.control({ position: 'bottomleft' });
                
                routeControl.onAdd = function() {
                    const div = L.DomUtil.create('div', 'route-control');
                    div.innerHTML = routeInfo;
                    return div;
                };
                
                window.routeControl = routeControl.addTo(map);
            }
        })
        .catch(error => {
            console.error('Erreur lors du calcul de l\'itinéraire:', error);
            
            // En cas d'erreur, tracer une ligne droite
            window.currentRoute = L.polyline([fromCoords, toCoords], {
                color: '#3498db',
                weight: 3,
                opacity: 0.5,
                dashArray: '5, 5'
            }).addTo(map);
            
            map.fitBounds(window.currentRoute.getBounds());
        });
}

function toggleFullscreen(map) {
    const mapContainer = map.getContainer();
    const fullscreenBtn = document.querySelector('.leaflet-control-custom button[title="Plein écran"]');
    
    if (!document.fullscreenElement) {
        if (mapContainer.requestFullscreen) {
            mapContainer.requestFullscreen();
        } else if (mapContainer.webkitRequestFullscreen) {
            mapContainer.webkitRequestFullscreen();
        } else if (mapContainer.msRequestFullscreen) {
            mapContainer.msRequestFullscreen();
        }
        
        fullscreenBtn.innerHTML = '<i class="fas fa-compress"></i>';
        fullscreenBtn.title = 'Quitter le plein écran';
    } else {
        if (document.exitFullscreen) {
            document.exitFullscreen();
        } else if (document.webkitExitFullscreen) {
            document.webkitExitFullscreen();
        } else if (document.msExitFullscreen) {
            document.msExitFullscreen();
        }
        
        fullscreenBtn.innerHTML = '<i class="fas fa-expand"></i>';
        fullscreenBtn.title = 'Plein écran';
    }
    
    // Redimensionner la carte après le changement de mode plein écran
    setTimeout(() => {
        map.invalidateSize();
    }, 300);
}

function getDirections() {
    const address = 'GRAND MARCHER, CONGO POINTE/NOIRE';
    const encodedAddress = encodeURIComponent(address);
    
    // Ouvrir dans Google Maps
    const googleMapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodedAddress}`;
    
    // Ouvrir dans un nouvel onglet
    window.open(googleMapsUrl, '_blank');
}

function copyAddress() {
    const address = '123 Avenue de la Technologie, 75000 pointe-noire, CONGO';
    
    navigator.clipboard.writeText(address)
        .then(() => {
            // Afficher une notification
            const notification = document.createElement('div');
            notification.className = 'copy-notification';
            notification.textContent = 'Adresse copiée dans le presse-papier !';
            document.body.appendChild(notification);
            
            setTimeout(() => {
                notification.classList.add('show');
            }, 10);
            
            setTimeout(() => {
                notification.classList.remove('show');
                setTimeout(() => {
                    document.body.removeChild(notification);
                }, 300);
            }, 2000);
        })
        .catch(err => {
            console.error('Erreur lors de la copie:', err);
            alert('Impossible de copier l\'adresse. Veuillez la copier manuellement:\n\n' + address);
        });
}

function showMapError(errorMessage) {
    const mapElement = document.getElementById('map');
    
    mapElement.innerHTML = `
        <div class="map-error">
            <div class="error-content">
                <i class="fas fa-exclamation-triangle"></i>
                <h3>Impossible de charger la carte</h3>
                <p>${errorMessage}</p>
                <div class="error-details">
                    <p>Notre adresse :</p>
                    <address>
                        <strong>Groupe La Passerelle</strong><br>
                        123 Avenue de la Technologie<br>
                        75000 POINTE-NOIRE, CONGO
                    </address>
                </div>
                <div class="error-actions">
                    <a href="https://www.google.com/maps?q=123+Avenue+de+la+Technologie,+75000+POINTE-NOIRE" 
                       target="_blank" class="btn btn-primary">
                        <i class="fas fa-external-link-alt"></i> Voir sur Google Maps
                    </a>
                    <button class="btn btn-secondary" id="copy-address-btn">
                        <i class="fas fa-copy"></i> Copier l'adresse
                    </button>
                </div>
            </div>
        </div>
    `;
    
    // Ajouter l'événement pour copier l'adresse
    const copyBtn = document.getElementById('copy-address-btn');
    if (copyBtn) {
        copyBtn.addEventListener('click', copyAddress);
    }
}

function initMapFeatures() {
    // Gérer le mode plein écran
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
    document.addEventListener('msfullscreenchange', handleFullscreenChange);
    
    function handleFullscreenChange() {
        if (window.contactMap) {
            setTimeout(() => {
                window.contactMap.invalidateSize();
            }, 300);
        }
    }
    
    // Styles pour la carte
    const mapStyles = `
        .custom-marker {
            position: relative;
        }
        
        .marker-pin {
            width: 30px;
            height: 30px;
            border-radius: 50% 50% 50% 0;
            background: #3498db;
            position: absolute;
            transform: rotate(-45deg);
            left: 50%;
            top: 50%;
            margin: -15px 0 0 -15px;
        }
        
        .marker-pin:after {
            content: '';
            width: 24px;
            height: 24px;
            margin: 3px 0 0 3px;
            background: #fff;
            position: absolute;
            border-radius: 50%;
        }
        
        .marker-icon {
            position: absolute;
            width: 22px;
            font-size: 22px;
            left: 50%;
            top: 50%;
            transform: translate(-50%, -50%);
            color: #3498db;
            z-index: 1;
        }
        
        .user-marker .marker-pin {
            background: #2ecc71;
        }
        
        .user-marker .marker-icon {
            color: #2ecc71;
        }
        
        .leaflet-control-custom {
            background: white;
            border-radius: 4px;
            box-shadow: 0 1px 5px rgba(0,0,0,0.4);
        }
        
        .leaflet-control-custom button {
            width: 30px;
            height: 30px;
            line-height: 30px;
            text-align: center;
            border: none;
            background: none;
            cursor: pointer;
            color: #333;
        }
        
        .leaflet-control-custom button:hover {
            background: #f4f4f4;
        }
        
        .custom-popup .leaflet-popup-content-wrapper {
            border-radius: 8px;
            padding: 0;
            overflow: hidden;
        }
        
        .custom-popup .leaflet-popup-content {
            margin: 0;
            width: 250px !important;
        }
        
        .map-popup {
            padding: 15px;
        }
        
        .map-popup h3 {
            margin: 0 0 10px 0;
            color: #2c3e50;
            font-size: 16px;
        }
        
        .map-popup p {
            margin: 5px 0;
            color: #666;
            font-size: 14px;
        }
        
        .map-popup i {
            margin-right: 8px;
            color: #3498db;
        }
        
        .popup-actions {
            display: flex;
            gap: 10px;
            margin-top: 15px;
        }
        
        .popup-actions .btn {
            flex: 1;
            font-size: 12px;
            padding: 5px 10px;
        }
        
        .route-control {
            background: white;
            padding: 10px;
            border-radius: 4px;
            box-shadow: 0 1px 5px rgba(0,0,0,0.4);
            font-size: 12px;
            max-width: 200px;
        }
        
        .route-control h4 {
            margin: 0 0 8px 0;
            color: #2c3e50;
            font-size: 14px;
        }
        
        .route-control p {
            margin: 4px 0;
            color: #666;
        }
        
        .route-control i {
            margin-right: 5px;
            color: #3498db;
        }
        
        .map-error {
            display: flex;
            align-items: center;
            justify-content: center;
            height: 100%;
            background: #f8f9fa;
            border-radius: 8px;
            text-align: center;
        }
        
        .error-content {
            padding: 30px;
            max-width: 400px;
        }
        
        .error-content i {
            font-size: 48px;
            color: #e74c3c;
            margin-bottom: 20px;
        }
        
        .error-content h3 {
            color: #2c3e50;
            margin-bottom: 10px;
        }
        
        .error-content p {
            color: #666;
            margin-bottom: 20px;
        }
        
        .error-details {
            background: #f1f1f1;
            padding: 15px;
            border-radius: 4px;
            margin-bottom: 20px;
            text-align: left;
        }
        
        .error-details address {
            font-style: normal;
            margin-top: 10px;
            color: #333;
        }
        
        .error-actions {
            display: flex;
            gap: 10px;
            justify-content: center;
        }
        
        .copy-notification {
            position: fixed;
            bottom: 20px;
            left: 50%;
            transform: translateX(-50%) translateY(100px);
            background: #27ae60;
            color: white;
            padding: 10px 20px;
            border-radius: 4px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.2);
            z-index: 10000;
            transition: transform 0.3s ease;
        }
        
        .copy-notification.show {
            transform: translateX(-50%) translateY(0);
        }
        
        @media (max-width: 768px) {
            .error-actions {
                flex-direction: column;
            }
            
            .popup-actions {
                flex-direction: column;
            }
        }
    `;
    
    // Ajouter les styles au document
    if (!document.querySelector('#map-styles')) {
        const styleElement = document.createElement('style');
        styleElement.id = 'map-styles';
        styleElement.textContent = mapStyles;
        document.head.appendChild(styleElement);
    }
}