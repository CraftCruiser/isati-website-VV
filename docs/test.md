# Liste des tests

- `[x]` : fait
- `[ ]` : à faire
- (BUG) : le test décrit un bug du site qui n'est pas encore corrigé

## Front

### Tests unitaires (65 tests)

- [x] **Dates** (`dates.ts`) : lecture du format PocketBase, date vide ou invalide, heure d'été et d'hiver, temps restant, dates relatives
- [x] **Emails et liens** (`validation.ts`) : domaines acceptés, faux domaine qui contient celui de l'université, liens dangereux comme `javascript:`
- [x] (BUG) **Email avec des majuscules** : `Univ-Rennes.fr` est refusé, alors que les majuscules ne comptent pas dans un domaine. Le back le refuse aussi.
- [x] **Erreurs du serveur** (`pocketbase-errors.ts`) : code connu, code inconnu, erreur vide
- [x] **Permissions** (`useAuthStore`, `useHasPermission`) : permission exacte, `all:all`, aucun rôle, token expiré, déconnexion
- [x] **Phases du WEI** : passage exact d'une phase à l'autre, dates manquantes
- [x] **Inscription au WEI** : réservée aux E1 ingénieurs, ouverture et fermeture à l'heure prévue
- [x] **Dates du WEI** : dates manquantes ou dans le mauvais ordre
- [x] (BUG) **Ordre des dates du WEI** : une erreur d'ordre n'est pas signalée s'il manque la date du milieu
- [x] **Défis** : ouverture et fermeture à la date exacte, défi sans date
- [x] **Suggestions de défis** : défis qui finissent dans les 48 h, ordre de priorité, 4 au maximum
- [x] **Classement et courbe des scores** : rang, total par faction, cumul des points, période vide
- [x] **Preuves** : adresse des fichiers, images et vidéos, filtres de la page de revue, regroupement par défi

### Tests de composants (40 tests)

- [x] **Protection des pages** (`RequirePermission`, `RequireWeiParticipant`, `RequireChallengeSubmittable`) : accès autorisé, accès refusé, contenu de remplacement
- [x] **Connexion** : champs vides, erreur du serveur, renvoi du mail si le compte n'est pas vérifié
- [x] **Inscription** : cas normal, champs invalides, pseudo ou email déjà pris
- [x] **Profil** : changement de pseudo et de mot de passe, suppression du compte
- [x] **Envoi d'une preuve** : lien ou image, changement de type, nombre maximum d'images
- [x] (BUG) **Lien de preuve en `http://`** : le front l'envoie alors que le back n'accepte que `https://`
- [x] **Revue d'une preuve** : points attribués, motif obligatoire en cas de refus

### Tests d'intégration (16 tests)

- [x] **Session** : connexion puis déconnexion, mise à jour de l'utilisateur au démarrage, session refusée par le serveur
- [x] (BUG?) **Panne du serveur** : l'utilisateur est déconnecté si le serveur est en panne quand il ouvre le site
- [x] **Routes** : pages réservées bloquées pour un étudiant et ouvertes à un admin, défis visibles par un participant, page 404
- [x] **Revue d'une preuve** : la preuve acceptée disparaît de la liste, un refus du serveur est affiché

### Tests E2E (4 tests)

- [x] **Inscription** : formulaire, mail de vérification, connexion, choix du niveau et de la spécialité
- [x] **Connexion refusée** si l'email n'est pas vérifié
- [x] **Parcours WEI** : un étudiant envoie une preuve, un validateur l'accepte, le score de l'équipe augmente
- [x] **Parcours WEI sur téléphone** : le même parcours sur un écran mobile

## Back

Les tests du back sont dans le dépôt [isati-backend-VV](https://github.com/CraftCruiser/isati-backend-VV), avec leur propre liste dans `docs/test.md` : 89 tests unitaires, 42 d'intégration et 28 de sécurité.

## OVH

Ces tests se font sur un serveur de test, jamais sur isati.org.

- [ ] **Charge pendant le WEI** (k6) : beaucoup d'étudiants consultent les défis et envoient des preuves en même temps. On mesure le temps de réponse et le taux d'erreur.
- [ ] **Vitesse du site** (Lighthouse) : temps de chargement et poids des pages

## Non testé

- **Route53 et S3** (AWS) : ce sont des services externes, nous ne testons pas leur fonctionnement.
- **Salles et organigramme** : ces pages ont été ajoutées après les tests du front. Seules leurs règles sont testées, dans le back.
- **Domaine `univ-rennes1.fr`** : le front l'accepte à l'inscription, mais le back le refuse. Cet écart a été constaté à la main.
