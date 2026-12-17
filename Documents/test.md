# Liste des tests

- `[x]` : fait
- `[ ]` : à faire
- (BUG) : le test décrit un bug du site qui n'est pas encore corrigé

## Front

### Tests unitaires (65 tests)

- [x] **Dates** (`dates.ts`) : lecture du format PocketBase, date vide ou invalide, heure d'été et d'hiver, temps restant, dates relatives
- [x] **Emails et liens** (`validation.ts`) : domaines acceptés, faux domaine qui contient celui de l'université, liens dangereux comme `javascript:`
- [x] (BUG) **Email avec des majuscules** : `Univ-Rennes.fr` est refusé par le front alors que le back l'accepte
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

### Tests unitaires

- [ ] **État d'une salle** (`utils/rooms.js`) : aucun cours, cours en cours, prochain cours, cours rapprochés, fichier de planning invalide
- [ ] **Délai entre deux changements de pseudo** : 14 jours, arrondi du nombre de jours restants

### Tests d'intégration

**Comptes**

- [ ] **Inscription** : cas normal, champs manquants, pseudo invalide, domaine refusé, mots de passe différents, pseudo ou email déjà pris
- [ ] **Connexion** : refusée si le compte n'est pas vérifié ou a été supprimé
- [ ] **Modification du profil** : seuls les champs prévus sont modifiables, compte d'un autre refusé, délai entre deux pseudos
- [ ] **Suppression d'un compte** : bon et mauvais mot de passe, compte d'un autre avec et sans permission, données anonymisées
- [ ] **Permissions** : pour chaque rôle, vérifier qui peut créer, modifier et supprimer (WEI, défis, équipes, preuves…)

**WEI**

- [ ] **Inscription au WEI** : compte non vérifié, étudiant non E1, sanction en cours, inscriptions fermées, déjà inscrit, deux demandes en même temps
- [ ] **Équipes** : membre déjà dans une autre équipe, retrait d'un membre, suppression d'une équipe qui n'est pas vide
- [ ] **Chef d'équipe** : le rôle est ajouté et retiré automatiquement
- [ ] **Données cachées** : équipes et scores avant le début du parcours, défis futurs, lieux masqués
- [ ] **Envoi d'une preuve** : défi fermé, étudiant sans équipe, preuve en double, nouvel envoi après un refus, fichier trop lourd ou du mauvais type
- [ ] **Revue d'une preuve** : sans permission, sa propre preuve, refus sans motif, points négatifs
- [ ] **Visibilité des preuves** : visible par son auteur, par les validateurs, ou par tous si elle est publique

**Tâches automatiques et mails**

- [ ] **Tâches automatiques** : suppression des comptes non vérifiés après 24 h, suppression des preuves 7 jours après le WEI sauf celles archivées, nettoyage des rôles, mise à jour des salles
- [ ] **Mails** : vérification, mot de passe oublié, mot de passe modifié, compte supprimé. Amazon SES est remplacé par Mailpit pendant les tests.

### Tests de sécurité

- [ ] **Données des autres** : changer l'identifiant dans une requête ne donne pas accès au compte ou aux preuves de quelqu'un d'autre
- [ ] **Élévation de privilèges** : envoyer `roles`, `verified` ou `points_awarded` ne donne aucun droit ni aucun point
- [ ] **Mise à jour des salles** : `POST /api/sync-rooms` doit refuser un appel anonyme. Le code ne vérifie pas la connexion pour l'instant.
- [ ] **Domaines d'email** : le front accepte `univ-rennes1.fr` mais pas le back, montrer cet écart par un test
- [ ] **Points attribués** : vérifier si un validateur peut donner plus de points que n'en vaut le défi, et si c'est voulu
- [ ] **Fichiers envoyés** : `.exe` renommé en `.png`, taille maximale, accès aux fichiers protégés
- [ ] **Injection de code (XSS)** : lien `javascript:` dans le menu ou dans une preuve
- [ ] **Session** : l'ancien token ne marche plus après un changement de mot de passe
- [ ] **Tentatives répétées** : limite du nombre d'essais de connexion
- [ ] **Scan automatique** : OWASP ZAP sur le serveur de test, `npm audit` pour les dépendances

## OVH

Ces tests se font sur un serveur de test, jamais sur isati.org.

- [ ] **Charge pendant le WEI** (k6) : beaucoup d'étudiants consultent les défis et envoient des preuves en même temps. On mesure le temps de réponse et le taux d'erreur.
- [ ] **Vitesse du site** (Lighthouse) : temps de chargement et poids des pages

## Non testé

- **Route53 et S3** (AWS) : ce sont des services externes, nous ne testons pas leur fonctionnement.
