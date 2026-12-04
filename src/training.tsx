import { useState } from 'react';
import { lessons, tracks } from './catalog.ts';
import { cases, questions } from './exercises.ts';
import { answer, dueIds, getScore, next, questionMap, type State, type Session } from './model.ts';
import { date, Empty, Header, Icon, RefLinks } from './ui.tsx';
import type { Start, Update } from './library.tsx';

export function QuizMenu({start,state}:{start:Start;state:State}) {
  return <><Header eyebrow="S’ENTRAÎNER" title="Quiz de connaissances" description="Vérifie tes acquis par domaine. Chaque réponse est expliquée et alimente tes révisions."/>
    {state.session && !state.session.finished && <p><a className="button primary" href="#session">Reprendre la session en cours</a></p>}
    <div className="path-grid">{Object.entries(tracks).map(([id,track]) => {
      const ids = questions.filter(question => lessons.some(lesson => lesson.id === question.lesson && lesson.track === id)).map(question => question.id);
      return <section className="panel content-panel" key={id}><div className="icon-tile accent"><Icon name={track.icon}/></div><h2>{track.name}</h2><p>{ids.length} questions</p>
        <button className="button" onClick={() => start('quiz',track.name,ids)}>Lancer le quiz</button></section>;
    })}</div>
  </>;
}

export function Review({state,now,start}:{state:State;now:number;start:Start}) {
  const due = dueIds(state,now);
  const archives = Object.entries(state.cards).filter(([,card]) => card.wrong > 0).sort((a,b) => b[1].lastWrong - a[1].lastWrong);
  const active = archives.filter(([,card]) => !card.correct).map(([id]) => id);
  const future = Object.values(state.cards).filter(card => card.due > now).sort((a,b) => a.due - b.due)[0];
  return <><Header eyebrow="MÉMORISER" title="Révisions et journal des erreurs" description="Une erreur revient après 10 minutes. Les bonnes réponses espacent les rappels de 1 à 60 jours."/>
    <div className="two-grid">
      <section className="panel content-panel"><div className="icon-tile violet"><Icon name="repeat"/></div><h2>{due.length} à réviser</h2><p>{future ? `Prochain rappel programmé le ${date.format(future.due)}.` : 'Fais un quiz pour créer tes premières cartes.'}</p>
        <button className="button primary" disabled={!due.length} onClick={() => start('review','Révision espacée',due)}>Démarrer la révision</button></section>
      <section className="panel content-panel"><div className="icon-tile accent"><Icon name="target"/></div><h2>{active.length} à retravailler</h2><p>Reprends tout de suite les questions dont la dernière réponse est incorrecte.</p>
        <button className="button" disabled={!active.length} onClick={() => start('errors','Réentraînement ciblé',active)}>Retravailler mes erreurs</button></section>
    </div>
    {archives.length ? <section className="panel content-panel spaced"><h2>Historique des erreurs</h2>
      <div className="error-list">{archives.map(([id,card]) => {
        const question = questionMap.get(id)!;
        const previous = state.attempts.findLast(item => item.question === id && item.choice !== question.answer);
        return <details key={id}><summary><span>{question.text}</span><small>{card.wrong} erreur{card.wrong > 1 ? 's' : ''} · {card.correct ? 'Corrigée' : 'À retravailler'}</small></summary>
          {previous && <p><strong>Dernière réponse incorrecte.</strong> {question.choices[previous.choice]}</p>}
          <p><strong>Réponse attendue.</strong> {question.choices[question.answer]}</p><p>{question.why}</p>
          <a className="text-link" href={`#cours/${question.lesson}`}>Revoir la leçon</a>
        </details>;
      })}</div>
    </section> : <div className="spaced"><Empty icon="target" title="Le journal est encore vide">Les erreurs des quiz et examens apparaîtront ici avec leur correction.</Empty></div>}
  </>;
}

export function Exams({state,start}:{state:State;start:Start}) {
  const pool = (track:string) => questions.filter(question => lessons.some(lesson => lesson.id === question.lesson && lesson.track === track));
  const sample = (track:string,count:number) => {
    const items = pool(track);
    const shuffled = Array.from(items);
    for (let index = shuffled.length - 1; index > 0; index--) {
      const other = Math.floor(Math.random() * (index + 1));
      [shuffled[index],shuffled[other]] = [shuffled[other],shuffled[index]];
    }
    return shuffled.slice(0,count).map(question => question.id);
  };
  return <><Header eyebrow="S’ÉVALUER" title="Examens blancs" description="Réponds aux questions à ton rythme puis retrouve ton score et les explications à la fin."/>
    {state.session?.mode === 'exam' && !state.session.finished && <p><a className="button primary" href="#session">Reprendre l’examen en cours</a></p>}
    <div className="two-grid">
      <section className="panel content-panel"><div className="icon-tile accent"><Icon name="shield"/></div><h2>Écosystème Ajax</h2><p>12 questions sur les centrales, détecteurs et scénarios de recette.</p><button className="button primary" onClick={() => start('exam','Examen Ajax',sample('ajax',12))}>Démarrer l’examen Ajax</button></section>
      <section className="panel content-panel"><div className="icon-tile cyan"><Icon name="exam"/></div><h2>Technicien polyvalent</h2><p>Deux questions par domaine, soit {Object.keys(tracks).length * 2} questions.</p><button className="button" onClick={() => start('exam','Examen polyvalent',Object.keys(tracks).flatMap(track => sample(track,2)))}>Démarrer l’examen polyvalent</button></section>
    </div>
    <section className="panel content-panel spaced"><h2>Résultats sauvegardés</h2>{state.exams.length ? <ul className="history">{[...state.exams].reverse().map(exam => <li key={exam.id}><span>{exam.title && <><strong>{exam.title}</strong><br/></>}{date.format(exam.at)}</span><strong>{exam.correct}/{exam.count} · {Math.round(exam.correct/exam.count*100)} %</strong></li>)}</ul> : <p>Aucun examen terminé pour le moment.</p>}</section>
  </>;
}

export function SessionView({session,update}:{session:Session|null;update:Update}) {
  const [picked,setPicked] = useState<number|null>(null);
  if (!session) return <><Header title="Session" description="Choisis un quiz, une révision ou un examen."/><a className="button primary" href="#quiz">Voir les quiz</a></>;
  const returnTo = session.competency ? `#competences/${session.competency}` : session.mode === 'exam' ? '#examens' : '#quiz';
  if (session.finished) {
    const score = getScore(session);
    return <><Header eyebrow="RÉSULTAT" title={session.title} description={session.mode === 'exam' ? 'L’examen est enregistré dans ton historique.' : 'La session est terminée. Les réponses alimentent tes révisions.'}/>
      <section className="panel content-panel score-panel"><div className="icon-tile accent"><Icon name="target"/></div><h2>{score} / {session.ids.length}</h2><p>{Math.round(score/session.ids.length*100)} % de bonnes réponses</p><div className="actions"><a className="button primary" href={returnTo}>{session.competency ? 'Revenir à la compétence' : 'Voir les autres sessions'}</a><a className="button" href="#revisions">Aller aux révisions</a></div></section>
      <section className="panel content-panel spaced"><h2>Corrections</h2><div className="error-list">{session.ids.map((id,index) => {
        const question = questionMap.get(id)!;
        return <details key={id}><summary><span>{question.text}</span><small>{session.answers[index] === question.answer ? 'Correct' : 'Incorrect'}</small></summary>
          <p>Ta réponse. {question.choices[session.answers[index]]}</p><p>Réponse attendue. {question.choices[question.answer]}</p><p>{question.why}</p>
          <a className="text-link" href={`#cours/${question.lesson}`}>Relire la leçon</a>
        </details>;
      })}</div></section>
    </>;
  }
  const id = session.ids[session.cursor];
  const question = questionMap.get(id)!;
  const lesson = lessons.find(item => item.id === question.lesson)!;
  const submitted = session.answers[session.cursor];
  const answered = submitted !== undefined;
  const exam = session.mode === 'exam';
  const review = answered && !exam;
  return <><a className="back-link" href={returnTo}>← Quitter et reprendre plus tard</a>
    <Header eyebrow={exam ? 'EXAMEN BLANC' : 'ENTRAÎNEMENT'} title={session.title} description={`Question ${session.cursor + 1} sur ${session.ids.length}`}/>
    <section className="panel content-panel question-panel">
      <progress className="wide-progress" aria-label="Questions répondues" value={session.answers.length} max={session.ids.length}/>
      <fieldset className="options"><legend>{question.text}</legend>{question.choices.map((choice,index) => <label key={choice} className={`option ${review && question.answer === index ? 'good' : ''} ${review && submitted === index && submitted !== question.answer ? 'bad' : ''}`}>
        <input type="radio" name="answer" checked={(answered ? submitted : picked) === index} disabled={answered} onChange={() => setPicked(index)}/><span>{choice}</span></label>)}</fieldset>
      {answered && <div role="status" className={`feedback ${review && submitted !== question.answer ? 'incorrect' : ''}`}>
        <strong>{exam ? 'Réponse enregistrée' : submitted === question.answer ? 'Bonne réponse' : 'À revoir'}</strong>
        {review && <><p>{question.why}</p><RefLinks ids={lesson.refs}/></>}
      </div>}
      <div className="actions">{answered ? <button className="button primary" onClick={() => void update(current => next(current,Date.now(),session.id,session.cursor))}>{session.cursor + 1 === session.ids.length ? 'Voir mon résultat' : 'Question suivante'}</button> :
        <button className="button primary" disabled={picked === null} onClick={() => picked !== null && void update(current => answer(current,picked,Date.now(),session.id,id))}>Valider ma réponse</button>}</div>
    </section>
  </>;
}

export function Simulator() {
  const [index,setIndex] = useState(0);
  const [choice,setChoice] = useState<number|null>(null);
  const current = cases[index];
  return <><Header eyebrow="ATELIER" title="Simulateur de pannes" description="Analyse un cas fictif et choisis l’observation ou la vérification qui fait avancer le diagnostic."/>
    <nav className="filters" aria-label="Choisir un cas">{cases.map((item,itemIndex) => <button aria-pressed={index === itemIndex} key={item.title} onClick={() => {setIndex(itemIndex);setChoice(null);}}>{tracks[item.track].short}</button>)}</nav>
    <section className="panel content-panel question-panel"><div className="icon-tile cyan"><Icon name="lab"/></div><h2>{current.title}</h2><p>{current.context}</p>
      <fieldset className="options"><legend>Quelle est ta prochaine étape ?</legend>{current.options.map((option,optionIndex) => <button className={`option option-button ${choice !== null && optionIndex === current.answer ? 'good' : ''} ${choice === optionIndex && choice !== current.answer ? 'bad' : ''}`} type="button" key={option} onClick={() => setChoice(optionIndex)} disabled={choice !== null}>{option}</button>)}</fieldset>
      {choice !== null && <div className={`feedback ${choice !== current.answer ? 'incorrect' : ''}`} role="status"><strong>{choice === current.answer ? 'Bonne piste' : 'Vérification à revoir'}</strong><p>{current.why}</p></div>}
      {choice !== null && <button className="button" onClick={() => setChoice(null)}>Rejouer ce cas</button>}
    </section>
  </>;
}
