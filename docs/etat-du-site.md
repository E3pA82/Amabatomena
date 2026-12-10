# État du site

Mise à jour : 10 décembre 2026. **Le site est prêt à être publié.**

## Coordonnées et paiements

| Élément | Valeur intégrée |
|---|---|
| WhatsApp | +261 34 10 602 86 |
| Téléphone | +261 34 10 602 86 |
| E-mail | paroasystcharlesborromee@gmail.com *(graphie volontaire, confirmée)* |
| Adresse | Ambatomena, Fianarantsoa 301, Madagascar |
| Mobile Money | MVola — 034 10 602 86 — titulaire « Jean de la Croix » |
| Banque | BANK OF AFRICA (BOA) — Fianarantsoa |
| Compte | 10433410006 — clé 75 — code banque 00009 / guichet 02000 |
| Titulaire du compte | ECAR PAROISSE SAINT CHARLES (Ambozontany) |
| BIC / SWIFT | AFRIMGMG |
| IBAN | MG46 0000 9020 0010 4334 1000 675 *(reconstitué, validé)* |
| Domaine | saintcharlesambatomena.org *(confirmé)* |
| Responsable de publication | Président Vincent, président du bureau paroissial |
| Délai de vérification | 2 jours |
| Reçus | Reçu simple, non fiscal, généré dans l'outil interne |

## Pages

16 pages valides (HTML 5 sans erreur), dont :

- parcours de don complet (`don`, `confirmation-don`, `suivi-don`, `echec-paiement`) ;
- `mentions-legales` et `confidentialite` complètes (aucun champ à remplir) ;
- `404.html` servi par Netlify ;
- `actualite-detail.html` alimentée par `data/actualites.json` (5 articles rédigés) ;
- `sitemap.xml` (15 URL) et `robots.txt` (outil interne exclu).

## Référencement et partage

- URL canonique sur les 10 pages publiques, plus une canonique dynamique par
  article ;
- Open Graph complet sur l'accueil (image, description, site) et sur chaque
  article ;
- `sitemap.xml` déclaré dans `robots.txt` ;
- pages de parcours de don en `noindex` (balise + en-tête Netlify).

## Images

15 illustrations provisoires dans `assets/images/` couvrent tous les thèmes :
église, messe, chorale, catéchèse, baptême, mariage, réconciliation, onction,
funérailles, procession, jeunes, rassemblement JMJ, charité, chantier, Avent.

Elles ne représentent pas la paroisse : la galerie et les mentions légales
l'indiquent explicitement. Les photos réelles restent la seule solution
durable — envoyer les fichiers (JPEG, largeur ≥ 1600 px pour les bannières),
le remplacement se fait en une passe.

## Reste à faire

1. **Déployer sur Netlify** (voir `deploiement-netlify.md`) : importer le
   dépôt, publier la racine sans build, pointer le domaine, activer HTTPS.
2. **Vérifier après déploiement** que `https://saintcharlesambatomena.org/outils/verification-dons.html`
   renvoie bien une 404.
3. **Valider les horaires** de messes et permanences affichés (maquette).
4. **Réseaux sociaux** : les icônes Facebook et YouTube du pied de page
   pointent sur `#`. Fournir les adresses, ou les retirer.
5. **Photos réelles** de la paroisse, en remplacement des illustrations.
6. **Prestataire carte** (diaspora) : les boutons restent désactivés tant
   qu'aucun lien Stripe/PayPal n'est fourni.
7. **NIF** (facultatif) : à ajouter aux mentions légales si la paroisse
   souhaite le publier.

## Reçus : deux options

Le reçu est généré après vérification du don, imprimé ou enregistré en PDF ;
rien n'est conservé dans le navigateur. Le registre `data/statuts-dons.json`
suit le don (`en_attente_verification`, `verifie`, `rejete`).

- **A. Garder simple** (état actuel) : pas de suivi des reçus, chaque reçu
  porte le numéro `RECU-<référence>`.
- **B. Ajouter un suivi** : numéro, date, statut (brouillon / émis / envoyé /
  annulé) et trace d'envoi, dans un fichier séparé géré par l'outil interne.

L'option B n'a de sens que si le secrétariat veut un historique des reçus
délivrés ; elle ajoute un fichier à tenir à jour.
