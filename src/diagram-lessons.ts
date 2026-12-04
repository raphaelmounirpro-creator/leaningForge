type Node = readonly [name:string, detail:string, icon:string];
type Scenario = {
  name:string;
  observation:string;
  prompt:string;
  nodes:readonly Node[];
  layout?:'parallel' | 'circuit';
  point:number;
  evidence:string;
  question:string;
  options:[string,string];
  answer:0 | 1;
  correction:string;
};

export type Diagram = {title:string; scenarios:Scenario[]};

const ipNodes = [
  ['Lien Ethernet','Port et câble','network'], ['Adressage','Adresse et masque','settings'], ['Service distant','Accès applicatif','phone'],
] as const;
const intrusionNodes = [
  ['Détecteur','Événement local','target'], ['Centrale','Journal de la maquette','archive'],
  ['Liaison extérieure','Chemin configuré','network'], ['Destinataire','Application d’essai','phone'],
] as const;
const fireNodes = [
  ['P12','Point au niveau 1','target'], ['Centrale','Journal incendie','archive'], ['S1','Sortie d’essai','bolt'],
] as const;
const accessNodes = [
  ['Badge','Profil d’essai','note'], ['Lecteur','Présentation','target'], ['Contrôleur','Décision au journal','archive'],
  ['Porte','Réaction physique','home'],
] as const;
const videoNodes = [
  ['Caméra','Flux direct','target'], ['Enregistreur','Plage conservée','archive'], ['Poste de lecture','Restitution datée','phone'],
] as const;

const missingVideo:Scenario = {
  name:'Vidéo · séquence absente', observation:'Le flux est visible en direct. La séquence attendue à 14 h 05 est absente.',
  prompt:'Où vérifier d’abord si la plage existe ?', nodes:videoNodes, point:1,
  evidence:'L’enregistreur est le premier endroit où contrôler l’existence de la plage de test.',
  question:'Quelle preuve confirme le rétablissement ?', options:['Voir de nouveau le flux direct.','Retrouver et lire la séquence de test horodatée.'],
  answer:1, correction:'Rejoue l’événement avec un compte d’essai autorisé et retrouve la séquence à l’heure relevée. Consigne la lecture dans le rapport.',
};
const missingDoorEffect:Scenario = {
  name:'Accès · porte immobile', observation:'Le journal indique « accordé » pour le badge d’essai. La porte de la maquette ne réagit pas.',
  prompt:'Quel maillon physique faut-il observer ?', nodes:accessNodes, point:3,
  evidence:'La décision est déjà enregistrée. Observe la réaction réelle de la porte et compare-la à la commande attendue.',
  question:'Quelle preuve confirme le rétablissement ?', options:['La porte réagit comme prévu lors du nouvel essai.','Le journal répète « accordé » avant de rejouer l’essai.'],
  answer:0, correction:'Rejoue l’essai et rapproche l’entrée du journal de la réaction observée sur la porte, avec son repère et l’heure.',
};
const missingFireEffect:Scenario = {
  name:'Incendie · sortie absente', observation:'Sur la maquette, le journal affiche l’alarme P12 au niveau 1. S1 est absente du relevé des sorties.',
  prompt:'Quel maillon présente un effet à vérifier ?', nodes:fireNodes, point:2,
  evidence:'S1 reste à vérifier. Le journal de la centrale atteste l’alarme P12.',
  question:'Quel résultat faut-il consigner ?', options:['Un écart sur S1, puis un nouvel essai comparé à la matrice causes-effets.','Une panne confirmée de P12 et le remplacement du point.'],
  answer:0, correction:'Attendu : alarme P12 et activation S1. Constat : alarme affichée, activation S1 non observée. Réserve : vérifier S1 sur la maquette, rejouer l’essai et consigner le relevé.',
};

export const diagramLessons: Partial<Record<string,Diagram>> = {
  ip:{title:'Du port au service',scenarios:[
    {
      name:'1. Lien absent', observation:'Le matériel de test est alimenté. Le commutateur indique que le port est sans lien.',
      prompt:'Quel contrôle vient en premier ?', nodes:ipNodes, point:0, evidence:'Le constat porte sur le lien physique.',
      question:'Dans quel ordre avancer ?', options:['Lien, adressage, service.','Service, adressage, lien.'],
      answer:0, correction:'Vérifie le lien sur le banc, compare ensuite les paramètres IP au plan et contrôle enfin le service attendu.',
    },
    {
      name:'2. Adresse hors du sous-réseau', observation:'Le lien Ethernet est actif. L’adresse relevée se trouve hors du sous-réseau prévu sur la maquette.',
      prompt:'Où constater l’écart ?', nodes:ipNodes, point:1, evidence:'Compare l’adresse et le masque au plan réseau de la maquette.',
      question:'Quel contrôle vient ensuite ?', options:['Déclarer le service fonctionnel puisque le lien est actif.','Après validation de l’adressage, vérifier l’accès au service attendu.'],
      answer:1, correction:'L’adressage vient après le lien. L’accès au service exige un essai séparé.',
    },
    {
      name:'3. Service distant indisponible', observation:'Le lien est actif. L’adresse et le masque correspondent au plan. Le service d’essai reste indisponible.',
      prompt:'Quel maillon est encore à vérifier ?', nodes:ipNodes, point:2, evidence:'L’essai du service échoue alors que le lien et l’adressage sont observés.',
      question:'Que transmettre à l’administrateur ?', options:['Les preuves de lien et d’adressage, le service testé et le résultat obtenu.','Un diagnostic certain de câble défectueux.'],
      answer:0, correction:'Consigne les trois contrôles dans cet ordre : lien, adresse, puis service et résultat de l’essai.',
    },
  ]},
  poe:{title:'Répartition PoE par port',scenarios:[{
    name:'Quatre charges', observation:'Le commutateur de démonstration dispose de 60 W. Quatre équipements demandent chacun 13 W.',
    prompt:'Quel équipement porte le budget global ?', layout:'parallel',
    nodes:[['Commutateur','Budget de 60 W','network'],['Port 1','Charge de 13 W','bolt'],['Port 2','Charge de 13 W','bolt'],['Port 3','Charge de 13 W','bolt'],['Port 4','Charge de 13 W','bolt']],
    point:0, evidence:'Les quatre charges partagent le budget du commutateur.',
    question:'Quelle marge et quel contrôle retenir ?', options:['13 W de marge. Contrôler uniquement le dernier port.','8 W de marge brute. Vérifier la puissance par port et la méthode d’allocation.'],
    answer:1, correction:'4 × 13 W = 52 W. Le budget brut laisse 8 W. La fiche du commutateur précise la limite par port et le mode d’allocation.',
  }]},
  meter:{title:'Source et résistance',scenarios:[{
    name:'Montage isolé', observation:'Le modèle du banc comporte une source de 12 V et une seule charge résistive de 120 Ω.',
    prompt:'Quelle charge fait l’objet du calcul ?', layout:'circuit',
    nodes:[['Source','12 V','bolt'],['Résistance','120 Ω','settings']], point:1, evidence:'Les 12 V sont appliqués à la résistance de 120 Ω du modèle.',
    question:'Quels courant et puissance calcule-t-on ?', options:['0,10 A et 1,2 W.','1,0 A et 12 W.'],
    answer:0, correction:'I = U / R = 12 ÷ 120 = 0,10 A. P = U × I = 12 × 0,10 = 1,2 W.',
  }]},
  'site-power':{title:'Alimentation et charges',scenarios:[{
    name:'Banc de 12 V', observation:'Le banc fictif comporte trois charges de 0,15 A et une charge de 0,35 A. L’alimentation est donnée pour 1 A.',
    prompt:'Où comparer le courant disponible et la somme des charges ?', layout:'parallel',
    nodes:[['Alimentation','12 V · 1 A','bolt'],['Charge 1','0,15 A','box'],['Charge 2','0,15 A','box'],['Charge 3','0,15 A','box'],['Charge 4','0,35 A','box']],
    point:0, evidence:'Les charges demandent au total 0,80 A au point de fonctionnement indiqué.',
    question:'Quelle marge et quelles données faut-il relever ?', options:['0,20 A de marge. Pour l’autonomie, relever notamment la capacité utile de la batterie et les seuils.','1,80 A de marge. La durée est déjà garantie.'],
    answer:0, correction:'1 A − 0,80 A = 0,20 A. Pour estimer l’autonomie, il faut aussi documenter la capacité utilisable, l’état de la batterie, la température et les seuils de la centrale.',
  }]},
  'ajax-radio':{title:'Comparer deux relevés radio',scenarios:[{
    name:'Indications divergentes', observation:'À 09 h 10, un relevé de D1 est réalisé près du hub. À 09 h 18, un autre relevé est fait au point de pose fictif et affiche un état différent.',
    prompt:'Quel maillon est mesuré dans les deux cas ?',
    nodes:[['D1','Détecteur d’essai','target'],['Liaison radio','Trajet D1 → hub','network'],['Hub','Journal des événements','archive']],
    point:1, evidence:'Les états sont des observations de la liaison radio dans deux conditions différentes.',
    question:'Quelle comparaison est exploitable ?', options:['Noter seulement le meilleur résultat.','Noter l’heure, le lieu, l’appareil et ce que démontre chaque relevé, puis rejouer un essai au point de pose.'],
    answer:1, correction:'Les deux indications décrivent chacune une condition. Compare-les avec le résultat d’un événement reproduit et repéré dans le journal.',
  }]},
  'intrusion-commission':{title:'Recette de bout en bout',scenarios:[{
    name:'D2 · notification absente', observation:'D1 ouverture est conforme. D2 mouvement figure au journal de la centrale, mais la notification attendue est absente.',
    prompt:'À quel endroit la notification devait-elle être observée ?', nodes:intrusionNodes, point:3,
    evidence:'L’absence a été constatée au destinataire. La réception par la centrale est établie.',
    question:'Quelle réserve inscrire au PV ?', options:['D1 est conforme. D2 est reçu au hub. La notification attendue reste à vérifier.','La détection de mouvement D2 est certainement défaillante.'],
    answer:0, correction:'Trace les résultats D1 et D2 séparément. Pour D2, contrôle le chemin de transmission et rejoue un essai horodaté jusqu’au destinataire.',
  }]},
  'intrusion-service':{title:'Défaut intermittent sur banc',scenarios:[{
    name:'Détecteur intermittent', observation:'Le journal mentionne un défaut intermittent sur D1. Les autres détecteurs de la maquette restent disponibles.',
    prompt:'Quel maillon est désigné par le défaut enregistré ?', nodes:intrusionNodes, point:0,
    evidence:'Le défaut est rattaché à D1. Le relevé ne suffit pas à en déterminer la cause.',
    question:'Quelles hypothèses et quelle preuve retenir ?', options:['Contrôler l’alimentation locale et la liaison de D1, puis rejouer un essai ciblé.','Considérer que tous les détecteurs ont perdu leur réglage.'],
    answer:0, correction:'Une alimentation locale instable et une liaison intermittente sont deux pistes. Compare les états datés selon la notice, puis rejoue le même test après la correction supervisée.',
  }]},
  'fire-panel':{title:'Du point incendie à la sortie',scenarios:[{
    name:'P12 · scénario attendu', observation:'La matrice de la maquette associe P12, niveau 1, à une alarme au journal et à l’activation de S1.',
    prompt:'Où trouver l’enregistrement de l’alarme ?', nodes:fireNodes, point:1,
    evidence:'Le journal doit identifier P12 et le niveau 1 à l’heure de l’essai.',
    question:'Quelle seconde preuve faut-il relever ?', options:['Une nouvelle copie du journal de la centrale.','L’activation observée de S1 au relevé des sorties.'],
    answer:1, correction:'Rapproche deux preuves horodatées : l’alarme P12 au journal et l’effet S1 au relevé de la maquette.',
  }]},
  'fire-receipt':{title:'Comparer cause et effet',scenarios:[missingFireEffect]},
  'access-basics':{title:'Du badge à la porte',scenarios:[
    {
      name:'Employé · 10 h', observation:'Sur la maquette, les employés ont accès à la réserve de 08 h à 18 h. Un badge employé est présenté à 10 h.',
      prompt:'Quel maillon applique le groupe et l’horaire ?', nodes:accessNodes, point:2, evidence:'Le contrôleur décide et enregistre le résultat.',
      question:'Quel couple journal / réaction attendre ?', options:['Accordé / porte déverrouillée pour l’essai.','Refusé / porte restée verrouillée.'],
      answer:0, correction:'À 10 h le droit est actif. Vérifie séparément le journal et l’effet à la porte sur la maquette.',
    },
    {
      name:'Employé · 19 h', observation:'Le badge employé est présenté à 19 h. La plage configurée est de 08 h à 18 h.',
      prompt:'Où vérifier la décision hors plage ?', nodes:accessNodes, point:2, evidence:'Le journal du contrôleur doit refléter l’application de l’horaire.',
      question:'Quel couple journal / réaction attendre ?', options:['Accordé / porte déverrouillée.','Refusé / porte restée verrouillée.'],
      answer:1, correction:'L’essai est hors plage. Relève le refus au journal et observe la porte sur la maquette.',
    },
    {
      name:'Visiteur · 10 h', observation:'Les visiteurs n’ont pas accès à la réserve. Un badge visiteur est présenté à 10 h.',
      prompt:'Quel maillon applique le droit du groupe ?', nodes:accessNodes, point:2, evidence:'La décision du contrôleur dépend du groupe associé au badge et de la porte.',
      question:'Quel couple journal / réaction attendre ?', options:['Refusé / porte restée verrouillée.','Accordé / porte déverrouillée puisque l’essai a lieu à 10 h.'],
      answer:0, correction:'La plage des employés ne s’applique pas au badge visiteur. Consigne le refus et l’état de la porte.',
    },
  ]},
  'access-receipt':{title:'Recette d’une porte',scenarios:[
    {
      name:'Employé autorisé', observation:'Un badge employé dispose d’un droit actif. Le journal indique « accordé » à 10 h pour la porte d’essai.',
      prompt:'Où obtenir la preuve physique ?', nodes:accessNodes, point:3, evidence:'L’observation se fait sur la porte identifiée, à l’heure du passage.',
      question:'Que vérifier avant de valider la ligne ?', options:['Le déverrouillage physique selon l’essai prévu.','La présence visuelle du badge seule.'],
      answer:0, correction:'Badge employé autorisé : noter l’accord et observer le déverrouillage. Si la porte ne réagit pas, ouvrir une réserve.',
    },
    {
      name:'Visiteur expiré', observation:'Le droit temporaire du visiteur fictif a expiré avant l’essai.',
      prompt:'Où vérifier l’application de la date de validité ?', nodes:accessNodes, point:2, evidence:'Le journal du contrôleur contient la décision à rapprocher de l’état de la porte.',
      question:'Quel résultat inscrire dans la matrice ?', options:['Accordé, ouvrir la porte.','Refusé, vérifier que la porte reste verrouillée.'],
      answer:1, correction:'Un résultat inattendu au journal ou à la porte devient une réserve à faire valider.',
    },
    {
      name:'Badge révoqué', observation:'Le badge fictif a été révoqué avant l’essai. La porte est au repos et verrouillée.',
      prompt:'Où vérifier que la révocation est appliquée ?', nodes:accessNodes, point:2, evidence:'Vérifie la décision dans le journal du contrôleur.',
      question:'Quel résultat prouve que le changement est appliqué ?', options:['Refus au journal, porte toujours verrouillée.','Le badge est lu mais la décision n’est pas observée.'],
      answer:0, correction:'Consigne la révocation et les deux preuves au même moment. Signale tout passage accordé ou déverrouillage inattendu.',
    },
  ]},
  'video-image':{title:'De la mire au poste vidéo',scenarios:[{
    name:'Mire en contre-jour', observation:'La mire est lisible à midi. En contre-jour, le flux est toujours visible, mais le détail de la mire ne se distingue plus.',
    prompt:'Quel équipement produit l’image à vérifier ?',
    nodes:[['Caméra','Image de la mire','target'],['Commutateur','Transport du flux','network'],['Poste de test','Image reçue','phone']],
    point:0, evidence:'Le flux arrive au poste. L’écart observé porte sur le détail utile de l’image.',
    question:'Quel essai rend la comparaison utile ?', options:['Changer la caméra et la mire en même temps.','Reproduire le contre-jour avec la même mire et vérifier dans la notice le réglage de gestion du contre-jour.'],
    answer:1, correction:'Consigne le cadrage et les conditions, puis vérifie que le même détail redevient lisible dans ces conditions après le changement testé.',
  }]},
  'video-recording':{title:'Enregistrer et restituer',scenarios:[
    {
      name:'Budget de stockage', observation:'Deux caméras enregistrent sans interruption à 4 Mbit/s chacune pendant 24 h.',
      prompt:'Quel maillon doit stocker les deux flux ?', nodes:videoNodes, point:1, evidence:'L’enregistreur doit conserver 8 Mbit/s au total dans le modèle.',
      question:'Quel volume brut journalier faut-il prévoir ?', options:['86,4 Go en base décimale.','43,2 Go en base décimale.'],
      answer:0, correction:'8 Mbit/s ÷ 8 = 1 Mo/s. Sur 86 400 secondes, cela représente 86,4 Go décimaux.',
    },
    {
      name:'Lecture à 14 h 05', observation:'La mire de test a été enregistrée à 14 h 05. Un compte fictif a le rôle de consultation prévu.',
      prompt:'Où obtenir la preuve de restitution ?', nodes:videoNodes, point:2, evidence:'La preuve se recueille sur le poste avec le rôle prévu.',
      question:'Quel essai fournit cette preuve ?', options:['Afficher le direct avec le compte administrateur.','Rechercher et lire la séquence de 14 h 05 avec le rôle de consultation.'],
      answer:1, correction:'Note l’heure recherchée, le rôle et la lecture effective de la mire. La seule présence d’un flux direct ne suffit pas.',
    },
  ]},
  'network-receipt':{title:'Service et horodatage',scenarios:[{
    name:'Journaux décalés', observation:'Le poste de consultation affiche le direct, mais ses journaux décalés compliquent la recherche à 14 h 05.',
    prompt:'Sur quel maillon le décalage est-il constaté ?', nodes:videoNodes, point:2,
    evidence:'Le décalage est constaté au poste de consultation. Il reste à comparer les horloges et le même événement.',
    question:'Quelles deux preuves faut-il produire ?', options:['Un essai du service prévu et la comparaison de l’heure du même événement entre les systèmes.','Deux captures du flux direct sans horodatage.'],
    answer:0, correction:'Relève un résultat d’accès ou de restitution, puis compare les horodatages du même événement de test dans les journaux concernés.',
  }]},
  'field-diagnosis':{title:'Repérer le maillon à vérifier',scenarios:[missingVideo,missingDoorEffect,missingFireEffect]},
};
