
document.addEventListener('DOMContentLoaded', function() {
    // Initialiser la validation du formulaire de contact
    const contactForm = document.getElementById('contact-form');
    if (contactForm) {
        initContactFormValidation();
    }
    
    // Initialiser la validation du formulaire de recrutement
    const applicationForm = document.getElementById('application-form');
    if (applicationForm) {
        initApplicationFormValidation();
    }
    
    // Initialiser la validation de la newsletter
    const newsletterForm = document.getElementById('newsletter-form');
    if (newsletterForm) {
        initNewsletterFormValidation();
    }
});

/* ========== FORMULAIRE DE CONTACT ========== */
function initContactFormValidation() {
    const form = document.getElementById('contact-form');
    const inputs = form.querySelectorAll('input, textarea, select');
    const submitBtn = form.querySelector('button[type="submit"]');
    const successMessage = document.getElementById('form-success');
    const newMessageBtn = document.getElementById('new-message');
    
    // Validation en temps réel
    inputs.forEach(input => {
        // Validation à la perte de focus
        input.addEventListener('blur', function() {
            validateField(this);
        });
        
        // Supprimer les messages d'erreur à la saisie
        input.addEventListener('input', function() {
            clearError(this);
        });
    });
    
    // Validation à la soumission
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        
        let isValid = true;
        
        // Valider tous les champs
        inputs.forEach(input => {
            if (!validateField(input)) {
                isValid = false;
            }
        });
        
        // Valider la case à cocher
        const consentCheckbox = document.getElementById('contact-consent');
        if (!consentCheckbox.checked) {
            showError(consentCheckbox, 'Ce champ est obligatoire');
            isValid = false;
        }
        
        if (isValid) {
            submitForm(form, successMessage);
        } else {
            // Faire défiler jusqu'au premier champ invalide
            const firstInvalid = form.querySelector('.error');
            if (firstInvalid) {
                firstInvalid.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
        }
    });
    
    // Réinitialiser le formulaire
    if (newMessageBtn) {
        newMessageBtn.addEventListener('click', function() {
            form.reset();
            successMessage.classList.add('hidden');
            form.classList.remove('hidden');
            
            // Réactiver le bouton d'envoi
            const submitText = document.getElementById('submit-text');
            const submitLoading = document.getElementById('submit-loading');
            
            if (submitText && submitLoading) {
                submitText.classList.remove('hidden');
                submitLoading.classList.add('hidden');
                submitBtn.disabled = false;
            }
        });
    }
}

/* ========== FORMULAIRE DE RECRUTEMENT ========== */
function initApplicationFormValidation() {
    const form = document.getElementById('application-form');
    if (!form) return;
    
    const inputs = form.querySelectorAll('input, textarea, select');
    const fileInputs = form.querySelectorAll('input[type="file"]');
    
    // Validation en temps réel
    inputs.forEach(input => {
        input.addEventListener('blur', function() {
            validateField(this);
        });
        
        input.addEventListener('input', function() {
            clearError(this);
        });
    });
    
    // Validation des fichiers
    fileInputs.forEach(input => {
        input.addEventListener('change', function() {
            validateFile(this);
        });
    });
    
    // Validation à la soumission
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        
        let isValid = true;
        
        // Valider les champs texte
        inputs.forEach(input => {
            if (!validateField(input)) {
                isValid = false;
            }
        });
        
        // Valider les fichiers
        fileInputs.forEach(input => {
            if (!validateFile(input)) {
                isValid = false;
            }
        });
        
        // Valider la case à cocher
        const consentCheckbox = document.getElementById('application-consent');
        if (!consentCheckbox.checked) {
            showError(consentCheckbox, 'Ce champ est obligatoire');
            isValid = false;
        }
        
        if (isValid) {
            submitApplicationForm(form);
        }
    });
}

/* ========== NEWSLETTER ========== */
function initNewsletterFormValidation() {
    const form = document.getElementById('newsletter-form');
    if (!form) return;
    
    const emailInput = document.getElementById('newsletter-email');
    const consentCheckbox = document.getElementById('newsletter-consent');
    
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        
        let isValid = true;
        
        // Valider l'email
        if (!validateEmail(emailInput.value)) {
            showError(emailInput, 'Veuillez entrer une adresse email valide');
            isValid = false;
        }
        
        // Valider la case à cocher
        if (!consentCheckbox.checked) {
            showError(consentCheckbox, 'Vous devez accepter de recevoir la newsletter');
            isValid = false;
        }
        
        if (isValid) {
            submitNewsletterForm(form);
        }
    });
    
    // Supprimer l'erreur à la saisie
    emailInput.addEventListener('input', function() {
        clearError(this);
    });
}

/* ========== FONCTIONS DE VALIDATION ========== */
function validateField(field) {
    const value = field.value.trim();
    const fieldName = field.getAttribute('name') || field.id;
    
    // Vérifier les champs requis
    if (field.hasAttribute('required') && !value) {
        showError(field, 'Ce champ est obligatoire');
        return false;
    }
    
    // Validation spécifique par type
    switch (field.type) {
        case 'email':
            if (!validateEmail(value)) {
                showError(field, 'Veuillez entrer une adresse email valide');
                return false;
            }
            break;
            
        case 'tel':
            if (!validatePhone(value)) {
                showError(field, 'Veuillez entrer un numéro de téléphone valide');
                return false;
            }
            break;
            
        case 'text':
            if (fieldName.includes('name') && !validateName(value)) {
                showError(field, 'Veuillez entrer un nom valide');
                return false;
            }
            break;
            
        case 'textarea':
            if (value.length < 10) {
                showError(field, 'Le message doit contenir au moins 10 caractères');
                return false;
            }
            break;
            
        case 'select-one':
            if (!value) {
                showError(field, 'Veuillez sélectionner une option');
                return false;
            }
            break;
    }
    
    return true;
}

function validateFile(fileInput) {
    const file = fileInput.files[0];
    const maxSize = 5 * 1024 * 1024; // 5MB
    const allowedTypes = ['application/pdf'];
    
    // Vérifier si un fichier est requis
    if (fileInput.hasAttribute('required') && !file) {
        showError(fileInput, 'Ce fichier est obligatoire');
        return false;
    }
    
    // Si pas de fichier et pas requis, c'est valide
    if (!file && !fileInput.hasAttribute('required')) {
        return true;
    }
    
    // Vérifier la taille
    if (file.size > maxSize) {
        showError(fileInput, 'Le fichier ne doit pas dépasser 5MB');
        return false;
    }
    
    // Vérifier le type
    if (!allowedTypes.includes(file.type)) {
        showError(fileInput, 'Seuls les fichiers PDF sont acceptés');
        return false;
    }
    
    clearError(fileInput);
    return true;
}

function validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

function validatePhone(phone) {
    // Accepter différents formats de téléphone français
    const phoneRegex = /^(?:(?:\+|00)33|0)\s*[1-9](?:[\s.-]*\d{2}){4}$/;
    return phoneRegex.test(phone) || phone === '';
}

function validateName(name) {
    return name.length >= 2 && /^[a-zA-ZÀ-ÿ\s\-']+$/.test(name);
}

/* ========== GESTION DES ERREURS ========== */
function showError(field, message) {
    // Supprimer les erreurs existantes
    clearError(field);
    
    // Ajouter la classe d'erreur
    field.classList.add('error');
    
    // Créer le message d'erreur
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error-message';
    errorDiv.textContent = message;
    
    // Insérer après le champ
    field.parentNode.appendChild(errorDiv);
    
    // Focus sur le champ si c'est une erreur de validation
    if (field.type !== 'checkbox') {
        field.focus();
    }
}

function clearError(field) {
    // Supprimer la classe d'erreur
    field.classList.remove('error');
    
    // Supprimer le message d'erreur
    const errorMessage = field.parentNode.querySelector('.error-message');
    if (errorMessage) {
        errorMessage.remove();
    }
}

/* ========== SOUMISSION DES FORMULAIRES ========== */
function submitForm(form, successMessage) {
    const submitBtn = form.querySelector('button[type="submit"]');
    const submitText = document.getElementById('submit-text');
    const submitLoading = document.getElementById('submit-loading');
    
    // Désactiver le bouton et montrer le loader
    if (submitText && submitLoading) {
        submitText.classList.add('hidden');
        submitLoading.classList.remove('hidden');
    }
    submitBtn.disabled = true;
    
    // Simuler l'envoi (à remplacer par un vrai appel AJAX)
    setTimeout(() => {
        // Afficher le message de succès
        form.classList.add('hidden');
        successMessage.classList.remove('hidden');
        
        // Réactiver le bouton
        if (submitText && submitLoading) {
            submitText.classList.remove('hidden');
            submitLoading.classList.add('hidden');
        }
        submitBtn.disabled = false;
        
        // Réinitialiser le formulaire
        form.reset();
        
        // Envoyer une notification
        showNotification('Votre message a été envoyé avec succès !', 'success');
        
        // Scroll vers le message de succès
        successMessage.scrollIntoView({ behavior: 'smooth' });
    }, 2000);
}

function submitApplicationForm(form) {
    const submitBtn = form.querySelector('button[type="submit"]');
    
    // Désactiver le bouton
    submitBtn.disabled = true;
    submitBtn.textContent = 'Envoi en cours...';
    
    // Simuler l'envoi
    setTimeout(() => {
        // Réactiver le bouton
        submitBtn.disabled = false;
        submitBtn.textContent = 'Envoyer ma candidature';
        
        // Réinitialiser le formulaire
        form.reset();
        
        // Envoyer une notification
        showNotification('Votre candidature a été envoyée avec succès !', 'success');
        
        // Scroll vers le haut
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 2000);
}

function submitNewsletterForm(form) {
    const emailInput = form.querySelector('input[type="email"]');
    const submitBtn = form.querySelector('button[type="submit"]');
    
    // Désactiver le bouton
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Inscription...';
    
    // Simuler l'envoi
    setTimeout(() => {
        // Réactiver le bouton
        submitBtn.disabled = false;
        submitBtn.textContent = 'S\'abonner';
        
        // Réinitialiser le formulaire
        form.reset();
        
        // Envoyer une notification
        showNotification('Merci pour votre inscription à notre newsletter !', 'success');
        
        // Focus sur l'email
        emailInput.focus();
    }, 1500);
}

/* ========== MASQUAGE DES NUMÉROS ========== */
document.addEventListener('DOMContentLoaded', function() {
    const phoneElements = document.querySelectorAll('.contact-info li i.fa-phone').forEach(icon => {
        const parent = icon.closest('li');
        const phoneText = parent.textContent.trim();
        
        // Masquer partiellement le numéro de téléphone
        if (phoneText.includes('+33')) {
            const maskedPhone = phoneText.replace(/(\+\d{2}\s\d)\d{2}(\d{2}\s\d{2}\s\d{2}\s\d{2})/, '$1** $2');
            parent.textContent = maskedPhone;
            
            // Ajouter un bouton pour révéler
            const revealBtn = document.createElement('button');
            revealBtn.className = 'reveal-phone';
            revealBtn.innerHTML = '<i class="fas fa-eye"></i>';
            revealBtn.setAttribute('aria-label', 'Afficher le numéro complet');
            parent.appendChild(revealBtn);
            
            revealBtn.addEventListener('click', function(e) {
                e.stopPropagation();
                parent.textContent = phoneText;
                showNotification('Numéro copié dans le presse-papier', 'info');
                
                // Copier dans le presse-papier
                navigator.clipboard.writeText(phoneText.replace(/\D/g, ''));
            });
        }
    });
});

// Ajouter la validation en temps réel pour tous les formulaires
document.addEventListener('input', function(e) {
    const target = e.target;
    
    // Valider les emails en temps réel
    if (target.type === 'email' && target.value.length > 3) {
        if (!validateEmail(target.value)) {
            target.classList.add('invalid');
        } else {
            target.classList.remove('invalid');
        }
    }
    
    // Valider les téléphones en temps réel
    if (target.type === 'tel' && target.value.length > 5) {
        if (!validatePhone(target.value)) {
            target.classList.add('invalid');
        } else {
            target.classList.remove('invalid');
        }
    }
});