/* ============================================================
   DON.JS — Paroisse Saint Charles Borromée Ambatomena
   Parcours de don : diaspora (EUR/USD) et Madagascar (MGA)

   PRINCIPE DE SÉCURITÉ
   --------------------
   Le navigateur ne confirme JAMAIS un paiement. Le formulaire
   crée une DÉCLARATION dont le statut est
   « en_attente_verification ». La confirmation définitive est
   prononcée par le secrétariat APRÈS contrôle effectif de la
   transaction (relevé Mobile Money, tableau Stripe/PayPal,
   relevé bancaire). Voir docs/paiements-et-verification.md.
   ============================================================ */

(function () {
    'use strict';

    /* ============================================
       1. RÉFÉRENCES & CONSTANTES
       ============================================ */

    var CLE_DECLARATIONS = 'scb_declarations';
    var CLE_DECLARATION_COURANTE = 'scb_declaration_courante';
    var MAX_DECLARATIONS_LOCALES = 20;

    var DEVISES = {
        MGA: { symbole: 'Ar', minimum: 1000, pas: 5000 },
        EUR: { symbole: '€', minimum: 2, pas: 10 },
        USD: { symbole: '$', minimum: 2, pas: 10 }
    };

    var MONTANTS_SUGGERES = {
        MGA: [5000, 10000, 20000, 50000, 100000],
        EUR: [10, 25, 50, 100, 250],
        USD: [10, 25, 50, 100, 250]
    };

    /* Libellés des moyens de paiement, alignés sur config-paiement.js */
    var MOYENS = {
        local: [
            { id: 'mvola', label: 'MVola / Yas' },
            { id: 'orange', label: 'Orange Money' },
            { id: 'airtel', label: 'Airtel Money' },
            { id: 'virement_local', label: 'Virement bancaire (RIB)' }
        ],
        diaspora: [
            { id: 'carte', label: 'Carte bancaire' },
            { id: 'paypal', label: 'PayPal' },
            { id: 'virement_eur', label: 'Virement international (EUR)' }
        ]
    };

    /* ============================================
       2. ACCÈS À LA CONFIGURATION
       ============================================ */

    function config() {
        return window.SCB_PAIEMENT || {};
    }

    function configParoisse() {
        return (config().paroisse || {});
    }

    function estConfiguree(valeur) {
        if (window.SCBConfig && typeof window.SCBConfig.estConfiguree === 'function') {
            return window.SCBConfig.estConfiguree(valeur);
        }
        if (valeur === null || valeur === undefined) return false;
        var texte = String(valeur).trim();
        return texte !== '' && !/X{2,}/i.test(texte);
    }

    /* ============================================
       3. INITIALISATION
       ============================================ */

    document.addEventListener('DOMContentLoaded', function () {
        initProfils();
        initPaiementDiaspora();
        initCartesMobileMoney();
        initRibLocal();
        initMontantsSuggeres();
        initFormulaireDeclaration();
        initBoutonsCopier();
        initBoutonWhatsApp();
        initPageConfirmation();
    });

    /* ============================================
       4. PROFIL DE DONATEUR (diaspora / local)
       ============================================ */

    function initProfils() {
        var boutons = document.querySelectorAll('.profil-carte');
        var panneaux = document.querySelectorAll('[data-panneau]');

        if (boutons.length === 0) return;

        // Panneau demandé dans l'URL (#panneau-local ou #panneau-diaspora)
        var ancre = (window.location.hash || '').replace('#', '');
        var profilInitial = 'diaspora';
        if (ancre === 'panneau-local' || ancre === 'choisir-profil') {
            profilInitial = ancre === 'panneau-local' ? 'local' : 'diaspora';
        }

        var selectProfil = document.querySelector('#don-profil');
        if (selectProfil && selectProfil.value && !ancre) {
            profilInitial = selectProfil.value;
        }

        boutons.forEach(function (bouton) {
            bouton.addEventListener('click', function () {
                appliquerProfil(bouton.getAttribute('data-profil'));
            });
        });

        if (selectProfil) {
            selectProfil.addEventListener('change', function () {
                appliquerProfil(selectProfil.value);
            });
        }

        function appliquerProfil(profil) {
            if (profil !== 'local' && profil !== 'diaspora') return;

            boutons.forEach(function (bouton) {
                var actif = bouton.getAttribute('data-profil') === profil;
                bouton.classList.toggle('actif', actif);
                bouton.setAttribute('aria-pressed', actif ? 'true' : 'false');
            });

            panneaux.forEach(function (panneau) {
                if (panneau.getAttribute('data-panneau') === profil) {
                    panneau.removeAttribute('hidden');
                } else {
                    panneau.setAttribute('hidden', '');
                }
            });

            if (selectProfil) selectProfil.value = profil;

            mettreAJourDevise(profil);
            mettreAJourMoyens(profil);
            mettreAJourMontantsSuggeres();
        }

        appliquerProfil(profilInitial);
    }

    /* ============================================
       5. DEVISES & MOYENS DE PAIEMENT DU FORMULAIRE
       ============================================ */

    function mettreAJourDevise(profil) {
        var selectDevise = document.querySelector('#don-devise');
        if (!selectDevise) return;

        if (profil === 'local') {
            selectDevise.value = 'MGA';
            Array.prototype.forEach.call(selectDevise.options, function (option) {
                option.disabled = option.value !== 'MGA';
            });
        } else {
            Array.prototype.forEach.call(selectDevise.options, function (option) {
                option.disabled = false;
            });
            if (selectDevise.value === 'MGA') selectDevise.value = 'EUR';
        }

        var champMontant = document.querySelector('#don-montant');
        if (champMontant) {
            champMontant.setAttribute(
                'placeholder',
                selectDevise.value === 'MGA' ? 'Ex : 10000' : 'Ex : 50'
            );

            var valeur = parseFloat(String(champMontant.value).replace(/,/g, '.'));
            var minimum = DEVISES[selectDevise.value] ? DEVISES[selectDevise.value].minimum : 0;
            if (!isNaN(valeur) && valeur < minimum) {
                champMontant.value = '';
            }
        }
    }

    function mettreAJourMoyens(profil) {
        var select = document.querySelector('#don-moyen');
        if (!select) return;

        var options = MOYENS[profil] || MOYENS.diaspora;
        var valeurActuelle = select.value;

        while (select.options.length > 1) {
            select.remove(1);
        }

        options.forEach(function (moyen) {
            var option = document.createElement('option');
            option.value = moyen.id;
            option.textContent = moyen.label;
            select.appendChild(option);
        });

        var valeursValides = options.map(function (m) { return m.id; });
        select.value = valeursValides.indexOf(valeurActuelle) !== -1 ? valeurActuelle : '';
    }

    /* ============================================
       6. LIENS DE PAIEMENT DIASPORA (EUR / USD)
       ============================================ */

    function initPaiementDiaspora() {
        var carte = (config().diaspora || {}).carte || {};
        var liens = carte.liens || [];

        var prestataire = document.querySelector('#diaspora-prestataire');
        if (prestataire && carte.prestataire) {
            prestataire.textContent = carte.prestataire;
        }

        var auMoinsUnLien = false;

        liens.forEach(function (definition) {
            var lien = document.querySelector('#lien-carte-' + definition.devise.toLowerCase());
            if (!lien) return;

            if (estConfiguree(definition.url)) {
                auMoinsUnLien = true;
                lien.setAttribute('href', definition.url);
                lien.classList.remove('desactive');
                lien.removeAttribute('aria-disabled');
                lien.removeAttribute('tabindex');
            } else {
                desactiverLien(lien);
            }
        });

        var noteCarte = document.querySelector('#note-carte-indisponible');
        if (noteCarte) {
            noteCarte.hidden = auMoinsUnLien;
        }

        // PayPal
        var paypal = (config().diaspora || {}).paypal || {};
        var lienPaypal = document.querySelector('#lien-paypal');
        var notePaypal = document.querySelector('#note-paypal-indisponible');

        if (lienPaypal) {
            if (estConfiguree(paypal.url)) {
                lienPaypal.setAttribute('href', paypal.url);
                lienPaypal.classList.remove('desactive');
                lienPaypal.removeAttribute('aria-disabled');
                lienPaypal.removeAttribute('tabindex');
                if (notePaypal) notePaypal.hidden = true;
            } else {
                desactiverLien(lienPaypal);
                if (notePaypal) notePaypal.hidden = false;
            }
        }

        // Virement international
        var virement = (config().diaspora || {}).virement || {};
        var conteneurRib = document.querySelector('#rib-diaspora');
        var alerte = document.querySelector('#alerte-virement-diaspora');

        if (conteneurRib) {
            remplirRib(conteneurRib, {
                titulaire: virement.titulaire,
                banque: virement.banque,
                iban: virement.iban,
                bic: virement.bic
            });

            var complet = estConfiguree(virement.iban) && estConfiguree(virement.bic);
            if (alerte) alerte.hidden = complet;
        }

        var noteVirement = document.querySelector('#note-virement-diaspora');
        if (noteVirement && virement.note) {
            noteVirement.textContent = virement.note;
        }
    }

    function desactiverLien(lien) {
        lien.removeAttribute('href');
        lien.setAttribute('aria-disabled', 'true');
        lien.setAttribute('tabindex', '-1');
        lien.classList.add('desactive');
    }

    /* ============================================
       7. CARTES MOBILE MONEY
       ============================================ */

    function initCartesMobileMoney() {
        var conteneur = document.querySelector('#section-mobile-money');
        if (!conteneur) return;

        // Les cartes sont créées après l'application de la langue : on les
        // reconstruit lors d'un changement de langue pour garder les libellés
        // traduits.
        if (!initCartesMobileMoney.ecoute) {
            initCartesMobileMoney.ecoute = true;
            document.addEventListener('langueChangee', initCartesMobileMoney);
        }

        conteneur.innerHTML = '';

        var operateurs = (config().local || {}).mobileMoney || [];

        operateurs.forEach(function (operateur) {
            conteneur.appendChild(creerCarteMobileMoney(operateur));
        });
    }

    function creerCarteMobileMoney(operateur) {
        var carte = document.createElement('article');
        carte.className = 'carte-mobile-money fade-in';
        carte.setAttribute('data-operateur', operateur.id);

        var numeroConfigure = estConfiguree(operateur.numero);
        var numeroAffiche = numeroConfigure
            ? operateur.numero
            : traduire('don.mobile.a.confirmer', 'Numéro à confirmer');

        var instructionsHTML = (operateur.instructions || [])
            .map(function (instruction, index) {
                return '<li><span class="etape-num">' + (index + 1) + '</span>' +
                    echapper(instruction) + '</li>';
            })
            .join('');

        var boutonCopie = numeroConfigure
            ? '<button type="button" class="btn btn-contour btn-plein btn-copier" ' +
              'data-numero="' + echapper(operateur.numero) + '" ' +
              'data-operateur="' + echapper(operateur.nom) + '">' +
              '<i class="fas fa-copy" aria-hidden="true"></i>' +
              '<span data-i18n="don.copier">' +
              echapper(traduire('don.copier', 'Copier le numéro')) + '</span></button>'
            : '<div class="note-indisponible"><i class="fas fa-triangle-exclamation" aria-hidden="true"></i>' +
              '<span>' + echapper(traduire('don.mobile.note',
                  'Numéro officiel en cours de confirmation. Contactez le secrétariat avant tout envoi.')) +
              '</span></div>';

        carte.innerHTML =
            '<div class="mobile-money-header" style="border-color:' +
                echapper(operateur.couleur || '#8B1E1E') + '">' +
                '<div class="mobile-money-icone" style="color:' +
                    echapper(operateur.couleur || '#8B1E1E') + '" aria-hidden="true">' +
                    '<i class="' + echapper(operateur.icone || 'fas fa-mobile-alt') + '"></i>' +
                '</div>' +
                '<div class="mobile-money-info">' +
                    '<h3 class="mobile-money-nom">' + echapper(operateur.nom) + '</h3>' +
                    '<p class="mobile-money-numero' +
                        (numeroConfigure ? '' : ' valeur-absente') + '">' +
                        echapper(numeroAffiche) + '</p>' +
                    (estConfiguree(operateur.titulaire)
                        ? '<p class="mobile-money-titulaire">' + echapper(operateur.titulaire) + '</p>'
                        : '') +
                '</div>' +
            '</div>' +
            '<div class="carte-paiement-corps">' +
                '<p class="mobile-money-instructions-titre">' +
                    '<i class="fas fa-list-ol" aria-hidden="true"></i> ' +
                    echapper(traduire('don.mobile.instructions', 'Instructions')) + ' :' +
                '</p>' +
                '<ol class="mobile-money-instructions">' + instructionsHTML + '</ol>' +
                boutonCopie +
            '</div>';

        return carte;
    }

    /* ============================================
       8. RIB LOCAL (virement bancaire)
       ============================================ */

    function initRibLocal() {
        var rib = (config().local || {}).rib || {};
        var conteneur = document.querySelector('#rib-local');
        var alerte = document.querySelector('#alerte-rib');

        if (!conteneur) return;

        remplirRib(conteneur, {
            banque: rib.banque,
            agence: rib.agence,
            titulaire: rib.titulaire,
            numeroCompte: rib.numeroCompte,
            cleRib: rib.cleRib,
            iban: rib.iban
        });

        var complet = (estConfiguree(rib.numeroCompte) || estConfiguree(rib.iban));
        if (alerte) alerte.hidden = complet;

        var note = document.querySelector('#note-rib');
        if (note && rib.note) note.textContent = rib.note;
    }

    /**
     * Renseigne une liste de définitions de compte bancaire.
     * Une valeur absente est affichée explicitement comme telle :
     * on ne présente jamais un RIB incomplet comme utilisable.
     */
    function remplirRib(conteneur, donnees) {
        Object.keys(donnees).forEach(function (cle) {
            var cible = conteneur.querySelector('[data-rib="' + cle + '"]');
            if (!cible) return;

            var valeur = donnees[cle];
            cible.innerHTML = '';

            if (estConfiguree(valeur)) {
                cible.classList.remove('valeur-absente');
                cible.appendChild(document.createTextNode(valeur));

                var bouton = document.createElement('button');
                bouton.type = 'button';
                bouton.className = 'btn-copier-mini';
                bouton.setAttribute('data-copier', valeur);
                bouton.setAttribute('aria-label', 'Copier ' + valeur);
                bouton.innerHTML = '<i class="fas fa-copy" aria-hidden="true"></i>';
                cible.appendChild(bouton);
            } else {
                cible.classList.add('valeur-absente');
                cible.textContent = traduire('don.info.non.communique',
                    'Non communiqué — contacter le secrétariat');
            }
        });
    }

    /* ============================================
       9. MONTANTS SUGGÉRÉS
       ============================================ */

    function initMontantsSuggeres() {
        var selectDevise = document.querySelector('#don-devise');
        if (selectDevise) {
            selectDevise.addEventListener('change', function () {
                mettreAJourMontantsSuggeres();
            });
        }
        mettreAJourMontantsSuggeres();
    }

    function deviseCourante() {
        var selectDevise = document.querySelector('#don-devise');
        var devise = selectDevise ? selectDevise.value : 'MGA';
        return DEVISES[devise] ? devise : 'MGA';
    }

    function mettreAJourMontantsSuggeres() {
        var conteneur = document.querySelector('#montants-suggeres');
        if (!conteneur) return;

        var devise = deviseCourante();
        var montants = MONTANTS_SUGGERES[devise] || MONTANTS_SUGGERES.MGA;

        conteneur.innerHTML = '';

        montants.forEach(function (montant) {
            var bouton = document.createElement('button');
            bouton.type = 'button';
            bouton.className = 'btn-montant';
            bouton.textContent = formaterMontant(montant, devise);
            bouton.setAttribute('data-valeur', String(montant));

            bouton.addEventListener('click', function () {
                conteneur.querySelectorAll('.btn-montant').forEach(function (btn) {
                    btn.classList.remove('actif');
                });
                bouton.classList.add('actif');

                var champMontant = document.querySelector('#don-montant');
                if (champMontant) {
                    champMontant.value = String(montant);
                    champMontant.dispatchEvent(new Event('input'));
                }
            });

            conteneur.appendChild(bouton);
        });

        var boutonLibre = document.createElement('button');
        boutonLibre.type = 'button';
        boutonLibre.className = 'btn-montant';
        boutonLibre.textContent = traduire('don.montant.autre', 'Autre');
        boutonLibre.addEventListener('click', function () {
            conteneur.querySelectorAll('.btn-montant').forEach(function (btn) {
                btn.classList.remove('actif');
            });
            boutonLibre.classList.add('actif');
            var champMontant = document.querySelector('#don-montant');
            if (champMontant) {
                champMontant.value = '';
                champMontant.focus();
            }
        });
        conteneur.appendChild(boutonLibre);
    }

    /* ============================================
       10. BOUTONS « COPIER »
       ============================================ */

    function initBoutonsCopier() {
        document.addEventListener('click', function (e) {
            var bouton = e.target.closest('.btn-copier');
            if (bouton) {
                copier(
                    bouton.getAttribute('data-numero'),
                    'Numéro ' + (bouton.getAttribute('data-operateur') || '') + ' copié !'
                );
                retourVisuelBouton(bouton, '<i class="fas fa-check" aria-hidden="true"></i> Copié !');
                return;
            }

            var mini = e.target.closest('.btn-copier-mini');
            if (mini) {
                copier(mini.getAttribute('data-copier'), 'Copié !');
                retourVisuelBouton(mini, '<i class="fas fa-check" aria-hidden="true"></i>');
            }
        });
    }

    function retourVisuelBouton(bouton, contenu) {
        var original = bouton.innerHTML;
        var ancienneCouleur = bouton.style.color;
        bouton.innerHTML = contenu;
        bouton.style.color = '#276749';

        setTimeout(function () {
            bouton.innerHTML = original;
            bouton.style.color = ancienneCouleur;
        }, 2000);
    }

    function copier(texte, message) {
        if (!texte) return;
        if (window.SCB && typeof window.SCB.copierTexte === 'function') {
            window.SCB.copierTexte(String(texte), message);
            return;
        }
        if (navigator.clipboard) {
            navigator.clipboard.writeText(String(texte));
        }
    }

    /* ============================================
       11. FORMULAIRE DE DÉCLARATION
       ============================================ */

    function initFormulaireDeclaration() {
        var formulaire = document.querySelector('#formulaire-don');
        if (!formulaire) return;

        // Date du jour par défaut, sans possibilité de saisir une date future
        var champDate = formulaire.querySelector('#don-date-paiement');
        if (champDate) {
            var aujourdhui = new Date();
            var iso = aujourdhui.getFullYear() + '-' +
                String(aujourdhui.getMonth() + 1).padStart(2, '0') + '-' +
                String(aujourdhui.getDate()).padStart(2, '0');
            champDate.value = iso;
            champDate.setAttribute('max', iso);
        }

        ['#don-nom', '#don-telephone', '#don-email', '#don-montant',
         '#don-transaction', '#don-date-paiement', '#don-moyen'].forEach(function (selecteur) {
            var champ = formulaire.querySelector(selecteur);
            if (!champ) return;

            champ.addEventListener('blur', function () {
                validerChamp(champ, formulaire);
            });

            champ.addEventListener('input', function () {
                if (champ.classList.contains('erreur')) {
                    effacerErreur(champ);
                }
            });

            champ.addEventListener('change', function () {
                if (champ.classList.contains('erreur')) {
                    effacerErreur(champ);
                }
            });
        });

        var consentement = formulaire.querySelector('#don-consentement');
        if (consentement) {
            consentement.addEventListener('change', function () {
                if (consentement.checked) effacerErreur(consentement.closest('.form-groupe'));
            });
        }

        formulaire.addEventListener('submit', function (e) {
            e.preventDefault();
            soumettreDeclaration(formulaire);
        });
    }

    /**
     * Règles de validation, dépendantes du profil choisi.
     */
    function validerChamp(champ, formulaire) {
        var id = champ.id;
        var valeur = (champ.value || '').trim();
        var profil = formulaire.querySelector('#don-profil').value;
        var devise = deviseCourante();
        var message = null;

        if (id === 'don-nom') {
            if (valeur === '') {
                message = traduire('don.erreur.nom', 'Veuillez indiquer votre nom.');
            } else if (valeur.length < 2) {
                message = traduire('don.erreur.nom.court',
                    'Le nom doit contenir au moins 2 caractères.');
            }
        }

        if (id === 'don-telephone') {
            if (valeur === '' && profil === 'local') {
                message = traduire('don.erreur.telephone.requis',
                    'Le téléphone est nécessaire pour vérifier un paiement Mobile Money.');
            } else if (valeur !== '' && valeur.replace(/\D/g, '').length < 7) {
                message = traduire('don.erreur.telephone', 'Numéro de téléphone invalide.');
            }
        }

        if (id === 'don-email') {
            if (valeur === '' && profil === 'diaspora') {
                message = traduire('don.erreur.email.requis',
                    'Un e-mail est nécessaire pour vous transmettre la confirmation du don.');
            } else if (valeur !== '' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valeur)) {
                message = traduire('don.erreur.email', 'Adresse e-mail invalide.');
            }
        }

        if (id === 'don-montant') {
            var nombre = parseFloat(String(champ.value).replace(/\s/g, '').replace(',', '.'));
            if (!valeur || isNaN(nombre)) {
                message = traduire('don.erreur.montant',
                    'Veuillez indiquer le montant de votre don.');
            } else if (nombre < DEVISES[devise].minimum) {
                message = traduire('don.erreur.montant.min',
                    'Le montant minimum est de ') +
                    formaterMontant(DEVISES[devise].minimum, devise) + '.';
            }
        }

        if (id === 'don-transaction') {
            if (valeur === '') {
                message = traduire('don.erreur.transaction.requis',
                    'La référence de transaction figure dans le SMS ou le reçu de votre paiement.');
            } else if (valeur.length < 4) {
                message = traduire('don.erreur.transaction.court',
                    'Cette référence semble trop courte. Vérifiez votre SMS ou votre reçu.');
            }
        }

        if (id === 'don-date-paiement') {
            if (valeur === '') {
                message = traduire('don.erreur.date.requis',
                    'Veuillez indiquer la date du paiement.');
            } else {
                var date = new Date(valeur + 'T00:00:00');
                var limite = new Date();
                limite.setHours(23, 59, 59, 999);
                if (isNaN(date.getTime()) || date > limite) {
                    message = traduire('don.erreur.date.future',
                        'La date du paiement ne peut pas être dans le futur.');
                }
            }
        }

        if (id === 'don-moyen') {
            if (valeur === '') {
                message = traduire('don.erreur.moyen',
                    'Veuillez choisir le moyen de paiement utilisé.');
            }
        }

        if (message) {
            afficherErreur(champ, message);
            return false;
        }

        effacerErreur(champ);
        champ.classList.add('valide');
        return true;
    }

    function validerFormulaire(formulaire) {
        var valide = true;

        ['#don-nom', '#don-telephone', '#don-email', '#don-montant',
         '#don-moyen', '#don-transaction', '#don-date-paiement'].forEach(function (selecteur) {
            var champ = formulaire.querySelector(selecteur);
            if (champ && !validerChamp(champ, formulaire)) {
                valide = false;
            }
        });

        var consentement = formulaire.querySelector('#don-consentement');
        if (consentement && !consentement.checked) {
            afficherErreur(
                consentement.closest('.form-groupe'),
                traduire('don.erreur.consentement',
                    'Merci de confirmer que le paiement a bien été effectué.')
            );
            valide = false;
        }

        return valide;
    }

    /* ============================================
       12. COLLECTE & ENVOI DE LA DÉCLARATION
       ============================================ */

    function collecterDeclaration(formulaire) {
        var profil = formulaire.querySelector('#don-profil').value;
        var devise = deviseCourante();
        var moyenId = formulaire.querySelector('#don-moyen').value;
        var moyenDefinition = (MOYENS[profil] || []).find(function (m) {
            return m.id === moyenId;
        });

        return {
            reference: genererReference(),
            cree_le: new Date().toISOString(),
            statut: 'en_attente_verification',
            profil: profil,
            nom: formulaire.querySelector('#don-nom').value.trim(),
            telephone: formulaire.querySelector('#don-telephone').value.trim(),
            email: formulaire.querySelector('#don-email').value.trim(),
            montant: parseFloat(
                String(formulaire.querySelector('#don-montant').value)
                    .replace(/\s/g, '')
                    .replace(',', '.')
            ),
            devise: devise,
            moyen: moyenId,
            moyen_label: moyenDefinition ? moyenDefinition.label : moyenId,
            reference_transaction: formulaire.querySelector('#don-transaction').value.trim(),
            date_paiement: formulaire.querySelector('#don-date-paiement').value,
            message: formulaire.querySelector('#don-message').value.trim()
        };
    }

    function soumettreDeclaration(formulaire) {
        var honeypot = formulaire.querySelector('.champ-honeypot input');
        if (honeypot && honeypot.value !== '') {
            return; // robot : on ignore silencieusement
        }

        if (!validerFormulaire(formulaire)) {
            afficherStatutFormulaire(
                traduire('don.erreur.formulaire',
                    'Certains champs sont incomplets. Vérifiez les informations ' +
                    'signalées avant d\'envoyer votre déclaration.')
            );

            var premiereErreur = formulaire.querySelector('.form-input.erreur, .form-select.erreur');
            if (premiereErreur) {
                premiereErreur.scrollIntoView({ behavior: 'smooth', block: 'center' });
                premiereErreur.focus();
            }
            return;
        }

        masquerStatutFormulaire();

        var declaration = collecterDeclaration(formulaire);
        var bouton = formulaire.querySelector('[type="submit"]');
        var endpoint = (config().declaration || {}).endpoint;

        if (estConfiguree(endpoint) && typeof fetch === 'function') {
            // Transmission au secrétariat via le service configuré.
            // Le statut reste « en attente de vérification ».
            if (bouton) {
                bouton.disabled = true;
                bouton.innerHTML = '<i class="fas fa-spinner fa-spin" aria-hidden="true"></i> Envoi de la déclaration...';
            }

            fetch(endpoint, {
                method: (config().declaration || {}).methode || 'POST',
                headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
                body: JSON.stringify(declaration)
            })
                .then(function (reponse) {
                    declaration.transmission = reponse.ok
                        ? { canal: 'secretariat', etat: 'envoyee' }
                        : { canal: 'secretariat', etat: 'echec' };
                })
                .catch(function () {
                    declaration.transmission = { canal: 'secretariat', etat: 'echec' };
                })
                .then(function () {
                    finaliserEnvoi(declaration);
                });

            return;
        }

        // Pas de service de réception : la déclaration est préparée dans
        // WhatsApp (ou l'e-mail). Le donateur doit l'envoyer lui-même.
        var lienWhatsApp = construireLienWhatsApp(declaration);

        if (lienWhatsApp) {
            var fenetre = window.open(lienWhatsApp, '_blank');
            if (fenetre) fenetre.opener = null;
            declaration.transmission = {
                canal: 'whatsapp',
                etat: fenetre ? 'preparee' : 'a_faire'
            };
        } else {
            declaration.transmission = { canal: null, etat: 'a_faire' };
        }

        finaliserEnvoi(declaration);
    }

    function finaliserEnvoi(declaration) {
        enregistrerDeclaration(declaration);
        window.location.href =
            'confirmation-don.html?ref=' + encodeURIComponent(declaration.reference);
    }

    function enregistrerDeclaration(declaration) {
        try {
            sessionStorage.setItem(CLE_DECLARATION_COURANTE, JSON.stringify(declaration));

            var liste = [];
            try {
                liste = JSON.parse(localStorage.getItem(CLE_DECLARATIONS) || '[]');
                if (!Array.isArray(liste)) liste = [];
            } catch (e) {
                liste = [];
            }

            liste = liste.filter(function (d) {
                return d && d.reference !== declaration.reference;
            });
            liste.unshift(declaration);
            liste = liste.slice(0, MAX_DECLARATIONS_LOCALES);

            localStorage.setItem(CLE_DECLARATIONS, JSON.stringify(liste));
        } catch (e) {
            // Stockage indisponible (navigation privée) : la confirmation
            // s'affichera sans récapitulatif, sans jamais inventer de statut.
            console.warn('Stockage local indisponible.', e);
        }
    }

    function genererReference() {
        var date = new Date();
        var jour = String(date.getFullYear()).slice(2) +
            String(date.getMonth() + 1).padStart(2, '0') +
            String(date.getDate()).padStart(2, '0');

        var alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
        var suffixe = '';

        if (window.crypto && window.crypto.getRandomValues) {
            var octets = new Uint8Array(4);
            window.crypto.getRandomValues(octets);
            for (var i = 0; i < octets.length; i++) {
                suffixe += alphabet.charAt(octets[i] % alphabet.length);
            }
        } else {
            for (var j = 0; j < 4; j++) {
                suffixe += alphabet.charAt(Math.floor(Math.random() * alphabet.length));
            }
        }

        return 'SCB-' + jour + '-' + suffixe;
    }

    /* ============================================
       13. MESSAGES & LIENS DE TRANSMISSION
       ============================================ */

    function construireMessageDeclaration(declaration) {
        var lignes = [
            'Bonjour, je déclare un don à la Paroisse Saint Charles Borromée Ambatomena.',
            '',
            'Référence de déclaration : ' + declaration.reference,
            'Nom : ' + declaration.nom,
            'Profil : ' + (declaration.profil === 'local' ? 'Madagascar' : 'Diaspora'),
            'Montant : ' + formaterMontant(declaration.montant, declaration.devise),
            'Moyen de paiement : ' + declaration.moyen_label,
            'Référence de transaction : ' + declaration.reference_transaction,
            'Date du paiement : ' + formaterDate(declaration.date_paiement),
            'Téléphone : ' + declaration.telephone
        ];

        if (declaration.email) lignes.push('E-mail : ' + declaration.email);
        if (declaration.message) lignes.push('Message : ' + declaration.message);

        lignes.push('');
        lignes.push('Je comprends que ce don sera vérifié par le secrétariat avant confirmation.');

        return lignes.join('\n');
    }

    function construireLienWhatsApp(declaration) {
        var numero = configParoisse().whatsapp;
        if (!estConfiguree(numero)) return null;

        return 'https://wa.me/' + String(numero).replace(/\D/g, '') +
            '?text=' + encodeURIComponent(construireMessageDeclaration(declaration));
    }

    function construireLienEmail(declaration) {
        var email = configParoisse().email;
        if (!estConfiguree(email)) return null;

        return 'mailto:' + email +
            '?subject=' + encodeURIComponent('Déclaration de don ' + declaration.reference) +
            '&body=' + encodeURIComponent(construireMessageDeclaration(declaration));
    }

    /* ============================================
       14. PAGE DE CONFIRMATION (statut en attente)
       ============================================ */

    function initPageConfirmation() {
        var conteneur = document.querySelector('#resume-don');
        if (!conteneur) return;

        var declaration = retrouverDeclaration();

        if (!declaration) {
            var vide = document.querySelector('#confirmation-vide');
            if (vide) vide.hidden = false;
            var blocGeneral = document.querySelector('#confirmation-contenu');
            if (blocGeneral) blocGeneral.hidden = true;
            return;
        }

        var blocVide = document.querySelector('#confirmation-vide');
        if (blocVide) blocVide.hidden = true;
        var blocContenu = document.querySelector('#confirmation-contenu');
        if (blocContenu) blocContenu.hidden = false;

        var delai = document.querySelector('#delai-verification');
        var jours = configParoisse().delaiVerificationJours;
        if (delai && jours) {
            delai.textContent = jours + ' jours ouvrés';
        }

        afficherResumeDon(conteneur, declaration);
        afficherEtatTransmission(declaration);
        afficherActionsConfirmation(declaration);
    }

    function retrouverDeclaration() {
        var parametres = new URLSearchParams(window.location.search);
        var reference = parametres.get('ref');

        var candidates = [];

        try {
            var courante = JSON.parse(sessionStorage.getItem(CLE_DECLARATION_COURANTE) || 'null');
            if (courante) candidates.push(courante);
        } catch (e) { /* ignore */ }

        try {
            var liste = JSON.parse(localStorage.getItem(CLE_DECLARATIONS) || '[]');
            if (Array.isArray(liste)) candidates = candidates.concat(liste);
        } catch (e) { /* ignore */ }

        if (reference) {
            var trouvee = candidates.find(function (d) {
                return d && d.reference === reference;
            });
            if (trouvee) return trouvee;
        }

        // Sans référence explicite : dernière déclaration de la session
        if (!reference && candidates.length > 0) {
            return candidates[0];
        }

        return null;
    }

    function afficherResumeDon(conteneur, declaration) {
        conteneur.innerHTML =
            '<div class="resume-don-grille">' +

                ligneResume('Référence', declaration.reference, true) +
                ligneResume('Statut', 'En attente de vérification', false, 'etat-attente') +
                ligneResume('Déclaration du', formaterDateHeure(declaration.cree_le)) +
                ligneResume('Nom', declaration.nom) +
                ligneResume('Profil', declaration.profil === 'local' ? 'Madagascar' : 'Diaspora') +
                ligneResume(
                    'Montant',
                    formaterMontant(declaration.montant, declaration.devise),
                    false,
                    'texte-rouge'
                ) +
                ligneResume('Moyen de paiement', declaration.moyen_label) +
                ligneResume('Réf. transaction', declaration.reference_transaction) +
                ligneResume('Date du paiement', formaterDate(declaration.date_paiement)) +

                (declaration.message
                    ? ligneResume('Message', declaration.message)
                    : '') +

            '</div>';
    }

    function ligneResume(label, valeur, monospace, classe) {
        return '<div class="resume-don-ligne">' +
            '<span class="resume-don-label">' + echapper(label) + '</span>' +
            '<span class="resume-don-valeur ' + (classe || '') + '"' +
                (monospace ? ' style="font-family:monospace;letter-spacing:0.03em;"' : '') + '>' +
                echapper(valeur) +
            '</span>' +
        '</div>';
    }

    function afficherEtatTransmission(declaration) {
        var zone = document.querySelector('#etat-transmission');
        if (!zone) return;

        var transmission = declaration.transmission || {};
        var html = '';
        var classe = 'transmission-attente';

        if (transmission.canal === 'secretariat' && transmission.etat === 'envoyee') {
            classe = 'transmission-ok';
            html =
                '<i class="fas fa-inbox" aria-hidden="true"></i>' +
                '<div><strong>Déclaration transmise au secrétariat.</strong>' +
                '<p>Elle est enregistrée et sera contrôlée. Cela ne signifie pas ' +
                'que le paiement est confirmé.</p></div>';
        } else if (transmission.canal === 'secretariat' && transmission.etat === 'echec') {
            classe = 'transmission-alerte';
            html =
                '<i class="fas fa-triangle-exclamation" aria-hidden="true"></i>' +
                '<div><strong>La transmission automatique a échoué.</strong>' +
                '<p>Envoyez votre récapitulatif par WhatsApp ou par e-mail avec les ' +
                'boutons ci-dessous : votre déclaration n\'est pas encore parvenue ' +
                'au secrétariat.</p></div>';
        } else if (transmission.canal === 'whatsapp' && transmission.etat === 'preparee') {
            classe = 'transmission-attente';
            html =
                '<i class="fab fa-whatsapp" aria-hidden="true"></i>' +
                '<div><strong>Dernière étape : envoyez le message WhatsApp.</strong>' +
                '<p>Le récapitulatif a été préparé dans WhatsApp. Votre déclaration ' +
                'ne sera enregistrée par le secrétariat qu\'après l\'envoi du message.</p></div>';
        } else {
            classe = 'transmission-alerte';
            html =
                '<i class="fas fa-paper-plane" aria-hidden="true"></i>' +
                '<div><strong>Votre déclaration n\'est pas encore transmise.</strong>' +
                '<p>Envoyez-la au secrétariat avec l\'un des boutons ci-dessous. ' +
                'Tant qu\'elle n\'est pas reçue, aucune vérification ne peut être faite.</p></div>';
        }

        zone.className = 'etat-transmission ' + classe;
        zone.innerHTML = html;
    }

    function afficherActionsConfirmation(declaration) {
        var zone = document.querySelector('#actions-confirmation');
        if (!zone) return;

        var actions = [];

        var lienWhatsApp = construireLienWhatsApp(declaration);
        if (lienWhatsApp) {
            actions.push(
                '<a class="btn btn-whatsapp" href="' + echapper(lienWhatsApp) + '" ' +
                'target="_blank" rel="noopener noreferrer">' +
                '<i class="fab fa-whatsapp" aria-hidden="true"></i> Envoyer par WhatsApp</a>'
            );
        }

        var lienEmail = construireLienEmail(declaration);
        if (lienEmail) {
            actions.push(
                '<a class="btn btn-contour" href="' + echapper(lienEmail) + '">' +
                '<i class="fas fa-envelope" aria-hidden="true"></i> Envoyer par e-mail</a>'
            );
        }

        actions.push(
            '<button type="button" class="btn btn-contour" id="btn-imprimer">' +
            '<i class="fas fa-print" aria-hidden="true"></i> Imprimer le récapitulatif</button>'
        );

        actions.push(
            '<a class="btn btn-primaire" href="suivi-don.html?ref=' +
            encodeURIComponent(declaration.reference) + '">' +
            '<i class="fas fa-magnifying-glass" aria-hidden="true"></i> Suivre ma déclaration</a>'
        );

        zone.innerHTML = actions.join('');

        var boutonImprimer = document.querySelector('#btn-imprimer');
        if (boutonImprimer) {
            boutonImprimer.addEventListener('click', function () {
                window.print();
            });
        }
    }

    /* ============================================
       15. BOUTON WHATSAPP GÉNÉRIQUE
       ============================================ */

    function initBoutonWhatsApp() {
        var numero = configParoisse().whatsapp;
        var liens = document.querySelectorAll('a[href*="wa.me/"], .btn-whatsapp-don');

        liens.forEach(function (lien) {
            var href = lien.getAttribute('href') || '';
            var message = 'Bonjour, je souhaite faire un don à la Paroisse ' +
                'Saint Charles Borromée Ambatomena.';

            // Reprendre le message déjà présent dans le lien, s'il existe
            try {
                var url = new URL(href, window.location.origin);
                var texteParam = url.searchParams.get('text');
                if (texteParam) message = texteParam;
            } catch (e) { /* href non absolu : on garde le message par défaut */ }

            if (estConfiguree(numero)) {
                lien.setAttribute(
                    'href',
                    'https://wa.me/' + String(numero).replace(/\D/g, '') +
                    '?text=' + encodeURIComponent(message)
                );
                return;
            }

            // Numéro non configuré : on n'envoie pas le visiteur vers un
            // numéro inexistant. Repli sur la page de contact.
            lien.setAttribute('href', 'contact.html');
            lien.removeAttribute('target');
            var texte = lien.querySelector('span');
            if (texte) texte.textContent = 'Écrire au secrétariat';
        });
    }

    /* ============================================
       16. FORMATAGE & UTILITAIRES
       ============================================ */

    function formaterMontant(montant, devise) {
        var nombre = Number(montant);
        if (!isFinite(nombre)) nombre = 0;

        if (devise === 'MGA') {
            return new Intl.NumberFormat('fr-MG', {
                maximumFractionDigits: 0
            }).format(nombre) + ' Ar';
        }

        try {
            return new Intl.NumberFormat('fr-FR', {
                style: 'currency',
                currency: devise,
                maximumFractionDigits: nombre % 1 === 0 ? 0 : 2
            }).format(nombre);
        } catch (e) {
            return nombre + ' ' + devise;
        }
    }

    function formaterDate(valeur) {
        if (!valeur) return '—';
        var date = new Date(valeur.length === 10 ? valeur + 'T00:00:00' : valeur);
        if (isNaN(date.getTime())) return valeur;
        return new Intl.DateTimeFormat('fr-FR', {
            day: '2-digit', month: 'long', year: 'numeric'
        }).format(date);
    }

    function formaterDateHeure(valeur) {
        if (!valeur) return '—';
        var date = new Date(valeur);
        if (isNaN(date.getTime())) return valeur;
        return new Intl.DateTimeFormat('fr-FR', {
            day: '2-digit', month: 'long', year: 'numeric',
            hour: '2-digit', minute: '2-digit'
        }).format(date);
    }

    function traduire(cle, valeurParDefaut) {
        try {
            if (window.SCBLang && typeof window.SCBLang.obtenirTraduction === 'function') {
                var valeur = window.SCBLang.obtenirTraduction(cle);
                if (valeur && valeur !== cle) return valeur;
            }
        } catch (e) { /* traduction indisponible */ }
        return valeurParDefaut;
    }

    function echapper(texte) {
        return String(texte === null || texte === undefined ? '' : texte)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function afficherErreur(champ, message) {
        champ.classList.add('erreur');
        champ.classList.remove('valide');

        var groupe = champ.closest('.form-groupe') || champ;
        var erreur = groupe.querySelector('.form-erreur');

        if (!erreur) {
            erreur = document.createElement('span');
            erreur.className = 'form-erreur';
            erreur.setAttribute('role', 'alert');
            groupe.appendChild(erreur);
        }

        erreur.textContent = message;
        erreur.classList.add('visible');
    }

    function afficherStatutFormulaire(message) {
        var zone = document.querySelector('#form-statut');
        if (!zone) return;
        zone.innerHTML = '<i class="fas fa-circle-exclamation" aria-hidden="true"></i>' +
            '<span>' + echapper(message) + '</span>';
        zone.className = 'form-statut erreur visible';
    }

    function masquerStatutFormulaire() {
        var zone = document.querySelector('#form-statut');
        if (!zone) return;
        zone.className = 'form-statut';
        zone.innerHTML = '';
    }

    function effacerErreur(champ) {
        if (champ.classList) champ.classList.remove('erreur');
        var groupe = champ.closest ? champ.closest('.form-groupe') : null;
        if (!groupe) return;
        var erreur = groupe.querySelector('.form-erreur');
        if (erreur) erreur.classList.remove('visible');
    }

    /* Exposition pour les tests / la console (lecture seule) */
    window.SCBDon = {
        genererReference: genererReference,
        formaterMontant: formaterMontant
    };
})();
