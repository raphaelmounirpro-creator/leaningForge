import { useState, type FormEvent } from 'react';
import { maxBackupBytes, parseState, possibleIdentifiers, type State } from './model.ts';
import { date, Empty, Header, Icon } from './ui.tsx';
import type { Update } from './library.tsx';

export function Notes({state,update}:{state:State;update:Update}) {
  const [message,setMessage] = useState('');
  const [deleting,setDeleting] = useState<string|null>(null);
  const [editing,setEditing] = useState<string|null>(null);
  const note = state.notes.find(item => item.id === editing);

  async function submit(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    const title = String(fields.get('title') ?? '').trim();
    const observation = String(fields.get('observation') ?? '').trim();
    const action = String(fields.get('action') ?? '').trim();
    if (!title || !observation || !action) return setMessage('Remplis les trois champs.');
    if (possibleIdentifiers([title,observation,action].join(' '))) return setMessage('Un numéro, une adresse réseau, un e-mail ou un lien paraît présent. Retire cet identifiant.');
    if (state.notes.length >= 200 && !editing) return setMessage('Le journal contient déjà 200 notes. Exporte-le avant de libérer de la place.');
    const saved = {id:editing ?? crypto.randomUUID(),at:Date.now(),title,observation,action};
    await update(current => {
      if (editing) return {...current,notes:current.notes.map(item => item.id === editing ? saved : item)};
      return current.notes.length < 200 ? {...current,notes:[...current.notes,saved]} : current;
    });
    form.reset();
    setEditing(null);
    setMessage(editing ? 'Note mise à jour.' : 'Note ajoutée au journal.');
  }

  return <><Header eyebrow="RETOUR D’EXPÉRIENCE" title="Journal terrain" description="Consigne les faits, le test mené et la leçon à retenir. Utilise des cas fictifs ou anonymisés."/>
    <div className="reading-grid notes-grid">
      <section className="panel content-panel"><h2>{editing ? 'Modifier la note' : 'Nouvelle note'}</h2><p>Écarte les noms, lieux, identifiants, codes d’accès et détails qui permettraient d’identifier une installation. Les adresses, liens et numéros reconnaissables sont filtrés.</p>
        <form className="stack" key={editing ?? 'new'} onSubmit={submit}>
          <label>Titre<input name="title" defaultValue={note?.title} maxLength={100} required placeholder="Ex. Réception d’un événement sur banc"/></label>
          <label>Observation et vérification<textarea name="observation" defaultValue={note?.observation} maxLength={1600} rows={4} required/></label>
          <label>Action ou leçon retenue<textarea name="action" defaultValue={note?.action} maxLength={1000} rows={3} required/></label>
          <label className="toggle"><input type="checkbox" required/><span>J’ai retiré les éléments identifiants.</span></label>
          <div className="actions"><button className="button primary">{editing ? 'Enregistrer la modification' : 'Enregistrer la note'}</button>
            {editing && <button className="button" type="button" onClick={() => setEditing(null)}>Annuler</button>}</div>
        </form>
        <p role="status">{message}</p>
      </section>
      <div className="notes-list">{state.notes.length ? [...state.notes].sort((a,b) => b.at - a.at).map(item => <article className="panel content-panel" key={item.id}>
        <p className="eyebrow">{date.format(item.at)}</p><h2>{item.title}</h2><p className="note-body">{item.observation}</p><p className="note-body"><strong>À retenir.</strong> {item.action}</p>
        <div className="actions">
          <button className="button" onClick={() => {setEditing(item.id);setDeleting(null);setMessage('');document.querySelector<HTMLInputElement>('input[name="title"]')?.focus();}}>Modifier</button>
          {deleting === item.id ? <><button className="button danger" onClick={async () => {await update(current => ({...current,notes:current.notes.filter(entry => entry.id !== item.id)}));setDeleting(null);if (editing === item.id) setEditing(null);setMessage('Note supprimée.');}}>Confirmer la suppression</button><button className="button" onClick={() => setDeleting(null)}>Conserver</button></> :
            <button className="button" onClick={() => setDeleting(item.id)}>Supprimer</button>}
        </div></article>) : <Empty icon="note" title="Aucun retour d’expérience">Tes notes apparaîtront ici après enregistrement.</Empty>}</div>
    </div>
  </>;
}

function download(state:State) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(state)],{type:'application/json'}));
  const link = document.createElement('a');
  link.href = url;
  link.download = `LearningForge-${new Date().toISOString().slice(0,10)}.json`;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url),30_000);
}

export function Preferences({state,update}:{state:State;update:Update}) {
  const [pending,setPending] = useState<State|null>(null);
  const [message,setMessage] = useState('');
  const [reading,setReading] = useState(false);
  return <><Header eyebrow="DONNÉES PERSONNELLES" title="Sauvegarde et préférences" description="Tes données sont enregistrées dans ce navigateur. Un export permet de les transférer vers un autre appareil."/>
    <section className="panel content-panel"><div className="icon-tile accent"><Icon name="archive"/></div><h2>Sauvegarde JSON</h2>
      <p>Le fichier contient tes leçons terminées, checklists, traces d’atelier, sessions, révisions et notes. Il est lisible en clair et doit être conservé dans un endroit privé.</p>
      <div className="actions"><button className="button primary" onClick={() => {download(state);setMessage('Export lancé.');}}>Exporter ma sauvegarde</button>
        <label className="file-control">Choisir un fichier JSON
          <input type="file" accept=".json,application/json" disabled={reading} onChange={async event => {
            const field = event.currentTarget;
            const file = field.files?.[0];
            field.value = '';
            setPending(null);
            setMessage('');
            if (!file) return;
            setReading(true);
            try {
              if (file.size > maxBackupBytes) throw new Error('Fichier trop volumineux.');
              setPending(parseState(await file.text()));
              setMessage('Sauvegarde reconnue. Confirme pour la restaurer.');
            } catch {setMessage('Import refusé. Sélectionne une sauvegarde LearningForge valide de moins de 2 Mo.');}
            finally {setReading(false);}
          }}/>
        </label>
      </div>
      {pending && <div className="feedback"><p>{pending.completed.length} leçons terminées, {pending.notes.length} notes et {pending.attempts.length} réponses. La restauration remplace les données actuelles de ce navigateur.</p>
        <div className="actions"><button className="button primary" onClick={async () => {await update(() => pending);setPending(null);setMessage('Sauvegarde restaurée dans l’espace de travail.');}}>Confirmer la restauration</button>
          <button className="button" onClick={() => {setPending(null);setMessage('Import annulé.');}}>Annuler</button></div>
      </div>}
      <p role="status">{reading ? 'Vérification du fichier…' : message}</p>
    </section>
    <section className="panel content-panel spaced"><h2>Apparence</h2><div className="filters" aria-label="Thème">{(['dark','light'] as const).map(theme => <button key={theme} aria-pressed={state.theme === theme} onClick={() => void update(current => ({...current,theme}))}><Icon name={theme === 'dark' ? 'moon' : 'sun'} size={18}/>{theme === 'dark' ? 'Sombre' : 'Clair'}</button>)}</div></section>
  </>;
}
