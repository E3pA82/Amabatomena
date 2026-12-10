# État du site et points restants

Mise à jour : 10 décembre 2026.

## ✅ Renseigné

| Élément | Valeur intégrée |
|---|---|
| WhatsApp | +261 34 10 602 86 |
| Téléphone | +261 34 10 602 86 |
| E-mail | paroasystcharlesborromee@gmail.com |
| Adresse | Ambatomena, Fianarantsoa 301, Madagascar |
| Mobile Money | MVola — 034 10 602 86 — titulaire « Jean de la Croix » |
| Banque | BANK OF AFRICA (BOA) — Fianarantsoa |
| Compte | 10433410006 — clé 75 — code banque 00009 / guichet 02000 |
| Titulaire du compte | ECAR PAROISSE SAINT CHARLES (Ambozontany) |
| BIC / SWIFT | AFRIMGMG |
| IBAN | MG46 0000 9020 0010 4334 1000 675 *(reconstitué, voir ci-dessous)* |
| Responsable de publication | Président Vincent, président du bureau paroissial |
| Délai de vérification | 2 jours |
| Reçus | Reçu simple, non fiscal, généré dans l'outil interne |
| Actualités | 5 articles rédigés (salle d'œuvre, Avent, 100 ans, JMJ Tamatave, JMJ Corée) |

## ⚠️ À confirmer

1. **Adresse e-mail** — `paroasystcharlesborromee@gmail.com` : le « paroasyst »
   est-il volontaire (et non « paroisse ») ? Une adresse erronée perd les
   messages des donateurs.
2. **IBAN** — il n'est pas imprimé sur le RIB BOA. Je l'ai reconstitué à
   partir des éléments officiels (code banque, guichet, compte, clé) ; la clé
   de contrôle est valide (mod 97 = 1). À faire reconfirmer par l'agence BOA
   de Fianarantsoa avant toute diffusion large.
3. **Titulaire MVola** — « Jean de la Croix ». À vérifier : le nom enregistré
   chez Telma doit correspondre exactement, sinon le donateur ne peut pas
   contrôler le bénéficiaire.
4. **Numéros Orange Money / Airtel Money** — non fournis : les cartes
   correspondantes ont été retirées de la page de don. Les ajouter dès qu'un
   numéro sera disponible.
5. **Horaires des messes et permanences** — toujours ceux de la maquette ;
   à valider.
6. **Réseaux sociaux** — les icônes Facebook et YouTube du pied de page
   pointent encore sur `#` : fournir les adresses des pages, ou les retirer.
7. **NIF / immatriculation** — facultatif ; la ligne a été retirée des
   mentions légales. À rajouter si la paroisse souhaite la publier.

## 🖼️ Photos

80 images de remplacement ont été retirées. Elles sont remplacées par
**10 illustrations provisoires** stockées dans `assets/images/` :

| Fichier | Sujet |
|---|---|
| `eglise-exterieur.jpg` | façade de l'église (bannières, accueil, paroisse) |
| `interieur-messe.jpg` | intérieur et autel (don, horaires, sacrements) |
| `chorale.jpg` | chorale paroissiale |
| `jeunes-jmj.jpg` | jeunes réunis |
| `catechese-enfants.jpg` | catéchèse des enfants |
| `bapteme.jpg` | baptême |
| `mariage.jpg` | mariage |
| `procession.jpg` | procession mariale |
| `chantier-salle.jpg` | chantier de la salle d'œuvre |
| `avent-couronne.jpg` | couronne de l'Avent |

Ces images sont des **illustrations** créées pour la maquette : elles ne
montrent pas des événements réels de la paroisse. La galerie et les mentions
légales l'indiquent explicitement.

Il manque encore quatre thèmes (limite de génération atteinte) : **action
caritative**, **rassemblement de jeunes/JMJ**, **réconciliation** et
**funérailles**. Ils seront produits au prochain tour.

Les photos réelles de la paroisse restent la seule solution durable : envoyer
les fichiers (JPEG, largeur ≥ 1600 px pour les bannières), je remplace les
illustrations et je mets à jour les légendes.

## 🌐 Domaine

À choisir (disponibilité à vérifier auprès du registrar) :

| Proposition | Remarque |
|---|---|
| `saintcharlesambatomena.org` | déjà utilisé dans les métadonnées ; `.org` cohérent pour une paroisse |
| `paroissesaintcharles.mg` | court, extension malgache |
| `saintcharles-ambatomena.mg` | explicite, extension malgache |

Une fois le domaine acheté, il faut : pointer les DNS vers Netlify, activer
HTTPS, puis remplacer l'URL dans `index.html` (JSON-LD et Open Graph) et dans
`mentions-legales.html`.

## 🧾 Statuts des reçus

La liste transmise (Brouillon, Émis, Envoyé, En attente de justificatif,
En vérification, Validé, Rejeté, Annulé, Remboursé) décrit un circuit
comptable de justificatifs de dépenses, plus large que le reçu de don.

Aujourd'hui, le reçu est généré **après** vérification du don, puis imprimé
ou enregistré en PDF : il est donc toujours « émis », et rien n'est conservé
dans le navigateur. Deux options :

- **A. Garder simple** (recommandé) : le reçu n'existe qu'à l'impression, le
  registre `data/statuts-dons.json` suit le don (`en_attente_verification`,
  `verifie`, `rejete`).
- **B. Ajouter un suivi des reçus** : numéro, date, statut et trace de
  l'envoi, dans un fichier séparé géré par l'outil interne.

Dites-moi laquelle vous préférez.
