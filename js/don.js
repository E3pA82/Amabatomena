/* ============================================
   DON.JS — Paroisse Saint Charles Borromée
   Formulaire de don + Mobile Money
   ============================================ */

/* ============================================
   1. CONFIGURATION MOBILE MONEY
   ============================================ */

   const ConfigMobileMoney = {
    mvola: {
        nom: 'MVola / Yas',
        numero: '034 XX XXX XX',
        couleur: '#E30613',
        icone: 'fas fa-mobile-alt',
        instructions: [
            'Composez *111# sur votre téléphone',
            'Choisissez "Envoyer de l\'argent"',
            'Entrez le numéro de la paroisse',
            'Entrez le montant souhaité',
            'Confirmez avec votre code PIN'
        ]
    },
    orange: {
        nom: 'Orange Money',
        numero: '032 XX XXX XX',
        couleur: '#FF6600',
        icone: 'fas fa-mobile-alt',
        instructions: [
            'Composez #144# sur votre téléphone',
            'Choisissez "Transfert d\'argent"',
            'Entrez le numéro de la paroisse',
            'Entrez le montant souhaité',
            'Confirmez avec votre code secret'
        ]
    },
    airtel: {
        nom: 'Airtel Money',
        numero: '033 XX XXX XX',
        couleur: '#E30613',
        icone: 'fas fa-mobile-alt',
        instructions: [
            'Composez *400# sur votre téléphone',
            'Choisissez "Envoyer de l\'argent"',
            'Entrez le numéro de la paroisse',
            'Entrez le montant souhaité',
            'Confirmez la transaction'
        ]
    }
};

/* ============================================
   2. MONTANTS SUGGÉRÉS (en Ariary)
   ============================================ */

const MontantsSuggeres = [
    { valeur: 5000, label: '5 000 Ar' },
    { valeur: 10000, label: '10 000 Ar' },
    { valeur: 20000, label: '20 000 Ar' },
    { valeur: 50000, label: '50 000 Ar' },
    { valeur: 100000, label: '100 000 Ar' }
];

/* ============================================
   3. RÈGLES DE VALIDATION DU FORMULAIRE DE DON
   ============================================ */

const ReglesDon = {
    'don-nom': {
        requis: true,
        min: 2,
        message: {
            requis: 'form.erreur.requis',
            min: 'Le nom doit contenir au moins 2 caractères.'
        }
    },
    'don-email': {
        requis: false,
        email: true,
        message: {
            requis: 'form.erreur.requis',
            email: 'form.erreur.email'
        }
    },
    'don-telephone': {
        requis: true,
        message: {
            requis: 'form.erreur.requis'
        }
    },
    'don-montant': {
        requis: true,
        numerique: true,
        min_valeur: 1000,
        message: {
            requis: 'form.erreur.requis',
            numerique: 'form.erreur.montant',
            min_valeur: 'Le montant minimum est de 1 000 Ar.'
        }
    },
    'don-moyen': {
        requis: true,
        message: {
            requis: 'form.erreur.requis'
        }
    }
};

/* ============================================
   4. INITIALISATION
   ============================================ */

document.addEventListener('DOMContentLoaded', function () {
    initCartesMobileMoney();
    initMontantsSuggeres();
    initFormulaireDeclaration();
    initBoutonsCopier();
    initBoutonWhatsApp();
});

/* ============================================
   5. CARTES MOBILE MONEY
   ============================================ */

function initCartesMobileMoney() {
    const conteneur = document.querySelector('#section-mobile-money');
    if (!conteneur) return;

    Object.entries(ConfigMobileMoney).forEach(function ([cle, config]) {
        const carte = creerCarteMobileMoney(cle, config);
        conteneur.appendChild(carte);
    });
}

function creerCarteMobileMoney(cle, config) {
    const carte = document.createElement('div');
    carte.className = 'carte carte-mobile-money fade-in';
    carte.setAttribute('data-operateur', cle);

    const instructionsHTML = config.instructions
        .map(function (instruction, index) {
            return `<li><span class="etape-num">${index + 1}</span>${instruction}</li>`;
        })
        .join('');

    carte.innerHTML = `
        <div class="mobile-money-header" style="border-color: ${config.couleur}">
            <div class="mobile-money-icone" style="color: ${config.couleur}">
                <i class="${config.icone}"></i>
            </div>
            <div class="mobile-money-info">
                <h3 class="mobile-money-nom">${config.nom}</h3>
                <p class="mobile-money-numero">${config.numero}</p>
            </div>
        </div>
        <div class="carte-corps">
            <p class="mobile-money-instructions-titre">
                <i class="fas fa-list-ol"></i> Instructions :
            </p>
            <ol class="mobile-money-instructions">
                ${instructionsHTML}
            </ol>
            <button
                class="btn btn-contour btn-plein btn-copier"
                data-numero="${config.numero}"
                data-operateur="${config.nom}"
            >
                <i class="fas fa-copy"></i>
                <span data-i18n="don.copier">Copier le numéro</span>
            </button>
        </div>
    `;

    return carte;
}

/* ============================================
   6. BOUTONS COPIER
   ============================================ */

function initBoutonsCopier() {
    // Délégation d'événement pour les boutons créés dynamiquement
    document.addEventListener('click', function (e) {
        const bouton = e.target.closest('.btn-copier');
        if (!bouton) return;

        const numero = bouton.getAttribute('data-numero');
        const operateur = bouton.getAttribute('data-operateur');

        if (!numero) return;

        if (window.SCB) {
            window.SCB.copierTexte(
                numero.replace(/\s/g, ''),
                'Numéro ' + operateur + ' copié !'
            );
        }

        // Feedback visuel sur le bouton
        const texteOriginal = bouton.innerHTML;
        bouton.innerHTML =
            '<i class="fas fa-check"></i> Copié !';
        bouton.style.borderColor = '#276749';
        bouton.style.color = '#276749';

        setTimeout(function () {
            bouton.innerHTML = texteOriginal;
            bouton.style.borderColor = '';
            bouton.style.color = '';
        }, 2000);
    });
}

/* ============================================
   7. MONTANTS SUGGÉRÉS
   ============================================ */

function initMontantsSuggeres() {
    const conteneur = document.querySelector('#montants-suggeres');
    if (!conteneur) return;

    MontantsSuggeres.forEach(function (montant) {
        const bouton = document.createElement('button');
        bouton.type = 'button';
        bouton.className = 'btn-montant';
        bouton.textContent = montant.label;
        bouton.setAttribute('data-valeur', montant.valeur);

        bouton.addEventListener('click', function () {
            // Retirer actif des autres
            conteneur.querySelectorAll('.btn-montant').forEach(function (btn) {
                btn.classList.remove('actif');
            });

            // Activer celui-ci
            this.classList.add('actif');

            // Remplir le champ montant
            const champMontant = document.querySelector('#don-montant');
            if (champMontant) {
                champMontant.value = montant.valeur;
                champMontant.dispatchEvent(new Event('input'));
            }
        });

        conteneur.appendChild(bouton);
    });

    // Bouton montant libre
    const boutonLibre = document.createElement('button');
    boutonLibre.type = 'button';
    boutonLibre.className = 'btn-montant';
    boutonLibre.textContent = 'Autre montant';

    boutonLibre.addEventListener('click', function () {
        conteneur.querySelectorAll('.btn-montant').forEach(function (btn) {
            btn.classList.remove('actif');
        });
        this.classList.add('actif');

        const champMontant = document.querySelector('#don-montant');
        if (champMontant) {
            champMontant.value = '';
            champMontant.focus();
        }
    });

    conteneur.appendChild(boutonLibre);
}

/* ============================================
   8. FORMULAIRE DE DÉCLARATION
   ============================================ */

function initFormulaireDeclaration() {
    const formulaire = document.querySelector('#formulaire-don');
    if (!formulaire) return;

    initValidationDonTempsReel(formulaire);

    formulaire.addEventListener('submit', function (e) {
        e.preventDefault();

        // Vérifier honeypot
        const honeypot = formulaire.querySelector('.champ-honeypot input');
        if (honeypot && honeypot.value !== '') {
            console.warn('Spam détecté.');
            return;
        }

        if (!validerFormulaireDon(formulaire)) {
            const premiereErreur = formulaire.querySelector(
                '.form-input.erreur, .form-select.erreur'
            );
            if (premiereErreur) {
                premiereErreur.scrollIntoView({
                    behavior: 'smooth',
                    block: 'center'
                });
                premiereErreur.focus();
            }
            return;
        }

        const donnees = collecterDonneesDon(formulaire);
        simulerEnvoiDon(formulaire, donnees);
    });
}

/* ============================================
   9. VALIDATION TEMPS RÉEL — DON
   ============================================ */

function initValidationDonTempsReel(formulaire) {
    Object.keys(ReglesDon).forEach(function (id) {
        const champ = formulaire.querySelector('#' + id);
        if (!champ) return;

        champ.addEventListener('blur', function () {
            validerChampDon(champ, ReglesDon[id]);
        });

        champ.addEventListener('input', function () {
            if (champ.classList.contains('erreur')) {
                effacerErreurDon(champ);
            }
        });
    });
}

/* ============================================
   10. VALIDER UN CHAMP DON
   ============================================ */

function validerChampDon(champ, regles) {
    const valeur = champ.value.trim();

    if (regles.requis && valeur === '') {
        afficherErreurDon(
            champ,
            obtenirMessageDon(regles.message.requis)
        );
        return false;
    }

    if (!regles.requis && valeur === '') {
        effacerErreurDon(champ);
        return true;
    }

    if (regles.email && valeur && !validerFormatEmailDon(valeur)) {
        afficherErreurDon(
            champ,
            obtenirMessageDon(regles.message.email)
        );
        return false;
    }

    if (regles.numerique) {
        const nombre = parseFloat(valeur.replace(/\s/g, '').replace(',', '.'));
        if (isNaN(nombre)) {
            afficherErreurDon(
                champ,
                obtenirMessageDon(regles.message.numerique)
            );
            return false;
        }

        if (regles.min_valeur && nombre < regles.min_valeur) {
            afficherErreurDon(champ, regles.message.min_valeur);
            return false;
        }
    }

    if (regles.min && valeur.length < regles.min) {
        afficherErreurDon(champ, regles.message.min);
        return false;
    }

    effacerErreurDon(champ);
    champ.classList.add('valide');
    return true;
}

/* ============================================
   11. VALIDER TOUT LE FORMULAIRE DON
   ============================================ */

function validerFormulaireDon(formulaire) {
    let estValide = true;

    Object.keys(ReglesDon).forEach(function (id) {
        const champ = formulaire.querySelector('#' + id);
        if (!champ) return;

        if (!validerChampDon(champ, ReglesDon[id])) {
            estValide = false;
        }
    });

    return estValide;
}

/* ============================================
   12. COLLECTER LES DONNÉES DU FORMULAIRE
   ============================================ */

function collecterDonneesDon(formulaire) {
    return {
        nom: formulaire.querySelector('#don-nom')
            ? formulaire.querySelector('#don-nom').value.trim()
            : '',
        email: formulaire.querySelector('#don-email')
            ? formulaire.querySelector('#don-email').value.trim()
            : '',
        telephone: formulaire.querySelector('#don-telephone')
            ? formulaire.querySelector('#don-telephone').value.trim()
            : '',
        montant: formulaire.querySelector('#don-montant')
            ? formulaire.querySelector('#don-montant').value.trim()
            : '',
        moyen: formulaire.querySelector('#don-moyen')
            ? formulaire.querySelector('#don-moyen').value
            : '',
        message: formulaire.querySelector('#don-message')
            ? formulaire.querySelector('#don-message').value.trim()
            : '',
        date: new Date().toISOString()
    };
}

/* ============================================
   13. SIMULER L'ENVOI DU DON
   ============================================ */

function simulerEnvoiDon(formulaire, donnees) {
    const bouton = formulaire.querySelector('[type="submit"]');

    if (bouton) {
        bouton.disabled = true;
        bouton.innerHTML =
            '<i class="fas fa-spinner fa-spin"></i> Enregistrement...';
    }

    setTimeout(function () {
        console.log('Déclaration de don (prototype):', donnees);

        // Sauvegarder dans sessionStorage pour la page de confirmation
        try {
            sessionStorage.setItem(
                'scb_don_donnees',
                JSON.stringify(donnees)
            );
        } catch (err) {
            console.warn('sessionStorage non disponible:', err);
        }

        // Rediriger vers la page de confirmation
        window.location.href = 'confirmation-don.html';

    }, 1800);
}

/* ============================================
   14. BOUTON WHATSAPP
   ============================================ */

function initBoutonWhatsApp() {
    const boutons = document.querySelectorAll('.btn-whatsapp-don');

    boutons.forEach(function (bouton) {
        bouton.addEventListener('click', function (e) {
            e.preventDefault();

            const numero = '261XXXXXXXXX';
            const message = encodeURIComponent(
                'Bonjour, je souhaite faire un don à la Paroisse Saint Charles Borromée Ambatomena.'
            );
            const url = 'https://wa.me/' + numero + '?text=' + message;

            window.open(url, '_blank', 'noopener,noreferrer');
        });
    });
}

/* ============================================
   15. PAGE DE CONFIRMATION
   ============================================ */

document.addEventListener('DOMContentLoaded', function () {
    const resumeDon = document.querySelector('#resume-don');
    if (!resumeDon) return;

    // Lire les données sauvegardées
    try {
        const donnees = JSON.parse(
            sessionStorage.getItem('scb_don_donnees') || '{}'
        );

        if (donnees && donnees.nom) {
            afficherResumeDon(resumeDon, donnees);
        }
    } catch (err) {
        console.warn('Erreur lecture données don:', err);
    }
});

function afficherResumeDon(conteneur, donnees) {
    const montantFormate = window.SCB
        ? window.SCB.formaterAriary(donnees.montant)
        : donnees.montant + ' Ar';

    conteneur.innerHTML = `
        <div class="resume-don-grille">
            <div class="resume-don-ligne">
                <span class="resume-don-label">Nom</span>
                <span class="resume-don-valeur">${donnees.nom}</span>
            </div>
            <div class="resume-don-ligne">
                <span class="resume-don-label">Montant</span>
                <span class="resume-don-valeur texte-rouge">${montantFormate}</span>
            </div>
            <div class="resume-don-ligne">
                <span class="resume-don-label">Moyen</span>
                <span class="resume-don-valeur">${donnees.moyen}</span>
            </div>
            ${donnees.message ? `
            <div class="resume-don-ligne">
                <span class="resume-don-label">Message</span>
                <span class="resume-don-valeur">${donnees.message}</span>
            </div>` : ''}
        </div>
    `;
}

/* ============================================
   16. UTILITAIRES PRIVÉS
   ============================================ */

function afficherErreurDon(champ, message) {
    champ.classList.add('erreur');
    champ.classList.remove('valide');

    const groupe = champ.closest('.form-groupe');
    if (!groupe) return;

    let erreur = groupe.querySelector('.form-erreur');
    if (!erreur) {
        erreur = document.createElement('span');
        erreur.className = 'form-erreur';
        erreur.setAttribute('role', 'alert');
        groupe.appendChild(erreur);
    }

    erreur.textContent = message;
    erreur.classList.add('visible');
}

function effacerErreurDon(champ) {
    champ.classList.remove('erreur');

    const groupe = champ.closest('.form-groupe');
    if (!groupe) return;

    const erreur = groupe.querySelector('.form-erreur');
    if (erreur) {
        erreur.classList.remove('visible');
    }
}

function validerFormatEmailDon(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function obtenirMessageDon(cle) {
    if (window.SCBLang) {
        return window.SCBLang.obtenirTraduction(cle);
    }
    const messages = {
        'form.erreur.requis': 'Ce champ est obligatoire.',
        'form.erreur.email': 'Email invalide.',
        'form.erreur.montant': 'Montant invalide.'
    };
    return messages[cle] || cle;
}