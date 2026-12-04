import { lessons, tracks } from './catalog.ts';
import { dueIds, type State } from './model.ts';
import { Icon } from './ui.tsx';

export function Dashboard({state,now}:{state:State;now:number}) {
  const count = state.completed.length;
  const preferred = lessons.find(lesson => lesson.id === state.lastLesson && !state.completed.includes(lesson.id));
  const current = preferred ?? lessons.find(lesson => !state.completed.includes(lesson.id)) ?? lessons[0];
  const due = dueIds(state,now).length;
  const mastered = Object.values(state.cards).filter(card => card.streak >= 3).length;
  const progress = Math.round(count / lessons.length * 100);
  return <>
    <header className="dashboard-heading">
      <div><p className="eyebrow"><span className="live-dot"/> ESPACE DE FORMATION</p><h1 tabIndex={-1}>Tableau de bord</h1><p>Préparation au poste de technicien en systèmes de sécurité.</p></div>
      <span className="desk-tag"><Icon name="shield" size={16}/> Préparation SecurEasy</span>
    </header>
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero-content">
        <p className="hero-tag"><Icon name="bolt" size={15}/> Priorité Ajax</p>
        <h2 id="hero-title">{count === lessons.length ? 'Entretiens tes acquis' : 'Maîtrise l’écosystème Ajax'}</h2>
        <p>Étudie les équipements, vérifie tes acquis et entraîne-toi sur des situations de terrain.</p>
        <a className="button primary" href={count === lessons.length ? '#quiz' : `#cours/${current.id}`}>{count === lessons.length ? 'Ouvrir les quiz' : count ? 'Reprendre le parcours' : 'Commencer le parcours'} <Icon name="arrow" size={18}/></a>
      </div>
      <span className="hero-caption">Matériel illustratif</span>
    </section>
    <div className="stat-grid" aria-label="Progression">
      <article className="stat panel"><div className="icon-tile accent"><Icon name="book"/></div><div><span>Progression du parcours</span><strong>{progress} %</strong><small>{count} sur {lessons.length} leçons terminées</small></div></article>
      <article className="stat panel"><div className="icon-tile violet"><Icon name="repeat"/></div><div><span>Révisions à faire</span><strong>{due}</strong><small>{due ? 'Questions à revoir maintenant' : 'Aucune révision en attente'}</small></div></article>
      <article className="stat panel"><div className="icon-tile cyan"><Icon name="target"/></div><div><span>Questions consolidées</span><strong>{mastered}</strong><small>Trois bonnes réponses de suite</small></div></article>
    </div>
    <div className="dashboard-lower">
      <section className="panel dashboard-panel">
        <div className="section-top"><div><h2>Parcours de formation</h2><p>Les compétences à travailler</p></div><a className="text-link" href="#parcours">Voir le parcours <Icon name="chevron" size={16}/></a></div>
        <div className="track-rows">{Object.entries(tracks).map(([id,track],index) => {
          const trackLessons = lessons.filter(lesson => lesson.track === id);
          const done = trackLessons.filter(lesson => state.completed.includes(lesson.id)).length;
          return <a className="track-row" key={id} href={`#parcours/${id}`}>
            <span className={`icon-tile track-color-${index}`}><Icon name={track.icon} size={19}/></span>
            <span className="track-copy"><strong>{track.name}</strong><small>{trackLessons.length} {trackLessons.length === 1 ? 'leçon' : 'leçons'}{id === 'ajax' && ' · Prioritaire'}</small></span>
            <progress aria-label={`Progression ${track.name}`} value={done} max={trackLessons.length}/>
            <span className="row-score">{done}/{trackLessons.length}</span><Icon name="chevron" size={16}/>
          </a>;
        })}</div>
      </section>
      <section className="panel dashboard-panel today">
        <h2>Prochaine session</h2>
        <a className="session-card" href={state.session && !state.session.finished ? '#session' : `#cours/${current.id}`}>
          <span className="session-label">{state.session && !state.session.finished ? 'Session en cours' : tracks[current.track].short}</span>
          <strong>{state.session && !state.session.finished ? state.session.title : current.title}</strong>
          <span><Icon name={state.session && !state.session.finished ? 'quiz' : 'clock'} size={15}/> {state.session && !state.session.finished ? 'Reprendre la session' : `${current.minutes} min · Leçon`}</span>
          <Icon name="arrow" size={21}/>
        </a>
        <a className="utility-row" href="#revisions"><span className="icon-tile violet"><Icon name="repeat" size={18}/></span><span><strong>Revoir mes erreurs</strong><small>Reprendre les notions difficiles</small></span><Icon name="chevron" size={17}/></a>
        <a className="utility-row" href="#simulateur"><span className="icon-tile cyan"><Icon name="lab" size={18}/></span><span><strong>Cas de terrain</strong><small>S’exercer au diagnostic</small></span><Icon name="chevron" size={17}/></a>
      </section>
    </div>
  </>;
}
