# Paiements et vérification des dons

Ce document décrit le fonctionnement du parcours de don du site de la
Paroisse Saint Charles Borromée Ambatomena, ce qu'il faut configurer avant
mise en ligne, et la procédure de confirmation manuelle des dons.

---

## 1. Principe retenu

Deux parcours distincts, adaptés aux profils de donateurs :

| Profil | Devises | Moyens de paiement | Confirmation |
|---|---|---|---|
| Diaspora (étranger) | EUR, USD | Carte bancaire via **lien de paiement** hébergé (Stripe, PayPal), PayPal, virement international | Vérification manuelle de la transaction côté prestataire |
| Madagascar | MGA (Ariary) | **MVola / Yas**, **Orange Money**, **Airtel Money**, **virement bancaire (RIB)** | Vérification manuelle sur le relevé opérateur / banque |

**Règle absolue : aucune page du site ne confirme un paiement.** Le
navigateur ne connaît que la *déclaration* faite par le donateur. Le statut
du don ne change qu'après contrôle humain de la réception effective des
fonds.

### Décisions retenues pour la mise en ligne

| Sujet | Décision | Conséquence |
|---|---|---|
| Prestataire carte | Aucun compte ouvert pour l'instant | Les boutons carte/PayPal restent désactivés jusqu'à réception des liens |
| Réception des déclarations | **WhatsApp** (repli e-mail) | Aucun endpoint à configurer ; le donateur envoie le récapitulatif pré-rempli |
| Hébergement | **Netlify** | `netlify.toml` : en-têtes de sécurité, cache, blocage de `/outils/` |
| Reçus | **Reçu simple** après vérification | Généré dans l'outil interne, imprimable en PDF, sans valeur fiscale |
| Outil interne | Exclu du site publié | `/outils/*` renvoie une 404 côté Netlify ; usage local uniquement |
| Coordonnées | Partiellement disponibles | Tout ce qui manque reste affiché « à confirmer », jamais inventé |

---

## 2. Fichiers concernés

| Fichier | Rôle |
|---|---|
| `don.html` | Page publique : choix du profil, liens de paiement, Mobile Money, RIB, formulaire de déclaration |
| `confirmation-don.html` | Récapitulatif de la déclaration, statut « en attente de vérification », actions de transmission |
| `suivi-don.html` | Consultation du statut par le donateur, à partir de sa référence |
| `echec-paiement.html` | Page d'échec de paiement (aucune déclaration créée) |
| `js/config-paiement.js` | **Source unique de vérité** : liens de paiement, numéros, RIB, contact, endpoint de déclaration |
| `js/don.js` | Affichage des moyens de paiement, validation, création de la déclaration, page de confirmation |
| `js/suivi-don.js` | Lecture du registre des statuts |
| `data/statuts-dons.json` | Registre public des statuts (aucune donnée personnelle) |
| `outils/verification-dons.html` | Outil interne du secrétariat pour produire ce registre |
| `css/don-pages.css` | Styles des pages de confirmation, suivi et échec |

---

## 3. Configuration avant mise en ligne

Tout se règle dans `js/config-paiement.js`. Tant qu'une valeur est vide ou
contient une suite de `X`, l'interface l'affiche comme **non disponible** et
renvoie vers le secrétariat : aucun bouton n'envoie le visiteur vers une
destination non vérifiée.

### 3.1 Identité et contact

```js
paroisse: {
    nom: 'Paroisse Saint Charles Borromée Ambatomena',
    email: 'contact@saintcharlesambatomena.org',
    whatsapp: '261XXXXXXXXX',        // format international, sans « + »
    telephone: '+261 XX XX XXX XX',
    delaiVerificationJours: 2
}
```

### 3.2 Diaspora — lien de paiement carte

1. Créer un compte Stripe (ou PayPal / HelloAsso) au nom de la structure qui
   reçoit les dons.
2. Créer un **Payment Link** par devise (EUR et USD).
3. Coller les URL dans `diaspora.carte.liens` :

```js
carte: {
    prestataire: 'Stripe',
    liens: [
        { devise: 'EUR', url: 'https://buy.stripe.com/XXXXXXXX', libelle: 'Payer par carte — EUR' },
        { devise: 'USD', url: 'https://buy.stripe.com/YYYYYYYY', libelle: 'Payer par carte — USD' }
    ]
}
```

Le bouton de don est un simple `<a href="...">` (voir `#lien-carte-eur` et
`#lien-carte-usd` dans `don.html`). Aucun script de paiement, aucun champ
carte, aucune donnée bancaire ne transite par le site.

> Il est aussi possible d'écrire directement l'URL dans l'attribut `href`
> du HTML. La valeur du fichier de configuration est prioritaire lorsqu'elle
> est renseignée.

Dans les réglages du Payment Link, prévoir :

- une **URL de retour après paiement** vers `confirmation-don.html` (ou vers
  `don.html#formulaire-declaration` pour inviter à déclarer le don) ;
- une **URL d'annulation** vers `echec-paiement.html` ;
- l'option permettant au donateur de saisir un **montant libre** (ou plusieurs
  liens si vous préférez des montants fixes) ;
- si l'outil le permet, un champ « nom » ou « message » pour faciliter le
  rapprochement avec la déclaration.

Le lien de paiement ne doit jamais comporter de paramètre permettant de
modifier le montant ou le destinataire depuis le site.

### 3.3 Madagascar — Mobile Money et RIB

```js
local: {
    mobileMoney: [
        { id: 'mvola', nom: 'MVola / Yas', numero: '034 XX XXX XX', titulaire: '...', ... },
        ...
    ],
    rib: {
        banque: '...', agence: '...', titulaire: '...',
        numeroCompte: '...', cleRib: '...', iban: '...', swift: '...'
    }
}
```

Tant que les numéros contiennent des `X`, la carte affiche « Numéro à
confirmer » et **ne propose pas** de bouton de copie : on évite qu'un
donateur envoie de l'argent à un numéro erroné. Idem pour le RIB : un
encart d'alerte s'affiche tant que le compte n'est pas renseigné.

### 3.4 Réception des déclarations (optionnel mais recommandé)

**Canal retenu : WhatsApp.** Le formulaire prépare un message récapitulatif
que le donateur envoie lui-même au secrétariat depuis WhatsApp ; l'e-mail
reste disponible en repli. Rien n'est enregistré automatiquement côté
paroisse tant que le message n'est pas envoyé.

Si un jour une réception automatique est souhaitée, renseigner un endpoint
qui accepte un POST JSON (Formspree, Google Apps Script, n8n, petite API
interne…). Il faudra alors ajouter son domaine dans `connect-src` de la CSP
(`netlify.toml`) :

```js
declaration: {
    endpoint: 'https://exemple.org/api/declarations-don',
    methode: 'POST',
    registreStatuts: 'data/statuts-dons.json'
}
```

Payload envoyé :

```json
{
  "reference": "SCB-251210-AB12",
  "cree_le": "2025-12-10T09:12:44.120Z",
  "statut": "en_attente_verification",
  "profil": "local",
  "nom": "…",
  "telephone": "…",
  "email": "…",
  "montant": 10000,
  "devise": "MGA",
  "moyen": "mvola",
  "moyen_label": "MVola / Yas",
  "reference_transaction": "MP240612.1234.A56789",
  "date_paiement": "2025-12-10",
  "message": "…"
}
```

Le endpoint ne doit **jamais** renvoyer un statut « validé » : il accuse
réception de la déclaration, rien de plus.

---

## 4. Parcours du donateur

1. Il choisit son profil (diaspora ou Madagascar) sur `don.html`.
2. Il paie : redirection vers le lien de paiement, ou envoi Mobile Money /
   virement vers les coordonnées officielles.
3. Il relève la référence de transaction (SMS de l'opérateur, reçu Stripe,
   avis bancaire).
4. Il remplit le formulaire de déclaration : nom, téléphone, e-mail,
   montant et devise, moyen utilisé, référence de transaction, date,
   consentement explicite.
5. Une référence `SCB-AAAAMMJJ-XXXX` est générée. La déclaration est
   enregistrée localement et transmise (ou préparée pour WhatsApp / e-mail).
6. `confirmation-don.html` affiche « **En attente de vérification** » avec
   le récapitulatif et les actions de transmission.
7. Le donateur peut suivre l'avancement sur `suivi-don.html` avec sa
   référence.

---

## 5. Procédure de confirmation manuelle

À faire par le secrétariat, **dans cet ordre** :

1. **Retrouver la déclaration** : WhatsApp, e-mail ou service de réception.
2. **Retrouver le paiement** :
   - Mobile Money : application opérateur ou relevé du compte marchand ;
   - carte / PayPal : tableau de bord Stripe ou PayPal ;
   - virement : relevé bancaire.
3. **Rapprocher** : montant, date, heure, nom du payeur, référence de
   transaction. Un paiement ne peut correspondre qu'à **une seule**
   déclaration.
4. **Consigner le statut** :
   - ouvrir `outils/verification-dons.html` ;
   - charger `data/statuts-dons.json` ;
   - saisir la référence, choisir le statut et la date du contrôle ;
   - télécharger le fichier puis le déposer dans `data/`.
5. **Répondre au donateur** : l'outil génère un message prêt à copier.
6. **Délivrer un reçu simple** si demandé, en rappelant la référence :
   section « 5. Reçu simple » de l'outil. Le reçu n'est généré que pour une
   référence au statut `verifie` ; il porte le numéro `RECU-<référence>`,
   mentionne qu'il **ne vaut pas reçu fiscal**, et s'imprime en PDF.

### Statuts

| Statut | Signification |
|---|---|
| `en_attente_verification` | Déclaration reçue, paiement non encore contrôlé |
| `verifie` | Paiement retrouvé et contrôlé : don reconnu |
| `rejete` | Aucun paiement correspondant : le donateur doit recontacter le secrétariat |

Le registre ne contient **que** `reference`, `statut` et
`date_verification`. Ne jamais y ajouter de nom, téléphone, e-mail, montant
ni référence de transaction : ce fichier est public.

---

## 6. Garanties contre les fausses confirmations

- Aucune page n'affiche « don validé », « paiement reçu » ou « merci, votre
  don est confirmé » sur la seule foi du navigateur.
- Le statut initial est explicitement `en_attente_verification`.
- La page de confirmation indique clairement qu'elle **ne vaut ni
  confirmation de paiement ni reçu**.
- La page de suivi lit un registre **mis à jour par un humain** ; elle
  n'estime jamais un statut et, en cas d'absence, affiche « aucune
  vérification enregistrée » plutôt qu'un succès.
- Si la transmission de la déclaration échoue (endpoint indisponible,
  messagerie bloquée), la page de confirmation le dit et propose de
  renvoyer le récapitulatif par WhatsApp ou e-mail.
- Si les coordonnées de paiement ne sont pas configurées, les boutons sont
  désactivés et un message renvoie vers le secrétariat.
- La page d'échec de paiement rappelle qu'aucune déclaration n'a été créée.

---

## 7. Limites et évolutions possibles

Le site est statique : il n'existe pas de base de données côté serveur.
Conséquences :

- le récapitulatif de déclaration est stocké dans le navigateur du donateur
  (`sessionStorage` / `localStorage`) ; sur un autre appareil, seule la
  référence et la page de suivi permettent de retrouver le statut ;
- le registre des statuts est un fichier JSON maintenu manuellement.

Pour aller plus loin (recommandé si le volume de dons augmente) :

1. une petite API (Node, PHP, Apps Script) qui enregistre les déclarations
   et calcule des références non devinables ;
2. un webhook Stripe / PayPal qui enregistre le paiement reçu et le
   rapproche automatiquement de la déclaration — le statut `verifie` ne
   devant alors être posé que par ce webhook côté serveur, jamais par le
   navigateur ;
3. une authentification pour l'espace de vérification, sorti du site public.

---

## 8. Vérifications avant mise en ligne

Contenu et coordonnées :

- [ ] `paroisse.whatsapp` renseigné (canal de réception des déclarations)
- [ ] `paroisse.email` et `paroisse.telephone` valides
- [ ] numéros Mobile Money et titulaire exacts
- [ ] RIB complet (banque, agence, titulaire, compte, clé, IBAN)
- [ ] `diaspora.carte.liens` renseigné quand un prestataire sera ouvert
- [ ] `diaspora.paypal.url` si PayPal est utilisé
- [ ] virement international (IBAN/BIC) si proposé

Pages et fonctions :

- [ ] mentions légales et politique de confidentialité complétées (champs
      surlignés `[À COMPLÉTER]`)
- [ ] actualités : résumés vérifiés, textes complets ajoutés dans
      `data/actualites.json` (champ `contenu`)
- [ ] `data/statuts-dons.json` présent et valide

Déploiement Netlify :

- [ ] `netlify.toml` pris en compte (aucun build, publication de la racine)
- [ ] `https://<site>/outils/verification-dons.html` renvoie bien une 404
- [ ] en-têtes de sécurité visibles (CSP, HSTS, X-Robots-Tag)
- [ ] `robots.txt` accessible
- [ ] test complet : don → déclaration → WhatsApp → statut en attente →
      vérification → statut vérifié → page de suivi → reçu simple
