import { lessons, type Domain, type Source } from './catalog.ts';

type Competency = {
  id:string;
  title:string;
  track:Domain;
  lessonIds:string[];
  scenario:string;
  deliverable:string;
  debrief:string;
  steps:string[];
};

export const competencies: Competency[] = [
  {
    id:'fondations',title:'Préparer et vérifier une installation sur maquette',track:'electronics',
    lessonIds:['site-plans','meter','site-power','ip','poe','network-receipt'],
    scenario:'Le plan indique deux capteurs sur C1, le schéma en montre un seul. Le banc consomme 0,80 A pour 1 A disponible et un équipement IP reste inaccessible.',
    deliverable:'Un dossier avec l’écart de schéma, la marge brute de 0,20 A et un relevé qui sépare alimentation, lien, adresse et service.',
    debrief:'Le détecteur absent du schéma reste une réserve de dossier. Les 0,20 A sont une marge arithmétique. Le relevé doit indiquer quelle vérification a échoué et quelles mesures le démontrent.',
    steps:['J’ai repéré les éléments et consigné l’écart documentaire.','J’ai vérifié le calcul, les conditions matérielles et les mesures sur le banc.','J’ai séparé les résultats électriques et réseau et indiqué ce qui reste à confirmer.'],
  },
  {
    id:'cadre',title:'Préparer une intervention dans le cadre belge',track:'law',
    lessonIds:['law-alarm','law-scope','security-law'],
    scenario:'Une boutique fictive prévoit une alarme avec télésurveillance et une caméra à l’entrée. Le dossier mentionne des travaux électriques dans un local professionnel.',
    deliverable:'Une fiche par sujet avec cadre applicable à vérifier, responsable, source officielle et décision ouverte.',
    debrief:'Sépare quatre sujets : déclaration d’alarme avec la centrale, activité professionnelle avec BeSafe, traitement des images avec le responsable et périmètre électrique avec la personne habilitée.',
    steps:['J’ai distingué cadre professionnel, déclaration intrusion, vidéo et électricité.','J’ai indiqué le rôle et la source officielle pour chaque vérification.','J’ai tracé les points à faire valider, dont les données vidéo et le contexte du bâtiment.'],
  },
  {
    id:'recette-intrusion',title:'Mettre en service une alarme intrusion',track:'ajax',
    lessonIds:['ajax-hub','ajax-capteurs','ajax-radio','intrusion-install','ajax-recette','intrusion-commission'],
    scenario:'Sur banc Ajax, l’ouverture est tracée de bout en bout. Le mouvement est visible au hub, mais absent chez le destinataire de test. Utilise ensuite un dossier Paradox ou Daitem pour préparer une seconde matrice.',
    deliverable:'Un PV avec les résultats attendus et observés, une réserve sur la transmission, l’état final et une démonstration utilisateur.',
    debrief:'D1 est conforme pour le scénario joué. Pour D2, la réception locale est démontrée et la notification reste à confirmer. Le prochain essai compare l’événement du hub avec la preuve chez le destinataire de test.',
    steps:['J’ai défini les essais et associé chaque équipement à sa notice.','J’ai comparé le journal et les preuves au destinataire.','J’ai documenté la réserve, contrôlé l’état final et expliqué les fonctions usuelles.'],
  },
  {
    id:'recette-incendie',title:'Mettre en service une installation incendie',track:'fire',
    lessonIds:['fire-home','fire-panel','fire-receipt'],
    scenario:'La maquette affiche l’alarme du point P12 au bon niveau. La matrice prévoit aussi une sortie S1, absente du relevé initial.',
    deliverable:'Un PV avec la ligne P12/S1, les preuves séparées, une réserve et la vérification de l’état final.',
    debrief:'Le PV note que P12 est correctement identifiée, que S1 reste sans preuve et que la cause doit être confirmée à partir du dossier. L’état final et le suivi de la réserve figurent dans des champs distincts.',
    steps:['J’ai associé le point P12 à son emplacement et à la matrice causes-effets.','J’ai relevé séparément la réaction de la centrale et celle de la sortie.','J’ai tracé l’écart, la suite et l’état final du banc.'],
  },
  {
    id:'recette-acces',title:'Mettre en service un contrôle d’accès',track:'access',
    lessonIds:['access-basics','access-receipt'],
    scenario:'Une porte de maquette est accessible au groupe Employés de 08 h à 18 h. Les visiteurs n’ont aucun droit sur cette porte.',
    deliverable:'Une matrice avec au moins un essai autorisé et deux essais refusés, les heures, les événements observés et la réaction de la porte.',
    debrief:'À 10 h, Employés doit être accepté. À 19 h, Employés doit être refusé. Un visiteur doit être refusé à toute heure. Un journal correct et une porte qui répond comme prévu sont deux preuves distinctes.',
    steps:['J’ai contrôlé la correspondance entre groupe, porte et horaire.','J’ai comparé les cas accordés et refusés sur des badges de test.','J’ai documenté les résultats et les droits à remettre au responsable.'],
  },
  {
    id:'recette-video',title:'Mettre en service une vidéosurveillance',track:'video',
    lessonIds:['video-image','video-recording'],
    scenario:'Deux flux de test à 4 Mbit/s doivent être consultables à 14 h 05. Une mire est difficile à lire en contre-jour.',
    deliverable:'Un relevé de cadrage, le volume quotidien estimé, une preuve de restitution à l’heure prévue et la vérification du rôle de consultation.',
    debrief:'Les deux flux produisent environ 86,4 Go par jour à débit constant. Vérifie la mire en contre-jour et retrouve la séquence de 14 h 05 avec le rôle prévu. Indique les hypothèses du calcul et la période réellement couverte.',
    steps:['J’ai vérifié le cadrage de la mire dans les conditions prévues.','J’ai retrouvé la séquence datée depuis le rôle attendu.','J’ai établi le volume estimé et tracé le périmètre, la conservation et les réserves.'],
  },
  {
    id:'depannage-intrusion',title:'Diagnostiquer et entretenir une alarme intrusion',track:'heritage',
    lessonIds:['legacy-paradox','legacy-daitem','intrusion-service'],
    scenario:'Un détecteur signale un défaut intermittent. Le dossier est incomplet sur la révision du matériel et les autres détecteurs fonctionnent.',
    deliverable:'Un rapport avec référence exacte, deux hypothèses, une observation qui oriente la recherche et un essai de restitution.',
    debrief:'Une alimentation locale et une liaison intermittente sont deux hypothèses à distinguer. Relève les événements et les indications du matériel selon sa notice. Rejoue l’essai sur le détecteur et consigne une observation chez le destinataire si la fonction le prévoit.',
    steps:['J’ai identifié le matériel et relevé le symptôme daté.','J’ai comparé les hypothèses avec une vérification à la fois sur le banc.','J’ai rejoué l’essai concerné et tracé le résultat, l’entretien prévu et les réserves.'],
  },
  {
    id:'depannage-installations',title:'Diagnostiquer une installation incendie, vidéo ou accès',track:'field',
    lessonIds:['field-maintenance','field-diagnosis'],
    scenario:'Prépare trois fiches pour des défauts de maquette : une caméra en direct sans lecture, une porte sans réaction malgré un droit accordé et une sortie incendie sans preuve.',
    deliverable:'Trois fiches avec symptôme, maillon à vérifier, preuve après correction et état final.',
    debrief:'Vidéo : recherche et lecture par le rôle attendu. Accès : comparer décision et réaction physique. Incendie : comparer le point et la sortie selon la matrice. Chaque dossier inclut une preuve après correction ou une réserve attribuée.',
    steps:['J’ai distingué les observations des hypothèses pour les trois cas.','J’ai choisi une vérification pertinente pour chaque maillon concerné.','J’ai établi les essais de restitution et l’état final de chaque maquette.'],
  },
  {
    id:'remise-client',title:'Restituer l’intervention au client et à l’équipe',track:'field',
    lessonIds:['field-handover'],
    scenario:'Après une mise en service fictive, le client a compris les notifications mais confond un défaut avec une alarme. Une réserve reste ouverte.',
    deliverable:'Un rapport d’intervention, une démonstration adaptée et une transmission indiquant la prochaine action et l’interlocuteur.',
    debrief:'Demande au client d’expliquer la différence observée entre défaut et alarme, puis de nommer l’interlocuteur prévu. La transmission précise le fait observé, son impact, l’action suivante et son responsable.',
    steps:['J’ai reformulé le besoin et présenté les observations en termes simples.','J’ai demandé à l’utilisateur de reformuler ou de reproduire la manipulation.','J’ai transmis l’état final et la suite de la réserve avec un rapport anonymisé.'],
  },
  {
    id:'synthese',title:'Réaliser le chantier de synthèse',track:'field',
    lessonIds:['site-plans','intrusion-commission','fire-receipt','access-receipt','video-recording','field-diagnosis','field-handover'],
    scenario:'Une petite entreprise fictive te remet quatre résultats. Le hub reçoit D2 sans notification de test. L’incendie affiche P12 mais S1 manque. Le badge Employés fonctionne à 10 h puis à 19 h malgré une fin de droit à 18 h. La caméra est visible en direct et la séquence de 14 h 05 est introuvable.',
    deliverable:'Un dossier avec quatre lignes attendu/observé, les hypothèses, les vérifications de restitution sur maquette, les réserves, les interlocuteurs et un compte rendu client.',
    debrief:'Le dossier garde la sortie incendie comme réserve à remonter en priorité. Il demande la preuve de notification pour D2, le refus Employés hors plage et la lecture à 14 h 05 avec le rôle prévu. Chaque remise en service est confirmée par un nouvel essai.',
    steps:['J’ai décrit les quatre écarts avec leurs preuves et défini un ordre de traitement tenant compte des fonctions de sécurité.','J’ai vérifié la restitution de chaque fonction sur maquette ou identifié la réserve à escalader.','J’ai remis un rapport et vérifié la compréhension de l’utilisateur avec une reformulation.'],
  },
];

export const competencyMap = new Map(competencies.map(item => [item.id,item]));

export function competencySources(item:Competency):Source[] {
  return [...new Set(lessons.filter(lesson => item.lessonIds.includes(lesson.id)).flatMap(lesson => lesson.refs))];
}
