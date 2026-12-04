import type { Domain, Source } from './catalog.ts';
import { professionalLessons } from './professional.ts';
import { competencies, competencySources } from './competencies.ts';

export type Question = {id:string; lesson:string; text:string; choices:string[]; answer:number; why:string};
const make = (lesson:string, rows:[string,string[],number,string][]):Question[] =>
  rows.map(([text,choices,answer,why], index) => ({id:`${lesson}-${index + 1}`, lesson,text,choices,answer,why}));

export const questions = [
  ...make('ajax-hub', [
    ['Quelle liaison relie un DoorProtect Jeweller à son hub compatible ?', ['Ethernet','Jeweller','PoE'],1,'Jeweller relie le détecteur et la centrale. Ethernet et PoE relèvent d’autres liaisons.'],
    ['Un événement figure dans l’historique de la centrale, mais le destinataire ne l’a pas reçu. Que faut-il isoler en premier ?', ['Le chemin entre la centrale et le destinataire','La fixation de tous les détecteurs','Le réglage mécanique du contact'],0,'La centrale a déjà observé l’événement. Il reste à examiner sa transmission et sa réception.'],
    ['Quel relevé constitue une preuve de bout en bout sur banc ?', ['Le nom de la centrale','Le voyant de mise sous tension','Un événement attendu et sa réception horodatée'],2,'La mise sous tension est un état local. L’événement reçu valide le chemin prévu au moment de l’essai.'],
  ]),
  ...make('ajax-capteurs', [
    ['Que surveille un DoorProtect ?', ['La température du local','Le déplacement du support mural','La séparation du détecteur et de son aimant'],2,'Le changement de position de l’aimant par rapport au détecteur fournit l’état d’ouverture.'],
    ['Quel principe est utilisé par le MotionProtect de cette fiche ?', ['Infrarouge passif','Mesure de pression','Champ magnétique du contact'],0,'Le PIR détecte des variations de rayonnement infrarouge dans sa zone de surveillance.'],
    ['L’historique dit « sabotage ». Quelle première note est exploitable ?', ['Ouverture forcée certaine','Libellé, heure et appareil concernés','Détecteur à remplacer'],1,'Le libellé et l’heure sont observables. Une cause ou un remplacement demandent des vérifications.'],
  ]),
  ...make('ajax-radio', [
    ['Où une vérification radio est-elle la plus représentative ?', ['À l’emplacement prévu pour l’appareil','À côté du hub uniquement','Sur le téléphone du technicien'],0,'Les matériaux et le lieu influencent la liaison. Mesurer au point prévu apporte une preuve plus pertinente.'],
    ['Après une modification de banc, comment isoler sa contribution ?', ['Changer aussi deux paramètres','Répéter le même test après ce seul changement','Comparer uniquement les dates d’achat'],1,'Une seule modification permet d’attribuer plus clairement l’écart observé.'],
    ['Plusieurs appareils se signalent hors ligne au même moment. Quel relevé aide d’abord ?', ['Le prix de leurs piles','La couleur de leurs boîtiers','La chronologie et les éléments communs'],2,'La simultanéité attire l’attention sur un événement ou un composant commun. Elle reste une piste à vérifier.'],
  ]),
  ...make('ajax-recette', [
    ['Que préparer avant un essai susceptible de produire un signal réel ?', ['Le périmètre, l’accord et la coordination nécessaires','Une note après le départ','Le résultat attendu seul'],0,'Le périmètre autorisé et la coordination protègent la continuité de service et préparent l’essai.'],
    ['Un essai reste en échec. Que consigner ?', ['Uniquement les essais réussis','Une validation sans réserve','Le symptôme vérifié et la réserve à traiter'],2,'Une réserve traçable permet de poursuivre le traitement sans annoncer une validation prématurée.'],
    ['Quelle vérification clôt la recette ?', ['Le nom du technicien suffit','Les états attendus après les essais et la validation des réserves','Le succès du premier essai'],1,'Contrôle les états après les essais et fais prendre en charge les réserves par le responsable désigné.'],
  ]),
  ...make('legacy-paradox', [
    ['Que relever avant de sélectionner une notice ?', ['La famille, le modèle et la révision disponible','L’âge approximatif du logement','Le nombre de touches seulement'],0,'La référence et la révision réduisent le risque de lire une procédure destinée à un autre produit.'],
    ['Quel relevé constitue un fait ?', ['La carte est sûrement en panne','Le voyant défaut était actif à 9 h 30','La batterie est forcément en cause'],1,'Le voyant et l’heure sont observés. Les deux autres formulations avancent une cause.'],
    ['Que faire avant un changement de configuration sur un parc réel ?', ['Essayer au hasard sur une zone','Utiliser un guide d’une famille voisine','Vérifier l’autorisation, la référence et la documentation applicable'],2,'Une action de configuration doit correspondre au matériel et entrer dans un périmètre autorisé.'],
  ]),
  ...make('legacy-daitem', [
    ['À quel type d’appareil correspond SH385AX dans le catalogue Daitem ?', ['Un switch PoE','Une centrale-sirène-vocale autonome','Un contact magnétique Ajax'],1,'La fiche constructeur désigne une centrale-sirène-vocale autonome de l’écosystème e-Sens.'],
    ['Deux modules se ressemblent. Quelle preuve de compatibilité retenir ?', ['La documentation des références concernées','La couleur du boîtier','La similitude du logo'],0,'La compatibilité dépend des références et des conditions publiées par le fabricant.'],
    ['Lors d’un exercice de migration, que comparer ?', ['Le nombre de cartons','Les prix seuls','Les fonctions et la preuve de leur couverture'],2,'L’inventaire par fonction permet d’identifier ce qui doit continuer à fonctionner ou être explicitement validé.'],
  ]),
  ...make('ip', [
    ['À quoi sert DHCP ?', ['À alimenter un appareil','À attribuer des paramètres IP','À tester un aimant'],1,'DHCP peut fournir une adresse et d’autres paramètres réseau selon la configuration.'],
    ['Le voyant de lien Ethernet est allumé. Qu’est-ce que cela démontre directement ?', ['Le lien du port a été établi','L’accès au service distant est garanti','L’adresse IP est conforme'],0,'Le lien physique peut être établi alors que l’adressage ou le service restent indisponibles.'],
    ['Quel trio lire pour confronter la configuration du poste au plan ?', ['Courant, tension, résistance','Modèle, lot, date','Adresse, masque, passerelle'],2,'Ce trio aide à différencier le réseau local de la sortie vers un autre réseau.'],
  ]),
  ...make('poe', [
    ['Quatre appareils demandent 13 W chacun. Quel est le total brut ?', ['26 W','52 W','60 W'],1,'4 × 13 W = 52 W. Il faut ensuite comparer au budget réellement disponible et aux limites par port.'],
    ['Quel sigle désigne l’équipement qui fournit la puissance PoE ?', ['PD','DNS','PSE'],2,'PSE signifie Power Sourcing Equipment. Le PD est l’appareil alimenté.'],
    ['Un switch indique 60 W de budget et 30 W maximum par port. Peut-on supposer six ports à 15 W ?', ['Non, ces ports consommeraient ensemble 90 W','Oui, car 15 W est inférieur à 30 W','Oui, car le total dépend seulement du nombre de ports'],0,'Le plafond par port et le total disponible s’appliquent en même temps.'],
  ]),
  ...make('meter', [
    ['Sur un banc, dans quel état mesurer la continuité ?', ['Sous tension secteur','Hors tension suivant la notice du multimètre','Sous tension en mode courant'],1,'Le mode continuité s’utilise circuit hors tension selon les instructions de l’appareil.'],
    ['Quel courant théorique traverse 120 Ω à 12 V ?', ['10 A','1 A','0,10 A'],2,'I = U ÷ R = 12 ÷ 120 = 0,10 A.'],
    ['Avec 12 V et 0,10 A, quelle puissance est dissipée ?', ['1,2 W','12 W','120 W'],0,'P = U × I = 12 × 0,10 = 1,2 W.'],
  ]),
  ...make('fire-home', [
    ['Comment savoir si une variante FireProtect 2 détecte le CO ?', ['Vérifier sa référence et sa fiche','Lire uniquement « FireProtect 2 »','Regarder la couleur du boîtier'],0,'Les fonctions détectées sont déterminées par la variante exacte, à lire dans la documentation.'],
    ['Quelle source consulter pour un logement en Wallonie ?', ['Une fiche de switch','La publication officielle de la Wallonie','Un avis commercial sur un appareil'],1,'Le portail wallon publie les obligations relatives aux détecteurs dans le logement.'],
    ['Quelle information change l’analyse d’un système incendie ?', ['Le nom du technicien','La couleur du détecteur','L’usage du bâtiment et le type d’installation'],2,'Un logement et un bâtiment professionnel ne suivent pas forcément le même cadre.'],
  ]),
  ...make('law-alarm', [
    ['Quelle démarche indique la Police pour une alarme concernée sans centrale d’alarme raccordée ?', ['Un appel systématique au 112','Une déclaration via Police-on-Web','Une annotation sur le boîtier'],1,'La Police oriente vers Police-on-Web. Vérifie les conditions et le texte applicable au cas visé.'],
    ['Quel critère aide à identifier l’acteur chargé de la déclaration ?', ['La couleur de la centrale','Le fournisseur Internet','Le raccordement à une centrale d’alarme'],2,'Ce raccordement change la manière dont la déclaration est prise en charge.'],
    ['Avant de confirmer un délai légal, quelle démarche choisir ?', ['Lire le texte consolidé et la source officielle','Se fier à un dépliant ancien','Appliquer le délai d’un autre pays'],0,'Le texte applicable et sa mise à jour priment sur un document ancien ou un cadre étranger.'],
  ]),
  ...make('law-scope', [
    ['Qu’est-ce qui aide à choisir le cadre réglementaire ?', ['Le lieu, l’usage du bâtiment et les travaux','L’ancienneté du technicien','La marque du détecteur seule'],0,'Ces éléments déterminent les textes et autorités à consulter pour le site.'],
    ['Quel référentiel vise les installations électriques belges ?', ['Le RFC 2131','Le RGIE','La documentation Jeweller'],1,'Le RGIE encadre les prescriptions électriques. Vérifie le livre et les dispositions applicables.'],
    ['Une exigence de certification paraît incertaine. Comment la consigner ?', ['Comme conforme par défaut','En supprimant le point du rapport','Comme point à confirmer avec la source et l’interlocuteur'],2,'Une question tracée reste vérifiable et attribuable au bon interlocuteur.'],
  ]),
  ...professionalLessons.flatMap(lesson => make(lesson.id,lesson.quiz)),
];

export type Procedure = {id:string; title:string; track:Domain; intro:string; steps:string[]; refs:Source[]};
export const procedures:Procedure[] = [
  {id:'bench',title:'Recette Ajax sur banc',track:'ajax',intro:'Préparer et documenter un essai de bout en bout.',steps:['Relever les références et la documentation applicable.','Définir les événements attendus et les destinataires de test.','Exécuter les essais prévus dans le périmètre autorisé.','Consigner les événements, les résultats et les réserves.','Vérifier les états attendus et faire valider les réserves.'],refs:['ajax','hub']},
  {id:'radio',title:'Analyse d’un défaut radio',track:'ajax',intro:'Objectiver un défaut intermittent avant de modifier le banc.',steps:['Consigner les libellés, l’heure et les appareils concernés.','Relever l’état avant changement au point d’essai.','Choisir une hypothèse et une seule variable à vérifier.','Répéter le test du fabricant et comparer les constats.'],refs:['ajax','motion']},
  {id:'legacy',title:'État des lieux du parc existant',track:'heritage',intro:'Établir une base de maintenance et de migration.',steps:['Retrouver les références et notices exactes.','Associer chaque fonction à un résultat observable.','Consigner les écarts et les points de compatibilité à valider.','Confirmer le périmètre et les responsabilités avant action.'],refs:['paradox','notices']},
  {id:'network',title:'Diagnostic IP et PoE sur maquette',track:'network',intro:'Séparer l’alimentation, le lien et le service.',steps:['Relever la compatibilité et le budget par port et total.','Observer le lien Ethernet et noter l’état.','Comparer les paramètres IP au plan du banc.','Vérifier le service attendu et consigner le premier point en échec.'],refs:['cisco','dhcp']},
  {id:'meter',title:'Préparer une mesure sur banc isolé',track:'electronics',intro:'Vérifier le montage de formation et le mode de mesure.',steps:['Identifier la grandeur et calculer la valeur attendue.','Vérifier les bornes, le mode et les limites du multimètre.','Pour la continuité, confirmer l’état hors tension selon la notice.','Noter l’unité, le point de mesure et la valeur observée.'],refs:['rgie']},
  {id:'fire-law',title:'Préparer la vérification d’un dossier incendie',track:'fire',intro:'Clarifier les références et le contexte avant tout essai.',steps:['Identifier le bâtiment, la région et l’usage.','Relever la variante du détecteur et vérifier ses fonctions documentées.','Retrouver la source officielle et identifier le responsable de l’essai.','Consigner les exigences à confirmer et les preuves attendues.'],refs:['fire','wallonie']},
  ...competencies.map(item => ({
    id:item.id,title:item.title,track:item.track,intro:item.scenario,steps:item.steps,refs:competencySources(item),
  })),
];

export type Case = {title:string; track:Domain; context:string; options:string[]; answer:number; why:string};
export const cases:Case[] = [
  {title:'Le détecteur répond, le message manque',track:'ajax',context:'Sur un banc, le hub indique une ouverture à 09:12. La tablette de démonstration ne reçoit rien.',options:['Remplacer le capteur','Comparer le chemin de transmission et le destinataire de test','Valider le test sur le seul historique du hub'],answer:1,why:'L’événement a déjà atteint le hub. Vérifie l’étape suivante et garde les deux constats distincts.'},
  {title:'Une référence incomplète',track:'heritage',context:'Un dossier fictif indique « Paradox Magellan ». La révision de la carte est inconnue et la pièce proposée paraît similaire.',options:['Confirmer le modèle et sa révision avant de proposer la pièce','Commander sur base de la couleur','Appliquer la notice Daitem'],answer:0,why:'La famille seule ne prouve pas la compatibilité. La documentation doit correspondre à la référence et à la révision.'},
  {title:'Le quatrième appareil ne démarre pas',track:'network',context:'Le banc a un PSE doté de 45 W. Les quatre appareils ont chacun une demande maximale de 13 W.',options:['Changer d’abord de passerelle','Vérifier uniquement le débit','Vérifier le budget global et les allocations par port'],answer:2,why:'La somme brute est 52 W. Un changement IP ne résout pas une enveloppe d’alimentation insuffisante.'},
  {title:'Une continuité à mesurer',track:'electronics',context:'Le montage de formation est encore alimenté et le multimètre vient d’être réglé sur continuité.',options:['Mettre hors tension et vérifier les consignes du multimètre','Augmenter la tension','Mesurer immédiatement sur le montage'],answer:0,why:'La continuité se mesure hors tension. Une mesure fiable commence par vérifier le mode de mesure et son périmètre.'},
  {title:'Un détecteur à identifier',track:'fire',context:'Le dossier dit « FireProtect 2 ». On te demande si cet exemplaire détecte le monoxyde.',options:['Le déduire du nom de famille','Relever la variante et vérifier la fiche constructeur','Le déduire de la présence d’un bouton'],answer:1,why:'La famille comporte plusieurs combinaisons de capteurs. Vérifie la référence exacte.'},
  {title:'Qui déclare cette alarme ?',track:'law',context:'Un dossier fictif mentionne une alarme raccordée à une centrale et un doute sur la déclaration.',options:['Traiter le raccordement comme sans effet','Faire un essai en appelant les urgences','Vérifier la prise en charge avec la centrale et la source fédérale'],answer:2,why:'Le raccordement à une centrale d’alarme est pertinent pour la démarche. La source publique et le dossier guident la vérification.'},
  {title:'Accès accordé, porte immobile',track:'access',context:'Sur la maquette, le badge de test figure comme accepté. La porte ne change pas d’état.',options:['Comparer la commande et la réaction observée sur la maquette','Autoriser tous les visiteurs','Modifier les horaires pour tous'],answer:0,why:'L’autorisation est déjà visible. L’étape pertinente relie la commande à la réaction matérielle.'},
  {title:'La séquence de test est introuvable',track:'video',context:'L’image en direct est visible. Le compte de consultation ne retrouve pas la séquence de démonstration de 14 h 05.',options:['Valider la recette en regardant le direct','Comparer la plage enregistrée, l’horodatage et les droits prévus','Changer les badges de la porte'],answer:1,why:'La présence d’un flux en direct ne prouve ni l’enregistrement ni l’accès à sa lecture.'},
  {title:'Compte rendu après correction',track:'field',context:'Sur le banc, la correction est terminée. Une vérification secondaire attend toujours une confirmation.',options:['Effacer la réserve','Déclarer toutes les fonctions conformes','Rejouer les essais concernés et attribuer le suivi de la réserve'],answer:2,why:'Un dossier exploitable associe preuves observées, état final et responsable du point ouvert.'},
];

export type Equipment = {name:string; type:string; track:Domain; shape:string; intro:string; facts:[string,string][]; refs:Source[]};
export const equipment:Equipment[] = [
  {name:'Hub 2 Jeweller',type:'Ajax · Centrale',track:'ajax',shape:'hub',intro:'Coordonne les appareils Ajax compatibles et relaie les événements.',facts:[['Sur le banc','Distinguer la liaison des détecteurs de la liaison de la centrale vers l’extérieur.'],['À confirmer','Variante exacte, modes de transmission et manuel correspondant.']],refs:['hub','ajax']},
  {name:'DoorProtect Jeweller',type:'Ajax · Ouverture',track:'ajax',shape:'door',intro:'Détecteur magnétique constitué d’un détecteur et d’un aimant.',facts:[['Sur le banc','Comparer les états ouverture et fermeture.'],['À confirmer','Emplacement, alignement, appairage et limites du modèle.']],refs:['door']},
  {name:'MotionProtect Jeweller',type:'Ajax · Mouvement',track:'ajax',shape:'motion',intro:'Détecteur de mouvement à infrarouge passif.',facts:[['Sur le banc','Comparer un mouvement d’essai à l’événement affiché.'],['À confirmer','Zone de détection et recommandations de placement du modèle.']],refs:['motion']},
  {name:'Magellan MG5050',type:'Paradox · Parc existant',track:'heritage',shape:'board',intro:'Référence de centrale de la famille Magellan à identifier précisément.',facts:[['Sur le banc','Relever les indications accessibles dans le périmètre autorisé.'],['À confirmer','Version de carte et documentation applicable.']],refs:['paradox']},
  {name:'e-Sens SH385AX',type:'Daitem · Parc existant',track:'heritage',shape:'siren',intro:'Centrale-sirène-vocale autonome de la gamme e-Sens.',facts:[['Sur le banc','Identifier chaque composant avant de conclure à une compatibilité.'],['À confirmer','Notices des références concernées et conditions du fabricant.']],refs:['daitem','notices']},
  {name:'Catalyst 1200 PoE',type:'Cisco · Commutateur',track:'network',shape:'switch',intro:'Exemple de famille de commutateurs comprenant des variantes PoE.',facts:[['Sur le banc','Comparer la demande globale aux limites par port et au budget.'],['À confirmer','Référence exacte et budget annoncé dans la fiche.']],refs:['cisco']},
  {name:'FireProtect 2',type:'Ajax · Incendie',track:'fire',shape:'fire',intro:'Famille de détecteurs avec différentes combinaisons de fumée, chaleur et CO.',facts:[['Sur le banc','Lire les fonctions de la variante exacte.'],['À confirmer','Adéquation avec le bâtiment et le cadre applicable.']],refs:['fire','wallonie']},
  {name:'FPA-5000 / FPA-1200',type:'Bosch · Centrale incendie',track:'fire',shape:'hub',intro:'Exemple de centrales avec un guide dédié à la mise en service et à la maintenance.',facts:[['Sur le banc','Comparer point signalé et sortie attendue.'],['À confirmer','Référence, révision, matrice et consignes applicables.']],refs:['bosch']},
  {name:'Lecteur et contrôleur de porte',type:'Contrôle d’accès · Chaîne de test',track:'access',shape:'door',intro:'Ensemble de démonstration pour comparer une décision d’accès avec la réaction de la porte.',facts:[['Sur le banc','Tester un badge fictif autorisé et un badge refusé.'],['À confirmer','Droits, horaires, état de porte et dossier d’évacuation.']],refs:['access','sfmq']},
  {name:'Caméra IP et enregistreur',type:'Vidéo · Chaîne de test',track:'video',shape:'motion',intro:'Chaîne de démonstration pour suivre l’image du direct jusqu’à la lecture.',facts:[['Sur le banc','Filmer une mire puis retrouver la séquence datée.'],['À confirmer','Cadrage, budget PoE, capacité utile et droits de consultation.']],refs:['axis','cisco','cameraLaw']},
];
