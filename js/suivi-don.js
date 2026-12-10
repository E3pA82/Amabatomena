/* ============================================================
   SUIVI-DON.JS — Paroisse Saint Charles Borromée Ambatomena
   Consultation du statut d'une déclaration de don.

   Ce script lit data/statuts-dons.json : un registre public
   alimenté MANUELLEMENT par le secrétariat après contrôle du
   paiement. Aucun statut n'est calculé ni inventé côté navigateur.
   ============================================================ */

(function () {
    'use strict';

    var LIBELLES_STATUTS = {
        en_attente_verification: {
            libelle: 'En attente de vérification',
            classe: 'etat-attente',
            badge: 'badge-attente',
            icone: 'fas fa-clock',
            texte: 'Votre déclaration a été enregistrée. Le secrétariat n\'a pas ' +
                'encore contrôlé la réception effective du paiement sur le compte ' +
                'de la paroisse.'
        },
        verifie: {
            libelle: 'Don vérifié',
            classe: 'etat-verifie',
            badge: 'badge-verifie',
            icone: 'fas fa-circle-check',
            texte: 'Le paiement correspondant a été retrouvé et contrôlé par le ' +
                'secrétariat. Votre don est reconnu : merci pour votre générosité. ' +
                'Un reçu simple peut vous être délivré sur demande.'
        },
        rejete: {
            libelle: 'Paiement non retrouvé',
            classe: 'etat-rejete',
            badge: 'badge-rejete',
            icone: 'fas fa-circle-exclamation',
            texte: 'Aucun paiement correspondant à cette déclaration n\'a été ' +
                'retrouvé. Contactez le secrétariat avec le reçu ou le SMS de ' +
                'votre opérateur : nous vérifierons ensemble l\'opération.'
        }
    };

    document.addEventListener('DOMContentLoaded', function () {
        var formulaire = document.querySelector('#formulaire-suivi');
        if (!formulaire) return;

        var champ = document.querySelector('#suivi-reference');
        var zone = document.querySelector('#resultat-suivi');

        formulaire.addEventListener('submit', function (e) {
            e.preventDefault();
            rechercher(champ ? champ.value : '');
        });

        var parametres = new URLSearchParams(window.location.search);
        var reference = parametres.get('ref');

        if (reference && champ) {
            champ.value = reference;
            rechercher(reference);
        }
    });

    function normaliser(reference) {
        return String(reference || '').trim().toUpperCase().replace(/\s+/g, '');
    }

    function rechercher(referenceBrute) {
        var reference = normaliser(referenceBrute);
        var zone = document.querySelector('#resultat-suivi');
        if (!zone) return;

        if (reference === '') {
            afficher(zone, etatErreur(
                'Référence manquante',
                'Saisissez la référence reçue lors de votre déclaration, par exemple SCB-251210-AB12.'
            ));
            return;
        }

        afficher(zone, etatChargement());

        var config = window.SCB_PAIEMENT || {};
        var chemin = (config.declaration && config.declaration.registreStatuts) ||
            'data/statuts-dons.json';

        fetch(chemin + '?v=' + Date.now(), { cache: 'no-store' })
            .then(function (reponse) {
                if (!reponse.ok) throw new Error('HTTP ' + reponse.status);
                return reponse.json();
            })
            .then(function (registre) {
                afficherRegistre(zone, reference, registre);
            })
            .catch(function (erreur) {
                console.warn('Registre des statuts indisponible :', erreur);
                afficher(zone, etatErreur(
                    'Registre momentanément indisponible',
                    'Le registre des vérifications n\'a pas pu être chargé. ' +
                    'Réessayez dans quelques instants ou contactez le secrétariat ' +
                    'en indiquant votre référence.'
                ));
            });
    }

    function afficherRegistre(zone, reference, registre) {
        var declarations = (registre && Array.isArray(registre.declarations))
            ? registre.declarations
            : [];

        var entree = declarations.find(function (d) {
            return normaliser(d.reference) === reference;
        });

        var maj = registre && registre.mis_a_jour
            ? ' <span class="suivi-maj">(registre mis à jour le ' +
              echapper(formaterDate(registre.mis_a_jour)) + ')</span>'
            : '';

        if (!entree) {
            afficher(zone, '' +
                '<div class="suivi-etat etat-attente">' +
                    '<h3><i class="fas fa-hourglass-half" aria-hidden="true"></i> ' +
                        'Aucune vérification enregistrée pour cette référence' +
                    '</h3>' +
                    '<p>Référence recherchée : ' +
                        '<span class="suivi-reference-affichee">' + echapper(reference) + '</span>' +
                        maj +
                    '</p>' +
                    '<p>Deux explications possibles : la vérification est encore en ' +
                        'cours (la référence n\'apparaît qu\'une fois le paiement ' +
                        'contrôlé), ou la référence saisie comporte une erreur.</p>' +
                    '<p>Si votre déclaration n\'a pas été envoyée au secrétariat ' +
                        '(WhatsApp ou e-mail), elle ne peut pas encore être vérifiée. ' +
                        '<a href="don.html#formulaire-declaration">Déclarer mon don</a></p>' +
                '</div>' +
                lienContact()
            );
            return;
        }

        var definition = LIBELLES_STATUTS[entree.statut] || {
            libelle: entree.statut || 'Statut inconnu',
            classe: 'etat-attente',
            badge: 'badge-neutre',
            icone: 'fas fa-circle-info',
            texte: 'Statut communiqué par le secrétariat.'
        };

        afficher(zone, '' +
            '<div class="suivi-etat ' + definition.classe + '">' +
                '<h3><i class="' + definition.icone + '" aria-hidden="true"></i> ' +
                    echapper(definition.libelle) +
                '</h3>' +
                '<p>' + echapper(definition.texte) + '</p>' +
                '<p>Référence : <span class="suivi-reference-affichee">' +
                    echapper(entree.reference) + '</span>' +
                    (entree.date_verification
                        ? ' — contrôle effectué le ' + echapper(formaterDate(entree.date_verification))
                        : '') +
                    maj +
                '</p>' +
            '</div>' +
            lienContact()
        );
    }

    function lienContact() {
        var config = window.SCB_PAIEMENT || {};
        var paroisse = config.paroisse || {};

        var lien = '<p class="suivi-contact">Une question ? ';

        if (estConfiguree(paroisse.whatsapp)) {
            var message = encodeURIComponent(
                'Bonjour, je souhaite avoir des nouvelles de ma déclaration de don.'
            );
            lien += '<a href="https://wa.me/' + String(paroisse.whatsapp).replace(/\D/g, '') +
                '?text=' + message + '" target="_blank" rel="noopener noreferrer">' +
                'Contacter le secrétariat sur WhatsApp</a> ou ';
        }

        if (estConfiguree(paroisse.email)) {
            lien += '<a href="mailto:' + paroisse.email + '">écrire un e-mail</a>.';
        } else {
            lien += '<a href="contact.html">utiliser la page contact</a>.';
        }

        lien += '</p>';
        return lien;
    }

    function estConfiguree(valeur) {
        if (window.SCBConfig && typeof window.SCBConfig.estConfiguree === 'function') {
            return window.SCBConfig.estConfiguree(valeur);
        }
        return valeur !== null && valeur !== undefined &&
            String(valeur).trim() !== '' && !/X{2,}/i.test(String(valeur));
    }

    function etatChargement() {
        return '<div class="suivi-etat">' +
            '<h3><i class="fas fa-circle-notch fa-spin" aria-hidden="true"></i> ' +
            'Recherche en cours…</h3>' +
            '<p>Consultation du registre des vérifications.</p>' +
        '</div>';
    }

    function etatErreur(titre, texte) {
        return '<div class="suivi-etat etat-rejete">' +
            '<h3><i class="fas fa-circle-exclamation" aria-hidden="true"></i> ' +
            echapper(titre) + '</h3>' +
            '<p>' + echapper(texte) + '</p>' +
        '</div>';
    }

    function afficher(zone, contenu) {
        zone.innerHTML = contenu;
    }

    function formaterDate(valeur) {
        if (!valeur) return '—';
        var date = new Date(String(valeur).length === 10 ? valeur + 'T00:00:00' : valeur);
        if (isNaN(date.getTime())) return String(valeur);
        return new Intl.DateTimeFormat('fr-FR', {
            day: '2-digit', month: 'long', year: 'numeric'
        }).format(date);
    }

    function echapper(texte) {
        return String(texte === null || texte === undefined ? '' : texte)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }
})();
