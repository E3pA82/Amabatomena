# Paroisse Saint Charles Borromée Ambatomena — site web

Site statique (HTML / CSS / JavaScript, sans build) de la paroisse
d'Ambatomena, Fianarantsoa (Madagascar) : présentation, horaires,
sacrements, actualités, galerie, contact et **dons**.

---

## Démarrer en local

Aucune dépendance n'est nécessaire. Un petit serveur local suffit pour que
les fichiers JSON (`data/*.json`) soient lisibles :

```bash
python3 -m http.server 8000
# puis http://localhost:8000
```

L'ouverture directe des fichiers `file://` fonctionne pour la plupart des
pages, mais la page de suivi des dons et le détail des actualités ont besoin
d'un serveur (chargement de fichiers JSON).

---

## Dons — à lire avant toute mise en ligne

Le parcours de don est documenté dans
[`docs/paiements-et-verification.md`](docs/paiements-et-verification.md).

Principes :

- **Diaspora (EUR/USD)** : liens de paiement hébergés (Stripe, PayPal…)
  accessibles par de simples boutons `<a href>`. Aucune donnée bancaire ne
  passe par le site.
- **Madagascar (MGA)** : MVola / Yas et virement bancaire (RIB BOA).
- **Aucune confirmation automatique** : le formulaire crée une déclaration au
  statut « en attente de vérification ». Le don n'est reconnu qu'après
  contrôle manuel de la transaction par le secrétariat.

Tous les paramètres se règlent dans **`js/config-paiement.js`** : liens de
paiement, numéros Mobile Money, RIB, WhatsApp, e-mail. Tant qu'une valeur est
vide ou contient des `X`, le site l'affiche comme non disponible et renvoie
vers le secrétariat.

**Ne jamais inventer un numéro, un IBAN ou un lien de paiement.**

---

## Structure

| Chemin | Rôle |
|---|---|
| `index.html`, `paroisse.html`, `horaires.html`, `sacrements.html` | Pages de présentation |
| `actualites.html`, `actualite-detail.html` | Actualités et détail d'un article |
| `js/actualites-filtres.js`, `js/galerie.js`, `js/gallery.js` | Filtres des actualités, albums et visionneuse |
| `galerie.html`, `contact.html` | Galerie photos, contact |
| `don.html` | Parcours de don |
| `confirmation-don.html` | Récapitulatif de déclaration (en attente) |
| `suivi-don.html` | Suivi du statut par référence |
| `echec-paiement.html` | Paiement non abouti |
| `mentions-legales.html`, `confidentialite.html`, `404.html` | Pages légales et erreur |
| `js/config-paiement.js` | **Configuration des paiements** |
| `js/don.js`, `js/suivi-don.js` | Logique du parcours de don et du suivi |
| `data/statuts-dons.json` | Registre public des statuts (sans données personnelles) |
| `data/actualites.json` | Métadonnées des actualités |
| `outils/verification-dons.html` | Outil interne du secrétariat (**non publié** via `netlify.toml`) |
| `css/don-pages.css` | Styles des pages de don, suivi, légales et actualités |
| `netlify.toml`, `robots.txt`, `sitemap.xml`, `favicon.svg` | Déploiement, sécurité, indexation, icône |
| `assets/images/` | Illustrations provisoires (à remplacer par les photos de la paroisse) |

---

## Déploiement

Voir [`docs/deploiement-netlify.md`](docs/deploiement-netlify.md).
Résumé : Netlify, publication de la racine, aucun build, `netlify.toml`
applique les en-têtes de sécurité et bloque `/outils/`.

---

## À compléter avant publication

- [x] Coordonnées réelles (WhatsApp, téléphone, e-mail, adresse)
- [x] Numéro MVola et titulaire
- [x] RIB BOA, IBAN et BIC
- [x] Responsable de publication
- [x] Textes des 5 actualités
- [x] Adresse e-mail et IBAN confirmés, domaine `saintcharlesambatomena.org`
- [ ] Déployer sur Netlify et vérifier que `/outils/` renvoie une 404
- [ ] Valider les horaires de messes affichés
- [ ] Liens de paiement diaspora (quand un prestataire sera ouvert)
- [ ] Photos réelles de la paroisse (15 illustrations provisoires en place)
- [ ] Adresses Facebook / YouTube (icônes encore sur `#`)

Détail et points ouverts : [`docs/etat-du-site.md`](docs/etat-du-site.md).

---

## Sécurité

- Ne jamais publier `outils/verification-dons.html` : il produit le registre
  des statuts. Netlify le bloque via `netlify.toml` ; en local, il reste
  utilisable.
- `data/statuts-dons.json` ne doit contenir que `reference`, `statut` et
  `date_verification` — jamais de nom, téléphone, e-mail, montant ou
  référence de transaction.
- Aucun mot de passe, clé Stripe ou jeton ne doit être placé dans le dépôt :
  le site n'en a pas besoin (liens publics uniquement).
