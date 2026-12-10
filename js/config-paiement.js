/* ============================================================
   CONFIG-PAIEMENT.JS — Paroisse Saint Charles Borromée Ambatomena
   Source unique de vérité pour TOUS les moyens de paiement.

   ⚠️  FICHIER À COMPLÉTER AVANT MISE EN LIGNE
   ------------------------------------------------------------
   Tant qu'une valeur est vide (ou contient des « X »), le site
   n'affiche PAS de bouton de paiement actif : il indique au
   donateur que le canal est en cours d'ouverture et renvoie vers
   le secrétariat. On ne fait jamais transiter d'argent vers une
   destination non vérifiée.

   Aucune donnée bancaire de donateur ne transite par ce site :
   - diaspora → lien de paiement hébergé par le prestataire
     (Stripe / PayPal) : la paroisse ne voit jamais la carte ;
   - Madagascar → Mobile Money / virement vers les coordonnées
     officielles de la paroisse, puis déclaration manuelle.

   Voir docs/paiements-et-verification.md pour la procédure.
   ============================================================ */

window.SCB_PAIEMENT = {

    /* --------------------------------------------------------
       1. IDENTITÉ & CONTACT DE LA PAROISSE
       -------------------------------------------------------- */
    paroisse: {
        nom: 'Paroisse Saint Charles Borromée Ambatomena',
        ville: 'Fianarantsoa, Madagascar',
        email: 'contact@saintcharlesambatomena.org',

        // Numéro WhatsApp du secrétariat, format international sans « + ».
        // Exemple : '261341234567'. Laisser des X = canal non configuré.
        whatsapp: '261XXXXXXXXX',
        whatsappAffiche: '+261 XX XXX XX XX',

        telephone: '+261 XX XX XXX XX',

        // Délai indicatif de vérification manuelle (affiché au donateur).
        delaiVerificationJours: 2
    },

    /* --------------------------------------------------------
       2. DIASPORA (EUR / USD) — liens de paiement <a href>
       --------------------------------------------------------
       Créer un Stripe Payment Link (ou un lien PayPal / HelloAsso)
       par devise, puis coller l'URL ici. Exemple Stripe :
       https://buy.stripe.com/00g000000000000000

       Le bouton HTML de don.html pointe sur ces URL. Aucun script,
       aucun iframe, aucun champ carte : simple redirection.
       -------------------------------------------------------- */
    diaspora: {
        devises: ['EUR', 'USD'],

        carte: {
            prestataire: 'Stripe',
            liens: [
                {
                    devise: 'EUR',
                    url: '',   // ← Payment Link en euros
                    libelle: 'Payer par carte — EUR'
                },
                {
                    devise: 'USD',
                    url: '',   // ← Payment Link en dollars
                    libelle: 'Payer par carte — USD'
                }
            ]
        },

        paypal: {
            // Ex. : https://www.paypal.com/donate/?hosted_button_id=XXXXXXXXXXXX
            url: '',
            libelle: 'Payer avec PayPal'
        },

        virement: {
            actif: true,
            titulaire: '',
            banque: '',
            iban: '',
            bic: '',
            // Frais / précisions affichés sous l'IBAN
            note: 'Merci d’indiquer « DON + votre nom » en référence du virement.'
        }
    },

    /* --------------------------------------------------------
       3. MADAGASCAR — Mobile Money & virement bancaire
       --------------------------------------------------------
       Numéros au format local (ex. 034 12 345 67). Tant que le
       numéro contient des X, la carte affiche « numéro à confirmer »
       et aucun bouton de copie n'est proposé.
       -------------------------------------------------------- */
    local: {
        devise: 'MGA',

        mobileMoney: [
            {
                id: 'mvola',
                nom: 'MVola / Yas',
                operateur: 'Telma',
                couleur: '#E30613',
                icone: 'fas fa-mobile-alt',
                numero: '034 XX XXX XX',
                titulaire: '',
                ussd: '*111#',
                instructions: [
                    'Composez *111# sur votre téléphone',
                    'Choisissez « Envoyer de l’argent »',
                    'Entrez le numéro de la paroisse',
                    'Entrez le montant de votre don',
                    'Validez avec votre code secret',
                    'Notez la référence de la transaction reçue par SMS'
                ]
            },
            {
                id: 'orange',
                nom: 'Orange Money',
                operateur: 'Orange',
                couleur: '#FF6600',
                icone: 'fas fa-mobile-alt',
                numero: '032 XX XXX XX',
                titulaire: '',
                ussd: '#144#',
                instructions: [
                    'Composez #144# sur votre téléphone',
                    'Choisissez « Transfert d’argent »',
                    'Entrez le numéro de la paroisse',
                    'Entrez le montant de votre don',
                    'Validez avec votre code secret',
                    'Notez la référence de la transaction reçue par SMS'
                ]
            },
            {
                id: 'airtel',
                nom: 'Airtel Money',
                operateur: 'Airtel',
                couleur: '#E30613',
                icone: 'fas fa-mobile-alt',
                numero: '033 XX XXX XX',
                titulaire: '',
                ussd: '*400#',
                instructions: [
                    'Composez *400# sur votre téléphone',
                    'Choisissez « Envoyer de l’argent »',
                    'Entrez le numéro de la paroisse',
                    'Entrez le montant de votre don',
                    'Validez la transaction',
                    'Notez la référence de la transaction reçue par SMS'
                ]
            }
        ],

        rib: {
            actif: true,
            banque: '',
            agence: '',
            titulaire: 'Paroisse Saint Charles Borromée Ambatomena',
            numeroCompte: '',
            cleRib: '',
            iban: '',
            swift: '',
            note: 'Merci d’indiquer « DON + votre nom » en libellé du virement.'
        }
    },

    /* --------------------------------------------------------
       4. DÉCLARATION & CONFIRMATION MANUELLE
       --------------------------------------------------------
       Le formulaire de don ne valide JAMAIS un paiement. Il crée
       une DÉCLARATION dont le statut est « en attente de
       vérification ». La confirmation n'est prononcée qu'après
       contrôle effectif de la transaction par le secrétariat.

       endpoint (optionnel) : URL d'un service qui reçoit la
       déclaration en POST JSON (Formspree, Google Apps Script,
       n8n, petite API interne…). Si vide, la déclaration est
       préparée dans WhatsApp / l'e-mail du donateur, qui doit
       l'envoyer lui-même.
       -------------------------------------------------------- */
    declaration: {
        endpoint: '',
        methode: 'POST',
        // Registre public des statuts (aucune donnée personnelle)
        registreStatuts: 'data/statuts-dons.json'
    }
};

/* ============================================================
   5. UTILITAIRES DE CONFIGURATION
   ============================================================ */

window.SCBConfig = {
    /**
     * Une valeur est-elle réellement renseignée ?
     * On considère comme non configurée : vide, null, ou une
     * suite de X (gabarit « 034 XX XXX XX », « 261XXXXXXXXX »…).
     */
    estConfiguree: function (valeur) {
        if (valeur === null || valeur === undefined) return false;
        const texte = String(valeur).trim();
        if (texte === '') return false;
        if (/X{2,}/i.test(texte)) return false;
        return true;
    },

    /** Récupérer la config de manière défensive. */
    obtenir: function () {
        return window.SCB_PAIEMENT || {};
    },

    /** Lien de paiement carte pour une devise donnée. */
    lienCarte: function (devise) {
        const config = window.SCB_PAIEMENT;
        if (!config || !config.diaspora || !config.diaspora.carte) return null;
        const lien = (config.diaspora.carte.liens || []).find(function (l) {
            return l.devise === devise;
        });
        if (!lien || !window.SCBConfig.estConfiguree(lien.url)) return null;
        return lien;
    }
};
