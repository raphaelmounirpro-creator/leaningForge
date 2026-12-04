# LearningForge — Security Technician Edition

Application web de formation en français pour préparer le métier de technicien en systèmes de sécurité. Le parcours commence par Ajax et couvre aussi la maintenance de systèmes Paradox et Daitem, les réseaux IP et PoE, l’électronique, la détection incendie et la réglementation belge.

**[Ouvrir LearningForge en ligne](https://learningforge-nu.vercel.app/)**

## Fonctionnalités

| Espace | Ce que tu peux faire |
| --- | --- |
| Tableau de bord | Suivre les leçons terminées, les révisions à faire et les questions consolidées. Reprendre une session interrompue. |
| Parcours | Étudier **28 leçons** dans neuf domaines, retrouver leurs sources et vérifier tes acquis après chaque leçon. |
| Compétences métier | Suivre **10 ateliers**, des bases électriques au chantier de synthèse. Cocher les critères observés et enregistrer une trace d’exercice anonymisée. |
| Matériel et procédures | Consulter **10 fiches illustrées** et **16 checklists** pour préparer un exercice et tracer les vérifications. |
| Quiz et révisions | Répondre à **84 questions** avec explications. Reprendre les erreurs dans le journal et programmer leur révision. |
| Examens blancs | Passer un examen Ajax de **12 questions** et un examen polyvalent de **18 questions** avec correction et score. |
| Simulateur | Résoudre **9 cas fictifs** de diagnostic, dont le contrôle d’accès et la vidéosurveillance. |
| Journal terrain | Créer, modifier et supprimer des retours d’expérience anonymisés. |
| Recherche et sauvegarde | Retrouver cours, matériel, checklists et sources. Exporter et restaurer la progression au format JSON. |

L’interface est adaptée aux ordinateurs, tablettes et téléphones. Elle propose un thème clair, un thème sombre et une navigation au clavier.

## Apprendre et réviser

1. Ouvre une leçon depuis le tableau de bord, réalise l’exercice proposé, puis marque la leçon comme terminée.
2. Lance le quiz de la leçon. Une erreur entraîne une révision après 10 minutes et peut être retravaillée immédiatement dans **Révisions & erreurs**.
3. Les bonnes réponses successives espacent les rappels de 1 à 60 jours. Les examens corrigent les réponses à la fin de la session.
4. Ouvre **Compétences métier** pour suivre l’ordre conseillé, faire les ateliers et enregistrer tes preuves d’exercice. L’auto-évaluation prend en compte les leçons terminées, les réponses les plus récentes, les critères pratiques et la trace enregistrée.

Les checklists et les cas sont des supports de formation indépendants destinés à l’étude et aux exercices sur banc autorisé. Les liens distinguent la documentation fabricant, les sources réglementaires et le contexte professionnel. Les illustrations du matériel sont indicatives. Pour une intervention réelle, confirme la référence de l’appareil, le périmètre du site et les consignes applicables.

## Données et sauvegardes

La progression, les résultats et le journal sont stockés dans le navigateur, avec une copie locale antérieure. Le site fonctionne sans compte. Pour changer de navigateur, passer de la version locale à Vercel ou changer d’appareil, exporte tes données et importe le fichier depuis **Sauvegarde**. Une restauration remplace les données de l’espace courant après confirmation.

Le fichier JSON est lisible en clair et peut inclure le journal et les traces d’atelier. Garde-le dans un endroit privé. Utilise des données fictives ou anonymisées. Les sauvegardes antérieures restent importables.

## Lancer le projet en local

Utilise une version de Node.js à partir de **22.18**, puis exécute depuis le dossier du dépôt.

```sh
npm ci
npm run dev
```

Ouvre [le site local](http://127.0.0.1:4173/). Pour tester la version compilée, lance `npm run build` puis `node serve.mjs`. Sous Windows, après compilation, tu peux aussi ouvrir **Lancer LearningForge.cmd**. Laisse la fenêtre de lancement ouverte durant l’utilisation. La version compilée fonctionne hors ligne. Les liens vers la documentation externe nécessitent Internet.

## Architecture et tests

Le projet utilise React, TypeScript et Vite. Les contenus pédagogiques, les règles de progression et de révision, l’enregistrement local et les écrans sont séparés dans `src/`. Le modèle et le stockage sont testés dans `tests/model.test.ts`.

```sh
npm test
npm run build
node tests/browser.mjs
```

Le dernier test utilise Playwright et axe dans Edge. Définis `LEARNINGFORGE_BROWSER` pour utiliser un autre exécutable Chromium. La configuration incluse permet aussi de déployer le projet sur Vercel avec `npm run build` et le dossier de sortie `dist`.
