import type { Lesson } from './catalog.ts';

type QuizRow = [prompt:string, choices:[string,string,string], answer:number, explanation:string];
type ProfessionalLesson = Lesson & {quiz:[QuizRow, QuizRow, QuizRow]};

export const professionalLessons: ProfessionalLesson[] = [
  {
    id:'site-plans',track:'electronics',title:'Lire un plan et préparer le chantier',minutes:18,
    intro:'Passer du cahier des charges à un plan de contrôle avant l’intervention.',
    sections:[
      ['Partir du dossier','Le plan situe les équipements. Le schéma indique les liaisons et les alimentations. Le cahier des charges décrit le résultat attendu. Compare leurs indices de révision, puis identifie les écarts à faire valider.'],
      ['Préparer le repérage','Associe chaque équipement à un identifiant, une liaison, une alimentation et une fonction. Un tableau de correspondance permet de vérifier les observations des deux côtés et de mettre à jour le dossier après chantier.'],
      ['Préparer l’intervention','Identifie le responsable, le périmètre, le matériel et les risques. Les exercices se font sur maquette en très basse tension. Une anomalie touchant le secteur ou un circuit dont l’état est incertain est transmise à la personne habilitée.'],
    ],
    practice:'Sur un schéma fictif avec une centrale C1 et deux détecteurs D1 et D2, D2 apparaît au plan mais manque au schéma. Dresse le tableau des deux détecteurs et rédige une demande de confirmation avant réception.',
    refs:['sfmq','rgie'],
    quiz:[
      ['Où lire le résultat contractuel attendu ?', ['Dans le cahier des charges','Sur l’emballage','Dans la liste des outils'],0,'Le cahier des charges définit le résultat à vérifier.'],
      ['Que faire si D2 figure sur un seul document ?', ['Supprimer D2','Consigner l’écart et vérifier les révisions','Valider le dossier'],1,'Un écart documentaire doit être clarifié et tracé.'],
      ['Qui traite une anomalie dont le circuit secteur est incertain ?', ['Le premier occupant','L’apprenant seul','La personne habilitée désignée'],2,'L’habilitation, l’état électrique et le périmètre déterminent qui intervient.'],
    ],
  },
  {
    id:'site-power',track:'electronics',title:'Câblage et alimentation de secours',minutes:18,
    intro:'Comparer repérage, puissance disponible et documentation avant la recette.',
    sections:[
      ['Comparer plan et câbles','Sur une maquette, reporte les identifiants aux extrémités, puis compare au plan et à la notice. Une preuve de continuité se relève sur un circuit hors tension selon les instructions du multimètre.'],
      ['Dimensionner sur papier','Un banc fictif comporte trois charges de 0,15 A et une charge de 0,35 A sous 12 V. Elles demandent 0,80 A au total à ce point de fonctionnement. Vérifie aussi les valeurs maximales documentées et les conditions du matériel.'],
      ['Comprendre la réserve','Une capacité en Ah divisée par un courant en A donne une durée théorique. Ainsi 7 Ah / 0,8 A donne 8,75 h dans un modèle idéal. La température, le vieillissement et les seuils de la centrale influencent la durée exploitable.'],
    ],
    practice:'Pour le banc fictif, calcule la marge brute d’une alimentation de 1 A. Indique les données manquantes avant de conclure sur l’autonomie réelle. Vérifie tes calculs avec le quiz.',
    refs:['sfmq','rgie'],
    quiz:[
      ['Quelle est la marge brute à 0,80 A sur une alimentation de 1 A ?', ['1,80 A','0,20 A','0,80 A'],1,'La différence arithmétique vaut 1 − 0,80 = 0,20 A.'],
      ['Comment interpréter 7 Ah / 0,8 A ?', ['Une durée garantie','Une mesure directe de tension','Une estimation idéale de 8,75 h'],2,'Le calcul ne tient pas compte des conditions réelles d’utilisation.'],
      ['Dans quel état contrôler la continuité d’un câble ?', ['Hors tension suivant la notice','En mode courant sous tension','Dans n’importe quel état'],0,'L’ohmmètre doit être utilisé selon sa notice sur un circuit hors tension.'],
    ],
  },
  {
    id:'intrusion-install',track:'ajax',title:'Préparer la pose et le repérage intrusion',minutes:22,
    intro:'Passer d’un plan de couverture à un montage repéré et vérifiable sur banc.',
    sections:[
      ['Vérifier la couverture prévue','Sur le plan fictif, associe une fonction à chaque emplacement : ouverture d’une porte, mouvement dans une zone ou signalisation. Vérifie environnement, matériel compatible et implantation selon la notice exacte.'],
      ['Contrôler le montage de formation','Privilégie une maquette hors secteur. Pour l’équipement filaire, suis le schéma fournisseur et le repérage de la maquette. Pour la radio, utilise les outils de test constructeur et compare l’emplacement proposé au point de pose simulé.'],
      ['Préparer la réception','Relève référence, localisation, résultat d’essai, risque résiduel et correction à valider. Toute modification du plan est reportée dans le dossier avant réception.'],
    ],
    practice:'Sur un plan fictif, relie une entrée, une zone de passage et un local de stockage aux fonctions attendues. Pour chaque point, indique la notice à consulter, le repère et un critère d’essai.',
    refs:['sfmq','ajax','door','motion'],
    quiz:[
      ['Que faut-il associer à chaque emplacement avant la pose ?', ['Un prix seul','Une fonction et un critère d’essai','Une couleur'],1,'La fonction et le critère rendent la couverture vérifiable.'],
      ['Où vérifier la compatibilité et le montage ?', ['Dans la notice du modèle exact','Sur un schéma d’une autre marque','Dans le journal client'],0,'Une notice adaptée décrit le produit et les conditions du montage.'],
      ['Comment traiter un changement de plan ?', ['Effacer l’ancienne observation','Le laisser implicite','Le reporter au dossier avant réception'],2,'Le dossier de réception doit refléter l’implantation validée.'],
    ],
  },
  {
    id:'intrusion-commission',track:'ajax',title:'Réceptionner une installation intrusion',minutes:21,
    intro:'Préparer et dérouler un procès-verbal de recette sur banc.',
    sections:[
      ['Construire une matrice d’essais','Pour chaque zone, associe identifiant, observation attendue, destination autorisée et résultat. Ajoute les essais d’alimentation et les réserves prévues au cahier des charges. Coordonne les essais réels avec le responsable et, selon le dossier, la télésurveillance.'],
      ['Vérifier de bout en bout','Sur la maquette, observe séparément l’entrée détecteur, le journal de la centrale et le résultat au destinataire de test. Un essai ne vaut que pour la fonction et les conditions qui ont été observées.'],
      ['Restituer et transmettre','Relève l’état final et les essais échoués. Présente au client les états usuels, les destinataires des notifications et les contacts d’assistance. Fais-lui refaire une manipulation de démonstration et complète le rapport.'],
    ],
    practice:'Rédige un PV pour un banc avec D1 ouverture conforme, D2 mouvement conforme au hub mais sans notification attendue. Fais apparaître l’écart, la réserve et le prochain contrôle.',
    refs:['sfmq','ajax','hub'],
    quiz:[
      ['Que prouve un événement visible au hub ?', ['La centrale a reçu l’événement','Tous les destinataires l’ont reçu','La recette entière est réussie'],0,'La transmission vers le destinataire exige sa propre preuve.'],
      ['Comment consigner D2 dans le PV ?', ['Supprimer le test','Déclarer la recette complète','Tracer la réception centrale et la notification manquante'],2,'La séparation des étapes rend la réserve vérifiable.'],
      ['Comment vérifier qu’un utilisateur a compris ?', ['Faire signer avant la démonstration','Lui faire expliquer ou reproduire une manipulation','Lui donner uniquement le numéro de série'],1,'La reformulation ou une démonstration confirme la compréhension.'],
    ],
  },
  {
    id:'intrusion-service',track:'heritage',title:'Entretenir et diagnostiquer un parc intrusion',minutes:23,
    intro:'Utiliser des observations datées et la documentation du modèle pour isoler un défaut.',
    sections:[
      ['Faire l’état des lieux','Sur la fiche d’intervention, note le symptôme, le moment, les fonctions touchées, la centrale et la révision. Retrouve la notice exacte du matériel Paradox ou Daitem et les essais prévus au dossier.'],
      ['Comparer et décider','Compare l’alimentation attendue, les événements de la centrale et les retours du destinataire. Sur banc, choisis une seule hypothèse à vérifier et relève le résultat. Prépare tout remplacement à partir des compatibilités constructeur.'],
      ['Clore après vérification','Rejoue le scénario du défaut et les fonctions concernées. Trace l’état des batteries et les vérifications de communication selon la notice. Indique ce qui fonctionne, la preuve et les réserves restantes.'],
    ],
    practice:'Un détecteur fictif est signalé en défaut par intermittence et les autres restent disponibles. Propose deux hypothèses, une observation qui aide à les départager et un essai à rejouer après correction supervisée.',
    refs:['sfmq','paradox','notices','besafe'],
    quiz:[
      ['Quel document retenir pour une pièce Paradox ?', ['Une notice générique d’une autre marque','La notice correspondant au modèle et à la révision','La photo d’un matériel similaire'],1,'La compatibilité se vérifie avec les références exactes.'],
      ['Quel résultat clôt le diagnostic ?', ['Une hypothèse plausible','La disparition momentanée du message','Un recontrôle documenté du défaut et des fonctions touchées'],2,'Le résultat doit être observé et transmissible.'],
      ['Quelle méthode donne un résultat interprétable ?', ['Faire un changement à la fois sur le banc','Changer toutes les pièces','Se fier au dernier appel reçu'],0,'Une variable unique réduit l’ambiguïté sur la cause.'],
    ],
  },
  {
    id:'fire-panel',track:'fire',title:'Lire une installation incendie centralisée',minutes:20,
    intro:'Identifier les éléments du système et distinguer alarme, défaut et état normal.',
    sections:[
      ['Repérer les éléments','Une centrale supervise des détecteurs et des déclencheurs manuels et commande les sorties définies au dossier. Un système conventionnel renseigne par zone. Selon le matériel, un système adressable permet d’identifier un point individuellement.'],
      ['Lire les événements','Une alarme est liée à une détection ou à un déclenchement. Un défaut renseigne une anomalie à qualifier. Compare l’emplacement, l’identifiant, l’heure et le libellé aux plans et à la notice.'],
      ['Préparer les preuves','Associe chaque point d’essai aux événements et sorties attendus. Les essais de bâtiment réel nécessitent l’organisation définie par le responsable du site. L’exercice utilise une centrale de démonstration et des résultats fictifs.'],
    ],
    practice:'Sur une maquette où P12 doit indiquer une alarme au niveau 1 et commander la sortie S1, écris les preuves que tu dois retrouver au journal et au relevé des sorties.',
    refs:['sfmq','bosch'],
    quiz:[
      ['Quel avantage offre en principe un point adressable ?', ['Une localisation individuelle','Une autonomie garantie','Une absence de documentation'],0,'Une adresse permet de rattacher un événement à un point identifié.'],
      ['Quel relevé aide à traiter un défaut ?', ['La couleur de la centrale','Le numéro du local seul','L’identifiant, l’heure et le libellé exact'],2,'Ces données relient l’événement au plan et à la notice.'],
      ['Que prouve le journal seul ?', ['Que toutes les sorties ont répondu','Les événements qu’il a enregistrés','La conformité du site entier'],1,'Le fonctionnement des sorties se vérifie séparément.'],
    ],
  },
  {
    id:'fire-receipt',track:'fire',title:'Vérifier les scénarios incendie',minutes:21,
    intro:'Comparer les résultats d’une maquette à la matrice causes-effets.',
    sections:[
      ['Lire la matrice','La matrice causes-effets associe chaque événement aux actions prévues par le dossier. Pour chaque ligne d’essai, prépare la cause simulée, l’emplacement, l’état attendu et la preuve à recueillir.'],
      ['Faire apparaître les écarts','Sépare l’observation sur la centrale de celle des sorties. Un point présenté au bon endroit et une sortie non observée constituent deux faits distincts. Note ce qui reste à confirmer et la personne chargée du suivi.'],
      ['Valider l’état final','La fiche d’essai inclut les états initiaux et finaux, les réserves et les suites. Sur site réel, l’organisation et la remise en état relèvent des responsables habilités et des consignes du dossier.'],
    ],
    practice:'Pour P12, la centrale indique la bonne alarme mais S1 reste absente du relevé. Rédige une ligne de PV avec attendu, constat, réserve et vérification suivante.',
    refs:['sfmq','bosch'],
    quiz:[
      ['Quelle pièce associe une cause aux sorties attendues ?', ['La matrice causes-effets','Le registre des visiteurs','Le devis seul'],0,'La matrice fournit les effets attendus pour chaque cause.'],
      ['Comment qualifier S1 sans preuve observable ?', ['Réussie automatiquement','Réserve à vérifier et à tracer','Toujours défectueuse'],1,'La réserve décrit l’écart sans inventer sa cause.'],
      ['Que relever en fin d’essai ?', ['Uniquement le temps passé','Le nom du formateur seulement','L’état final et les réserves'],2,'La traçabilité inclut la restitution dans l’état attendu.'],
    ],
  },
  {
    id:'access-basics',track:'access',title:'Vérifier une porte et les droits des badges',minutes:22,
    intro:'Relier les droits d’un groupe, les plages horaires et les résultats attendus.',
    sections:[
      ['Lire la chaîne fonctionnelle','Sur une maquette, distingue badge, lecteur, contrôleur, commande de porte et état remonté. Le journal du contrôleur et la réaction observée sur la porte apportent des preuves complémentaires.'],
      ['Construire une matrice','Une règle associe un groupe, une porte et une plage horaire. Prévois des essais accordés et refusés pour démontrer que les droits sont appliqués au bon moment. Utilise des badges fictifs et documente les droits minimaux utiles.'],
      ['Recetter et transmettre','Documente les résultats, les badges d’essai et les réserves. Les fonctions liées à l’évacuation dépendent du dossier et doivent être validées par les responsables compétents.'],
    ],
    practice:'Employés autorisés de 08 h à 18 h, visiteurs sans accès à la réserve. Prédis les résultats de trois essais à 10 h, 19 h et pour un badge visiteur. Compare le journal à la réaction observée sur maquette.',
    refs:['sfmq','access'],
    quiz:[
      ['Quel triplet décrit un droit sur la maquette ?', ['Groupe, porte, horaire','Nom, couleur, prix','Caméra, codec, disque'],0,'Le droit dépend du groupe, de la zone ou porte et de sa validité horaire.'],
      ['Quel résultat attendre à 19 h pour un salarié autorisé jusqu’à 18 h ?', ['Droit étendu automatiquement','Donnée inutilisable','Refus selon la règle définie'],2,'L’essai hors plage démontre que l’horaire est effectivement appliqué.'],
      ['Un journal indique « accordé ». Que vérifier aussi ?', ['La couleur du badge','La réaction de la porte sur la maquette','La résolution de la caméra'],1,'La décision logique et la réaction matérielle s’observent séparément.'],
    ],
  },
  {
    id:'access-receipt',track:'access',title:'Recetter la porte et transmettre les accès',minutes:18,
    intro:'Vérifier les états de porte, les profils et les limites du dossier sur une maquette.',
    sections:[
      ['Comparer les états','En recette, sépare la présentation du badge, la décision du contrôleur et la réaction observée. Le repère de la porte et l’heure permettent de rapprocher le journal et l’essai.'],
      ['Vérifier le cycle des droits','Prépare un plan d’essai avec des badges fictifs : attribution, droit temporaire expiré et révocation prévue. Documente la différence entre les droits de passage et les droits d’administration.'],
      ['Coordonner les interfaces','Relève les interfaces prévues au cahier des charges, notamment avec le dossier incendie et l’évacuation. Le responsable compétent valide les fonctions liées à la sécurité des personnes.'],
    ],
    practice:'Réalise une matrice avec un employé, un visiteur dont le droit a expiré et un badge fictif révoqué. Ajoute la preuve d’un état de porte attendu et une réserve à faire valider.',
    refs:['sfmq','access'],
    quiz:[
      ['Quelles données permettent de rapprocher le journal et l’essai ?', ['Le repère de la porte et l’heure','Le nom du formateur','La couleur de la porte'],0,'Les deux éléments rendent la comparaison vérifiable.'],
      ['Quel résultat documenter pour un droit temporaire expiré ?', ['Une attribution définitive','Un accès garanti','Le refus selon la règle prévue'],2,'La date de validité fait partie de la règle à vérifier.'],
      ['À qui transmettre un point lié à l’évacuation ?', ['À un visiteur fictif','Au responsable compétent désigné','Au premier utilisateur connecté'],1,'Les interfaces liées à la sécurité des personnes sont validées dans le cadre prévu au dossier.'],
    ],
  },
  {
    id:'video-image',track:'video',title:'Cadrer et tester une caméra IP',minutes:20,
    intro:'Relier le besoin du client, le réseau et l’image utile.',
    sections:[
      ['Définir l’image attendue','Une vue d’ensemble et une image qui permet de distinguer un détail imposent des cadrages différents. Sur un banc sans données personnelles, utilise une mire au point prévu et compare les conditions de jour, de contre-jour et de faible éclairage.'],
      ['Vérifier la chaîne IP','Sur la maquette, relève compatibilité PoE, lien et adresse attendue, puis vérifie la disponibilité du flux pour le poste autorisé. Le budget global du commutateur et la capacité par port restent deux contrôles distincts.'],
      ['Consigner les limites','Compare le cadrage au besoin et au périmètre autorisé. Si une zone inutile apparaît, documente la correction proposée et contrôle le rendu final.'],
    ],
    practice:'Pour une caméra fictive dont la mire est lisible à midi mais illisible en contre-jour, décris le test, le réglage à vérifier dans la notice et le résultat qui démontrera l’amélioration.',
    refs:['sfmq','axis','cisco','cameraLaw'],
    quiz:[
      ['Que contrôler pour juger le cadrage ?', ['Le prix de l’objectif','Le détail utile dans les conditions attendues','Le seul nombre de pixels'],1,'Une image s’évalue selon l’objectif et l’éclairage réellement attendus.'],
      ['Le port Ethernet est actif. Que vérifier ensuite ?', ['L’adresse et l’accès autorisé au flux','La réputation du fabricant','Le format du badge'],0,'Le lien physique seul ne prouve pas l’accès au service.'],
      ['Quel support utiliser pour l’exercice de cadrage ?', ['Des clients filmés sans motif','Une rue passante','Une mire de test sans données personnelles'],2,'Une mire permet un essai reproductible sans filmer de personnes.'],
    ],
  },
  {
    id:'video-recording',track:'video',title:'Vérifier l’enregistrement et la restitution',minutes:21,
    intro:'Prouver qu’une séquence de test existe, se retrouve et reste accessible aux rôles prévus.',
    sections:[
      ['Suivre le chemin de l’image','Compare le direct, l’enregistrement et la lecture. Une image visible en direct peut coexister avec une plage non enregistrée. Utilise un événement repéré et l’horodatage du système de démonstration.'],
      ['Estimer le stockage','À débit constant de 4 Mbit/s, une caméra produit environ 43,2 Go décimaux par jour. Pour un chiffrage réel, documente le nombre de flux, le débit variable, les périodes et la capacité utile.'],
      ['Tester les accès','Vérifie avec des comptes fictifs les rôles de consultation et d’administration. Trace les résultats de recherche et de restitution. La durée de conservation et les personnes autorisées découlent du cadre et des décisions applicables au site.'],
    ],
    practice:'Deux caméras fictives enregistrent à 4 Mbit/s chacune en continu. Estime le volume en 24 h et propose une preuve de restitution à 14 h 05 avec le rôle prévu.',
    refs:['sfmq','axis','cameraLaw'],
    quiz:[
      ['Quel est le volume brut journalier pour deux flux à 4 Mbit/s ?', ['8 Go','43,2 Go','86,4 Go'],2,'Deux flux de 43,2 Go représentent 86,4 Go en base décimale.'],
      ['Quelle preuve distingue le direct d’un enregistrement réussi ?', ['Retrouver et lire la séquence datée','Voir l’image en direct','Observer un voyant PoE'],0,'La lecture à l’heure voulue prouve que les données ont été conservées.'],
      ['Quel compte employer pour vérifier la consultation ?', ['Toujours l’administrateur','Un compte fictif doté du seul rôle attendu','Un compte d’un client réel'],1,'Le test doit correspondre aux autorisations prévues.'],
    ],
  },
  {
    id:'network-receipt',track:'network',title:'Recetter un réseau dédié aux équipements',minutes:19,
    intro:'Comparer le plan réseau, la distribution PoE, les services attendus et les droits.',
    sections:[
      ['Lire le plan logique','Sur une maquette, associe chaque port à son équipement, à la zone réseau prévue et à la source d’adressage. Un VLAN est une séparation logique dont les communications autorisées dépendent du plan et de l’administration du réseau.'],
      ['Tester les services utiles','Contrôle d’abord la puissance et le lien, puis les paramètres IP et les échanges nécessaires au service. Prends auprès de l’administrateur les adresses, rôles et flux à vérifier. La synchronisation horaire facilite le rapprochement des journaux.'],
      ['Mettre à jour le dossier','Consigne les ports et services vérifiés sans recopier de mots de passe. Pour le parc de démonstration, relève l’état des mises à jour et les accès de maintenance à confirmer avec l’administrateur.'],
    ],
    practice:'Un poste de consultation fictif accède au direct d’une caméra, mais ses journaux décalés compliquent la restitution à 14 h 05. Prépare deux preuves montrant l’état du service et la cohérence des heures.',
    refs:['sfmq','cisco','dhcp'],
    quiz:[
      ['Que vérifier avant de tester un service IP ?', ['La capacité disque uniquement','L’alimentation, le lien et l’adressage','Le nom du client'],1,'Cette séquence isole les dépendances avant le test applicatif.'],
      ['Quel contrôle aide à corréler deux journaux ?', ['La synchronisation horaire','La couleur des câbles','La taille des écrans'],0,'Une base de temps cohérente permet de rapprocher les événements.'],
      ['Que mettre dans le rapport de maquette ?', ['Les mots de passe','Les coordonnées des utilisateurs','Les repères de ports et services contrôlés'],2,'Le rapport décrit les preuves et garde les secrets hors du dossier d’apprentissage.'],
    ],
  },
  {
    id:'security-law',track:'law',title:'Exercer en Belgique et protéger les données',minutes:22,
    intro:'Identifier la source officielle, le responsable et les preuves à vérifier selon l’activité.',
    sections:[
      ['Distinguer les sujets','La déclaration d’un système d’alarme, les conditions professionnelles d’exercice, le RGIE et les règles caméras sont des sujets distincts. La page BeSafe sur le métier renvoie à la loi du 2 octobre 2017 et aux textes d’application.'],
      ['Vérifier le parcours professionnel','Identifie la fonction envisagée, l’autorisation de l’entreprise et les conditions de formation applicables. Pour l’installation et l’entretien des alarmes, compare la fiche de formation avec la documentation de l’administration et vérifie les exigences de recyclage. Le profil de formation SFMQ précise aussi le prérequis électrique.'],
      ['Limiter et tracer les images','Pour un projet de vidéosurveillance, identifie le responsable du traitement, la finalité, le périmètre filmé, les accès et la conservation. Vérifie selon le cas les obligations de déclaration, de pictogramme et de registre auprès de BeSafe.'],
    ],
    practice:'Un exercice décrit une boutique qui souhaite filmer son entrée. Dresse la liste des éléments à faire confirmer au responsable, puis indique la source à consulter pour les obligations et celle à consulter pour les conditions professionnelles.',
    refs:['besafe','ifapme','cameraLaw','sfmq'],
    quiz:[
      ['Quelle source consulter pour les conditions d’exercice ?', ['La page produit du détecteur','La page BeSafe sur les installateurs','Le journal de la centrale'],1,'BeSafe recense le cadre professionnel et les démarches applicables.'],
      ['Que faut-il identifier avant de déterminer les obligations vidéo ?', ['Le seul fabricant','Le prix des caméras','La finalité, le contexte et le responsable du traitement'],2,'Les obligations dépendent du contexte et du traitement de données réalisé.'],
      ['Comment vérifier une exigence de recyclage ?', ['Consulter les conditions officielles du module et de la fonction','Relire le score obtenu dans LearningForge','Supposer la même échéance pour toute activité'],0,'Les autorités et organismes compétents précisent les conditions en vigueur.'],
    ],
  },
  {
    id:'field-diagnosis',track:'field',title:'Diagnostiquer une installation de sécurité',minutes:23,
    intro:'Structurer l’enquête, comparer les preuves et vérifier la remise en service.',
    sections:[
      ['Cadrer à partir des symptômes','Reformule la demande et identifie l’étendue, l’heure, les fonctions concernées et la dernière modification connue. Prépare la recherche à partir du plan, des états et de la documentation du matériel.'],
      ['Séparer les maillons','Sur banc, établis une chronologie commune. Pour la vidéo, distingue direct et lecture. Pour l’accès, distingue autorisation et réaction physique. Pour l’incendie, compare le point signalé et les effets prévus.'],
      ['Retester et transmettre','Après une correction autorisée ou simulée, rejoue l’essai en échec et les fonctions liées. Indique les observations, les mesures, le résultat final et les réserves dans le rapport.'],
    ],
    practice:'Cas fictifs : direct disponible sans séquence, badge autorisé sans mouvement de la porte, bonne alarme sans effet prévu. Pour chaque cas, nomme le premier maillon à vérifier et la preuve de rétablissement.',
    refs:['sfmq','bosch','access','axis'],
    quiz:[
      ['Quel essai cible une image visible en direct sans séquence ?', ['Relire le journal de réception d’un badge','Vérifier la plage et la lecture de l’enregistrement','Remplacer l’ensemble du réseau'],1,'Le direct fonctionne déjà. Le constat concerne la chaîne d’enregistrement et de lecture.'],
      ['Le droit d’accès est accordé dans le journal. Quelle preuve manque ?', ['La réaction observée de la porte','La puissance du serveur vidéo','Le nombre de points incendie'],0,'La décision enregistrée ne démontre pas l’effet physique.'],
      ['Que faire après correction ?', ['Effacer l’ancien constat','Clore sans essai','Rejouer le test et tracer les résultats'],2,'Une preuve après correction permet de confirmer le service restauré.'],
    ],
  },
  {
    id:'field-maintenance',track:'field',title:'Planifier l’entretien préventif',minutes:18,
    intro:'Préparer une visite de maintenance et savoir quand transmettre une anomalie.',
    sections:[
      ['Préparer la visite','Utilise les notices exactes, le cahier de maintenance, les réserves ouvertes et les échéances définies par le responsable. Identifie les changements de site qui affectent les essais prévus.'],
      ['Relever des indices comparables','Sur banc, compare l’état des alimentations, la communication, les événements et les preuves de fonctionnement au dernier relevé. Pour la vidéo et l’accès, vérifie aussi les échantillons de restitution et les droits attendus.'],
      ['Décider et tracer','Distingue entretien effectué, correction nécessaire et action à planifier. Une réserve mentionne l’effet observé, son impact, le responsable et le test qui permettra de la clore.'],
    ],
    practice:'Prépare une fiche d’entretien pour un dossier fictif avec un avertissement batterie, une mire devenue illisible et un accès temporaire expiré. Justifie la priorité et indique une preuve attendue par incident.',
    refs:['sfmq','besafe','bosch','axis'],
    quiz:[
      ['Quelle base utiliser pour préparer une visite ?', ['Les notices exactes, le dossier et les réserves','Une procédure sans référence','La liste de prix'],0,'Les justificatifs du site et du fabricant guident les vérifications.'],
      ['Que permet un relevé comparable ?', ['De conclure sur la couleur du matériel','De repérer une évolution du fonctionnement','De supprimer le rapport'],1,'La comparaison dans le temps rend l’évolution visible.'],
      ['Quel élément rend une réserve exploitable ?', ['Un commentaire sans suite','Un autre nom de produit','Un impact, un responsable et un essai à rejouer'],2,'Ces informations guident la prochaine intervention et sa validation.'],
    ],
  },
  {
    id:'field-handover',track:'field',title:'Expliquer l’intervention et remettre le dossier',minutes:17,
    intro:'Rendre le rapport compréhensible pour le client et exploitable par l’équipe.',
    sections:[
      ['Écouter et reformuler','Demande au client ce qu’il a observé, à quel moment et avec quel impact. Reformule la demande et confirme ce qui relève de l’intervention. Sépare les faits, les hypothèses et les décisions.'],
      ['Présenter le résultat','Décris la fonction essayée, la preuve et les limites dans des termes compréhensibles. Fais reproduire une manipulation prévue ou demande une reformulation. Transmets le point non résolu au bon interlocuteur.'],
      ['Clore avec un dossier utile','Inscris le périmètre, les équipements repérés, les essais, les preuves et les réserves. Dans le journal d’apprentissage, utilise des identifiants fictifs. Les données client vont uniquement dans le dossier professionnel approprié.'],
    ],
    practice:'Joue une remise de chantier avec une personne qui ne connaît pas la centrale. Fais-lui expliquer quoi faire devant un défaut puis rédige une transmission à l’équipe en quatre lignes.',
    refs:['sfmq','job'],
    quiz:[
      ['Quel passage appartient aux faits ?', ['Le client a sûrement mal utilisé le système','L’événement de démonstration apparaît à 10 h 15','Le matériel est mauvais'],1,'Une observation datée et reproductible peut être vérifiée.'],
      ['Comment traiter une réserve après démonstration ?', ['La supprimer du dossier','La laisser sans responsable','La tracer avec la prochaine action et l’interlocuteur'],2,'Une réserve exploitable indique une suite et un responsable identifié.'],
      ['Comment vérifier la compréhension ?', ['Demander une reformulation ou un essai de démonstration','Remettre seulement la notice','Éviter toute question'],0,'La restitution active révèle ce qui doit être expliqué de nouveau.'],
    ],
  },
];
