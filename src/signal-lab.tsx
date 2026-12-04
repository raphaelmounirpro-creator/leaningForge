import { Fragment, useState } from 'react';
import { Icon } from './ui.tsx';

const stages = [
  {id:'detector', label:'Détecteur', detail:'Contact d’ouverture', icon:'target'},
  {id:'hub', label:'Centrale', detail:'Journal du hub', icon:'archive'},
  {id:'link', label:'Liaison extérieure', detail:'Ethernet ou réseau mobile', icon:'network'},
  {id:'recipient', label:'Destinataire', detail:'Application de test', icon:'phone'},
] as const;

type Stage = typeof stages[number]['id'];

const scenarios: {title:string; event:string; stage:Stage; options:[string,string]; answer:number; explanation:string}[] = [
  {
    title:'Ouverture consignée',
    event:'09:12 — Le journal du hub affiche « Ouverture ». L’application de test n’affiche aucune notification.',
    stage:'hub',
    options:['La transmission ou la réception de la notification reste à vérifier.', 'Le détecteur n’a pas signalé l’ouverture au hub.'],
    answer:0,
    explanation:'Le journal établit la réception par la centrale. Compare ensuite l’état de la liaison extérieure et le résultat dans l’application.',
  },
  {
    title:'Voyant local',
    event:'09:18 — En mode test, le voyant du contact réagit à l’ouverture. Aucun autre relevé n’a été effectué.',
    stage:'detector',
    options:['L’application a reçu la notification.', 'La centrale pourrait avoir reçu le signal. Son journal permet de le vérifier.'],
    answer:1,
    explanation:'Le voyant renseigne sur la réaction du détecteur en mode test. Cherche l’événement à la même heure dans le journal du hub.',
  },
  {
    title:'État de la connexion',
    event:'09:24 — Le relevé du banc indique que le chemin Ethernet du hub est indisponible.',
    stage:'link',
    options:['Il faut vérifier si un autre chemin extérieur assure la transmission.', 'Il faut vérifier en premier si l’aimant du détecteur est mal positionné.'],
    answer:0,
    explanation:'Le relevé concerne Ethernet. Vérifie les chemins configurés sur ce banc et confirme la réception avec un essai.',
  },
  {
    title:'Notification reçue',
    event:'09:31 — La tablette de test affiche une notification d’ouverture, à l’heure de l’essai.',
    stage:'recipient',
    options:['La notification prouve que le hub a utilisé Ethernet.', 'La notification correspond probablement à l’essai. Compare son heure et son libellé avec le journal du hub.'],
    answer:1,
    explanation:'L’application fournit la preuve côté réception. Le journal aide à confirmer qu’elle correspond bien à l’ouverture d’essai.',
  },
];

export function SignalLab({instruction}:{instruction:string}) {
  const [scenarioIndex, setScenarioIndex] = useState(0);
  const [placement, setPlacement] = useState<Stage | null>(null);
  const [hypothesis, setHypothesis] = useState<number | null>(null);
  const [dragging, setDragging] = useState(false);
  const scenario = scenarios[scenarioIndex];
  const placed = placement === scenario.stage;

  function changeScenario(index:number) {
    setScenarioIndex(index);
    setPlacement(null);
    setHypothesis(null);
    setDragging(false);
  }

  function place(stage:Stage) {
    if (!placed) setPlacement(stage);
  }

  return <section className="signal-lab" aria-labelledby="signal-lab-title">
    <header className="signal-lab-head">
      <h2 id="signal-lab-title"><Icon name="lab"/> Labo 2D · Trajet d’un événement</h2>
      <label className="signal-lab-scenario">
        Scénario
        <select value={scenarioIndex} onChange={event => changeScenario(Number(event.target.value))}>
          {scenarios.map((item,index) => <option key={item.stage} value={index}>{index + 1}. {item.title}</option>)}
        </select>
      </label>
    </header>
    <p>{instruction}</p>
    <div className="signal-lab-board">
      {!placed && <div className="signal-lab-event" draggable onDragStart={event => {
        event.dataTransfer.setData('text/plain', scenario.event);
        event.dataTransfer.effectAllowed = 'move';
        setDragging(true);
      }} onDragEnd={() => setDragging(false)}>
        <Icon name="note" size={19}/><span><strong>Observation de test</strong><br/>{scenario.event}</span>
      </div>}
      <ol className="signal-lab-topology" aria-label="Trajet du signal">
        {stages.map((stage,index) => {
          const selected = stage.id === placement;
          return <li key={stage.id}>
            {index > 0 && <span className="signal-lab-wire"><Icon name="arrow" size={20}/></span>}
            <button type="button" className="signal-lab-node"
              data-result={selected ? (placed ? 'correct' : 'retry') : undefined}
              aria-disabled={placed} onClick={() => place(stage.id)}
              onDragOver={event => {
                if (!dragging || placed) return;
                event.preventDefault();
                event.dataTransfer.dropEffect = 'move';
              }}
              onDrop={event => {
                if (!dragging || placed) return;
                event.preventDefault();
                setDragging(false);
                place(stage.id);
              }}>
              <span className="signal-lab-device"><Icon name={stage.icon} size={24}/></span>
              <strong>{stage.label}</strong><small>{stage.detail}</small>
              {selected && <span className="signal-lab-marker"><Icon name={placed ? 'check' : 'alert'} size={15}/>{placed ? 'Observation placée' : 'À revoir'}</span>}
            </button>
          </li>;
        })}
      </ol>
      <div className="signal-lab-placement" role="status">
        {placed ? <Fragment><strong>{stages.find(stage => stage.id === placement)?.label}</strong> · {scenario.event}</Fragment>
          : placement ? 'Relis l’observation et sélectionne l’endroit où elle a été relevée.' : 'Glisse l’observation sur une case ou sélectionne la case.'}
      </div>
    </div>
    {placed && <fieldset className="signal-lab-hypothesis">
      <legend>Quelle hypothèse ou vérification proposer ?</legend>
      {scenario.options.map((option,index) => <button key={option} type="button" className="button"
        aria-pressed={hypothesis === index} onClick={() => setHypothesis(index)}>{option}</button>)}
      <div className="signal-lab-answer" role="status">
        {hypothesis === scenario.answer ? scenario.explanation
          : hypothesis !== null ? 'Cette piste ne découle pas de l’observation. Essaie l’autre proposition.' : ''}
      </div>
    </fieldset>}
  </section>;
}
