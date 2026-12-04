import { StrictMode, useEffect, useRef, useState, type FormEvent } from 'react';
import { createRoot } from 'react-dom/client';
import { lessons } from './catalog.ts';
import { CompetenciesView } from './competency-view.tsx';
import { Dashboard } from './dashboard.tsx';
import { EquipmentView, LessonView, Path, ProceduresView, SearchView, type Start } from './library.tsx';
import { Notes, Preferences } from './personal.tsx';
import { Exams, QuizMenu, Review, SessionView, Simulator } from './training.tsx';
import { dueIds, sessionFor, type Session } from './model.ts';
import { useLearning } from './useLearning.ts';
import { Empty, Header, Icon } from './ui.tsx';
import './style.css';

const nav = [
  {group:'Formation',items:[['accueil','home','Tableau de bord'],['parcours','book','Parcours de formation'],['competences','target','Compétences métier'],['materiel','box','Fiches matériel'],['procedures','list','Procédures']]},
  {group:'Entraînement',items:[['quiz','quiz','Quiz'],['revisions','repeat','Révisions & erreurs'],['examens','exam','Examens blancs'],['simulateur','lab','Simulateur de pannes']]},
  {group:'Mon espace',items:[['journal','note','Journal terrain'],['recherche','search','Bibliothèque'],['sauvegarde','settings','Sauvegarde']]},
];

function fromHash() {
  const [page, ...rest] = (location.hash.slice(1) || 'accueil').split('/');
  try {return {page,detail:decodeURIComponent(rest.join('/'))};}
  catch {return {page,detail:''};}
}

function App() {
  const [{page,detail},setRoute] = useState(fromHash);
  const [query,setQuery] = useState(() => fromHash().page === 'recherche' ? fromHash().detail : '');
  const [menu,setMenu] = useState(false);
  const [pending,setPending] = useState<Session|null>(null);
  const [now,setNow] = useState(Date.now);
  const {state,status,update} = useLearning();
  const main = useRef<HTMLElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const firstRender = useRef(true);
  const due = dueIds(state,now).length;

  useEffect(() => {
    const onHash = () => {
      const route = fromHash();
      setRoute(route);
      setMenu(false);
      if (route.page === 'recherche') setQuery(route.detail);
    };
    addEventListener('hashchange',onHash);
    const interval = setInterval(() => setNow(Date.now()),20_000);
    return () => {removeEventListener('hashchange',onHash);clearInterval(interval);};
  },[]);

  useEffect(() => {
    if (firstRender.current) {firstRender.current = false;return;}
    const target = page === 'materiel' && /^equipement-\d+$/.test(detail) ? document.getElementById(detail) : null;
    if (target) {target.tabIndex = -1;target.focus(); target.scrollIntoView({block:'start'});return;}
    window.scrollTo(0,0);
    main.current?.querySelector('h1')?.focus({preventScroll:true});
  },[page,detail]);

  useEffect(() => {
    if (page === 'cours' && lessons.some(lesson => lesson.id === detail)) {
      void update(current => current.lastLesson === detail ? current : {...current,lastLesson:detail});
    }
  },[page,detail,update]);

  useEffect(() => {
    if (pending && !dialog.current?.open) dialog.current?.showModal();
    else if (!pending && dialog.current?.open) dialog.current.close();
  },[pending]);

  useEffect(() => {
    if (page === 'session') main.current?.querySelector('h1')?.focus({preventScroll:true});
  },[page,state.session?.cursor,state.session?.finished]);

  function searchSubmit(event:FormEvent) {
    event.preventDefault();
    location.hash = query.trim() ? `recherche/${encodeURIComponent(query.trim())}` : 'recherche';
  }

  async function launch(session:Session) {
    await update(current => ({...current,session}));
    setPending(null);
    setNow(Date.now());
    location.hash = 'session';
  }

  const start:Start = (mode,title,ids,competency) => {
    if (!ids.length) return;
    const session = {...sessionFor(mode,title,ids,crypto.randomUUID()),competency};
    if (state.session && !state.session.finished) setPending(session);
    else void launch(session);
  };

  const lesson = page === 'cours' ? lessons.find(item => item.id === detail) : undefined;
  const sessionPage = state.session?.competency ? 'competences' : state.session?.mode === 'exam' ? 'examens' : state.session?.mode === 'quiz' ? 'quiz' : 'revisions';
  const active = page === 'cours' ? 'parcours' : page === 'session' ? sessionPage : page;
  const heading = nav.flatMap(item => item.items).find(item => item[0] === active)?.[2] ?? 'LearningForge';
  let view;
  switch (page) {
    case 'accueil': view = <Dashboard state={state} now={now}/>; break;
    case 'parcours': view = <Path selected={detail} state={state}/>; break;
    case 'competences': view = <CompetenciesView selected={detail} state={state} update={update} start={start}/>; break;
    case 'cours': view = lesson && <LessonView lesson={lesson} state={state} update={update} start={start}/>; break;
    case 'materiel': view = <EquipmentView selected={detail}/>; break;
    case 'procedures': view = <ProceduresView selected={detail} state={state} update={update}/>; break;
    case 'quiz': view = <QuizMenu state={state} start={start}/>; break;
    case 'revisions': view = <Review state={state} now={now} start={start}/>; break;
    case 'examens': view = <Exams state={state} start={start}/>; break;
    case 'session': view = <SessionView key={`${state.session?.id}-${state.session?.cursor}`} session={state.session} update={update}/>; break;
    case 'simulateur': view = <Simulator/>; break;
    case 'journal': view = <Notes state={state} update={update}/>; break;
    case 'recherche': view = <SearchView query={detail}/>; break;
    case 'sauvegarde': view = <Preferences state={state} update={update}/>; break;
  }
  return <div className="app" data-theme={state.theme}>
    <a className="skip" href="#main-content" onClick={event => {event.preventDefault();main.current?.focus();}}>Aller au contenu</a>
    <aside id="sidebar" className={`sidebar ${menu ? 'open' : ''}`} aria-label="Barre latérale">
      <a className="brand" href="#accueil"><img src="./forge.svg" width="39" height="39" alt=""/><span><strong>LearningForge</strong><small>Security Technician Edition</small></span></a>
      <nav className="nav" aria-label="Navigation principale">{nav.map(group => <section key={group.group}>
        <p>{group.group}</p>{group.items.map(([id,icon,label]) => <a key={id} href={`#${id}`} aria-current={active === id ? 'page' : undefined}><Icon name={icon} size={19}/><span>{label}</span>{id === 'revisions' && due > 0 && <small className="nav-count">{due}</small>}</a>)}
      </section>)}</nav>
      <a className="sidebar-bottom" href="#sauvegarde"><span className="icon-tile"><Icon name="archive" size={17}/></span><span><strong>Espace personnel</strong><small>Stockage local</small></span></a>
    </aside>
    <div className="workspace">
      <div className="topbar">
        <div className="top-location"><button className="icon-button mobile-menu" type="button" aria-controls="sidebar" aria-expanded={menu} aria-label={menu ? 'Fermer le menu' : 'Ouvrir le menu'} onClick={() => setMenu(!menu)}><Icon name={menu ? 'close' : 'menu'}/></button><span>{heading}</span></div>
        <form className="global-search" role="search" onSubmit={searchSubmit}><button type="submit" className="search-trigger" aria-label="Lancer la recherche"><Icon name="search" size={19}/></button>
          <input ref={search} aria-label="Rechercher dans LearningForge" value={query} onChange={event => setQuery(event.target.value)} maxLength={120} placeholder="Rechercher…"/></form>
        <button className="icon-button" aria-label={state.theme === 'dark' ? 'Activer le thème clair' : 'Activer le thème sombre'} onClick={() => void update(current => ({...current,theme:current.theme === 'dark' ? 'light' : 'dark'}))}><Icon name={state.theme === 'dark' ? 'sun' : 'moon'}/></button>
      </div>
      <main id="main-content" ref={main} tabIndex={-1} className="container">
        {status && <p className="status" role="alert"><Icon name="alert" size={19}/>{status} <a href="#sauvegarde">Ouvrir la sauvegarde</a></p>}
        {view ?? <><Header title="Page introuvable" description="Ce lien ne correspond à aucun contenu du parcours."/><Empty icon="book" title="Retour à la formation"><a href="#parcours">Voir le parcours</a></Empty></>}
        <footer><span>LearningForge</span><span>Support personnel de formation indépendant</span><a href="#recherche">Sources et documentation</a></footer>
      </main>
    </div>
    <dialog ref={dialog} onCancel={() => setPending(null)} aria-labelledby="replace-title">
      <h2 id="replace-title">Une session est en cours</h2><p>Ouvrir une nouvelle session remplace la session en cours. Les réponses déjà validées restent dans tes révisions.</p>
      <div className="actions"><a className="button" href="#session" onClick={() => setPending(null)}>Reprendre ma session</a>
        <button className="button primary" onClick={() => pending && void launch(pending)}>Ouvrir la nouvelle session</button>
        <button className="button" onClick={() => setPending(null)}>Annuler</button></div>
    </dialog>
  </div>;
}

createRoot(document.getElementById('root')!).render(<StrictMode><App/></StrictMode>);
