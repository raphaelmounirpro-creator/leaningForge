import type { ReactNode } from 'react';
import { sources, type Source } from './catalog.ts';

const icons:Record<string,string> = {
  shield:'M12 22S4 18 4 10V5l8-3 8 3v5c0 8-8 12-8 12Z M9 12l2 2 4-4',
  home:'M3 11l9-8 9 8v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z M9 21v-7h6v7',
  book:'M12 6v14m0-14c-3-3-6-3-10-2v15c4-1 7-1 10 1 3-2 6-2 10-1V4c-4-1-7-1-10 2Z',
  box:'M21 7 12 3 3 7l9 4z M3 7v10l9 4 9-4V7m-9 4v10',
  list:'M9 6h12M9 12h12M9 18h12M3 6l1 1 2-2M3 12l1 1 2-2M3 18l1 1 2-2',
  quiz:'M8 3h8v4H8z M8 5H5v16h14V5h-3m-7 9 2 2 4-4',
  repeat:'M20 7H7a4 4 0 0 0-4 4m13-8 4 4-4 4M4 17h13a4 4 0 0 0 4-4m-13 8-4-4 4-4',
  exam:'M6 3h9l4 4v14H5V3h1m8 0v5h5m-10 4h6m-6 4h6',
  lab:'M9 3h6m-5 0v7l-6 9a1 1 0 0 0 1 2h14a1 1 0 0 0 1-2l-6-9V3M7 16h10',
  note:'M15 4H5v16h14v-8M10 15l1-4 7-7 3 3-7 7z',
  search:'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14Zm5-2 4 4',
  settings:'M12 3v3m0 12v3M3 12h3m12 0h3m-3.6-5.4 2-2m-14.8 15 2-2m0-11-2-2m15 15-2-2M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10Z',
  sun:'M12 3v2m0 14v2M3 12h2m14 0h2M6 6l1 1m10 10 1 1M6 18l1-1M17 7l1-1M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z',
  moon:'M20 15a9 9 0 0 1-11-11 9 9 0 1 0 11 11Z',
  layers:'m12 3 10 6-10 6L2 9l10-6z M2 13l10 6 10-6M2 17l10 6 10-6',
  network:'M9 3h6v6H9z M3 15h6v6H3zm12 0h6v6h-6zM12 9v3m-6 3v-3h12v3',
  bolt:'m13 2-9 12h7l-1 8 10-12h-7z',
  flame:'M12 22c5 0 8-3 8-7 0-3-2-5-4-7 0 3-1 4-2 4 1-5-2-8-4-10 0 4-1 6-4 9-1 1-2 3-2 5 0 3 3 6 8 6Z',
  scale:'M12 3v17m-5 1h10M4 6h16M6 6l-4 8h8zm12 0-4 8h8z',
  clock:'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Zm0-15v5l3 2',
  target:'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Zm0-5a5 5 0 1 0 0-10 5 5 0 0 0 0 10Z',
  chevron:'m9 6 6 6-6 6',
  arrow:'M4 12h15m-6-6 6 6-6 6',
  check:'m4 12 5 5L20 6',
  external:'M13 4h7v7m0-7L10 14m9-1v7H4V5h7',
  archive:'M3 6h18v4H3z M5 10v10h14V10m-9 4h4',
  phone:'M8 3h8a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm3 14h2',
  menu:'M4 6h16M4 12h16M4 18h16',
  close:'m5 5 14 14m0-14L5 19',
  alert:'M12 3 2 21h20L12 3Zm0 6v5m0 3v.1',
};

export function Icon({name,size=21}:{name:string;size?:number}) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={icons[name] ?? icons.book}/></svg>;
}

export function Header({eyebrow,title,description}:{eyebrow?:string;title:string;description:string}) {
  return <header className="page-heading">{eyebrow && <p className="eyebrow">{eyebrow}</p>}<h1 tabIndex={-1}>{title}</h1><p>{description}</p></header>;
}

export function RefLinks({ids}:{ids:readonly Source[]}) {
  return <ul className="refs">{ids.map(id => <li key={id}><a href={sources[id][1]} target="_blank" rel="noopener noreferrer">{sources[id][0]} <Icon name="external" size={14}/></a></li>)}</ul>;
}

export function Empty({icon,title,children}:{icon:string;title:string;children:ReactNode}) {
  return <section className="panel empty"><div className="icon-tile"><Icon name={icon}/></div><h2>{title}</h2><p>{children}</p></section>;
}

export function Art({shape}:{shape:string}) {
  return <div className={`equipment-art ${shape}`} aria-hidden="true"><span className="device"><i/><i/><i/><i/><i/><i/></span><span className="companion"/></div>;
}

export const date = new Intl.DateTimeFormat('fr-BE',{dateStyle:'medium',timeStyle:'short'});
