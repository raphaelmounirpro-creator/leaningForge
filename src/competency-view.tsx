import { useState } from 'react';
import { lessons } from './catalog.ts';
import { competencies, competencyMap, competencySources } from './competencies.ts';
import { questions } from './exercises.ts';
import type { Start, Update } from './library.tsx';
import { markCheck, possibleIdentifiers, saveEvidence, type State } from './model.ts';
import { date, Header, Icon, RefLinks } from './ui.tsx';

type Competency = (typeof competencies)[number];
const questionIds = new Map(competencies.map(item => [
  item.id,questions.filter(question => item.lessonIds.includes(question.lesson)).map(question => question.id),
]));

function progress(item:Competency,state:State) {
  const ids = questionIds.get(item.id)!;
  const read = item.lessonIds.filter(id => state.completed.includes(id)).length;
  const correct = ids.filter(id => state.cards[id]?.correct).length;
  const checks = state.checks[item.id]?.length ?? 0;
  const ready = read === item.lessonIds.length && correct === ids.length && checks === item.steps.length && Boolean(state.evidence[item.id]);
  return {ids,read,correct,checks,ready};
}

export function CompetenciesView({selected,state,update,start}:{selected:string;state:State;update:Update;start:Start}) {
  const item = competencyMap.get(selected);
  if (item) return <Workshop key={item.id} item={item} state={state} update={update} start={start}/>;
  if (selected) return <><Header title="Compétence introuvable" description="Choisis un atelier dans la liste des compétences."/><a className="button" href="#competences">Revenir aux compétences</a></>;
  const count = competencies.filter(competency => progress(competency,state).ready).length;
  const next = competencies.find(competency => !progress(competency,state).ready);
  return <>
    <Header title="Compétences métier" description="Suis le parcours dans l’ordre proposé, des bases de chantier au diagnostic et à la remise au client."/>
    <section className="panel content-panel skill-overview">
      <div><h2>{count} sur {competencies.length} auto-évaluées</h2><p>Une compétence est auto-évaluée quand les leçons, les dernières réponses au quiz et la trace d’atelier satisfont les critères.</p></div>
      {next && <a className="button primary" href={`#competences/${next.id}`}>Continuer mon parcours<Icon name="chevron" size={16}/></a>}
      <progress aria-label="Compétences auto-évaluées" value={count} max={competencies.length}/>
    </section>
    <ol className="panel content-panel competency-list">
      {competencies.map((competency,index) => {
        const status = progress(competency,state);
        return <li key={competency.id}>
          <a className="lesson-row skill-row" href={`#competences/${competency.id}`}>
            <span className="skill-number">{index + 1}</span><span><strong>{competency.title}</strong>
              <small>{status.read}/{competency.lessonIds.length} leçons · {status.correct}/{status.ids.length} réponses · {status.checks}/{competency.steps.length} critères</small>
            </span>
            <Icon name={status.ready ? 'check' : 'chevron'} size={18}/>{status.ready && <span className="sr-only">Auto-évaluée</span>}
          </a>
        </li>;
      })}
    </ol>
    <section className="panel content-panel spaced">
      <h2>Qualification professionnelle</h2>
      <p>Cette grille sert à ton auto-évaluation. Pour préparer une évaluation supervisée et vérifier les formations, conditions d’exercice et attestations qui s’appliquent à ton rôle, consulte les organismes compétents.</p>
      <RefLinks ids={['sfmq','besafe','ifapme','job']}/>
    </section>
  </>;
}

function Workshop({item,state,update,start}:{item:Competency;state:State;update:Update;start:Start}) {
  const [draft,setDraft] = useState<string|null>(null);
  const [error,setError] = useState('');
  const status = progress(item,state);
  const saved = state.evidence[item.id];
  const checks = state.checks[item.id] ?? [];
  const summary = draft ?? saved?.summary ?? '';
  const next = competencies[competencies.indexOf(item) + 1];
  return <>
    <a className="back-link" href="#competences">← Compétences métier</a>
    <Header title={item.title} description={status.ready ? 'Compétence auto-évaluée' : 'En cours d’apprentissage'}/>
    <div className="reading-grid">
      <div className="skill-detail">
        <section className="panel content-panel">
          <h2>Leçons et connaissances</h2>
          <div className="track-rows">{item.lessonIds.map(id => {
            const lesson = lessons.find(entry => entry.id === id)!;
            const done = state.completed.includes(id);
            return <a className="lesson-row" key={id} href={`#cours/${id}`}>
              <Icon name={done ? 'check' : 'book'} size={18}/><span><strong>{lesson.title}</strong><small>{done ? 'Terminée' : `${lesson.minutes} min`}</small></span><Icon name="chevron" size={16}/>
            </a>;
          })}</div>
          <div className="actions">
            <button type="button" className="button" onClick={() => start('quiz',item.title,status.ids,item.id)}>Quiz de la compétence</button>
            {state.session?.competency === item.id && !state.session.finished && <a className="button" href="#session">Reprendre le quiz</a>}
            <span className="muted">{status.correct}/{status.ids.length} dernières réponses correctes</span>
          </div>
        </section>
        <section className="panel content-panel">
          <h2>Atelier pratique</h2>
          <p>{item.scenario}</p>
          <h3>Résultat attendu</h3><p>{item.deliverable}</p>
          <details className="workshop-debrief"><summary>Comparer avec le corrigé indicatif</summary><p>{item.debrief}</p></details>
          <fieldset className="checklist">
            <legend>Critères à observer sur la maquette ou le dossier d’exercice</legend>
            {item.steps.map((step,index) => <label key={step}>
              <input type="checkbox" checked={checks.includes(index)} onChange={event => {
                const active = event.currentTarget.checked;
                void update(current => markCheck(current,item.id,index,active));
              }}/>{step}
            </label>)}
          </fieldset>
          <form className="stack evidence-form" onSubmit={async event => {
            event.preventDefault();
            if (!summary.trim() || possibleIdentifiers(summary)) {
              setError('Décris un résultat observable sans adresse réseau, lien ni coordonnées.');
              return;
            }
            let accepted = false;
            await update(current => {
              const nextState = saveEvidence(current,item.id,summary,Date.now());
              accepted = nextState !== current;
              return nextState;
            });
            if (accepted) setDraft(current => current === summary ? null : current);
            else setError('Les critères d’atelier ont changé. Vérifie les cases avant de réessayer.');
          }}>
            <label htmlFor="evidence-summary">Trace d’atelier anonymisée</label>
            <textarea id="evidence-summary" aria-describedby="evidence-help" rows={4} maxLength={1000} value={summary} onChange={event => {setDraft(event.currentTarget.value);setError('');}}/>
            <small id="evidence-help">Note l’essai réalisé, le résultat observé et la réserve éventuelle. Coche tous les critères observés avant d’enregistrer.</small>
            {error && <p role="alert">{error}</p>}
            <div className="actions">
              <button className="button primary" type="submit" disabled={checks.length !== item.steps.length || !summary.trim() || (saved?.summary === summary && !error)}>Enregistrer la trace</button>
              <span aria-live="polite" className="muted">{saved && `Trace enregistrée le ${date.format(saved.at)}`}</span>
            </div>
          </form>
        </section>
        {next && <div><a className="button" href={`#competences/${next.id}`}>Compétence suivante<Icon name="chevron" size={16}/></a></div>}
      </div>
      <aside className="panel content-panel sources-aside"><h2>Sources de la compétence</h2><RefLinks ids={competencySources(item)}/></aside>
    </div>
  </>;
}
