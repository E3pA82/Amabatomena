/* ============================================
   CONTACT.JS — Paroisse Saint Charles Borromée
   Validation formulaire de contact
   ============================================ */

/* ============================================
   1. INITIALISATION
   ============================================ */

   document.addEventListener('DOMContentLoaded', function () {
    const formulaire = document.querySelector('#formulaire-contact');
    if (!formulaire) return;

    initValidationTempsReel(formulaire);
    initSoumissionContact(formulaire);
});

/* ============================================
   2. RÈGLES DE VALIDATION
   ============================================ */

const ReglesContact = {
    'contact-nom': {
        requis: true,
        min: 2,
        message: {
            requis: 'form.erreur.requis',
            min: 'Le nom doit contenir au moins 2 caractères.'
        }
    },
    'contact-email': {
        requis: true,
        email: true,
        message: {
            requis: 'form.erreur.requis',
            email: 'form.erreur.email'
        }
    },
    'contact-telephone': {
        requis: false,
        message: {}
    },
    'contact-sujet': {
        requis: true,
        min: 3,
        message: {
            requis: 'form.erreur.requis',
            min: 'Le sujet doit contenir au moins 3 caractères.'
        }
    },
    'contact-message': {
        requis: true,
        min: 10,
        message: {
            requis: 'form.erreur.requis',
            min: 'Le message doit contenir au moins 10 caractères.'
        }
    }
};

/* ============================================
   3. VALIDATION TEMPS RÉEL
   ============================================ */

function initValidationTempsReel(formulaire) {
    Object.keys(ReglesContact).forEach(function (id) {
        const champ = formulaire.querySelector('#' + id);
        if (!champ) return;

        // Valider au blur (perte de focus)
        champ.addEventListener('blur', function () {
            validerChamp(champ, ReglesContact[id]);
        });

        // Effacer l'erreur à la saisie
        champ.addEventListener('input', function () {
            if (champ.classList.contains('erreur')) {
                effacerErreurChamp(champ);
            }
        });
    });
}

/* ============================================
   4. VALIDER UN CHAMP
   ============================================ */

function validerChamp(champ, regles) {
    const valeur = champ.value.trim();

    // Vérifier si requis
    if (regles.requis && valeur === '') {
        afficherErreurChamp(
            champ,
            obtenirMessageErreur(regles.message.requis)
        );
        return false;
    }

    // Si pas requis et vide, c'est OK
    if (!regles.requis && valeur === '') {
        effacerErreurChamp(champ);
        return true;
    }

    // Vérifier longueur minimale
    if (regles.min && valeur.length < regles.min) {
        afficherErreurChamp(
            champ,
            regles.message.min
        );
        return false;
    }

    // Vérifier format email
    if (regles.email && !validerFormatEmail(valeur)) {
        afficherErreurChamp(
            champ,
            obtenirMessageErreur(regles.message.email)
        );
        return false;
    }

    // Tout est bon
    effacerErreurChamp(champ);
    champ.classList.add('valide');
    return true;
}

/* ============================================
   5. AFFICHER / EFFACER LES ERREURS
   ============================================ */

function afficherErreurChamp(champ, message) {
    champ.classList.add('erreur');
    champ.classList.remove('valide');

    // Chercher ou créer l'élément d'erreur
    const groupeParent = champ.closest('.form-groupe');
    if (!groupeParent) return;

    let erreurElement = groupeParent.querySelector('.form-erreur');

    if (!erreurElement) {
        erreurElement = document.createElement('span');
        erreurElement.className = 'form-erreur';
        erreurElement.setAttribute('role', 'alert');
        groupeParent.appendChild(erreurElement);
    }

    erreurElement.textContent = message;
    erreurElement.classList.add('visible');

    // Animation shake
    champ.classList.add('anim-erreur');
    champ.addEventListener('animationend', function () {
        champ.classList.remove('anim-erreur');
    }, { once: true });
}

function effacerErreurChamp(champ) {
    champ.classList.remove('erreur');

    const groupeParent = champ.closest('.form-groupe');
    if (!groupeParent) return;

    const erreurElement = groupeParent.querySelector('.form-erreur');
    if (erreurElement) {
        erreurElement.classList.remove('visible');
    }
}

/* ============================================
   6. VALIDER TOUT LE FORMULAIRE
   ============================================ */

function validerToutLeFormulaire(formulaire) {
    let estValide = true;

    Object.keys(ReglesContact).forEach(function (id) {
        const champ = formulaire.querySelector('#' + id);
        if (!champ) return;

        const champValide = validerChamp(champ, ReglesContact[id]);
        if (!champValide) {
            estValide = false;
        }
    });

    return estValide;
}

/* ============================================
   7. VÉRIFIER LE HONEYPOT
   ============================================ */

function verifierHoneypot(formulaire) {
    const honeypot = formulaire.querySelector('.champ-honeypot input');
    if (!honeypot) return true;
    // Si le champ honeypot est rempli = robot
    return honeypot.value === '';
}

/* ============================================
   8. SOUMISSION DU FORMULAIRE
   ============================================ */

function initSoumissionContact(formulaire) {
    formulaire.addEventListener('submit', function (e) {
        e.preventDefault();

        // Vérifier le honeypot
        if (!verifierHoneypot(formulaire)) {
            console.warn('Spam détecté.');
            return;
        }

        // Valider tous les champs
        if (!validerToutLeFormulaire(formulaire)) {
            // Scroller vers la première erreur
            const premiereErreur = formulaire.querySelector('.form-input.erreur, .form-textarea.erreur');
            if (premiereErreur) {
                premiereErreur.scrollIntoView({
                    behavior: 'smooth',
                    block: 'center'
                });
                premiereErreur.focus();
            }
            return;
        }

        // Récupérer les données
        const donnees = {
            nom: formulaire.querySelector('#contact-nom').value.trim(),
            email: formulaire.querySelector('#contact-email').value.trim(),
            telephone: formulaire.querySelector('#contact-telephone')
                ? formulaire.querySelector('#contact-telephone').value.trim()
                : '',
            sujet: formulaire.querySelector('#contact-sujet').value.trim(),
            message: formulaire.querySelector('#contact-message').value.trim()
        };

        // Simuler l'envoi (prototype)
        simulerEnvoiContact(formulaire, donnees);
    });
}

/* ============================================
   9. SIMULER L'ENVOI (PROTOTYPE)
   ============================================ */

function simulerEnvoiContact(formulaire, donnees) {
    const boutonSoumettre = formulaire.querySelector('[type="submit"]');

    // État chargement
    if (boutonSoumettre) {
        boutonSoumettre.disabled = true;
        boutonSoumettre.innerHTML =
            '<i class="fas fa-spinner fa-spin"></i> Envoi en cours...';
    }

    // Simuler un délai réseau
    setTimeout(function () {
        // Réinitialiser le bouton
        if (boutonSoumettre) {
            boutonSoumettre.disabled = false;
            boutonSoumettre.innerHTML =
                obtenirTraductionContact('contact.form.btn');
        }

        // Afficher le message de succès
        afficherSuccesContact(formulaire);

        // Réinitialiser le formulaire
        formulaire.reset();

        // Supprimer les classes valide
        formulaire.querySelectorAll('.valide').forEach(function (el) {
            el.classList.remove('valide');
        });

        console.log('Message de contact (prototype):', donnees);

    }, 1800);
}

/* ============================================
   10. AFFICHER LE SUCCÈS
   ============================================ */

function afficherSuccesContact(formulaire) {
    // Chercher ou créer le message de succès
    let succes = formulaire.querySelector('.form-succes');

    if (!succes) {
        succes = document.createElement('div');
        succes.className = 'form-succes';
        succes.innerHTML = `
            <i class="fas fa-check-circle" style="font-size: 2rem; color: #276749; margin-bottom: 0.75rem; display: block;"></i>
            <strong>${obtenirTraductionContact('contact.form.succes')}</strong>
        `;
        formulaire.insertAdjacentElement('afterend', succes);
    }

    succes.classList.add('visible');

    // Scroller vers le message
    succes.scrollIntoView({ behavior: 'smooth', block: 'center' });

    // Masquer après 6 secondes
    setTimeout(function () {
        succes.classList.remove('visible');
    }, 6000);
}

/* ============================================
   11. UTILITAIRES
   ============================================ */

function validerFormatEmail(email) {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
}

function obtenirMessageErreur(cle) {
    // Utiliser le système de traduction si disponible
    if (window.SCBLang) {
        return window.SCBLang.obtenirTraduction(cle);
    }
    // Fallback
    const messages = {
        'form.erreur.requis': 'Ce champ est obligatoire.',
        'form.erreur.email': 'Veuillez entrer une adresse email valide.',
        'form.erreur.telephone': 'Numéro de téléphone invalide.',
        'form.erreur.montant': 'Montant invalide.'
    };
    return messages[cle] || cle;
}

function obtenirTraductionContact(cle) {
    if (window.SCBLang) {
        return window.SCBLang.obtenirTraduction(cle);
    }
    return cle;
}