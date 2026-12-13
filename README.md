# Anima

Corps, Souffle, Mouvement, Équilibre

Anima V0.2 reprend les huit premières planches de sept minutes et conserve **Réveil en douceur**. Pour chaque planche, le mode Découverte alterne 20 secondes de mouvement et 40 secondes de récupération. Le mode Tonique utilise 40 secondes de mouvement et 20 secondes de récupération.

L’atlas reprend les 80 mouvements de référence en huit familles et les complète par des variantes et des mouvements doux. Les 40 mouvements utilisés dans les huit planches disposent d’une illustration en deux temps. Les autres fiches du référentiel donnent les consignes écrites, les zones sollicitées, la respiration, les erreurs courantes et les variantes.

## Lancer sur ordinateur

Depuis le dossier du projet, démarre un serveur HTTP local et ouvre http://localhost:8000.

```bash
python3 -m http.server 8000
```

Le projet utilise HTML, CSS et JavaScript natifs. Il fonctionne sans compilation, compte, dépendance distante ou serveur applicatif. Le minuteur met la séance en pause lorsque la page passe en arrière-plan et conserve la position tant que la page reste ouverte.

## Publier sur GitHub Pages

Place les fichiers du projet à la racine d’un dépôt GitHub dédié, sur la branche `main`. Dans le dépôt, ouvre **Settings → Pages**, choisis **Deploy from a branch**, puis **main → /(root)** et enregistre. Le fichier `.nojekyll` indique que les fichiers statiques peuvent être servis tels quels. L’adresse de publication s’affiche dans **Settings → Pages** une fois le déploiement terminé. Le site GitHub Pages est public. Les seules images incluses sont les illustrations et icônes de l’application.

Une fois la page publiée, ouvre son adresse dans Safari sur l’iPhone. Dans le menu Partager, choisis **Sur l’écran d’accueil**, puis **Ouvrir comme app web** si l’option apparaît. Ouvre l’app une première fois avec une connexion pour mettre les écrans et illustrations en cache. Les usages courants fonctionnent ensuite hors ligne.

Une fois Anima ouverte, le bouton **Mettre à jour** vérifie la version disponible sur GitHub Pages et charge la nouvelle version. Le bouton reste accessible à l’accueil et pendant la navigation. La séance peut se dérouler sans rechargement imposé.

[Documentation GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) · [Guide Safari sur iPhone](https://support.apple.com/fr-fr/guide/iphone/iph42ab2f3a7/ios)

## Référentiel

`data/catalogue.mjs` contient les disciplines et les fiches de la séance douce. `data/atlas.mjs` réunit les 80 fiches de référence, les variantes, les familles et les six dimensions. `data/programme.mjs` décrit les huit planches et calcule les phases de mouvement et de récupération. Les identifiants sont stables et indépendants des intitulés affichés.

| Entité | Structure |
| --- | --- |
| Discipline | Code et libellé parmi respiration, mobilité, yoga, Qi Gong, tai-chi, Pilates et callisthénie |
| Mouvement | Identifiant, nom, discipline, zones, niveau, position, matériel, latéralité, visuel avec description, résumé, consigne courte et étapes |
| Séance | Identifiant, nom, résumé, position, matériel et liste d’étapes ordonnée |
| Étape | Identifiant de mouvement, durée en secondes et éventuel instant de changement de côté |

Une fiche peut apparaître dans plusieurs séances. Les temps détaillés habitent les étapes et la durée totale se calcule automatiquement. L’illustration d’une posture latérale est reflétée à mi-étape quand la fiche prévoit une consigne pour le deuxième côté.

Pour ajouter une fiche, prépare l’image WebP et sa description, crée un identifiant unique dans le catalogue et ajoute l’image à la liste hors ligne du service worker. Donne le même numéro à la version indiquée dans `index.html` et dans `sw.js` à chaque publication qui change les fichiers. Lorsque le référentiel s’étoffera, la liste du cache pourra être générée depuis le catalogue et seules les illustrations des séances disponibles hors ligne seront préchargées.

## Les sept minutes

| Étape | Durée |
| --- | ---: |
| Souffle debout | 1 min |
| Cercles d’épaules | 55 s |
| Ouverture du buste | 55 s |
| Inclinaison latérale | 1 min, avec changement de côté à mi-temps |
| Soulever le ciel | 1 min 15 s |
| D’un appui à l’autre | 1 min 05 s |
| Ancrage debout | 50 s |

## Suite du projet

| Version | Objectif |
| --- | --- |
| V0.1 | Essayer la séance sur iPhone, vérifier la lisibilité et ajuster les consignes en pratiquant |
| V0.2 | Reprendre les huit premières planches, ouvrir l’atlas de 80 références et essayer les deux rythmes |
| V0.3 | Organiser les séances en parcours guidés et essayer un suivi local simple |
| Au-delà | Structurer l’édition de plusieurs centaines de fiches et gérer les médias hors ligne par séance ou parcours |

## Vérifications

```bash
node --test
```

Les tests contrôlent la cohérence du catalogue et du cache, les 420 secondes de la séance et le comportement du minuteur. Les croquis des exercices et la couverture ont été conçus à partir de la dernière direction graphique Anima avec le même guide masculin aux tempes grisonnantes, en lin et olive, dans une pièce éclairée naturellement.
