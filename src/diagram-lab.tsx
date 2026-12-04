import { useState } from 'react';
import { Icon } from './ui.tsx';
import type { Diagram } from './diagram-lessons.ts';

export function DiagramLab({diagram,instruction}:{diagram:Diagram;instruction:string}) {
  const [scenarioIndex, setScenarioIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [answer, setAnswer] = useState<number | null>(null);
  const scenario = diagram.scenarios[scenarioIndex];
  const found = selected === scenario.point;

  return <section className="signal-lab" aria-labelledby="diagram-lab-title">
    <header className="signal-lab-head">
      <h2 id="diagram-lab-title"><Icon name="lab"/> Labo 2D · {diagram.title}</h2>
      {diagram.scenarios.length > 1 && <label className="signal-lab-scenario">Scénario
        <select value={scenarioIndex} onChange={event => {
          setScenarioIndex(Number(event.target.value));
          setSelected(null);
          setAnswer(null);
        }}>
          {diagram.scenarios.map((item,index) => <option key={item.name} value={index}>{item.name}</option>)}
        </select>
      </label>}
    </header>
    <p>{instruction}</p>
    <div className="signal-lab-board">
      <div className="lab-observation"><p>{scenario.observation}</p><p><strong>{scenario.prompt}</strong></p></div>
      <ol className={`signal-lab-topology lab-topology lab-${scenario.layout ?? 'chain'}`}
        data-count={scenario.nodes.length} role="list" aria-label="Schéma fonctionnel de la maquette">
        {scenario.nodes.map(([name,detail,icon],index) => <li key={name}>
          {index > 0 && <span className="signal-lab-wire"><Icon name="arrow" size={20}/></span>}
          <button type="button" className="signal-lab-node" aria-disabled={found} data-result={selected === index ? (found ? 'correct' : 'retry') : undefined}
            onClick={() => {if (!found) setSelected(index);}}>
            <span className="signal-lab-device"><Icon name={icon} size={24}/></span>
            <strong>{name}</strong><small>{detail}</small>
            {selected === index && <span className="signal-lab-marker"><Icon name={found ? 'check' : 'alert'} size={15}/>{found ? 'Maillon repéré' : 'À revoir'}</span>}
          </button>
        </li>)}
      </ol>
      <p className="signal-lab-placement" role="status">{found ? scenario.evidence
        : selected !== null ? 'Relis le constat et essaie un autre maillon.' : 'Sélectionne un maillon du schéma.'}</p>
    </div>
    {found && <fieldset className="signal-lab-hypothesis">
      <legend>{scenario.question}</legend>
      {scenario.options.map((option,index) => <button key={option} type="button" className="button"
        aria-pressed={answer === index} onClick={() => setAnswer(index)}>{option}</button>)}
      <p className="signal-lab-answer" role="status">{answer === scenario.answer ? scenario.correction
        : answer !== null ? 'Relis les preuves du scénario et essaie l’autre réponse.' : ''}</p>
    </fieldset>}
  </section>;
}
