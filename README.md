<p align="center">
  <a href="https://defilmenaiguille.yavadeus.dev">
    <img src="public/og.png" alt="De film en aiguille : d'Omar Sy à Jean Dujardin, par Intouchables et Les Petits Mouchoirs" width="840">
  </a>
</p>

<p align="center">
  <strong><a href="https://defilmenaiguille.yavadeus.dev">Jouer sur defilmenaiguille.yavadeus.dev</a></strong>
</p>

<p align="center">
  Un jeu web en français, avec tout le cinéma du monde,<br>
  de Louis de Funès à Timothée Chalamet.
</p>

---

## Le principe

Le jeu te donne deux acteurs ou actrices qui n'ont **jamais tourné ensemble**. À toi de
les relier par une chaîne de films :

1. Choisis ton point de départ parmi trois têtes d'affiche.
2. Le jeu tire au sort la personne à rejoindre (le tirage est animé, façon machine à sous).
3. Propose un film où joue ton acteur de départ.
4. Chaque film suivant doit avoir **au moins un acteur en commun** avec le précédent.
5. Tu gagnes dès qu'un film contient la personne à rejoindre.

```
Omar Sy ── Intouchables ── François Cluzet ── Les Petits Mouchoirs ── Jean Dujardin
```

La chaîne se construit en frise, avec entre deux films les acteurs qui les relient. Un
film refusé se fait barrer, puis tombe dans la corbeille. À la victoire, les deux bouts
de la frise se rejoignent sous les confettis, avant le décompte des points.

## Trois niveaux

| Niveau        | Qui est tiré                                                                                             | Points par film |
| ------------- | -------------------------------------------------------------------------------------------------------- | :-------------: |
| **Facile**    | Acteurs de 50 films et plus, l'arrivée vient du même cinéma (Hollywood avec Hollywood, Paris avec Paris) |        3        |
| **Moyen**     | Acteurs de 50 films et plus, tous cinémas confondus                                                      |        2        |
| **Difficile** | Acteurs de moins de 50 films : peu de partenaires, il faut ruser                                         |        1        |

## Le score

Le plus petit score gagne.

| Ce qui coûte                            |         Points         |
| --------------------------------------- | :--------------------: |
| Chaque film de la frise                 | 1 à 3, selon le niveau |
| Un film déjà joué (doublon)             |           +1           |
| Un film refusé, qui part à la corbeille |           3            |

Coincé ? La colonne **Coups de pouce** vend de l'aide :

| Coup de pouce                                          | Points | Valable         |
| ------------------------------------------------------ | :----: | --------------- |
| Voir la distribution du dernier film                   |   1    | pour ce maillon |
| Ne proposer que les films valides, avant même de taper |   2    | pour ce maillon |
| Voir les films de la personne à rejoindre              |   2    | toute la partie |

Le score se partage en un clic : niveau, points et chaîne de films.

## D'où viennent les acteurs

Le jeu ne tire que parmi les **2 000 personnalités** les plus consultées sur Wikipédia en
français, régénérées chaque mois par une tâche GitHub Actions :

```mermaid
flowchart LR
  A[Wikidata<br>9 000 acteurs avec un id TMDB] --> B[TMDB<br>vrais rôles au cinéma]
  B --> C[Wikipédia<br>consultations sur 12 mois]
  C --> D[public/pool.json<br>2 000 acteurs]
```

- **Wikidata** fournit les candidats : métier d'acteur, article en français, identifiant
  TMDB, nationalités.
- **TMDB** écarte ceux qui ne sont pas vraiment acteurs de cinéma : il faut au moins 15
  vrais rôles (ni « lui-même », ni images d'archives, ni documentaires), dont un en 1980
  ou après, pour que les époques restent reliables.
- **Wikipédia** classe le reste par consultations sur douze mois glissants, ce qui mesure
  la notoriété auprès d'un public francophone, sans effet de saison.

Pendant la partie, en revanche, **tout film du catalogue TMDB est accepté**, même le plus
confidentiel, du moment qu'il respecte la règle.

## Sous le capot

- **React 19**, TypeScript strict, Vite et Tailwind CSS v4.
- Une **fonction Vercel** (`api/tmdb.ts`) relaie TMDB : le jeton ne quitte jamais le
  serveur, et le CDN garde les réponses en cache.
- Les règles du jeu sont de la logique pure, sans React, entièrement testée (`src/lib/`).
- Les animations (tirage, refus, victoire, décompte) respectent le réglage « réduire les
  animations » du système.

```
api/          fonction Vercel, relais vers TMDB
server/       requêtes TMDB et mise en forme des réponses
src/lib/      règles du jeu, score, partage (logique pure)
src/components/  écrans et briques d'interface
scripts/      génération mensuelle du pool d'acteurs
```

## Développer

Il faut Node 26 (`.nvmrc`) et une clé d'API TMDB (le jeton « API Read Access Token »)
dans `.env.local` :

```sh
echo "TMDB_READ_TOKEN=..." > .env.local
make install
make start        # http://localhost:1555
```

| Commande     | Rôle                                                                     |
| ------------ | ------------------------------------------------------------------------ |
| `make check` | Build, lint, types, code mort, formatage et tests                        |
| `make test`  | Tests unitaires et d'écrans (Vitest, Testing Library)                    |
| `make pool`  | Régénère le pool d'acteurs (`npm run pool -- --sample 50` pour un essai) |
| `make help`  | Toutes les commandes                                                     |

L'image de partage (`public/og.png`) se refait depuis `scripts/og.html`, en capture
d'écran à 1200 × 630.

## Données et crédits

<a href="https://www.themoviedb.org/"><img src="public/tmdb-logo.svg" alt="TMDB" height="18"></a>

Films, distributions, affiches et photos :
[The Movie Database (TMDB)](https://www.themoviedb.org/). This website uses TMDB and the
TMDB APIs but is not endorsed, certified, or otherwise approved by TMDB.

Notoriété et nationalités : [Wikidata](https://www.wikidata.org/) et les statistiques de
consultation de [Wikipédia](https://fr.wikipedia.org/).

## Licence

[MIT](LICENSE). Made with ❤️ by [YavaDeus](https://github.com/JulienMattiussi).
