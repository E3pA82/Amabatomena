# Informations à fournir pour finaliser le site

Le site est techniquement prêt : pages, parcours de don, suivi, pages légales,
404, configuration Netlify. Il reste des **données réelles** à renseigner.
Rien de ce qui suit n'a été inventé : partout où l'information manque, le site
affiche « à confirmer » ou un champ surligné.

> Répondez directement dans ce fichier (ou par message), même partiellement.
> Chaque ligne remplie supprime un « à compléter » du site.

---

## A. Identité et contact de la paroisse

Utilisé dans le pied de page, la page contact, les mentions légales, la
confidentialité et le parcours de don (`js/config-paiement.js`, bloc
`paroisse`).

| Information | Où c'est utilisé | Valeur à fournir |
|---|---|---|
| Nom officiel complet | Tout le site | Paroisse Saint Charles Borromée Ambatomena *(à confirmer)* |
| Adresse complète (quartier, rue, BP) | Mentions légales, confidentialité, contact | |
| Téléphone fixe / secrétariat | Contact, mentions légales | |
| Numéro WhatsApp (format international, ex. `261341234567`) | Déclarations de don, contact | |
| Adresse e-mail du secrétariat | Contact, parcours de don | Actuellement `contact@saintcharlesambatomena.org` — **cette adresse existe-t-elle ?** |
| Horaires du secrétariat | Contact | |

> ⚠️ Le domaine `saintcharlesambatomena.org` est utilisé dans les métadonnées
> de partage et dans l'adresse e-mail. S'il n'est pas le bon, dites-le : tout
> est centralisé et se remplace en quelques minutes.

---

## B. Mobile Money (Madagascar)

Affiché sur `don.html` ; tant qu'un numéro contient des `X`, la carte indique
« numéro à confirmer » et le bouton de copie est masqué.

| Opérateur | Numéro (format `034 12 345 67`) | Titulaire du compte |
|---|---|---|
| MVola / Yas (Telma) | | |
| Orange Money | | |
| Airtel Money | | |

Précisions utiles :

- Le **titulaire** doit être le nom exact enregistré chez l'opérateur (souvent
  la paroisse, parfois le curé ou une association) : c'est ce qui permet au
  donateur de vérifier qu'il paie le bon compte.
- Un numéro par opérateur suffit. Si un opérateur n'est pas utilisé, dites-le :
  je retire sa carte.

---

## C. Virement bancaire (MGA)

| Champ | Valeur |
|---|---|
| Banque | |
| Agence | |
| Titulaire du compte | |
| Numéro de compte | |
| Clé RIB | |
| IBAN (si disponible) | |
| BIC / SWIFT (si virements internationaux) | |

Le RIB est **affiché en clair** sur la page de don, avec un bouton « copier ».
Si vous préférez ne pas publier le numéro complet, dites-le : je peux
n'afficher que la banque et le titulaire, avec renvoi au secrétariat.

---

## D. Diaspora (EUR / USD)

Vous n'avez pas encore de prestataire carte : les boutons restent donc
désactivés, avec un renvoi vers WhatsApp / e-mail. Quand un compte sera
ouvert, il suffira de coller les liens.

| Élément | Valeur |
|---|---|
| Lien de paiement carte EUR (Stripe Payment Link, HelloAsso…) | |
| Lien de paiement carte USD | |
| Lien PayPal | |
| IBAN/BIC pour virement international | |
| Frais éventuels à signaler au donateur | |

Aucune donnée bancaire de donateur ne passe par le site : ce sont de simples
liens vers la page de paiement du prestataire.

---

## E. Vérification des dons et reçus

| Information | Valeur proposée | À valider |
|---|---|---|
| Délai de vérification annoncé au donateur | 2 jours ouvrés | |
| Qui vérifie les transactions (nom, fonction) | Secrétariat | |
| Reçu délivré | Reçu simple, non fiscal | |
| Numérotation des reçus | `RECU-<référence>` | |

Le reçu est généré dans l'outil interne (`outils/verification-dons.html`),
uniquement pour une déclaration déjà passée au statut « vérifié », puis
imprimé ou enregistré en PDF.

---

## F. Hébergement et mise en ligne

| Information | Valeur |
|---|---|
| Domaine retenu (et registrar) | |
| Qui possède / gère le compte Netlify ? | |
| Adresse e-mail pour les notifications Netlify | |
| Date souhaitée de mise en ligne | |

Le fichier `netlify.toml` est déjà prêt : publication de la racine, aucun
build, blocage de `/outils/`, en-têtes de sécurité. Marche à suivre détaillée :
[`deploiement-netlify.md`](deploiement-netlify.md).

---

## G. Contenus

### 1. Photos — point le plus visible

Le site utilise aujourd'hui **80 images de remplacement** (placehold.co) :

| Page | Images à remplacer |
|---|---|
| `galerie.html` | 40 |
| `actualites.html` | 10 |
| `sacrements.html` | 9 |
| `index.html` | 9 |
| `paroisse.html` | 3 |
| Bannières des pages internes | 1 par page |

Envoyez les photos (messe, chorale, jeunes, catéchèse, baptêmes, procession,
bâtiment de l'église) en JPEG, largeur ≥ 1600 px pour les bannières. Je les
nomme, les compresse et remplace les liens.

### 2. Actualités

`data/actualites.json` contient les 9 actualités existantes (titre, date,
catégorie, résumé, image). Le champ `contenu` est vide : la page de détail
affiche donc le résumé et la mention « le récit complet sera publié
prochainement ».

- Option A : vous envoyez le texte de chaque article (2 à 5 paragraphes) →
  je le publie.
- Option B : on garde les résumés et on retire le bouton « Lire la suite ».

### 3. Horaires et informations paroissiales

Merci de confirmer les horaires de messes, les permanences et les noms des
responsables (curé, vicaires, catéchistes) actuellement affichés.

---

## H. Récapitulatif : ce qui bloque la publication

1. **Numéro WhatsApp** — sans lui, aucune déclaration de don ne peut aboutir.
2. **Numéros Mobile Money + titulaires** — sinon la page de don locale est vide.
3. **RIB** — sinon seul le Mobile Money reste proposé.
4. **Adresse, téléphone et e-mail réels** — mentions légales et contact.
5. **Domaine** — pour les métadonnées et l'adresse e-mail.
6. **Photos** — pour retirer les images de remplacement.

Tout le reste (structure, sécurité, pages légales, 404, reçus, suivi,
déploiement) est prêt et testé.
