import { useCallback, useEffect, useRef, useState } from 'react';
import { backupKey, initialState, key, loadState, saveState, type State } from './model.ts';

function localSnapshot() {
  try { return loadState(window.localStorage); }
  catch { return {state:initialState(),status:'Stockage inaccessible. Garde cet onglet ouvert et exporte régulièrement.'}; }
}

export function useLearning() {
  const [snapshot,setSnapshot] = useState(localSnapshot);
  const current = useRef(snapshot.state);
  const unsaved = useRef(false);

  useEffect(() => {
    const refresh = (event:StorageEvent) => {
      if (unsaved.current || (event.key !== key && event.key !== backupKey && event.key !== null)) return;
      const updated = localSnapshot();
      current.current = updated.state;
      setSnapshot(updated);
    };
    addEventListener('storage',refresh);
    return () => removeEventListener('storage',refresh);
  },[]);

  const update = useCallback(async (change:(state:State)=>State) => {
    const commit = () => {
      const base = unsaved.current ? current.current : localSnapshot().state;
      const state = change(base);
      current.current = state;
      try {
        saveState(window.localStorage,state);
        unsaved.current = false;
        setSnapshot({state,status:''});
      } catch {
        unsaved.current = true;
        setSnapshot({state,status:'Enregistrement local impossible. Exporte les données avant de quitter.'});
      }
    };
    if (navigator.locks) await navigator.locks.request(key,commit);
    else commit();
  },[]);

  return {...snapshot,update};
}
