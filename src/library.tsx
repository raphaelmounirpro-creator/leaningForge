import { lessons, sources, tracks, type Domain, type Lesson } from './catalog.ts';
import { equipment, procedures, questions } from './exercises.ts';
import { markCheck, type State } from './model.ts';
import { competencies, competencyMap } from './competencies.ts';
import { Art, Empty, Header, Icon, RefLinks } from './ui.tsx';
import { SignalLab } from './signal-lab.tsx';
import { CoverageLab, PlanLab } from './plan-lab.tsx';
import { DiagramLab } from './diagram-lab.tsx';
import { diagramLessons } from './diagram-lessons.ts';

export type Update = (update:(state:State)=>State)=>Promise<void>;
export type Start = (mode:'quiz'|'review'|'errors'|'exam', title:string, ids:string[], competency?:string)=>void;
const searchText = (value:string) => value.normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase().trim();

export function Path({selected,state}:{selected:string;state:State}) {
  const domains = Object.keys(tracks) as Domain[];
  const items = domains.includes(selected as Domain) ? [selected as Domain] : domains;
  return <><Header eyebrow="APPRENDRE" title="Parcours de formation" description="Commence par Ajax, puis complète tes compétences de maintenance et de diagnostic."/>
    <p><a className="button primary" href="#competences">Suivre la progression métier<Icon name="chevron" size={16}/></a></p>
    <nav className="filters" aria-label="Domaines du parcours">
      <a aria-current={items.length > 1 ? 'true' : undefined} href="#parcours">Tous les domaines</a>
      {domains.map(id => <a key={id} href={`#parcours/${id}`} aria-current={items.length === 1 && id === selected ? 'true' : undefined}>{tracks[id].short}</a>)}
    </nav>
    <div className="path-grid">{items.map(id => {
      const track = tracks[id];
      const trackLessons = lessons.filter(lesson => lesson.track === id);
      return <section className="panel content-panel" key={id}>
        <div className="section-top"><div className="icon-tile accent"><Icon name={track.icon}/></div>{id === 'ajax' && <span className="pill">Prioritaire</span>}</div>
        <h2>{track.name}</h2><p>{track.intro}</p>
        <div className="track-rows">{trackLessons.map(lesson => <a className="lesson-row" key={lesson.id} href={`#cours/${lesson.id}`}>
          <Icon name={state.completed.includes(lesson.id) ? 'check' : 'book'} size={18}/><span><strong>{lesson.title}</strong><small>{lesson.minutes} min{state.completed.includes(lesson.id) && ' · Terminée'}</small></span><Icon name="chevron" size={16}/>
        </a>)}</div>
      </section>;
    })}</div>
    <div className="panel context-note"><h2>Contexte de préparation</h2><p>La priorité Ajax et la maintenance des anciens systèmes Paradox et Daitem reflètent ce que tu as appris en entretien. Le site d’emploi public décrit les missions de technicien. Les exercices et checklists sont des supports pédagogiques indépendants.</p><RefLinks ids={['job']}/></div>
  </>;
}

export function LessonView({lesson,state,update,start}:{lesson:Lesson;state:State;update:Update;start:Start}) {
  const done = state.completed.includes(lesson.id);
  const next = lessons[lessons.indexOf(lesson) + 1];
  const lessonQuestions = questions.filter(question => question.lesson === lesson.id).map(question => question.id);
  const diagram = diagramLessons[lesson.id];
  let practice = <section className="practice"><div className="icon-tile accent"><Icon name="lab"/></div><div><h2>À pratiquer</h2><p>{lesson.practice}</p></div></section>;
  if (lesson.id === 'ajax-hub') practice = <SignalLab instruction={lesson.practice}/>;
  if (lesson.id === 'site-plans') practice = <PlanLab instruction={lesson.practice}/>;
  if (lesson.id === 'intrusion-install') practice = <CoverageLab instruction={lesson.practice}/>;
  if (diagram) practice = <DiagramLab key={lesson.id} diagram={diagram} instruction={lesson.practice}/>;
  return <><a className="back-link" href={`#parcours/${lesson.track}`}>← {tracks[lesson.track].name}</a>
    <Header eyebrow={`LEÇON · ${lesson.minutes} MIN`} title={lesson.title} description={lesson.intro}/>
    <div className="reading-grid">
      <article className="panel content-panel reading">
        {lesson.sections.map(([title,text]) => <section key={title}><h2>{title}</h2><p>{text}</p></section>)}
        {practice}
        <div className="actions">
          <button className="button primary" disabled={done} onClick={() => void update(current => current.completed.includes(lesson.id) ? current : {...current,completed:[...current.completed,lesson.id]})}><Icon name="check" size={18}/>{done ? 'Leçon terminée' : 'Marquer comme terminée'}</button>
          <button className="button" onClick={() => start('quiz',lesson.title,lessonQuestions)}>Quiz de la leçon</button>
          {done && next && <a className="button" href={`#cours/${next.id}`}>Leçon suivante</a>}
        </div>
      </article>
      <aside className="panel content-panel sources-aside"><h2>Sources de la leçon</h2><RefLinks ids={lesson.refs}/>
        {competencies.filter(item => item.lessonIds.includes(lesson.id)).map(item =>
          <p key={item.id}><a className="text-link" href={`#competences/${item.id}`}><Icon name="target" size={17}/>{item.title}</a></p>)}
      </aside>
    </div>
  </>;
}

export function EquipmentView({selected}:{selected:string}) {
  const options = [...new Set(equipment.map(item => item.track))];
  const items = equipment.filter(item => !options.includes(selected as Domain) || item.track === selected);
  return <><Header eyebrow="DOCUMENTATION" title="Fiches matériel" description="Identifie le rôle de chaque équipement. Les visuels sont des schémas indicatifs."/>
    <nav className="filters" aria-label="Filtrer le matériel"><a href="#materiel" aria-current={!options.includes(selected as Domain) ? 'true' : undefined}>Tout le matériel</a>
      {options.map(id => <a key={id} href={`#materiel/${id}`} aria-current={selected === id ? 'true' : undefined}>{tracks[id].short}</a>)}
    </nav>
    <div className="equipment-grid">{items.map(item => <article className="panel equipment" key={item.name} id={`equipement-${equipment.indexOf(item)}`}>
      <Art shape={item.shape}/><div className="content-panel"><p className="eyebrow">{item.type}</p><h2>{item.name}</h2><p>{item.intro}</p>
        <dl>{item.facts.map(([title,value]) => <div key={title}><dt>{title}</dt><dd>{value}</dd></div>)}</dl><RefLinks ids={item.refs}/>
      </div>
    </article>)}</div>
  </>;
}

export function ProceduresView({state,update,selected}:{state:State;update:Update;selected:string}) {
  const visible = selected ? procedures.filter(item => item.id === selected) : procedures;
  return <><Header eyebrow="PRATIQUER" title="Procédures et checklists" description="Trames de formation à adapter au matériel, au site et aux consignes du responsable habilité."/>
    {selected && <a className="back-link" href="#procedures">← Toutes les checklists</a>}
    <div className="path-grid">{visible.map(item => {
      const checked = state.checks[item.id] ?? [];
      return <section className="panel content-panel" key={item.id}>
        <div className="section-top"><span className="pill">{tracks[item.track].short}</span><span className="muted" aria-live="polite">{checked.length}/{item.steps.length} vérifiés</span></div>
        <h2>{item.title}</h2><p>{item.intro}</p>
        <fieldset className="checklist"><legend className="sr-only">Étapes de {item.title}</legend>{item.steps.map((step,index) => <label key={step}><input type="checkbox" checked={checked.includes(index)} onChange={event => {
          const active = event.target.checked;
          void update(current => markCheck(current,item.id,index,active));
        }}/><span>{step}</span></label>)}</fieldset>
        <RefLinks ids={item.refs}/>
        {competencyMap.has(item.id) && <p><a className="text-link" href={`#competences/${item.id}`}>Ouvrir l’atelier complet</a></p>}
      </section>;
    })}</div>
    {!visible.length && <Empty icon="list" title="Checklist introuvable">Reviens à la liste pour choisir une checklist.</Empty>}
  </>;
}

const searchIndex = [
  ...lessons.map(item => ({title:item.title,brief:item.intro,body:[...item.sections.flat(),item.practice].join(' '),type:'Leçon',href:`#cours/${item.id}`})),
  ...competencies.map(item => ({title:item.title,brief:item.scenario,body:item.deliverable,type:'Compétence',href:`#competences/${item.id}`})),
  ...equipment.map(item => ({title:item.name,brief:item.intro,body:item.facts.flat().join(' '),type:'Matériel',href:`#materiel/equipement-${equipment.indexOf(item)}`})),
  ...procedures.map(item => ({title:item.title,brief:item.intro,body:item.steps.join(' '),type:'Checklist',href:`#procedures/${item.id}`})),
  ...Object.entries(sources).map(([id,[title,href]]) => ({title,href,brief:id === 'job' ? 'Contexte professionnel' : 'Document de référence',body:'',type:'Documentation'})),
].map(item => ({...item,terms:searchText(`${item.title} ${item.brief} ${item.body}`)}));

export function SearchView({query}:{query:string}) {
  const terms = searchText(query).split(/\s+/).filter(Boolean);
  const results = terms.length ? searchIndex.filter(item => terms.every(term => item.terms.includes(term))) : [];
  return <><Header eyebrow="BIBLIOTHÈQUE" title="Recherche" description="Recherche dans les leçons, le matériel, les checklists et la documentation."/>
    {results.length ? <section className="panel content-panel"><h2>{results.length} résultat{results.length > 1 ? 's' : ''}</h2>
      <ul className="result-list">{results.map(item => <li key={item.href}><a href={item.href} target={item.href.startsWith('https:') ? '_blank' : undefined} rel={item.href.startsWith('https:') ? 'noopener noreferrer' : undefined}><div><span className="eyebrow">{item.type}</span><strong>{item.title}</strong><p>{item.brief}</p></div><Icon name={item.href.startsWith('https:') ? 'external' : 'chevron'}/></a></li>)}</ul>
    </section> : <Empty icon="search" title={terms.length ? 'Aucun résultat' : 'Que veux-tu retrouver ?'}>{terms.length ? 'Essaie un terme plus court ou une référence de matériel.' : 'Utilise le champ de recherche. Par exemple : Jeweller, PoE ou RGIE.'}</Empty>}
    <section className="panel content-panel bibliography"><h2>Bibliothèque des sources</h2><RefLinks ids={Object.keys(sources) as (keyof typeof sources)[]}/></section>
  </>;
}
