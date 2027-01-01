# Portfolio de Tsiry Andriamahafaly

Site statique en français présentant six projets filtrables, les compétences en développement full-stack, data et IA, le parcours professionnel et les coordonnées de Tsiry.

## Lancement local

Depuis la racine du dépôt, exécuter `python3 -m http.server 8000` puis ouvrir http://localhost:8000.

Aucune compilation ni dépendance externe au chargement. Pour le déploiement, servir les fichiers à la racine en conservant le dossier `fonts/`.

- `index.html` contient les textes, les liens et les fiches de projets.
- `style.css` gère la mise en page et les adaptations mobiles.
- `main.js` gère le menu, les filtres de projets, les illustrations SVG et le nœud animé sur Canvas. L’animation respecte la préférence de réduction des mouvements.
- `mark.svg` contient le monogramme TA.
- La police variable Manrope provient de Fontsource. Sa licence OFL est disponible dans `fonts/LICENSE`.
