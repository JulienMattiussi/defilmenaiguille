# De film en aiguille

> Titre provisoire. Le projet n'a pas encore de code : ce fichier sert de cahier de
> cadrage. Le compléter (stack retenue, arborescence, commandes) au fur et à mesure,
> dans la même tâche que chaque changement.

Jeu web en **français** : le jeu donne deux acteurs ou actrices, et le joueur doit les
relier par la chaîne de films en commun la plus courte. Exemple : A a tourné avec B dans
le film 1, B avec C dans le film 2, donc A et C sont à deux films l'un de l'autre. Même
principe que « Six Degrees of Kevin Bacon », centré sur le cinéma français.

Projet frère de `tupreferedineravecqui` (même auteur, même hébergement, même
philosophie) : s'en inspirer pour la stack, les conventions et la façon de traiter les
données. Lire son `AGENTS.md` (`../tupreferedineravecqui/AGENTS.md`) avant de proposer
une architecture.

---

## Titre

Pistes retenues, pas encore tranché :

| Titre                          | Idée                                                       |
| ------------------------------ | ---------------------------------------------------------- |
| **De film en aiguille**        | « De fil en aiguille » : on avance de film en film (favori) |
| **Les Joignables**             | « Intouchables » : tout acteur est joignable               |
| Six films de séparation        | « Six degrés de séparation », pour les initiés             |
| Tous les chemins mènent à X    | Une star française en Kevin Bacon local (Jugnot, Deneuve)  |
| Qui a tourné avec qui ?        | Écho direct à « Tu préfères dîner avec qui ? »             |

Éviter comme destination fétiche les personnes décédées ou condamnées (Depardieu).
Vérifier la disponibilité du nom de domaine avant de choisir.

---

## Règles du jeu

Décidé avec l'auteur (27 décembre 2026) :

- **Départ** : le jeu propose 3 acteurs ou actrices célèbres, le joueur en choisit un
  (acteur 1). Le jeu tire alors au hasard l'acteur 2 : célèbre, absent des 3 proposés, et
  sans film en commun avec l'acteur 1.
- **Partie** : le joueur saisit des titres de films (autocomplétion, année affichée pour
  les homonymes). Le premier film doit avoir l'acteur 1 dans sa distribution ; chaque
  film suivant doit avoir au moins un acteur en commun avec le film précédent. Gagné
  quand le dernier film contient l'acteur 2.
- **Aucun refus par manque de notoriété** : tout film existant est accepté s'il respecte
  la règle. La notoriété ne sert qu'à tirer les acteurs, jamais à valider une
  proposition. Donc la recherche et la validation portent sur un catalogue complet
  (TMDB), pas sur le graphe filtré.
- **Pas de retour en arrière** : un film peut être reproposé (il doit respecter la règle
  comme les autres), il s'ajoute à la frise. Les doublons sont mis en avant dans la frise
  ou dans le résumé de fin.
- **Affichage** : frise de progression (virtuelle, pas chronologique), de l'acteur 1 à
  l'acteur 2, avec entre deux films les acteurs qu'ils ont en commun.
- **Chemin de référence** : calculé par parcours en largeur sur le graphe filtré par
  notoriété, pour vérifier au tirage que l'acteur 2 est atteignable et comparer en fin de
  partie. Ce n'est pas forcément le plus court absolu : le joueur peut faire mieux.

Encore ouvert :

- **Score** : nombre de films, comparaison au chemin de référence, doublons, temps ?
- **Défi du jour** commun à tous (partageable) en plus des parties libres ?
- **Périmètre** des acteurs tirés : français seulement ? Séries et téléfilms exclus
  (probablement) ?

---

## Données

### Sources et licences (vérifiées le 27 décembre 2026)

| Source        | Verdict                         | Usage prévu                                                 |
| ------------- | ------------------------------- | ----------------------------------------------------------- |
| **Wikidata**  | CC0, totalement libre           | Base du graphe : films, distribution, dates, notoriété      |
| **TMDB**      | Gratuit en non commercial       | Recherche et validation des films, castings, affiches       |
| **IMDb**      | **Exclu**                       | Datasets réservés à l'usage personnel, republication interdite |
| CNC (data.gouv) | Licence ouverte Etalab        | Éventuellement : entrées en salle, pour la notoriété        |
| AlloCiné      | Pas d'API publique              | Non utilisable                                              |

**Wikidata** (base) :

- Requêtes SPARQL comme dans `tupreferedineravecqui/scripts/build-pool.ts` (relances,
  cache disque, User-Agent générique sans données personnelles).
- Distribution : propriété P161 (cast member). Souvent incomplète pour les petits films,
  correcte pour les films connus.
- Id TMDB de chaque film : P4947 (et P4985 pour les personnes). Permet d'appeler TMDB sans
  recherche textuelle, donc sans homonyme.
- Notoriété : nombre de wikis (sitelinks), comme pour le pool de personnalités.
- Pas d'affiches sur Commons (droit d'auteur des distributeurs). Photos d'acteurs
  possibles via Commons (P18), avec auteur et licence affichés.

**TMDB** (recherche et validation ; conditions lues sur themoviedb.org/api-terms-of-use,
version du 20 octobre 2023, et la FAQ développeurs) :

- Gratuit si le « but premier » n'est pas de générer des revenus : pas de pub, pas
  d'abonnement. Les dons ne sont pas mentionnés : ne pas en ajouter sans demander à TMDB.
- **Attribution obligatoire** : logo TMDB officiel non modifié et la mention « This
  website uses TMDB and the TMDB APIs but is not endorsed, certified, or otherwise
  approved by TMDB », dans une section À propos ou Crédits, moins visible que le titre
  du site.
- **Copie locale au plus 6 mois**, et interdiction floue des « dérivés » : préférer les
  appels à la volée depuis le navigateur (comme Wikipédia dans le projet frère) plutôt
  qu'un JSON généré qui recopie résumés et affiches. Une copie générée doit être
  régénérée au moins tous les 6 mois.
- Affiches : charger depuis le CDN d'images de TMDB, ne pas les copier dans le dépôt.
- Interdit : usage lié à l'IA (entraînement ou application basée sur l'IA), usage
  trompeur sur l'origine des données. TMDB peut couper la licence à tout moment : risque
  accepté, TMDB est central pour la recherche et la validation des films. Garder l'accès
  à TMDB derrière une petite interface pour pouvoir le remplacer (Wikidata en mode
  dégradé) si besoin, sans en faire une exigence.
- Clé d'API : jamais dans le dépôt. Si elle doit rester secrète, passer par une fonction
  Vercel ; sinon (clé publique de lecture) documenter le choix.
- Endpoints utiles : `/movie/{id}?language=fr-FR`, `/find/{id}?external_source=wikidata_id`,
  `/search/movie` et `/search/person` (recherche par titre ou nom, utile pour la saisie
  du joueur), `/discover/movie` (filtres par pays, langue, popularité).

Ce n'est pas un avis juridique : si le projet prend de l'ampleur, demander une
confirmation écrite à TMDB.

### Graphe

- Graphe biparti acteurs / films, ou graphe d'acteurs dont les arêtes portent les films.
- Chemin le plus court : parcours en largeur (BFS), bidirectionnel si le graphe grossit.
- Mesures du 27 décembre 2026 (films `P31 Q11424`, pays d'origine `P495 Q142`) :

  | Sitelinks du film | Films | Sans casting | 1 à 3 acteurs | Arêtes film-acteur |
  | ----------------- | ----- | ------------ | ------------- | ------------------ |
  | >= 10             | 3 515 | 108          | 273           | 51 902             |
  | >= 20             | 1 102 | 17           | 45            | 19 922             |
  | >= 30             | 429   | 3            | 9             | 8 791              |

  Au seuil 10 : 21 553 acteurs, environ 640 Ko de JSON (identifiants seuls). Parmi les
  171 acteurs français à au moins 40 sitelinks présents dans ce graphe, une fois exclues
  les paires à 1 film, les distances se répartissent ainsi : 2 films 71 %, 3 films 25 %,
  4 films et plus 2 %, aucun chemin 1 %.
- Piste proposée (à valider) : ne pas servir le graphe au navigateur. Le script de
  génération précalcule, pour chaque paire d'acteurs du pool, la distance et un chemin
  de référence (quelques milliers de paires, quelques dizaines de Ko).

---

## Stack envisagée

Reprendre celle de `tupreferedineravecqui`, sauf raison contraire à expliquer :

- React 19, TypeScript strict (`noUncheckedIndexedAccess`), Vite, Tailwind CSS v4.
- Vitest (jsdom) et Testing Library, Playwright (Chromium, un worker) pour l'e2e.
- ESLint, Prettier, Knip, Makefile (`make start`, `make check`, `make help`...).
- Node 26 (`.nvmrc`) : `source ~/.nvm/nvm.sh && nvm use` avant toute commande Node.
- Déploiement Vercel. Si des stats du site sont utiles, même modèle que le projet frère
  (Redis partagé, clés préfixées par un préfixe propre au projet, agrégats anonymes).

---

## Conventions

- Interface en français ; code et commentaires en anglais.
- Logique pure dans `src/lib/` (zéro React, entièrement testée), scripts de génération
  dans `scripts/` avec leurs règles pures dans `scripts/lib/`.
- Commentaires : le pourquoi seulement.
- Fichiers de moins de ~300 lignes ; factoriser à la deuxième copie ; pas de code mort.
- Jamais `alert()` / `confirm()` / `prompt()`.
- Pas de trailer `Co-Authored-By` dans les commits ni les descriptions de PR.
- Jamais de tiret long (em-dash, en-dash) : `-`, deux-points ou parenthèses.
- Crédits : afficher l'auteur et la licence de chaque photo Commons, l'attribution TMDB
  si TMDB est utilisé.
- Ménager la machine : tests ciblés en itérant, `make check` en fin de tâche, jamais deux
  vérifications lourdes en même temps, aucun processus laissé en route.
- Garder ce fichier à jour dans la même tâche que le changement qu'il décrit.

---

## Première session : par où commencer

1. Trancher les règles du jeu (section ci-dessus) avec l'auteur.
2. Sonder Wikidata : une requête SPARQL sur les films français connus et leur
   distribution, pour mesurer la taille du graphe et la qualité de P161.
3. Proposer l'architecture (graphe côté navigateur ou serveur) à partir de ces mesures,
   puis initialiser le projet sur le modèle de `tupreferedineravecqui`.
