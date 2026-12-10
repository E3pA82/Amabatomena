# Déploiement sur Netlify

Le site est statique : aucun build, aucune variable d'environnement, aucun
secret à stocker. Le fichier `netlify.toml` à la racine s'occupe de la
publication, des en-têtes de sécurité et du blocage de l'outil interne.

---

## 1. Importer le site

1. Pousser le dépôt sur GitHub (branche `main` à terme).
2. Sur Netlify : **Add new site → Import an existing project → GitHub**,
   puis sélectionner le dépôt.
3. Renseigner :
   - **Build command** : *(laisser vide)*
   - **Publish directory** : `.`
   - **Branch to deploy** : `main`
4. Déployer. `netlify.toml` est lu automatiquement.

> Les modifications du dépôt déclenchent un nouveau déploiement. Les
> « Deploy Previews » appliquent les mêmes règles (dont le blocage de
> `/outils/`).

---

## 2. Nom de domaine et HTTPS

1. **Domain settings → Add a domain** : `saintcharlesambatomena.org` (ou le
   domaine retenu).
2. Chez le registrar, pointer les enregistrements DNS indiqués par Netlify.
3. Activer **HTTPS** (certificat Let's Encrypt automatique).
4. Choisir le domaine principal (avec ou sans `www`) et activer la
   redirection de l'autre vers celui-ci.
5. Mettre à jour l'URL du domaine dans :
   - `mentions-legales.html` (hébergement / domaine) ;
   - `docs/paiements-et-verification.md` si besoin ;
   - les partages d'actualités utilisent automatiquement l'URL courante.

---

## 3. Vérifier la configuration

```bash
# La page d'accueil répond en HTTPS
curl -I https://votre-domaine.org/

# L'outil interne est bien bloqué (attendu : 404)
curl -o /dev/null -s -w "%{http_code}\n" \
  https://votre-domaine.org/outils/verification-dons.html

# robots.txt accessible
curl https://votre-domaine.org/robots.txt
```

Les en-têtes attendus sur la page d'accueil :

- `content-security-policy`
- `strict-transport-security`
- `x-content-type-options: nosniff`
- `referrer-policy: strict-origin-when-cross-origin`

Sur `confirmation-don.html`, `suivi-don.html` et `echec-paiement.html` :
`x-robots-tag: noindex, nofollow`.

---

## 4. Mettre à jour le registre des statuts

Deux méthodes, au choix :

**A. Via l'interface Netlify (sans Git)**

1. Ouvrir `outils/verification-dons.html` **en local** (double-clic ou petit
   serveur local) ;
2. charger `data/statuts-dons.json`, enregistrer les vérifications ;
3. télécharger le fichier mis à jour ;
4. dans Netlify : **Deploys → Deploy manually**, déposer le dossier complet
   ou utiliser **File browser** pour remplacer `data/statuts-dons.json`
   (selon l'offre).

**B. Via Git (recommandé)**

1. Mettre à jour `data/statuts-dons.json` ;
2. commit et push sur `main` ;
3. Netlify redéploie automatiquement.

Après mise à jour, vérifier sur `suivi-don.html` qu'une référence apparaît
avec le bon statut.

---

## 5. Mettre à jour les moyens de paiement

Modifier `js/config-paiement.js`, puis commit/push :

- liens Stripe/PayPal (`diaspora.carte.liens`, `diaspora.paypal.url`) ;
- numéros Mobile Money et titulaires (`local.mobileMoney`) ;
- RIB (`local.rib`) ;
- WhatsApp, e-mail et téléphone (`paroisse`).

Aucune donnée n'est « compilée » : le fichier est servi tel quel. Vider le
cache du navigateur (Ctrl+F5) après un changement.

---

## 6. Sauvegardes

- Le dépôt Git est la sauvegarde principale.
- Exporter régulièrement le relevé des dons et le registre
  `data/statuts-dons.json`.
- Netlify conserve l'historique des déploiements : un déploiement antérieur
  peut être republié en un clic (**Deploys → Publish deploy**).

---

## 7. Point de vigilance : CSP et futurs services

La politique de sécurité du contenu (CSP) n'autorise que les ressources
listées dans `netlify.toml`. Si vous ajoutez plus tard :

- un endpoint de réception des déclarations (Formspree, Apps Script, n8n) :
  ajouter son domaine dans `connect-src` ;
- une carte intégrée ou un widget de paiement : ce n'est pas prévu par
  l'architecture actuelle, qui repose volontairement sur de simples liens.

Sans mise à jour de la CSP, le navigateur bloquera la requête et la
déclaration ne sera pas transmise.

---

## 8. Alternative : GitHub Pages

Le site fonctionne aussi sur GitHub Pages (branche `main`, dossier racine).
Mais GitHub Pages **ne lit pas** `netlify.toml` : il faudra alors :

- supprimer ou déplacer `outils/` du site publié ;
- ajouter un fichier `.nojekyll` ;
- renoncer aux en-têtes de sécurité personnalisés (ou passer par un CDN).

Netlify reste donc l'hébergement recommandé pour ce projet.
