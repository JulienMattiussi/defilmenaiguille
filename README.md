# De film en aiguille

Jeu web en français : relier deux acteurs par une chaîne de films en commun.

Le jeu propose trois acteurs ou actrices célèbres. Le joueur en choisit un, puis le jeu lui
en désigne un second, avec qui il n'a jamais tourné. Le joueur doit alors les relier en
proposant des titres de films : le premier film doit compter le premier acteur dans sa
distribution, chaque film suivant doit partager au moins un acteur avec le précédent, et
la partie est gagnée quand un film contient le second acteur. La chaîne se construit sous
forme de frise, avec les acteurs communs affichés entre chaque film.

## Développement

Node 26 (`.nvmrc`). `make help` liste les commandes ; `make start` lance le site en local
(http://localhost:1555), `make check` lance toutes les vérifications.

Le pool d'acteurs (`public/pool.json`) est régénéré chaque mois par une tâche GitHub
Actions (`make pool` en local, avec `TMDB_READ_TOKEN` dans `.env.local`).

## Données

Films et acteurs : [TMDB](https://www.themoviedb.org/). This website uses TMDB and the TMDB
APIs but is not endorsed, certified, or otherwise approved by TMDB. Notoriété : Wikidata
et les statistiques de consultation de Wikipédia.

## Licence

MIT
