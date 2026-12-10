/* ============================================================
   VERIFICATION-DONS.JS — Paroisse Saint Charles Borromée
   Outil interne du secrétariat (page outils/verification-dons.html)

   Rôle : consigner une vérification DÉJÀ EFFECTUÉE sur le relevé
   Mobile Money / bancaire, puis produire le registre public
   data/statuts-dons.json.

   Ce script ne parle à aucun serveur, ne stocke rien et ne devine
   aucun statut : toutes les entrées sont saisies par un humain.
   ============================================================ */

(function () {
    'use strict';

    var STATUTS = ['verifie', 'rejete', 'en_attente_verification'];

    var NOTE_REGISTRE = 'Registre public des declarations verifiees. ' +
        'NE JAMAIS y mettre de nom, e-mail, telephone, montant ni reference de ' +
        'transaction. Le secretariat y ajoute uniquement la reference de ' +
        'declaration et son statut apres controle effectif du paiement. ' +
        'Fichier alimente avec outils/verification-dons.html.';

    var registre = {
        version: 1,
        devise: 'MGA',
        mis_a_jour: '',
        note: NOTE_REGISTRE,
        statuts_possibles: {
            en_attente_verification: 'Declaration recue, paiement non encore controle',
            verifie: 'Paiement retrouve et controle par le secretariat',
            rejete: 'Paiement non retrouve : le donateur doit contacter le secretariat'
        },
        declarations: []
    };

    document.addEventListener('DOMContentLoaded', function () {
        var fichier = document.querySelector('#fichier-registre');
        var boutonSite = document.querySelector('#btn-charger-site');
        var formulaire = document.querySelector('#formulaire-ajout');

        if (fichier) {
            fichier.addEventListener('change', function () {
                var f = fichier.files && fichier.files[0];
                if (!f) return;
                var lecteur = new FileReader();
                lecteur.onload = function () {
                    try {
                        chargerRegistre(JSON.parse(String(lecteur.result)));
                        informer('Registre chargé : ' + registre.declarations.length + ' entrée(s).', 'ok');
                    } catch (e) {
                        informer('Fichier JSON illisible : ' + e.message, 'erreur');
                    }
                };
                lecteur.readAsText(f);
            });
        }

        if (boutonSite) {
            boutonSite.addEventListener('click', function () {
                fetch('../data/statuts-dons.json?t=' + Date.now(), { cache: 'no-store' })
                    .then(function (r) {
                        if (!r.ok) throw new Error('HTTP ' + r.status);
                        return r.json();
                    })
                    .then(function (json) {
                        chargerRegistre(json);
                        informer('Registre chargé depuis le site : ' +
                            registre.declarations.length + ' entrée(s).', 'ok');
                    })
                    .catch(function (e) {
                        informer('Chargement impossible (' + e.message +
                            '). Utilisez le sélecteur de fichier.', 'erreur');
                    });
            });
        }

        if (formulaire) {
            formulaire.addEventListener('submit', function (e) {
                e.preventDefault();
                ajouterEntree();
            });
        }

        var boutonCopier = document.querySelector('#btn-copier-json');
        if (boutonCopier) {
            boutonCopier.addEventListener('click', function () {
                copier(document.querySelector('#apercu-json').value, 'JSON copié.');
            });
        }

        var boutonTelecharger = document.querySelector('#btn-telecharger');
        if (boutonTelecharger) {
            boutonTelecharger.addEventListener('click', telecharger);
        }

        var boutonVider = document.querySelector('#btn-vider');
        if (boutonVider) {
            boutonVider.addEventListener('click', function () {
                if (!window.confirm('Supprimer toutes les entrées du registre en cours ?')) return;
                registre.declarations = [];
                registre.mis_a_jour = '';
                rafraichir();
                informer('Registre vidé.', 'ok');
            });
        }

        var selectMessage = document.querySelector('#select-message');
        if (selectMessage) {
            selectMessage.addEventListener('change', afficherMessage);
        }

        var boutonCopierMessage = document.querySelector('#btn-copier-message');
        if (boutonCopierMessage) {
            boutonCopierMessage.addEventListener('click', function () {
                copier(document.querySelector('#message-donateur').value, 'Message copié.');
            });
        }

        // Reçu simple
        var champDateRecu = document.querySelector('#recu-date');
        if (champDateRecu) {
            champDateRecu.value = aujourdhuiISO();
            champDateRecu.setAttribute('max', aujourdhuiISO());
        }

        var boutonRecu = document.querySelector('#btn-generer-recu');
        if (boutonRecu) {
            boutonRecu.addEventListener('click', genererRecu);
        }

        var boutonImprimerRecu = document.querySelector('#btn-imprimer-recu');
        if (boutonImprimerRecu) {
            boutonImprimerRecu.addEventListener('click', function () {
                window.print();
            });
        }

        var boutonEffacerRecu = document.querySelector('#btn-effacer-recu');
        if (boutonEffacerRecu) {
            boutonEffacerRecu.addEventListener('click', effacerRecu);
        }

        var selectRecu = document.querySelector('#recu-reference');
        if (selectRecu) {
            selectRecu.addEventListener('change', function () {
                var entree = registre.declarations.find(function (d) {
                    return d.reference === selectRecu.value;
                });
                informerRecu(
                    entree
                        ? 'Référence vérifiée le ' + formaterDate(entree.date_verification) + '.'
                        : 'Sélectionnez une référence vérifiée pour activer le reçu.',
                    'ok'
                );
            });
        }

        rafraichir();
    });

    /* ========================================
       CHARGEMENT & VALIDATION DU REGISTRE
       ======================================== */

    function chargerRegistre(json) {
        if (!json || !Array.isArray(json.declarations)) {
            throw new Error('le champ « declarations » est absent');
        }

        registre = {
            version: 1,
            devise: json.devise || 'MGA',
            mis_a_jour: json.mis_a_jour || '',
            note: json.note || NOTE_REGISTRE,
            statuts_possibles: json.statuts_possibles || registre.statuts_possibles,
            declarations: json.declarations
                .filter(function (d) {
                    return d && typeof d.reference === 'string';
                })
                .map(function (d) {
                    return {
                        reference: normaliser(d.reference),
                        statut: STATUTS.indexOf(d.statut) !== -1 ? d.statut : 'en_attente_verification',
                        date_verification: d.date_verification || ''
                    };
                })
        };

        rafraichir();
    }

    /* ========================================
       AJOUT D'UNE VÉRIFICATION
       ======================================== */

    function ajouterEntree() {
        var champRef = document.querySelector('#verif-reference');
        var champStatut = document.querySelector('#verif-statut');
        var champDate = document.querySelector('#verif-date');

        var reference = normaliser(champRef.value);
        var statut = champStatut.value;
        var date = champDate.value;

        if (!/^SCB-[0-9]{6}-[A-Z0-9]{4}$/.test(reference)) {
            informer('Référence invalide. Format attendu : SCB-251210-AB12.', 'erreur');
            champRef.focus();
            return;
        }

        if (STATUTS.indexOf(statut) === -1) {
            informer('Statut invalide.', 'erreur');
            return;
        }

        if (!date) {
            informer('Indiquez la date du contrôle.', 'erreur');
            champDate.focus();
            return;
        }

        var aujourdhui = new Date().toISOString().slice(0, 10);
        if (date > aujourdhui) {
            informer('La date du contrôle ne peut pas être dans le futur.', 'erreur');
            return;
        }

        var existante = registre.declarations.find(function (d) {
            return d.reference === reference;
        });

        if (existante) {
            if (!window.confirm('La référence ' + reference + ' existe déjà (' +
                existante.statut + '). Remplacer son statut ?')) {
                return;
            }
            registre.declarations = registre.declarations.filter(function (d) {
                return d.reference !== reference;
            });
        }

        registre.declarations.unshift({
            reference: reference,
            statut: statut,
            date_verification: date
        });

        registre.mis_a_jour = aujourdhui;

        champRef.value = '';

        rafraichir();
        informer('Référence ' + reference + ' enregistrée avec le statut « ' +
            libelleStatut(statut) + ' ».', 'ok');
    }

    function retirerEntree(reference) {
        registre.declarations = registre.declarations.filter(function (d) {
            return d.reference !== reference;
        });
        rafraichir();
    }

    /* ========================================
       AFFICHAGE
       ======================================== */

    function rafraichir() {
        afficherListe();
        afficherApercu();
        afficherSelecteurMessage();
        afficherMessage();
        afficherSelecteurRecu();

        var etat = document.querySelector('#etat-registre');
        if (etat) {
            etat.textContent = registre.mis_a_jour
                ? registre.declarations.length + ' entrée(s) · dernière mise à jour : ' +
                  formaterDate(registre.mis_a_jour)
                : registre.declarations.length + ' entrée(s) · registre prêt';
        }
    }

    function afficherListe() {
        var zone = document.querySelector('#liste-ajouts');
        if (!zone) return;

        if (registre.declarations.length === 0) {
            zone.innerHTML = '<p class="outils-vide">Aucune entrée pour le moment.</p>';
            return;
        }

        var lignes = registre.declarations.map(function (d) {
            return '<tr>' +
                '<td><code>' + echapper(d.reference) + '</code></td>' +
                '<td><span class="badge-etat ' + badgeStatut(d.statut) + '">' +
                    echapper(libelleStatut(d.statut)) + '</span></td>' +
                '<td>' + echapper(d.date_verification || '—') + '</td>' +
                '<td><button type="button" class="btn-copier-mini" ' +
                    'data-retirer="' + echapper(d.reference) + '" ' +
                    'aria-label="Retirer ' + echapper(d.reference) + '">' +
                    '<i class="fas fa-trash" aria-hidden="true"></i></button></td>' +
            '</tr>';
        }).join('');

        zone.innerHTML =
            '<div class="outils-tableau-enveloppe">' +
                '<table class="outils-tableau">' +
                    '<thead><tr>' +
                        '<th>Référence</th><th>Statut</th><th>Contrôle</th><th></th>' +
                    '</tr></thead>' +
                    '<tbody>' + lignes + '</tbody>' +
                '</table>' +
            '</div>';

        zone.querySelectorAll('[data-retirer]').forEach(function (bouton) {
            bouton.addEventListener('click', function () {
                retirerEntree(bouton.getAttribute('data-retirer'));
            });
        });
    }

    function afficherApercu() {
        var zone = document.querySelector('#apercu-json');
        if (zone) {
            zone.value = JSON.stringify(registre, null, 2) + '\n';
        }
    }

    function afficherSelecteurMessage() {
        var select = document.querySelector('#select-message');
        if (!select) return;

        var ancienne = select.value;

        select.innerHTML = '<option value="">Choisir une référence…</option>' +
            registre.declarations.map(function (d) {
                return '<option value="' + echapper(d.reference) + '">' +
                    echapper(d.reference) + ' — ' + echapper(libelleStatut(d.statut)) +
                    '</option>';
            }).join('');

        if (ancienne) select.value = ancienne;
    }

    function afficherMessage() {
        var select = document.querySelector('#select-message');
        var zone = document.querySelector('#message-donateur');
        if (!select || !zone) return;

        var entree = registre.declarations.find(function (d) {
            return d.reference === select.value;
        });

        if (!entree) {
            zone.value = '';
            return;
        }

        var paroisse = (window.SCB_PAIEMENT || {}).paroisse || {};
        var nomParoisse = paroisse.nom || 'Paroisse Saint Charles Borromée Ambatomena';
        var delai = (paroisse.delaiVerificationJours || 2);
        var lignes = [];

        if (entree.statut === 'verifie') {
            lignes = [
                'Bonjour,',
                '',
                'Nous avons bien reçu et vérifié votre don à la ' + nomParoisse + '.',
                'Référence de déclaration : ' + entree.reference,
                'Contrôle effectué le : ' + formaterDate(entree.date_verification),
                '',
                'Votre don est désormais validé. Merci pour votre générosité.',
                '',
                'Si vous souhaitez un reçu, répondez simplement à ce message.',
                '',
                'Secrétariat paroissial'
            ];
        } else if (entree.statut === 'rejete') {
            lignes = [
                'Bonjour,',
                '',
                'Nous avons traité votre déclaration de don (référence ' + entree.reference + ').',
                'Nous n’avons pas retrouvé le paiement correspondant sur le compte de la paroisse.',
                '',
                'Merci de nous transmettre, si possible : la référence de transaction,',
                'le montant, la date et l’heure du paiement figurant sur votre reçu ou SMS.',
                'Nous ferons une nouvelle recherche avec ces éléments.',
                '',
                'Secrétariat paroissial'
            ];
        } else {
            lignes = [
                'Bonjour,',
                '',
                'Votre déclaration de don (référence ' + entree.reference + ') est bien enregistrée.',
                'La vérification du paiement est en cours ; comptez environ ' +
                    delai + ' jours ouvrés.',
                '',
                'Nous reviendrons vers vous dès que le contrôle sera terminé.',
                '',
                'Secrétariat paroissial'
            ];
        }

        zone.value = lignes.join('\n');
    }

    /* ========================================
       REÇU SIMPLE
       ======================================== */

    function afficherSelecteurRecu() {
        var select = document.querySelector('#recu-reference');
        if (!select) return;

        var ancienne = select.value;
        var verifiees = registre.declarations.filter(function (d) {
            return d.statut === 'verifie';
        });

        select.innerHTML = '<option value="">Choisir une référence vérifiée…</option>' +
            verifiees.map(function (d) {
                return '<option value="' + echapper(d.reference) + '">' +
                    echapper(d.reference) + ' — vérifié le ' +
                    echapper(d.date_verification || '—') + '</option>';
            }).join('');

        if (ancienne) select.value = ancienne;

        var bouton = document.querySelector('#btn-generer-recu');
        if (bouton) bouton.disabled = verifiees.length === 0;

        if (verifiees.length === 0) {
            informerRecu(
                'Aucune référence vérifiée dans le registre chargé : ' +
                'un reçu ne peut pas être généré.',
                'erreur'
            );
        }
    }

    function genererRecu() {
        var select = document.querySelector('#recu-reference');
        var champNom = document.querySelector('#recu-nom');
        var champMontant = document.querySelector('#recu-montant');
        var champDevise = document.querySelector('#recu-devise');
        var champDate = document.querySelector('#recu-date');
        var zone = document.querySelector('#recu-imprimable');
        var actions = document.querySelector('#recu-actions');

        if (!select || !champNom || !champMontant || !zone) return;

        var reference = select.value;
        var entree = registre.declarations.find(function (d) {
            return d.reference === reference && d.statut === 'verifie';
        });

        if (!entree) {
            informerRecu(
                'Reçu impossible : la référence sélectionnée n\'est pas marquée ' +
                '« Don vérifié ». Vérifiez d\'abord la transaction, enregistrez le ' +
                'statut, puis générez le reçu.',
                'erreur'
            );
            return;
        }

        var nom = champNom.value.trim();
        if (nom.length < 2) {
            informerRecu('Indiquez le nom du donateur tel qu\'il figure dans la déclaration.', 'erreur');
            champNom.focus();
            return;
        }

        var montant = parseFloat(String(champMontant.value).replace(/\s/g, '').replace(',', '.'));
        if (!isFinite(montant) || montant <= 0) {
            informerRecu('Indiquez le montant effectivement reçu (supérieur à zéro).', 'erreur');
            champMontant.focus();
            return;
        }

        var devise = (champDevise && champDevise.value) || 'MGA';
        var dateReception = (champDate && champDate.value) || aujourdhuiISO();

        if (dateReception > aujourdhuiISO()) {
            informerRecu('La date de réception ne peut pas être dans le futur.', 'erreur');
            return;
        }

        var paroisse = (window.SCB_PAIEMENT || {}).paroisse || {};
        var nomParoisse = paroisse.nom || 'Paroisse Saint Charles Borromée Ambatomena';
        var ville = paroisse.ville || 'Fianarantsoa, Madagascar';
        var numeroRecu = 'RECU-' + entree.reference;

        zone.innerHTML =
            '<article class="recu">' +
                '<div class="recu-entete">' +
                    '<div>' +
                        '<p class="recu-paroisse">' + echapper(nomParoisse) + '</p>' +
                        '<p class="recu-lieu">' + echapper(ville) + '</p>' +
                    '</div>' +
                    '<div class="recu-numero">' +
                        'Reçu n°<strong>' + echapper(numeroRecu) + '</strong>' +
                        'Émis le ' + echapper(formaterDate(aujourdhuiISO())) +
                    '</div>' +
                '</div>' +

                '<h3 class="recu-titre">Reçu de don</h3>' +
                '<p class="recu-sous-titre">Reçu simple — ne vaut pas reçu fiscal</p>' +

                '<table class="recu-details">' +
                    '<tbody>' +
                        '<tr><th>Reçu de</th><td>' + echapper(nom) + '</td></tr>' +
                        '<tr><th>Montant reçu</th><td class="recu-montant">' +
                            echapper(formaterMontant(montant, devise)) + '</td></tr>' +
                        '<tr><th>Date de réception</th><td>' +
                            echapper(formaterDate(dateReception)) + '</td></tr>' +
                        '<tr><th>Référence de déclaration</th><td>' +
                            echapper(entree.reference) + '</td></tr>' +
                        '<tr><th>Vérification</th><td>Effectuée le ' +
                            echapper(formaterDate(entree.date_verification)) + '</td></tr>' +
                    '</tbody>' +
                '</table>' +

                '<p class="recu-mention">' +
                    'La paroisse atteste avoir reçu le don mentionné ci-dessus, ' +
                    'après vérification de la transaction. Ce document est un reçu ' +
                    'simple : il ne constitue pas un reçu fiscal et ne peut pas être ' +
                    'utilisé pour une déduction fiscale. Il est établi à la demande ' +
                    'du donateur.' +
                '</p>' +

                '<div class="recu-signatures">' +
                    '<div class="recu-signature">Le donateur</div>' +
                    '<div class="recu-signature">Pour la paroisse<br>(signature et cachet)</div>' +
                '</div>' +
            '</article>';

        zone.hidden = false;
        if (actions) actions.hidden = false;

        informerRecu('Reçu généré pour ' + entree.reference + '. Vérifiez l\'aperçu avant impression.', 'ok');

        if (typeof zone.scrollIntoView === 'function') {
            zone.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    }

    function effacerRecu() {
        var zone = document.querySelector('#recu-imprimable');
        var actions = document.querySelector('#recu-actions');
        if (zone) {
            zone.innerHTML = '';
            zone.hidden = true;
        }
        if (actions) actions.hidden = true;
        informerRecu('Aperçu du reçu effacé. Aucune donnée n\'a été enregistrée.', 'ok');
    }

    function informerRecu(message, type) {
        var zone = document.querySelector('#recu-etat');
        if (!zone) return;
        zone.textContent = message;
        zone.style.color = type === 'erreur' ? '#9B2C2C' : '';
    }

    function aujourdhuiISO() {
        var d = new Date();
        return d.getFullYear() + '-' +
            String(d.getMonth() + 1).padStart(2, '0') + '-' +
            String(d.getDate()).padStart(2, '0');
    }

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

    /* ========================================
       EXPORT
       ======================================== */

    function telecharger() {
        var contenu = JSON.stringify(registre, null, 2) + '\n';
        var blob = new Blob([contenu], { type: 'application/json' });
        var url = URL.createObjectURL(blob);

        var lien = document.createElement('a');
        lien.href = url;
        lien.download = 'statuts-dons.json';
        document.body.appendChild(lien);
        lien.click();
        document.body.removeChild(lien);

        setTimeout(function () { URL.revokeObjectURL(url); }, 2000);

        informer('Fichier téléchargé. Remplacez data/statuts-dons.json sur le site.', 'ok');
    }

    /* ========================================
       UTILITAIRES
       ======================================== */

    function normaliser(reference) {
        return String(reference || '').trim().toUpperCase().replace(/\s+/g, '');
    }

    function libelleStatut(statut) {
        var libelles = {
            verifie: 'Don vérifié',
            rejete: 'Paiement non retrouvé',
            en_attente_verification: 'En attente de vérification'
        };
        return libelles[statut] || statut;
    }

    function badgeStatut(statut) {
        var badges = {
            verifie: 'badge-verifie',
            rejete: 'badge-rejete',
            en_attente_verification: 'badge-attente'
        };
        return badges[statut] || 'badge-neutre';
    }

    function informer(message, type) {
        var zone = document.querySelector('#retour-outil');
        if (!zone) return;

        zone.className = 'outils-retour ' + (type === 'ok' ? 'outils-retour-ok' : 'outils-retour-erreur');
        zone.textContent = message;
        zone.hidden = false;
    }

    function formaterDate(valeur) {
        if (!valeur) return '—';
        var date = new Date(String(valeur).length === 10 ? valeur + 'T00:00:00' : valeur);
        if (isNaN(date.getTime())) return String(valeur);
        return new Intl.DateTimeFormat('fr-FR', {
            day: '2-digit', month: 'long', year: 'numeric'
        }).format(date);
    }

    function copier(texte, message) {
        if (window.SCB && typeof window.SCB.copierTexte === 'function') {
            window.SCB.copierTexte(texte, message);
        } else if (navigator.clipboard) {
            navigator.clipboard.writeText(texte);
        }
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
