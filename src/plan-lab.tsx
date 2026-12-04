import { useState } from 'react';
import { Icon } from './ui.tsx';

const detectors = [
  {id:'D1', name:'Contact d’ouverture', room:'Entrée', inSchematic:true},
  {id:'D2', name:'Détecteur de mouvement', room:'Couloir', inSchematic:false},
] as const;
const confirmation = 'Le plan de la maquette situe D2 dans le couloir, mais le schéma de C1 ne le représente pas. Pouvez-vous confirmer si D2 est prévu sur C1, préciser sa liaison et transmettre les documents concordants avant réception ?';

function Equipment({id, name, icon = 'target'}:{id:string;name:string;icon?:string}) {
  return <span className="lab-equipment"><Icon name={icon} size={19}/><span><strong>{id}</strong><small>{name}</small></span></span>;
}

export function PlanLab({instruction}:{instruction:string}) {
  const [document, setDocument] = useState<'plan' | 'schema'>('plan');
  const [verified, setVerified] = useState(false);
  const [result, setResult] = useState('');
  const [draft, setDraft] = useState('');
  const [compare, setCompare] = useState(false);

  return <section className="signal-lab" aria-labelledby="plan-lab-title">
    <header className="signal-lab-head">
      <h2 id="plan-lab-title"><Icon name="lab"/> Labo 2D · Du plan au schéma</h2>
    </header>
    <p>{instruction}</p>
    <div className="signal-lab-board">
      <div className="lab-view-switch" role="group" aria-label="Document de la maquette">
        <button type="button" className="button" aria-pressed={document === 'plan'} onClick={() => setDocument('plan')}>Plan d’implantation</button>
        <button type="button" className="button" aria-pressed={document === 'schema'} onClick={() => setDocument('schema')}>Schéma de liaison</button>
      </div>
      {document === 'plan' ? <div className="lab-floorplan" aria-label="Plan d’implantation" role="group">
        {detectors.map(detector => <div className="lab-room" key={detector.id}>
          <strong>{detector.room}</strong><Equipment id={detector.id} name={detector.name}/>
        </div>)}
        <div className="lab-room"><strong>Local technique</strong><Equipment id="C1" name="Centrale" icon="archive"/></div>
      </div> : <ol className="signal-lab-topology lab-two-nodes" role="list" aria-label="Schéma de liaison">
        {detectors.filter(detector => detector.inSchematic).map(detector => <li key={detector.id}>
          <Equipment id={detector.id} name={detector.name}/>
        </li>)}
        <li><span className="signal-lab-wire"><Icon name="arrow" size={20}/></span><Equipment id="C1" name="Centrale" icon="archive"/></li>
      </ol>}
    </div>
    <form className="lab-form" onSubmit={event => {
      event.preventDefault();
      const answers = new FormData(event.currentTarget);
      const correct = detectors.every(detector => answers.get(`${detector.id}-plan`) === 'yes'
        && answers.get(`${detector.id}-schema`) === (detector.inSchematic ? 'yes' : 'no'));
      setVerified(correct);
      setResult(correct ? 'Tableau validé. Rédige une demande de confirmation pour l’écart relevé.'
        : 'Certaines présences ne correspondent pas aux documents. Compare à nouveau le plan et le schéma.');
    }}>
      <table className="lab-table">
        <caption>Tableau des détecteurs</caption>
        <thead><tr><th scope="col">Repère</th><th scope="col">Plan</th><th scope="col">Schéma</th></tr></thead>
        <tbody>{detectors.map(detector => <tr key={detector.id}>
          <th scope="row">{detector.id}</th>
          {(['plan','schema'] as const).map(field => <td key={field}>
            <select name={`${detector.id}-${field}`} required defaultValue="" aria-label={`${detector.id} sur le ${field === 'plan' ? 'plan' : 'schéma'}`}
              onChange={() => {setVerified(false);setResult('');setCompare(false);}}>
              <option value="" disabled>Choisir</option><option value="yes">Présent</option><option value="no">Absent</option>
            </select>
          </td>)}
        </tr>)}</tbody>
      </table>
      <button className="button" type="submit">Vérifier le tableau</button>
      <p className="signal-lab-answer" role="status">{result}</p>
    </form>
    {verified && <form className="lab-form" onSubmit={event => {event.preventDefault();if (draft.trim()) setCompare(true);}}>
      <label htmlFor="plan-lab-request">Demande de confirmation avant réception</label>
      <textarea id="plan-lab-request" rows={4} maxLength={1000} required value={draft} onChange={event => {setDraft(event.target.value);setCompare(false);}}/>
      <button className="button" type="submit" disabled={!draft.trim()}>Comparer avec un exemple</button>
      <div className="signal-lab-answer" role="status">
        {compare && <><strong>Exemple de demande</strong><p>{confirmation}</p><p>Vérifie que ta demande cite les deux documents, le repère D2 et ce qu’il faut confirmer avant réception.</p></>}
      </div>
    </form>}
  </section>;
}

const zones = [
  {id:'D1', name:'Entrée', clue:'Contrôler l’ouverture de la porte', answer:'ouverture', notice:'Notice du contact d’ouverture', test:'Ouvrir la porte d’essai et relever l’événement D1.'},
  {id:'D2', name:'Zone de passage', clue:'Détecter un déplacement dans le couloir', answer:'mouvement', notice:'Notice du détecteur de mouvement', test:'Traverser la zone d’essai et relever l’événement D2.'},
  {id:'S1', name:'Local de stockage', clue:'Rendre le signal d’essai perceptible sur place', answer:'signalisation', notice:'Notice du dispositif de signalisation', test:'Déclencher le scénario prévu sur le banc et observer le signal S1.'},
] as const;

export function CoverageLab({instruction}:{instruction:string}) {
  const [checked, setChecked] = useState(false);
  const [incorrect, setIncorrect] = useState<string[]>([]);
  return <section className="signal-lab" aria-labelledby="coverage-lab-title">
    <header className="signal-lab-head"><h2 id="coverage-lab-title"><Icon name="lab"/> Labo 2D · Plan de couverture</h2></header>
    <p>{instruction}</p>
    <form className="lab-form" onSubmit={event => {
      event.preventDefault();
      const values = new FormData(event.currentTarget);
      setIncorrect(zones.filter(zone => values.get(zone.id) !== zone.answer).map(zone => zone.id));
      setChecked(true);
    }}>
      <div className="signal-lab-board">
        <div className="lab-floorplan" role="group" aria-label="Plan de la maquette">
          {zones.map(zone => <div className="lab-room" key={zone.id}>
            <strong>{zone.name}</strong><Equipment id={zone.id} name={zone.clue}/>
            <label>Fonction <span className="sr-only">de {zone.id}</span>
              <select name={zone.id} defaultValue="" required onChange={() => setChecked(false)}>
                <option value="" disabled>Choisir</option><option value="ouverture">Ouverture</option>
                <option value="mouvement">Mouvement</option><option value="signalisation">Signalisation</option>
              </select>
            </label>
          </div>)}
        </div>
      </div>
      <label htmlFor="coverage-lab-notes">Notices et critères d’essai pour D1, D2 et S1</label>
      <textarea id="coverage-lab-notes" rows={4} maxLength={1500} placeholder="D1 · Notice à consulter · Résultat attendu"/>
      <button className="button" type="submit">Vérifier le plan</button>
      <p className="signal-lab-answer" role="status">{checked && (incorrect.length
        ? `Fonctions à revoir pour ${incorrect.join(', ')}.` : 'Les trois fonctions correspondent au plan. Compare tes critères avec les exemples.')}</p>
      {checked && incorrect.length === 0 && <dl className="lab-checks">
        {zones.map(zone => <div key={zone.id}><dt>{zone.id} · {zone.notice}</dt><dd>{zone.test}</dd></div>)}
      </dl>}
    </form>
  </section>;
}
