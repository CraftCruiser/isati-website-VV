<div align="center">
  <img src="images/logo.png" alt="Logo ISATI" width="160">
  <h1>Site ISATI : projet V&V</h1>
  <h3>Binôme : Victor Dessaigne et Corentin Dubus</h3>
</div>

Ce dépôt est un fork du [site du BDE ISATI](https://github.com/BDE-ISATI/isati-website), l'association étudiante de l'ESIR. Nous l'utilisons pour notre projet de validation et vérification : le but est d'ajouter des tests à un site qui n'en avait aucun.

## Le projet

Le site présente la vie de l'association et gère surtout le **WEI** (week-end d'intégration). Les étudiants s'y inscrivent, relèvent des défis et envoient des preuves. Des validateurs acceptent ou refusent ces preuves, et les points obtenus font évoluer le classement des équipes. Il affiche aussi l'état des salles de l'ESIR et l'organigramme du BDE.

Il est séparé en deux dépôts :

| Dépôt                         | Rôle                                                     | Technologies                      |
| ----------------------------- | -------------------------------------------------------- | --------------------------------- |
| `isati-website-VV` (celui-ci) | Le front : ce que voit l'utilisateur                     | React, TypeScript, Vite, Tailwind |
| `isati-backend-VV`            | Le back : données, comptes, permissions et règles du WEI | PocketBase, JavaScript            |

## Les tests

La liste complète, avec ce qui est fait et ce qui reste à faire, est dans [docs/test.md](docs/test.md).

### Front

| Type        | Ce que l'on veut vérifier                                                        | Outils                        | État            |
| ----------- | -------------------------------------------------------------------------------- | ----------------------------- | --------------- |
| Unitaire    | Les fonctions seules : dates, emails, phases du WEI, classement, permissions     | Vitest                        | Fait (65 tests) |
| Composant   | Un formulaire ou une protection de page réagit bien aux actions de l'utilisateur | Vitest, React Testing Library | Fait (40 tests) |
| Intégration | Les pages, les routes et la session marchent ensemble, avec un faux serveur      | Vitest, MSW                   | Fait (16 tests) |
| E2E         | Les parcours principaux marchent dans un vrai navigateur, avec le vrai back      | Playwright, Mailpit           | Fait (4 tests)  |

### Back

Ces tests sont dans le dépôt [isati-backend-VV](https://github.com/CraftCruiser/isati-backend-VV).

| Type        | Ce que l'on veut vérifier                                                              | Outils                          | État            |
| ----------- | -------------------------------------------------------------------------------------- | ------------------------------- | --------------- |
| Unitaire    | Les calculs isolés : horaires des salles, délai entre deux changements de pseudo       | Vitest                          | Fait (89 tests) |
| Intégration | Les règles du serveur : comptes, mails, salles, organigramme, WEI, tâches automatiques | Vitest, SDK PocketBase, Mailpit | Fait (42 tests) |
| Sécurité    | Un utilisateur ne peut ni lire ni modifier ce qui ne le concerne pas                   | Vitest, SDK PocketBase          | Fait (28 tests) |

### Serveur de test

| Type        | Ce que l'on veut vérifier                                                 | Outils         | État    |
| ----------- | ------------------------------------------------------------------------- | -------------- | ------- |
| Performance | Le serveur tient la charge quand tout le monde se connecte pendant le WEI | k6, Lighthouse | À faire |

Les tests de sécurité et de performance ne se font **jamais sur isati.org**.

## Bugs trouvés

En écrivant les tests du front, nous avons trouvé des bugs sur le site :

- une adresse email est refusée si son domaine contient des majuscules, alors qu'elles ne comptent pas dans un domaine (le back la refuse aussi) ;
- une erreur dans l'ordre des dates du WEI n'est pas signalée s'il manque la date du milieu ;
- une preuve avec un lien en `http://` est envoyée, alors que le back n'accepte que `https://` ;
- l'utilisateur est déconnecté si le serveur est en panne quand il ouvre le site.

Nous ne les avons pas corrigés, car ce n'est pas le but du projet : nous cherchons à vérifier le site, pas à le modifier. Chaque bug a un test qui décrit le comportement attendu. Si le bug est corrigé un jour, ce test le signalera.

## Installation

Il faut [Node.js](https://nodejs.org/) 24 ou plus récent.

```sh
npm install
```

Pour lancer le site en développement, créez un fichier `.env` à la racine :

```env
VITE_PB_URL=http://127.0.0.1:8090
VITE_ALLOW_TEST_EMAILS=false
```

Lancez ensuite le back (`pocketbase serve` dans `isati-backend-VV`), puis le site :

```sh
npm run dev
```

## Lancer les tests

### Tests unitaires, de composants et d'intégration

Ils n'ont besoin ni du back ni du fichier `.env`.

| Commande                               | Effet                                           |
| -------------------------------------- | ----------------------------------------------- |
| `npm test`                             | Lance tous les tests une fois                   |
| `npm run test:watch`                   | Relance les tests à chaque modification         |
| `npm run test:coverage`                | Lance les tests et mesure la couverture du code |
| `npx vitest run src/tests/integration` | Lance seulement les tests d'intégration         |

Le résultat affiche 4 tests en « expected fail ». C'est normal : ils décrivent des [bugs du site](#bugs-trouvés) que nous avons laissés.

### Tests E2E

À préparer une seule fois :

1. Placer `isati-backend-VV` à côté de ce dépôt.
2. Télécharger [PocketBase 0.39.11](https://github.com/pocketbase/pocketbase/releases/tag/v0.39.11) et mettre l'exécutable dans `isati-backend-VV`.
3. Installer [Mailpit](https://mailpit.axllent.org/docs/install/), qui reçoit les mails de test. Sous Windows : `winget install axllent.mailpit`, puis ouvrir un nouveau terminal.
4. Installer le navigateur de test : `npx playwright install chromium`.

Il n'y a rien d'autre à démarrer : Playwright lance le site, le back et Mailpit, avec une base de test vide, puis les arrête à la fin.

| Commande                                                 | Effet                                          |
| -------------------------------------------------------- | ---------------------------------------------- |
| `npm run test:e2e`                                       | Lance tous les parcours                        |
| `npx playwright show-report`                             | Ouvre le rapport du dernier lancement          |
| `npx playwright test --ui-host=127.0.0.1 --ui-port=9323` | Affiche chaque étape sur http://127.0.0.1:9323 |

### Autres vérifications

| Commande        | Effet                                  |
| --------------- | -------------------------------------- |
| `npm run lint`  | Analyse le code avec oxlint            |
| `npm run build` | Vérifie les types et construit le site |

## Organisation

```
src/
├── features/            code du site, par fonctionnalité
├── pages/               pages du site
├── shared/              code partagé
└── tests/               outils communs et tests d'intégration
e2e/                     parcours E2E et données de test
docs/test.md             liste des tests
```

Les tests unitaires et de composants sont à côté du fichier qu'ils testent : `dates.ts` et `dates.test.ts`.

## Licence

Le site d'origine est développé par le [BDE ISATI](https://github.com/BDE-ISATI) et distribué sous licence GNU AGPL v3, voir [LICENSE](LICENSE). Ce fork garde la même licence.
