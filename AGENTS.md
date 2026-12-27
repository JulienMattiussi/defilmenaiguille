# De film en aiguille

> Titre provisoire. Première version jouable : pool mensuel, choix du départ, partie,
> écran de fin. Compléter ce fichier au fur et à mesure, dans la même tâche que chaque
> changement.

Jeu web en **français** : le jeu donne deux acteurs ou actrices, et le joueur doit les
relier par une chaîne de films. Exemple : A a tourné avec B dans le film 1, B avec C dans
le film 2, donc on va de A à C en deux films. Même principe que « Six Degrees of Kevin
Bacon ». Le jeu est en français, mais ni les acteurs ni les films ne se limitent au
cinéma français.

---

## Titre

Pistes retenues, pas encore tranché :

| Titre                   | Idée                                                        |
| ----------------------- | ----------------------------------------------------------- |
| **De film en aiguille** | « De fil en aiguille » : on avance de film en film (favori) |
| **Les Joignables**      | « Intouchables » : tout acteur est joignable                |
| Six films de séparation | « Six degrés de séparation », pour les initiés              |
| Qui a tourné avec qui ? | Écho direct à « Tu préfères dîner avec qui ? »              |

Vérifier la disponibilité du nom de domaine avant de choisir.

---

## Règles du jeu

Décidé avec l'auteur (27 décembre 2026) :

- **Niveau**, choisi avant le départ (`poolFor` et `targetPool` dans `src/lib/game.ts`,
  couleurs dans `src/components/levels.ts`) :
  - _Facile_ : acteurs de 50 films et plus, et l'arrivée vient du même cinéma que le
    départ (nationalité commune, tous les pays anglophones comptant pour un seul cinéma :
    relier un Français à Hollywood restait trop dur). Si ce cinéma compte moins de 10
    personnes, l'arrivée est tirée sans restriction.
  - _Moyen_ : acteurs de 50 films et plus, de tous les cinémas.
  - _Difficile_ : acteurs de moins de 50 films. La médiane du pool est d'environ 46 films.
- **Départ** : le jeu propose 3 acteurs ou actrices du pool, le joueur en choisit un
  (acteur 1). Le jeu tire alors au hasard l'acteur 2 dans le pool : absent des 3
  proposés, et sans film en commun avec l'acteur 1 (vérifié en comparant leurs deux
  filmographies TMDB au moment du tirage). Le tirage est animé (`DrawScreen.tsx`) : le
  départ à gauche, des visages et des noms du pool qui défilent à droite puis ralentissent
  jusqu'à l'arrivée, et les deux portraits glissent à leur place dans la frise (View
  Transitions, `motion.ts`). Sans animation si le système demande moins de mouvement.
- **Pool** : célébrités de toutes nationalités, décédées comprises, sans filtre de
  nationalité, mais ayant tourné en 1980 ou après. Classées par consultations de
  fr.wikipedia sur 12 mois (voir Données).
- **Partie** : le joueur saisit des titres de films (autocomplétion TMDB, année affichée
  pour les homonymes). Le premier film doit avoir l'acteur 1 dans sa distribution ;
  chaque film suivant doit avoir au moins un acteur en commun avec le film précédent.
  Gagné quand le dernier film contient l'acteur 2.
- **Aucun refus par manque de notoriété** : tout film du catalogue TMDB est accepté s'il
  respecte la règle. La notoriété ne sert qu'à constituer le pool.
- **Film refusé** : il se pose dans la frise, se fait barrer, puis tombe dans une
  corbeille visible sous la saisie, en vignettes barrées (`Bin.tsx`), pour ne pas le
  reproposer.
- **Pas de retour en arrière** : un film peut être reproposé (il doit respecter la règle
  comme les autres), il s'ajoute à la frise. Les doublons sont mis en avant dans la frise
  ou dans le résumé de fin.
- **Affichage** : frise de progression (virtuelle, pas chronologique), de l'acteur 1 à
  l'acteur 2, avec entre deux films les acteurs qu'ils ont en commun. Maquette validée
  (thème sombre, ambre pour le départ, turquoise pour l'arrivée) :
  https://claude.ai/artifact/3pGb7X9Lysx42CG4TT3ebc
  Acteurs et films de la frise et de la corbeille renvoient à leur page TMDB, dans un
  nouvel onglet pour ne pas perdre la partie (`ExternalLink.tsx`).
  Quand la frise déborde, ses bords se floutent du côté caché (`ScrollFade.tsx`).
  Entre deux films, jusqu'à deux acteurs en commun l'un sous l'autre, puis « ... » (tous
  dans l'infobulle).
- **Victoire** : avant le décompte, les deux bouts de la frise glissent le long du fil,
  se rejoignent au centre, sautillent sous une gerbe de confettis, puis « Gagné ! »
  (`Victory.tsx`, environ 3,6 s, bouton « Voir le score » pour passer, rien si le
  système demande moins de mouvement).
- **Pas de chemin le plus court** : calculer un graphe mondial est trop coûteux (voir
  Données). Le jeu ne garantit ni n'affiche de chemin optimal.

- **Score**, le plus petit gagne (`src/lib/score.ts`) : chaque film de la frise vaut
  3 points en facile, 2 en moyen, 1 en difficile ; un doublon coûte 1 point de plus ; chaque film de
  la corbeille 3 points ; 1 ou 2 points par aide achetée (voir ci-dessous). Pas de score pour
  une partie abandonnée. L'écran de fin fait un décompte animé ligne par ligne
  (`ScoreCount.tsx`), puis propose de rejouer et de partager le score (niveau, score,
  chaîne de films). Les points s'affichent avec leur logo, une bobine (`Points.tsx`).
- **Aides payantes** (« Coups de pouce », colonne à droite de la saisie,
  `HelpPanel.tsx`), à chaque maillon (`buyHelp` dans `game.ts`, coûts `HELP_POINTS`
  dans `score.ts`), le bouton revient au maillon suivant, sauf mention contraire :
  - **Distribution du dernier film** (1 point) : masquée par défaut.
  - **Films valides** (2 points, l'aide la plus forte) : la saisie ne propose plus que
    les films de l'acteur de départ, ou de toute la distribution du dernier film de la
    frise (sauf ce film), liste visible avant toute frappe et filtrée par le texte saisi
    (`validFilms` dans `game.ts`, filmographies demandées par lots de 8). La liste
    montre les 60 films les plus connus qui correspondent, rangés par année.
  - **Films de l'arrivée** (2 points) : sa filmographie, rangée par année. Payée
    une seule fois : elle reste affichée jusqu'à la fin de la partie (`LINK_HELPS` dans
    `game.ts` liste les aides qui se rachètent à chaque maillon).

Encore ouvert :

- **Défi du jour** commun à tous (partageable) en plus des parties libres ?
- **Séries et téléfilms** : exclus (probablement) ?

---

## Données

### TMDB, source des films

Conditions lues le 27 décembre 2026 sur themoviedb.org/api-terms-of-use (version du
20 octobre 2023) et dans la FAQ développeurs :

- Gratuit si le « but premier » n'est pas de générer des revenus : pas de pub, pas
  d'abonnement. Les dons ne sont pas mentionnés : ne pas en ajouter sans demander à TMDB.
- **Attribution obligatoire** : logo TMDB officiel non modifié et la mention « This
  website uses TMDB and the TMDB APIs but is not endorsed, certified, or otherwise
  approved by TMDB ». Fait : une mention courte en pied de page, renvoyant à la page
  À propos (`#a-propos`) qui porte le logo (`public/tmdb-logo.svg`) et la phrase officielle.
- **Copie locale au plus 6 mois** : le pool généré doit être régénéré au moins tous les
  6 mois. Tout le reste (castings, filmographies, affiches) s'appelle à la volée.
- Affiches et photos : charger depuis le CDN d'images de TMDB, ne pas les copier dans le
  dépôt.
- Interdit : usage lié à l'IA (entraînement ou application basée sur l'IA), usage
  trompeur sur l'origine des données.
- TMDB peut couper la licence à tout moment : risque accepté. Garder l'accès à TMDB
  derrière une petite interface, pour pouvoir changer de source si besoin.
- Ce n'est pas un avis juridique : si le projet prend de l'ampleur, demander une
  confirmation écrite à TMDB.

**Clé d'API** : l'_API Read Access Token_ (en-tête `Authorization: Bearer ...`) est dans
`.env.local` (`TMDB_READ_TOKEN`), exclu de git. Jamais dans le dépôt. Il est aussi dans
les variables d'environnement Vercel et dans les secrets GitHub (pour le pool).

**Le navigateur ne voit jamais le jeton** : il appelle la fonction Vercel `api/tmdb.ts`
(`?search=`, `?movie=`, `?person=`), qui relaie vers TMDB et ne renvoie que les formes du
jeu (`src/lib/types.ts`). Toute la connaissance de TMDB tient dans `server/tmdb.ts` :
changer de source, c'est réécrire ce fichier. Le CDN Vercel garde les réponses (1 jour
pour la recherche, 7 jours pour castings et filmographies). En dev, `server/devApi.ts`
sert `api/*.ts` depuis Vite et lit `.env.local`.

**Endpoints** (tous avec `language=fr-FR`) :

| Endpoint                     | Usage                                            |
| ---------------------------- | ------------------------------------------------ |
| `/person/{id}/movie_credits` | Filmographie : vérifier l'absence de film commun |
| `/search/movie`              | Autocomplétion des titres saisis                 |
| `/movie/{id}/credits`        | Casting : valider chaque maillon                 |

### Pool d'acteurs

Régénéré **chaque mois**, de façon automatique et reproductible (tâche planifiée
GitHub Actions qui commite le JSON du pool ; Vercel redéploie). Pipeline :

1. **Wikidata** : candidats = personnes `P106 Q33999` (acteur) avec un article sur
   fr.wikipedia, un id TMDB (`P4985`) et au moins 25 sitelinks. Requête découpée par
   tranches de sitelinks (`[100,∞)`, `[50,100)`, `[35,50)`, `[25,35)`) : une requête
   unique fait expirer le serveur. Environ 9 000 candidats (27 décembre 2026).
2. **TMDB** : filmographie de chaque candidat. Garder `known_for_department` = Acting,
   écarter les personnes que TMDB marque `adult` (pornographie seulement : le cinéma
   explicite, Nymphomaniac ou La Vie d'Adèle, n'est jamais marqué), et exiger au moins 15
   films avec un vrai rôle (à 10, chanteurs et stars de séries remplissaient le pool) : le métier « acteur » de Wikidata attrape des
   politiques, des chanteurs et des écrivains (Trump, Rihanna, Molière...), et TMDB les
   crédite de dizaines d'apparitions. Ne comptent pas : rôle vide, « Self » et ses
   équivalents dans d'autres langues, rôle au nom de la personne, images d'archives,
   documentaires et films musicaux (`countFilms` dans `scripts/lib/rules.ts`).
   Enfin, le dernier vrai rôle doit dater de 1980 ou après (`lastFilmYear`) : relier deux
   époques trop éloignées passe par des films que personne ne connaît. Cela écarte les
   morts d'avant 1980 (Chaplin, Gabin, Bogart) et les retraités précoces (Greta Garbo).
3. **Consultations fr.wikipedia** (API Wikimedia pageviews, par article et par mois) :
   classement sur 12 mois glissants, qui mesure la notoriété auprès d'un public
   francophone sans effet de saison. Les mois passés ne changent plus : les garder en
   cache dans le dépôt, et ne récupérer chaque mois que le mois écoulé.
   **Appels un par un (environ 3 par seconde), User-Agent avec l'URL du dépôt comme
   contact** : en parallèle ou avec un User-Agent générique, Wikimedia répond 429.
   Cache : `data/pageviews.json` (commité), mois hors fenêtre purgés.
4. **Pool** : les 2 000 premiers, écrits dans `public/pool.json` (`tmdbId`, `name`,
   `profilePath`, et pour les cartes de départ : `gender`, `birthday`, `deathday` de TMDB,
   `films` = `countFilms`, `countries` = citoyennetés Wikidata `P27` en français avec
   leur code ISO `P297` pour le drapeau, États historiques seulement à défaut, par lots
   de 300). Drapeaux : SVG du paquet `flag-icons`, servis par le site (`src/lib/flags.ts`). L'âge se calcule dans le navigateur.
   Si Wikimedia refuse, classer par sitelinks pour ce mois-là plutôt que d'échouer
   (`rankedBy` le dit).

Tâche planifiée : `.github/workflows/pool.yml`, le 3 de chaque mois (et à la demande).
Elle a besoin du secret de dépôt `TMDB_READ_TOKEN`. En local : `make pool` (lit
`.env.local`), `--sample N` pour un essai rapide, `--fresh` pour ignorer le cache
Wikidata. Les réponses Wikidata et TMDB sont en cache dans `scripts/.cache/` (ignoré par
git) pour reprendre un run interrompu.

Le classement `/person/popular` de TMDB a été écarté : popularité du jour (effet de
saison, inconnus du moment), quasiment aucun classique ni acteur français.

### Sources écartées

| Source                      | Pourquoi                                                                                                                                                                          |
| --------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Wikidata (graphe des films) | Castings corrects pour les films français connus, mais un graphe mondial fait expirer les requêtes SPARQL (sonde du 27 décembre 2026). Wikidata ne sert qu'aux candidats du pool. |
| IMDb                        | Datasets réservés à l'usage personnel, republication interdite                                                                                                                    |
| AlloCiné                    | Pas d'API publique                                                                                                                                                                |

Piste pour plus tard : un « chemin proposé par le jeu » calculé en ne passant que par
les acteurs du pool (une filmographie par acteur, une fois par génération). Ce ne serait
qu'un majorant, pas le plus court chemin.

---

## Stack

- React 19, TypeScript strict (`noUncheckedIndexedAccess`), Vite, Tailwind CSS v4
  (couleurs de la maquette dans `src/index.css`). Port de dev : 1555.
- Vitest (jsdom) et Testing Library : `tests/unit/` pour la logique pure,
  `tests/component/` pour les écrans. Playwright (Chromium, un worker) reste à ajouter.
- ESLint, Prettier, Knip, Makefile (`make help` liste tout ; `make check` = build, lint,
  types, knip, format, tests).
- Node 26 (`.nvmrc`, ignoré par le `.gitignore` global de l'auteur, et `engines` dans
  `package.json`) : `source ~/.nvm/nvm.sh && nvm use` avant toute commande Node. La tâche
  GitHub fixe `node-version: 26` elle-même.
- Déploiement Vercel. Si des stats du site sont utiles : agrégats anonymes uniquement.

## Arborescence

```
scripts/build-pool.ts     génération mensuelle de public/pool.json
scripts/lib/rules.ts      règles pures du pool (testées)
scripts/lib/http.ts       fetch avec relances et User-Agent identifié (commun)
scripts/lib/wikidata.ts   SPARQL avec cache disque
scripts/lib/tmdb.ts       personne + filmographie TMDB, cache par mois
scripts/lib/pageviews.ts  consultations mensuelles fr.wikipedia
data/pageviews.json       cache commité des consultations (12 mois glissants)
public/pool.json          pool d'acteurs servi au jeu
scripts/og.html           source de l'image de partage public/og.png (capture 1200 × 630)
api/tmdb.ts               fonction Vercel : relais TMDB, jeton côté serveur
server/tmdb.ts            requêtes TMDB et mise en forme des réponses (testé)
server/devApi.ts          sert api/*.ts sous Vite en dev
src/lib/types.ts          formes du jeu (Person, Film, FilmCast, PersonFilms)
src/lib/game.ts           règles de la partie : niveaux, tirage, validation, doublons (testé)
src/lib/score.ts          points de la partie (testé)
src/lib/share.ts          texte partagé : niveau, score, chaîne (testé)
src/lib/flags.ts          drapeaux flag-icons servis en fichiers
src/lib/format.ts         tournures françaises : élision, pluriels, durées (testé)
src/lib/api.ts            appels du navigateur (/api/tmdb, /pool.json, images TMDB)
src/App.tsx               enchaînement : accueil, niveau, départ, partie, fin ; #regles, #a-propos
src/components/           écrans (Home, Mode, Choose, Draw, Game, End, Rules, Pages) et briques
                          (Timeline, Poster, Bin, ScoreCount, FilmSearch...),
                          motion.ts (mouvement réduit, transitions entre écrans)
tests/unit/               tests de la logique pure
tests/component/          tests des écrans (Testing Library, api simulée)
```

---

## Conventions

- Interface en français ; code et commentaires en anglais.
- Logique pure dans `src/lib/` (zéro React, entièrement testée), scripts de génération
  dans `scripts/` avec leurs règles pures dans `scripts/lib/`.
- Commentaires : le pourquoi seulement.
- Fichiers de moins de ~300 lignes ; factoriser à la deuxième copie ; pas de code mort.
- Jamais `alert()` / `confirm()` / `prompt()`.
- Mobile : les ajustements passent par des variantes sous `sm` / `md` (`max-sm:`, `md:`), sans
  changer le rendu bureau. Sur téléphone, l'en-tête tient sur une ligne (en partie, le logo seul
  à côté du niveau), la chaîne d'exemple et le tirage s'affichent de haut en bas.
- Pas de trailer `Co-Authored-By` dans les commits ni les descriptions de PR.
- Jamais de tiret long (em-dash, en-dash) : `-`, deux-points ou parenthèses.
- Crédits : attribution TMDB en pied de page et page À propos (voir Données).
- Ménager la machine : tests ciblés en itérant, `make check` en fin de tâche, jamais deux
  vérifications lourdes en même temps, aucun processus laissé en route.
- Garder ce fichier à jour dans la même tâche que le changement qu'il décrit.

---

## Prochaines étapes

1. Vérifier la première génération complète du pool (lancée le 27 décembre 2026).
2. Jouer quelques parties en vrai et ajuster (ordre des suggestions, textes).
3. Ajouter Playwright pour un parcours de bout en bout.
4. Trancher les points ouverts des règles : score, défi du jour, séries.
