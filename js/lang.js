/* ============================================
   LANG.JS — Paroisse Saint Charles Borromée
   Système multilingue FR / MG / EN
   ============================================ */

/* ============================================
   1. CONFIGURATION
   ============================================ */

   const LANGUES_DISPONIBLES = ['fr', 'mg', 'en'];
   const LANGUE_DEFAUT = 'fr';
   const CLE_STOCKAGE = 'scb_langue';
   
   let traductions = {};
   let langueCourante = LANGUE_DEFAUT;
   
   /* ============================================
      2. INITIALISATION
      ============================================ */
   
   document.addEventListener('DOMContentLoaded', function () {
       const langueChoisie = obtenirLangueSauvegardee();
       chargerTraductions(langueChoisie);
       initBoutonsLangue();
   });
   
   /* ============================================
      3. OBTENIR LA LANGUE SAUVEGARDÉE
      ============================================ */
   
   function obtenirLangueSauvegardee() {
       // 1. Vérifier localStorage
       const langueSauvegardee = localStorage.getItem(CLE_STOCKAGE);
       if (langueSauvegardee && LANGUES_DISPONIBLES.includes(langueSauvegardee)) {
           return langueSauvegardee;
       }
   
       // 2. Vérifier la langue du navigateur
       const langueNavigateur = navigator.language
           ? navigator.language.substring(0, 2).toLowerCase()
           : null;
   
       if (langueNavigateur && LANGUES_DISPONIBLES.includes(langueNavigateur)) {
           return langueNavigateur;
       }
   
       // 3. Langue par défaut
       return LANGUE_DEFAUT;
   }
   
   /* ============================================
      4. CHARGER LES TRADUCTIONS
      ============================================ */
   
   function chargerTraductions(langue) {
       // Les traductions sont intégrées directement
       // pour éviter les problèmes CORS en local
       traductions = obtenirTraductionsIntegrees();
       appliquerLangue(langue);
   }
   
   /* ============================================
      5. APPLIQUER UNE LANGUE
      ============================================ */
   
   function appliquerLangue(langue) {
       if (!LANGUES_DISPONIBLES.includes(langue)) {
           langue = LANGUE_DEFAUT;
       }
   
       langueCourante = langue;
   
       // Sauvegarder
       localStorage.setItem(CLE_STOCKAGE, langue);
   
       // Mettre à jour l'attribut lang du HTML
       document.documentElement.setAttribute('lang', langue);
   
       // Traduire tous les éléments
       traduireElements();
   
       // Mettre à jour les boutons de langue
       mettreAJourBoutonsLangue(langue);
   
       // Mettre à jour la direction (pour les langues RTL si besoin)
       document.documentElement.setAttribute('dir', 'ltr');
   
       // Émettre un événement custom
       document.dispatchEvent(new CustomEvent('langueChangee', {
           detail: { langue: langue }
       }));
   }
   
   /* ============================================
      6. TRADUIRE LES ÉLÉMENTS DU DOM
      ============================================ */
   
   function traduireElements() {
       const elements = document.querySelectorAll('[data-i18n]');
   
       elements.forEach(function (element) {
           const cle = element.getAttribute('data-i18n');
           const traduction = obtenirTraduction(cle);
   
           if (!traduction) return;
   
           // Vérifier le type d'attribut à traduire
           const attribut = element.getAttribute('data-i18n-attr');
   
           if (attribut) {
               // Traduire un attribut spécifique (placeholder, alt, title...)
               element.setAttribute(attribut, traduction);
           } else if (element.tagName === 'INPUT' || element.tagName === 'TEXTAREA') {
               element.setAttribute('placeholder', traduction);
           } else {
               // Traduire le contenu HTML
               const contientHTML = element.getAttribute('data-i18n-html');
               if (contientHTML) {
                   element.innerHTML = traduction;
               } else {
                   element.textContent = traduction;
               }
           }
       });
   }
   
   /* ============================================
      7. OBTENIR UNE TRADUCTION
      ============================================ */
   
   function obtenirTraduction(cle) {
       const langueData = traductions[langueCourante];
   
       if (!langueData) {
           // Fallback sur le français
           return traductions[LANGUE_DEFAUT]
               ? traductions[LANGUE_DEFAUT][cle] || cle
               : cle;
       }
   
       // Si la clé existe dans la langue courante
       if (langueData[cle] !== undefined) {
           return langueData[cle];
       }
   
       // Fallback sur le français
       if (traductions[LANGUE_DEFAUT] && traductions[LANGUE_DEFAUT][cle]) {
           return traductions[LANGUE_DEFAUT][cle];
       }
   
       // Retourner la clé si rien trouvé
       return cle;
   }
   
   /* ============================================
      8. BOUTONS DE LANGUE
      ============================================ */
   
   function initBoutonsLangue() {
       const boutons = document.querySelectorAll('.btn-langue');
   
       boutons.forEach(function (bouton) {
           bouton.addEventListener('click', function () {
               const langue = this.getAttribute('data-langue');
               if (langue && langue !== langueCourante) {
                   appliquerLangue(langue);
               }
           });
       });
   }
   
   function mettreAJourBoutonsLangue(langue) {
       const boutons = document.querySelectorAll('.btn-langue');
   
       boutons.forEach(function (bouton) {
           const langueBtn = bouton.getAttribute('data-langue');
           if (langueBtn === langue) {
               bouton.classList.add('actif');
               bouton.setAttribute('aria-current', 'true');
           } else {
               bouton.classList.remove('actif');
               bouton.removeAttribute('aria-current');
           }
       });
   }
   
   /* ============================================
      9. EXPOSER GLOBALEMENT
      ============================================ */
   
   window.SCBLang = {
       appliquerLangue,
       obtenirTraduction,
       obtenirLangueCourante: function () { return langueCourante; }
   };
   
   /* ============================================
      10. TRADUCTIONS INTÉGRÉES
      ============================================ */
   
   function obtenirTraductionsIntegrees() {
       return {
   
   /* ---- FRANÇAIS ---- */
   fr: {
   
       /* Navigation */
       'nav.accueil': 'Accueil',
       'nav.paroisse': 'La Paroisse',
       'nav.horaires': 'Horaires',
       'nav.sacrements': 'Sacrements',
       'nav.actualites': 'Actualités',
       'nav.galerie': 'Galerie',
       'nav.don': 'Faire un don',
       'nav.contact': 'Contact',
   
       /* Hero accueil */
       'hero.titre': 'Paroisse Saint Charles Borromée',
       'hero.lieu': 'Ambatomena — Fianarantsoa',
       'hero.description': 'Une communauté catholique vivante au cœur de Fianarantsoa, unie dans la prière, la charité et l\'annonce de l\'Évangile.',
       'hero.btn.horaires': 'Voir les horaires',
       'hero.btn.don': 'Faire un don',
       'hero.btn.contact': 'Nous contacter',
   
       /* Section horaires rapides */
       'horaires.titre': 'Nos horaires',
       'horaires.sous.titre': 'Retrouvez-nous pour la prière et les célébrations',
       'horaires.dimanche': 'Messes du dimanche',
       'horaires.semaine': 'Messes en semaine',
       'horaires.confessions': 'Confessions',
       'horaires.adoration': 'Adoration',
       'horaires.chapelet': 'Chapelet',
       'horaires.secretariat': 'Secrétariat',
       'horaires.btn': 'Tous les horaires',
   
       /* Section mot du père */
       'pere.titre': 'Mot du Père',
       'pere.nom': 'Père [Nom à compléter]',
       'pere.fonction': 'Curé de la Paroisse Saint Charles Borromée',
       'pere.citation': 'Bienvenue dans notre communauté paroissiale. Que votre visite ici soit un moment de grâce et de rencontre avec le Seigneur.',
   
       /* Section actualités */
       'actualites.titre': 'Dernières actualités',
       'actualites.sous.titre': 'Restez informés de la vie de la paroisse',
       'actualites.btn': 'Toutes les actualités',
       'actualites.lire': 'Lire la suite',
       'actualites.aucune': 'Aucune actualité disponible pour le moment.',
   
       /* Section galerie */
       'galerie.titre': 'Galerie',
       'galerie.sous.titre': 'Les moments de notre communauté en images',
       'galerie.btn': 'Voir toute la galerie',
       'galerie.voir': 'Voir l\'album',
       'galerie.photos': 'photos',
   
       /* Section don */
       'don.titre': 'Soutenez votre paroisse',
       'don.sous.titre': 'Votre générosité permet à notre communauté de vivre et de grandir',
       'don.texte': 'Votre don soutient concrètement la mission de la Paroisse Saint Charles Borromée Ambatomena : célébrations, entretien de la paroisse, œuvres pastorales, actions de charité et projets communautaires.',
       'don.btn': 'Faire un don',
       'don.securise': 'Don sécurisé',
       'don.merci': 'Chaque contribution compte',
   
       /* Section localisation */
       'localisation.titre': 'Nous trouver',
       'localisation.adresse': 'Ambatomena, Fianarantsoa, Madagascar',
       'localisation.diocese': 'Diocèse de Fianarantsoa',
       'localisation.btn': 'Nous contacter',
   
       /* Page La Paroisse */
       'paroisse.titre': 'La Paroisse',
       'paroisse.presentation.titre': 'Notre communauté',
       'paroisse.presentation.texte': 'La Paroisse Saint Charles Borromée Ambatomena est une communauté catholique du diocèse de Fianarantsoa. Elle rassemble les fidèles autour de la célébration de l\'Eucharistie, de la prière, des sacrements, de la formation chrétienne et du service des frères et sœurs.',
       'paroisse.histoire.titre': 'Notre histoire',
       'paroisse.diocese.titre': 'Diocèse de Fianarantsoa',
       'paroisse.vie.titre': 'Vie communautaire',
       'paroisse.mission.titre': 'Mission pastorale',
   
       /* Vie communautaire */
       'vie.priere': 'Prière',
       'vie.priere.texte': 'La prière est au cœur de notre communauté, dans la célébration quotidienne et l\'adoration.',
       'vie.catechese': 'Catéchèse',
       'vie.catechese.texte': 'Formation chrétienne pour les enfants, les jeunes et les adultes tout au long de l\'année.',
       'vie.jeunesse': 'Jeunesse',
       'vie.jeunesse.texte': 'Un espace vivant pour les jeunes de la paroisse : aumônerie, rencontres, retraites.',
       'vie.charite': 'Charité',
       'vie.charite.texte': 'Action caritative au service des plus vulnérables de notre communauté et au-delà.',
   
       /* Page Horaires */
       'horaires.page.titre': 'Horaires',
       'horaires.page.sous.titre': 'Toutes les célébrations et activités de la paroisse',
       'horaires.dom': 'Messes du dimanche',
       'horaires.sem': 'Messes en semaine',
       'horaires.conf': 'Confessions',
       'horaires.adora': 'Adoration eucharistique',
       'horaires.chap': 'Chapelet',
       'horaires.sec': 'Secrétariat paroissial',
       'horaires.spec': 'Horaires spéciaux',
       'horaires.spec.texte': 'Des horaires spéciaux sont prévus pendant les grandes fêtes liturgiques (Noël, Pâques, Pentecôte). Consultez les actualités pour les informations détaillées.',
       'horaires.note': 'Les horaires peuvent être modifiés selon les événements. Consultez nos actualités ou contactez-nous.',
   
       /* Page Sacrements */
       'sacrements.titre': 'Les Sacrements',
       'sacrements.sous.titre': 'La paroisse vous accompagne dans votre cheminement de foi',
       'sacrements.intro': 'Les sacrements sont au cœur de la vie chrétienne. La paroisse accompagne les enfants, les jeunes, les adultes et les familles dans leur cheminement de foi et dans la préparation aux sacrements.',
       'sacrement.bapteme': 'Baptême',
       'sacrement.eucharistie': 'Eucharistie',
       'sacrement.confirmation': 'Confirmation',
       'sacrement.reconciliation': 'Réconciliation',
       'sacrement.mariage': 'Mariage',
       'sacrement.onction': 'Onction des malades',
       'sacrement.funerailles': 'Funérailles chrétiennes',
       'sacrement.contact.btn': 'Contacter le secrétariat',
       'sacrement.info.btn': 'En savoir plus',
   
       /* Page Actualités */
       'actualites.page.titre': 'Actualités',
       'actualites.page.sous.titre': 'La vie de notre communauté paroissiale',
       'actualites.filtres.tous': 'Tous',
       'actualites.categorie.annonces': 'Annonces',
       'actualites.categorie.liturgie': 'Liturgie',
       'actualites.categorie.jeunesse': 'Jeunesse',
       'actualites.categorie.catechese': 'Catéchèse',
       'actualites.categorie.charite': 'Charité',
       'actualites.categorie.evenements': 'Événements',
       'actualites.categorie.diocese': 'Diocèse',
       'actualites.categorie.vie': 'Vie paroissiale',
       'actualites.partager': 'Partager',
       'actualites.autres': 'Autres actualités',
   
       /* Page Galerie */
       'galerie.page.titre': 'Galerie',
       'galerie.page.sous.titre': 'Les moments de grâce de notre communauté',
       'galerie.filtre.tous': 'Tous',
       'galerie.categorie.messes': 'Messes',
       'galerie.categorie.sacrements': 'Sacrements',
       'galerie.categorie.jeunesse': 'Jeunesse',
       'galerie.categorie.actions': 'Actions sociales',
       'galerie.categorie.fetes': 'Fêtes',
       'galerie.categorie.pelerinages': 'Pèlerinages',
       'galerie.categorie.archives': 'Archives',
   
       /* Page Don */
       'don.page.titre': 'Faire un don',
       'don.page.sous.titre': 'Soutenez la mission de notre paroisse',
       'don.pastoral.titre': 'Un geste de générosité',
       'don.pastoral.texte': 'Même à distance, vous pouvez participer à la vie de la paroisse par un don simple et sécurisé. Votre soutien est précieux pour notre communauté.',
       'don.citation': '«\u00a0Que chacun donne selon ce qu\'il a décidé dans son cœur, sans tristesse ni contrainte, car Dieu aime celui qui donne avec joie.\u00a0»',
       'don.citation.ref': '2 Corinthiens 9, 7',
       'don.usage.titre': 'Vos dons permettent de',
       'don.usage.1': 'Financer les célébrations et activités liturgiques',
       'don.usage.2': 'Entretenir et rénover les bâtiments paroissiaux',
       'don.usage.3': 'Soutenir les œuvres caritatives et les familles dans le besoin',
       'don.usage.4': 'Former les catéchistes et animateurs',
       'don.usage.5': 'Financer les activités des jeunes et de l\'aumônerie',
       'don.mobile.titre': 'Mobile Money',
       'don.mobile.instructions': 'Instructions',
       'don.copier': 'Copier le numéro',
       'don.copie.succes': 'Numéro copié !',
       'don.formulaire.titre': 'Déclarer votre don',
       'don.formulaire.texte': 'Après votre paiement, remplissez ce formulaire pour nous informer de votre don.',
       'don.form.nom': 'Nom complet',
       'don.form.email': 'Email',
       'don.form.telephone': 'Téléphone',
       'don.form.montant': 'Montant',
       'don.form.moyen': 'Moyen de paiement utilisé',
       'don.form.message': 'Message (optionnel)',
       'don.form.btn': 'Envoyer ma déclaration',
       'don.whatsapp.btn': 'Contacter par WhatsApp',
       'don.confiance.securise': 'Sécurisé',
       'don.confiance.transparent': 'Transparent',
       'don.confiance.reconnaissant': 'Reconnaissant',

       /* Page Don — parcours diaspora / Madagascar */
       'don.profil.titre': 'D’où souhaitez-vous donner ?',
       'don.profil.sous.titre': 'Les moyens de paiement diffèrent selon votre pays de résidence.',
       'don.profil.diaspora': 'Depuis l’étranger — diaspora',
       'don.profil.diaspora.desc': 'Carte bancaire, PayPal ou virement international. Paiement en euros ou en dollars.',
       'don.profil.local': 'Depuis Madagascar',
       'don.profil.local.desc': 'MVola, Orange Money, Airtel Money ou virement bancaire (RIB).',
       'don.diaspora.etiquette': 'Diaspora',
       'don.diaspora.titre': 'Don depuis l’étranger',
       'don.diaspora.carte.titre': 'Carte bancaire',
       'don.diaspora.carte.eur': 'Payer par carte — EUR',
       'don.diaspora.carte.usd': 'Payer par carte — USD',
       'don.diaspora.paypal.btn': 'Payer avec PayPal',
       'don.diaspora.virement.titre': 'Virement international',
       'don.local.etiquette': 'Madagascar',
       'don.local.titre': 'Don depuis Madagascar',
       'don.local.rib.titre': 'Virement bancaire — RIB',

       'don.mobile.a.confirmer': 'Numéro à confirmer',
       'don.mobile.note': 'Numéro officiel en cours de confirmation. Contactez le secrétariat avant tout envoi.',
       'don.info.non.communique': 'Non communiqué — contacter le secrétariat',

       'don.erreur.nom': 'Veuillez indiquer votre nom.',
       'don.erreur.nom.court': 'Le nom doit contenir au moins 2 caractères.',
       'don.erreur.telephone.requis': 'Le téléphone est nécessaire pour vérifier un paiement Mobile Money.',
       'don.erreur.telephone': 'Numéro de téléphone invalide.',
       'don.erreur.email.requis': 'Un e-mail est nécessaire pour vous transmettre la confirmation du don.',
       'don.erreur.email': 'Adresse e-mail invalide.',
       'don.erreur.montant': 'Veuillez indiquer le montant de votre don.',
       'don.erreur.montant.min': 'Le montant minimum est de ',
       'don.erreur.transaction.requis': 'La référence de transaction figure dans le SMS ou le reçu de votre paiement.',
       'don.erreur.transaction.court': 'Cette référence semble trop courte. Vérifiez votre SMS ou votre reçu.',
       'don.erreur.date.requis': 'Veuillez indiquer la date du paiement.',
       'don.erreur.date.future': 'La date du paiement ne peut pas être dans le futur.',
       'don.erreur.moyen': 'Veuillez choisir le moyen de paiement utilisé.',
       'don.erreur.consentement': 'Merci de confirmer que le paiement a bien été effectué.',
       'don.erreur.formulaire': 'Certains champs sont incomplets. Vérifiez les informations signalées avant d’envoyer votre déclaration.',
       'don.form.profil': 'Je donne depuis',
       'don.form.profil.diaspora': 'L’étranger (diaspora)',
       'don.form.profil.local': 'Madagascar',
       'don.form.montant.suggere': 'Montants suggérés',
       'don.montant.autre': 'Autre',
       'don.form.moyen.choisir': '-- Choisir --',
       'don.form.transaction': 'Référence de la transaction',
       'don.form.transaction.aide': 'SMS MVola / Orange Money / Airtel Money, identifiant Stripe ou référence du virement.',
       'don.form.date.paiement': 'Date du paiement',
       'don.form.consentement': 'Je certifie avoir effectué ce paiement et je comprends que ma déclaration sera vérifiée manuellement avant toute confirmation.',
       'don.form.rgpd': 'Vos données servent uniquement à vérifier et accuser réception de votre don. Aucune diffusion à des tiers.',
       'don.avertissement.titre': 'Aucune validation automatique',
       'don.avertissement.texte': 'Cette déclaration ne vaut ni confirmation de paiement ni reçu fiscal. Le don n’est reconnu qu’après vérification manuelle de la transaction reçue par la paroisse.',
       'don.etape.1.titre': 'Payez avec le moyen choisi',
       'don.etape.1.texte': 'Carte bancaire ou PayPal depuis l’étranger ; MVola, Orange Money, Airtel Money ou virement à Madagascar.',
       'don.etape.2.titre': 'Notez la référence de transaction',
       'don.etape.2.texte': 'Elle figure dans le SMS de l’opérateur, le reçu Stripe ou l’avis de virement.',
       'don.etape.3.titre': 'Envoyez cette déclaration',
       'don.etape.3.texte': 'Elle nous permet de rapprocher votre paiement de votre don. Une référence de suivi vous est attribuée.',
       'don.etape.4.titre': 'Attendez la vérification',
       'don.etape.4.texte': 'Le secrétariat contrôle la réception effective des fonds, puis confirme votre don. Comptez deux jours ouvrés en moyenne.',
   
       /* Page Contact */
       'contact.titre': 'Contact',
       'contact.sous.titre': 'Nous sommes à votre écoute',
       'contact.info.titre': 'Informations',
       'contact.adresse': 'Ambatomena, Fianarantsoa, Madagascar',
       'contact.diocese': 'Diocèse de Fianarantsoa',
       'contact.telephone': 'Téléphone',
       'contact.email': 'Email',
       'contact.whatsapp': 'WhatsApp',
       'contact.map.titre': 'Nous trouver',
       'contact.form.titre': 'Nous écrire',
       'contact.form.nom': 'Nom complet',
       'contact.form.email': 'Votre email',
       'contact.form.telephone': 'Téléphone (optionnel)',
       'contact.form.sujet': 'Sujet',
       'contact.form.message': 'Votre message',
       'contact.form.btn': 'Envoyer le message',
       'contact.form.succes': 'Votre message a bien été envoyé. Nous vous répondrons dans les plus brefs délais.',
   
       /* Formulaires — erreurs */
       'form.erreur.requis': 'Ce champ est obligatoire.',
       'form.erreur.email': 'Veuillez entrer une adresse email valide.',
       'form.erreur.telephone': 'Veuillez entrer un numéro de téléphone valide.',
       'form.erreur.montant': 'Veuillez entrer un montant valide.',
   
       /* Confirmation don */
       'confirmation.titre': 'Merci pour votre générosité !',
       'confirmation.texte': 'Votre déclaration de don a bien été enregistrée.',
       'confirmation.suite': 'Un responsable de la paroisse vous confirmera la réception de votre don.',
       'confirmation.btn.accueil': 'Retour à l\'accueil',
       'confirmation.btn.autre': 'Faire un autre don',
   
       /* Échec paiement */
       'echec.titre': 'Le paiement n\'a pas abouti',
       'echec.texte': 'Une erreur s\'est produite lors de votre paiement. Veuillez réessayer.',
       'echec.btn.reessayer': 'Réessayer',
       'echec.btn.whatsapp': 'Contacter par WhatsApp',
   
       /* Page 404 */
       '404.titre': 'Page introuvable',
       '404.texte': 'La page que vous cherchez n\'existe pas ou a été déplacée.',
       '404.btn.accueil': 'Retour à l\'accueil',
       '404.btn.contact': 'Nous contacter',
   
       /* Footer */
       'footer.description': 'Communauté catholique au cœur de Fianarantsoa, unie dans la prière, la charité et l\'annonce de l\'Évangile.',
       'footer.nav.titre': 'Navigation',
       'footer.horaires.titre': 'Horaires',
       'footer.contact.titre': 'Contact',
       'footer.horaires.dom': 'Dimanche',
       'footer.horaires.sem': 'Semaine',
       'footer.horaires.conf': 'Confessions',
       'footer.droits': '© 2025 Paroisse Saint Charles Borromée Ambatomena — Tous droits réservés',
       'footer.mentions': 'Mentions légales',
       'footer.confidentialite': 'Politique de confidentialité',
   
       /* Général */
       'general.voir.plus': 'Voir plus',
       'general.fermer': 'Fermer',
       'general.precedent': 'Précédent',
       'general.suivant': 'Suivant',
       'general.retour': 'Retour',
       'general.charger.plus': 'Charger plus',
       'general.partager.facebook': 'Partager sur Facebook',
       'general.partager.whatsapp': 'Partager sur WhatsApp',
       'general.copier.lien': 'Copier le lien',
       'general.lien.copie': 'Lien copié !'
   },
   
   /* ---- MALAGASY ---- */
   mg: {
   
       /* Navigation */
       'nav.accueil': 'Fandraisana',
       'nav.paroisse': 'Ny Paroasy',
       'nav.horaires': 'Ora',
       'nav.sacrements': 'Sakramenta',
       'nav.actualites': 'Vaovao',
       'nav.galerie': 'Sary',
       'nav.don': 'Hanome fanomezana',
       'nav.contact': 'Fifandraisana',
   
       /* Hero accueil */
       'hero.titre': 'Paroasy Md Charles Borromée',
       'hero.lieu': 'Ambatomena — Fianarantsoa',
       'hero.description': 'Fiangonana katolika velona ao amin\'ny fo an\'i Fianarantsoa, miray amin\'ny vavaka, ny fiantrana ary ny fitorian\'ny Filazantsara.',
       'hero.btn.horaires': 'Hijery ny ora',
       'hero.btn.don': 'Hanome fanomezana',
       'hero.btn.contact': 'Mifandraisa aminay',
   
       /* Section horaires */
       'horaires.titre': 'Ny ora',
       'horaires.sous.titre': 'Andao hiara-mivavaka sy hiara-mianatra',
       'horaires.dimanche': 'Lamesa amin\'ny Alahady',
       'horaires.semaine': 'Lamesa an-kerinandro',
       'horaires.confessions': 'Fangataham-pamelana',
       'horaires.adoration': 'Adoration',
       'horaires.chapelet': 'Rosaire',
       'horaires.secretariat': 'Biraon\'ny paroasy',
       'horaires.btn': 'Jereo ny ora rehetra',
   
       /* Section mot du père */
       'pere.titre': 'Tenin\'ny Raiamandreny',
       'pere.nom': 'Raiamandreny [Anarana]',
       'pere.fonction': 'Mpiandry ny Paroasy Md Charles Borromée',
       'pere.citation': 'Tongasoa eto amin\'ny fiarahamonina paroasy. Aoka ny fitsidihana anao eto ho fotoana fahasoavana sy fihaonana amin\'ny Tompo.',
   
       /* Section actualités */
       'actualites.titre': 'Vaovao farany',
       'actualites.sous.titre': 'Manaraha ny fiainan\'ny paroasy',
       'actualites.btn': 'Vaovao rehetra',
       'actualites.lire': 'Hamaky bebe kokoa',
       'actualites.aucune': 'Tsy misy vaovao amin\'izao fotoana izao.',
   
       /* Section galerie */
       'galerie.titre': 'Sary',
       'galerie.sous.titre': 'Ny fotoana tsara amin\'ny fiarahamonina anay',
       'galerie.btn': 'Hijery ny sary rehetra',
       'galerie.voir': 'Hijery ny album',
       'galerie.photos': 'sary',
   
       /* Section don */
       'don.titre': 'Tohano ny paroasy',
       'don.sous.titre': 'Ny fanomezanao dia manampy ny fiarahamonina anay',
       'don.texte': 'Ny fanomezanao dia manampy mivantana ny asan\'ny Paroasy Md Charles Borromée Ambatomena: fankalazana, fikojakojana ny paroasy, asa pastoraly, asa fiantrana ary tetikasa ny fiarahamonina.',
       'don.btn': 'Hanome fanomezana',
       'don.securise': 'Voaaro',
       'don.merci': 'Zava-dehibe ny fanomezana tsirairay',
   
       /* Section localisation */
       'localisation.titre': 'Aiza izahay',
       'localisation.adresse': 'Ambatomena, Fianarantsoa, Madagasikara',
       'localisation.diocese': 'Diosezy Fianarantsoa',
       'localisation.btn': 'Mifandraisa aminay',
   
       /* Page Horaires */
       'horaires.page.titre': 'Ora',
       'horaires.page.sous.titre': 'Ny fankalazana sy ny hetsika rehetra ao amin\'ny paroasy',
       'horaires.dom': 'Lamesa amin\'ny Alahady',
       'horaires.sem': 'Lamesa an-kerinandro',
       'horaires.conf': 'Fangataham-pamelana',
       'horaires.adora': 'Adoration eucharistique',
       'horaires.chap': 'Rosaire',
       'horaires.sec': 'Biraon\'ny paroasy',
       'horaires.spec': 'Ora manokana',
       'horaires.spec.texte': 'Misy ora manokana amin\'ny fetim-pivavahana lehibe (Noely, Paka, Pantekosta). Jereo ny vaovao ho an\'ny antsipirian\'ny vaovao.',
       'horaires.note': 'Mety hanova ny ora arakaraka ny trangan-javatra. Jereo ny vaovao anay na mifandraisa aminay.',
   
       /* Page Sacrements */
       'sacrements.titre': 'Ny Sakramenta',
       'sacrements.sous.titre': 'Ny paroasy dia manampy anao amin\'ny dia finoana',
       'sacrements.intro': 'Ny sakramenta no fo amin\'ny fiainan\'ny Kristiana. Ny paroasy dia manampy ny ankizy, ny tanora, ny olon-dehibe ary ny fianakaviana amin\'ny dia finoana sy ny fiomanana ho an\'ny sakramenta.',
       'sacrement.bapteme': 'Batisa',
       'sacrement.eucharistie': 'Eokaristia',
       'sacrement.confirmation': 'Konfirmasiona',
       'sacrement.reconciliation': 'Fampihavanana',
       'sacrement.mariage': 'Mariazy',
       'sacrement.onction': 'Hofan\'ny marary',
       'sacrement.funerailles': 'Fandevenana kristiana',
       'sacrement.contact.btn': 'Mifandraisa amin\'ny biraon\'ny paroasy',
       'sacrement.info.btn': 'Mianara bebe kokoa',
   
       /* Page Actualités */
       'actualites.page.titre': 'Vaovao',
       'actualites.page.sous.titre': 'Ny fiainan\'ny fiarahamonina paroasy anay',
       'actualites.filtres.tous': 'Rehetra',
       'actualites.categorie.annonces': 'Filazana',
       'actualites.categorie.liturgie': 'Litorjia',
       'actualites.categorie.jeunesse': 'Tanora',
       'actualites.categorie.catechese': 'Katesizy',
       'actualites.categorie.charite': 'Fiantrana',
       'actualites.categorie.evenements': 'Hetsika',
       'actualites.categorie.diocese': 'Diosezy',
       'actualites.categorie.vie': 'Fiainan\'ny paroasy',
   
       /* Page Don */
       'don.page.titre': 'Hanome fanomezana',
       'don.page.sous.titre': 'Tohano ny asan\'ny paroasy anay',
       'don.citation': '«\u00a0Aoka samy hanome araka izay nifidianany am-pony, tsy amin\'ny alahelo na tsy an-tsony, fa Andriamanitra tia izay manome am-pifaliana.\u00a0»',
       'don.citation.ref': '2 Korintiana 9, 7',
       'don.form.nom': 'Anarana feno',
       'don.form.email': 'Email',
       'don.form.telephone': 'Laharana telefaonina',
       'don.form.montant': 'Vola',
       'don.form.moyen': 'Fomba fandoavana nampiasaina',
       'don.form.message': 'Hafatra (tsy voatery)',
       'don.form.btn': 'Alefaso ny fanambarako',
       'don.whatsapp.btn': 'Mifandraisa amin\'ny WhatsApp',
       'don.copier': 'Adika ny laharana',
       'don.copie.succes': 'Vita ny adika !',

       /* Page Don — lalana diaspora / Madagasikara */
       'don.profil.titre': 'Aiza ianao no hanome ?',
       'don.profil.sous.titre': 'Miovaova arakaraka ny firenena onenanao ny fomba fandoavana.',
       'don.profil.diaspora': 'Avy any ivelany — diaspora',
       'don.profil.diaspora.desc': 'Karatra banky, PayPal na famindrana vola iraisam-pirenena. Amin’ny euro na dolara.',
       'don.profil.local': 'Avy eto Madagasikara',
       'don.profil.local.desc': 'MVola, Orange Money, Airtel Money na famindrana vola amin’ny banky (RIB).',
       'don.diaspora.etiquette': 'Diaspora',
       'don.diaspora.titre': 'Fanomezana avy any ivelany',
       'don.diaspora.carte.titre': 'Karatra banky',
       'don.diaspora.carte.eur': 'Mandoa amin’ny karatra — EUR',
       'don.diaspora.carte.usd': 'Mandoa amin’ny karatra — USD',
       'don.diaspora.paypal.btn': 'Mandoa amin’ny PayPal',
       'don.diaspora.virement.titre': 'Famindrana vola iraisam-pirenena',
       'don.local.etiquette': 'Madagasikara',
       'don.local.titre': 'Fanomezana avy eto Madagasikara',
       'don.local.rib.titre': 'Famindrana vola amin’ny banky — RIB',

       'don.mobile.a.confirmer': 'Laharana hambara',
       'don.mobile.note': 'Mbola hamarinina ny laharana ofisialy. Mifandraisa amin’ny sekretera alohan’ny handefasana vola.',
       'don.info.non.communique': 'Tsy nambara — mifandraisa amin’ny sekretera',

       'don.erreur.nom': 'Ampidiro ny anaranao.',
       'don.erreur.nom.court': 'Farafahakeliny 2 litera ny anarana.',
       'don.erreur.telephone.requis': 'Ilaina ny laharana telefaonina hanamarinana ny fandoavana Mobile Money.',
       'don.erreur.telephone': 'Laharana telefaonina tsy mety.',
       'don.erreur.email.requis': 'Ilaina ny email handefasana ny fanamafisana ny fanomezana.',
       'don.erreur.email': 'Adiresy email tsy mety.',
       'don.erreur.montant': 'Ampidiro ny vola halefa.',
       'don.erreur.montant.min': 'Ny vola farany ambany dia ',
       'don.erreur.transaction.requis': 'Ao amin’ny SMS na ny tapakila fandoavana no ahitana ny laharana transaction.',
       'don.erreur.transaction.court': 'Fohy loatra io laharana io. Jereo ny SMS na ny tapakila.',
       'don.erreur.date.requis': 'Ampidiro ny daty nandoavana.',
       'don.erreur.date.future': 'Tsy mety ho daty ho avy ny daty nandoavana.',
       'don.erreur.moyen': 'Safidio ny fomba fandoavana nampiasaina.',
       'don.erreur.consentement': 'Hamafiso fa efa nanao ny fandoavana ianao.',
       'don.erreur.formulaire': 'Misy saha tsy feno. Jereo ny fampahalalana voamarika alohan’ny handefasana.',
       'don.form.profil': 'Manome avy aiza ianao',
       'don.form.profil.diaspora': 'Any ivelany (diaspora)',
       'don.form.profil.local': 'Madagasikara',
       'don.form.montant.suggere': 'Vola atolotra',
       'don.montant.autre': 'Hafa',
       'don.form.moyen.choisir': '-- Safidio --',
       'don.form.transaction': 'Laharana mpandray ny transaction',
       'don.form.transaction.aide': 'SMS MVola / Orange Money / Airtel Money, laharana Stripe na laharana famindrana vola.',
       'don.form.date.paiement': 'Daty nandoavana',
       'don.form.consentement': 'Manamarina aho fa efa nandoa io vola io ary mahafantatra fa hojerena amin’ny tanana ny fanambarako alohan’ny fanamafisana.',
       'don.form.rgpd': 'Ny mombamomba anao dia ampiasaina hanamarinana sy hanamafisana ny fanomezanao ihany. Tsy zaraina amin’ny hafa.',
       'don.avertissement.titre': 'Tsy misy fanamafisana ho azy',
       'don.avertissement.texte': 'Tsy fanamafisana fandoavana na taratasy fanamarinana io fanambarana io. Ny fanomezana dia ekena rehefa voamarina amin’ny tanana ny transaction voaray.',
       'don.etape.1.titre': 'Mandoava amin’ny fomba nofidinao',
       'don.etape.1.texte': 'Karatra na PayPal raha any ivelany ; MVola, Orange Money, Airtel Money na famindrana vola eto Madagasikara.',
       'don.etape.2.titre': 'Soraty ny laharana transaction',
       'don.etape.2.texte': 'Hita ao amin’ny SMS na ny taratasy navoakan’ny mpanome tolotra izy io.',
       'don.etape.3.titre': 'Alefaso ity fanambarana ity',
       'don.etape.3.texte': 'Manome laharana fanarahan-dia ho anao izahay.',
       'don.etape.4.titre': 'Andraso ny fanamarinana',
       'don.etape.4.texte': 'Hamarina ny sekretera rehefa voamarina fa voaray ny vola. Roa andro miasa eo ho eo.',
   
       /* Page Contact */
       'contact.titre': 'Fifandraisana',
       'contact.sous.titre': 'Mihaino anao izahay',
       'contact.form.nom': 'Anarana feno',
       'contact.form.email': 'Email anao',
       'contact.form.telephone': 'Laharana telefaonina (tsy voatery)',
       'contact.form.sujet': 'Lohahevitra',
       'contact.form.message': 'Hafatrao',
       'contact.form.btn': 'Alefaso ny hafatra',
       'contact.form.succes': 'Voaray ny hafatrao. Hamaly anao izahay vetivety.',
   
       /* Confirmation don */
       'confirmation.titre': 'Misaotra amin\'ny fahasoavanao !',
       'confirmation.texte': 'Voarakitra ny filazanao momba ny fanomezana.',
       'confirmation.suite': 'Hisy tompon\'andraikitra ao amin\'ny paroasy hanome fanamafisana ny fandraisana ny fanomezanao.',
       'confirmation.btn.accueil': 'Hiverina amin\'ny pejy fandraisana',
       'confirmation.btn.autre': 'Hanome indray',
   
       /* Formulaires erreurs */
       'form.erreur.requis': 'Tsy maintsy fenoina ity saha ity.',
       'form.erreur.email': 'Ampidiro email manan-kery.',
       'form.erreur.telephone': 'Ampidiro laharana telefaonina manan-kery.',
       'form.erreur.montant': 'Ampidiro vola manan-kery.',
   
       /* Footer */
       'footer.description': 'Fiangonana katolika ao amin\'ny fo an\'i Fianarantsoa, miray amin\'ny vavaka, ny fiantrana ary ny fitorian\'ny Filazantsara.',
       'footer.nav.titre': 'Fandaharana',
       'footer.horaires.titre': 'Ora',
       'footer.contact.titre': 'Fifandraisana',
       'footer.droits': '© 2025 Paroasy Md Charles Borromée Ambatomena — Zo rehetra voatokana',
       'footer.mentions': 'Filazana ara-dalàna',
       'footer.confidentialite': 'Politikan\'ny tsiambaratelo',
   
       /* Général */
       'general.voir.plus': 'Hijery bebe kokoa',
       'general.fermer': 'Manidy',
       'general.precedent': 'Teo aloha',
       'general.suivant': 'Manaraka',
       'general.retour': 'Miverina',
       'general.charger.plus': 'Mampiditra bebe kokoa',
   
       /* Page 404 */
       '404.titre': 'Tsy hita ny pejy',
       '404.texte': 'Tsy misy ny pejy tadiavina na efa nafindra.',
       '404.btn.accueil': 'Hiverina amin\'ny pejy fandraisana',
       '404.btn.contact': 'Mifandraisa aminay'
   },
   
   /* ---- ENGLISH ---- */
   en: {
   
       /* Navigation */
       'nav.accueil': 'Home',
       'nav.paroisse': 'The Parish',
       'nav.horaires': 'Schedule',
       'nav.sacrements': 'Sacraments',
       'nav.actualites': 'News',
       'nav.galerie': 'Gallery',
       'nav.don': 'Donate',
       'nav.contact': 'Contact',
   
       /* Hero accueil */
       'hero.titre': 'Saint Charles Borromée Parish',
       'hero.lieu': 'Ambatomena — Fianarantsoa',
       'hero.description': 'A vibrant Catholic community in the heart of Fianarantsoa, united in prayer, charity and the proclamation of the Gospel.',
       'hero.btn.horaires': 'View schedule',
       'hero.btn.don': 'Make a donation',
       'hero.btn.contact': 'Contact us',
   
       /* Section horaires */
       'horaires.titre': 'Our schedule',
       'horaires.sous.titre': 'Join us for prayer and celebrations',
       'horaires.dimanche': 'Sunday Masses',
       'horaires.semaine': 'Weekday Masses',
       'horaires.confessions': 'Confessions',
       'horaires.adoration': 'Adoration',
       'horaires.chapelet': 'Rosary',
       'horaires.secretariat': 'Parish office',
       'horaires.btn': 'Full schedule',
   
       /* Section mot du père */
       'pere.titre': 'A word from the Pastor',
       'pere.nom': 'Father [Name]',
       'pere.fonction': 'Pastor of Saint Charles Borromée Parish',
       'pere.citation': 'Welcome to our parish community. May your visit here be a moment of grace and encounter with the Lord.',
   
       /* Section actualités */
       'actualites.titre': 'Latest news',
       'actualites.sous.titre': 'Stay informed about parish life',
       'actualites.btn': 'All news',
       'actualites.lire': 'Read more',
       'actualites.aucune': 'No news available at the moment.',
   
       /* Section galerie */
       'galerie.titre': 'Gallery',
       'galerie.sous.titre': 'Moments from our community in pictures',
       'galerie.btn': 'View full gallery',
       'galerie.voir': 'View album',
       'galerie.photos': 'photos',
   
       /* Section don */
       'don.titre': 'Support your parish',
       'don.sous.titre': 'Your generosity helps our community live and grow',
       'don.texte': 'Your donation concretely supports the mission of Saint Charles Borromée Parish Ambatomena: celebrations, parish maintenance, pastoral works, charitable actions and community projects.',
       'don.btn': 'Make a donation',
       'don.securise': 'Secure',
       'don.merci': 'Every contribution matters',
   
       /* Section localisation */
       'localisation.titre': 'Find us',
       'localisation.adresse': 'Ambatomena, Fianarantsoa, Madagascar',
       'localisation.diocese': 'Diocese of Fianarantsoa',
       'localisation.btn': 'Contact us',
   
       /* Page Horaires */
       'horaires.page.titre': 'Schedule',
       'horaires.page.sous.titre': 'All celebrations and parish activities',
       'horaires.dom': 'Sunday Masses',
       'horaires.sem': 'Weekday Masses',
       'horaires.conf': 'Confessions',
       'horaires.adora': 'Eucharistic Adoration',
       'horaires.chap': 'Rosary',
       'horaires.sec': 'Parish office',
       'horaires.spec': 'Special schedule',
       'horaires.spec.texte': 'Special schedules are planned for major liturgical feasts (Christmas, Easter, Pentecost). Check the news for detailed information.',
       'horaires.note': 'Schedules may change according to events. Check our news or contact us.',
   
       /* Page Sacrements */
       'sacrements.titre': 'The Sacraments',
       'sacrements.sous.titre': 'The parish accompanies you on your journey of faith',
       'sacrements.intro': 'The sacraments are at the heart of Christian life. The parish accompanies children, young people, adults and families in their journey of faith and preparation for the sacraments.',
       'sacrement.bapteme': 'Baptism',
       'sacrement.eucharistie': 'Eucharist',
       'sacrement.confirmation': 'Confirmation',
       'sacrement.reconciliation': 'Reconciliation',
       'sacrement.mariage': 'Marriage',
       'sacrement.onction': 'Anointing of the sick',
       'sacrement.funerailles': 'Christian funerals',
       'sacrement.contact.btn': 'Contact the parish office',
       'sacrement.info.btn': 'Learn more',
   
       /* Page Actualités */
       'actualites.page.titre': 'News',
       'actualites.page.sous.titre': 'Life of our parish community',
       'actualites.filtres.tous': 'All',
       'actualites.categorie.annonces': 'Announcements',
       'actualites.categorie.liturgie': 'Liturgy',
       'actualites.categorie.jeunesse': 'Youth',
       'actualites.categorie.catechese': 'Catechism',
       'actualites.categorie.charite': 'Charity',
       'actualites.categorie.evenements': 'Events',
       'actualites.categorie.diocese': 'Diocese',
       'actualites.categorie.vie': 'Parish life',
   
       /* Page Don */
       'don.page.titre': 'Make a donation',
       'don.page.sous.titre': 'Support our parish mission',
       'don.citation': '«\u00a0Each of you should give what you have decided in your heart to give, not reluctantly or under compulsion, for God loves a cheerful giver.\u00a0»',
       'don.citation.ref': '2 Corinthians 9, 7',
       'don.form.nom': 'Full name',
       'don.form.email': 'Email',
       'don.form.telephone': 'Phone number',
       'don.form.montant': 'Amount',
       'don.form.moyen': 'Payment method used',
       'don.form.message': 'Message (optional)',
       'don.form.btn': 'Send my declaration',
       'don.whatsapp.btn': 'Contact via WhatsApp',
       'don.copier': 'Copy number',
       'don.copie.succes': 'Number copied!',

       /* Donation page — diaspora / Madagascar paths */
       'don.profil.titre': 'Where are you donating from?',
       'don.profil.sous.titre': 'Payment methods depend on the country you live in.',
       'don.profil.diaspora': 'From abroad — diaspora',
       'don.profil.diaspora.desc': 'Card, PayPal or international transfer. Payment in euros or US dollars.',
       'don.profil.local': 'From Madagascar',
       'don.profil.local.desc': 'MVola, Orange Money, Airtel Money or bank transfer (RIB).',
       'don.diaspora.etiquette': 'Diaspora',
       'don.diaspora.titre': 'Donate from abroad',
       'don.diaspora.carte.titre': 'Bank card',
       'don.diaspora.carte.eur': 'Pay by card — EUR',
       'don.diaspora.carte.usd': 'Pay by card — USD',
       'don.diaspora.paypal.btn': 'Pay with PayPal',
       'don.diaspora.virement.titre': 'International transfer',
       'don.local.etiquette': 'Madagascar',
       'don.local.titre': 'Donate from Madagascar',
       'don.local.rib.titre': 'Bank transfer — RIB',

       'don.mobile.a.confirmer': 'Number to be confirmed',
       'don.mobile.note': 'The official number is being confirmed. Please contact the parish office before sending any money.',
       'don.info.non.communique': 'Not provided — please contact the parish office',

       'don.erreur.nom': 'Please enter your name.',
       'don.erreur.nom.court': 'The name must contain at least 2 characters.',
       'don.erreur.telephone.requis': 'A phone number is needed to verify a Mobile Money payment.',
       'don.erreur.telephone': 'Invalid phone number.',
       'don.erreur.email.requis': 'An email address is needed to send you the donation confirmation.',
       'don.erreur.email': 'Invalid email address.',
       'don.erreur.montant': 'Please enter the amount of your donation.',
       'don.erreur.montant.min': 'The minimum amount is ',
       'don.erreur.transaction.requis': 'The transaction reference appears in the SMS or receipt of your payment.',
       'don.erreur.transaction.court': 'This reference looks too short. Please check your SMS or receipt.',
       'don.erreur.date.requis': 'Please enter the payment date.',
       'don.erreur.date.future': 'The payment date cannot be in the future.',
       'don.erreur.moyen': 'Please choose the payment method used.',
       'don.erreur.consentement': 'Please confirm that the payment has been made.',
       'don.erreur.formulaire': 'Some fields are incomplete. Check the highlighted information before sending your declaration.',
       'don.form.profil': 'I am donating from',
       'don.form.profil.diaspora': 'Abroad (diaspora)',
       'don.form.profil.local': 'Madagascar',
       'don.form.montant.suggere': 'Suggested amounts',
       'don.montant.autre': 'Other',
       'don.form.moyen.choisir': '-- Choose --',
       'don.form.transaction': 'Transaction reference',
       'don.form.transaction.aide': 'MVola / Orange Money / Airtel Money SMS, Stripe id or transfer reference.',
       'don.form.date.paiement': 'Payment date',
       'don.form.consentement': 'I confirm that I made this payment and I understand that my declaration will be checked manually before any confirmation.',
       'don.form.rgpd': 'Your data is only used to verify and acknowledge your donation. It is never shared with third parties.',
       'don.avertissement.titre': 'No automatic validation',
       'don.avertissement.texte': 'This declaration is neither a payment confirmation nor a tax receipt. The donation is only recognised after the parish manually verifies the transaction received.',
       'don.etape.1.titre': 'Pay with the method of your choice',
       'don.etape.1.texte': 'Card or PayPal from abroad; MVola, Orange Money, Airtel Money or bank transfer in Madagascar.',
       'don.etape.2.titre': 'Note the transaction reference',
       'don.etape.2.texte': 'It appears in the operator SMS, the Stripe receipt or the transfer notice.',
       'don.etape.3.titre': 'Send this declaration',
       'don.etape.3.texte': 'It allows us to match your payment with your donation. A tracking reference is assigned to you.',
       'don.etape.4.titre': 'Wait for verification',
       'don.etape.4.texte': 'The parish office checks that the funds were actually received, then confirms your donation. Allow about two business days.',
   
       /* Page Contact */
       'contact.titre': 'Contact',
       'contact.sous.titre': 'We are here to listen',
       'contact.form.nom': 'Full name',
       'contact.form.email': 'Your email',
       'contact.form.telephone': 'Phone number (optional)',
       'contact.form.sujet': 'Subject',
       'contact.form.message': 'Your message',
       'contact.form.btn': 'Send message',
       'contact.form.succes': 'Your message has been sent. We will reply as soon as possible.',
   
       /* Confirmation don */
       'confirmation.titre': 'Thank you for your generosity!',
       'confirmation.texte': 'Your donation declaration has been registered.',
       'confirmation.suite': 'A parish representative will confirm the receipt of your donation.',
       'confirmation.btn.accueil': 'Back to home',
       'confirmation.btn.autre': 'Make another donation',
   
       /* Formulaires erreurs */
       'form.erreur.requis': 'This field is required.',
       'form.erreur.email': 'Please enter a valid email address.',
       'form.erreur.telephone': 'Please enter a valid phone number.',
       'form.erreur.montant': 'Please enter a valid amount.',
   
       /* Footer */
       'footer.description': 'Catholic community in the heart of Fianarantsoa, united in prayer, charity and the proclamation of the Gospel.',
       'footer.nav.titre': 'Navigation',
       'footer.horaires.titre': 'Schedule',
       'footer.contact.titre': 'Contact',
       'footer.droits': '© 2025 Saint Charles Borromée Parish Ambatomena — All rights reserved',
       'footer.mentions': 'Legal notice',
       'footer.confidentialite': 'Privacy policy',
   
       /* Général */
       'general.voir.plus': 'See more',
       'general.fermer': 'Close',
       'general.precedent': 'Previous',
       'general.suivant': 'Next',
       'general.retour': 'Back',
       'general.charger.plus': 'Load more',
   
       /* Page 404 */
       '404.titre': 'Page not found',
       '404.texte': 'The page you are looking for does not exist or has been moved.',
       '404.btn.accueil': 'Back to home',
       '404.btn.contact': 'Contact us',
   
       /* Échec paiement */
       'echec.titre': 'Payment failed',
       'echec.texte': 'An error occurred during your payment. Please try again.',
       'echec.btn.reessayer': 'Try again',
       'echec.btn.whatsapp': 'Contact via WhatsApp'
   }
   
       }; // fin return
   } // fin obtenirTraductionsIntegrees