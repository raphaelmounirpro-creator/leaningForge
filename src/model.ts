import { lessons } from './catalog.ts';
import { procedures, questions } from './exercises.ts';
import { competencyMap } from './competencies.ts';

export const day = 86_400_000;
const intervals = [1, 3, 7, 14, 30, 60];
export const key = 'learningforge.v1';
export const backupKey = 'learningforge.v1.previous';
export const maxBackupBytes = 2_000_000;
export type Mode = 'quiz' | 'review' | 'errors' | 'exam';
export type Attempt = {question:string; choice:number; at:number};
export type Card = { streak:number; due:number; wrong:number; lastWrong:number; correct:boolean };
export type Note = {id:string; at:number; title:string; observation:string; action:string};
export type Session = {id:string; mode:Mode; title:string; ids:string[]; answers:number[]; cursor:number; finished:boolean; competency?:string};
export type Exam = {id:string; at:number; correct:number; count:number; title?:string};
export type Evidence = { summary:string; at:number };
export type State = {version:1; completed:string[]; lastLesson:string; checks:Record<string,number[]>; evidence:Record<string,Evidence>; cards:Record<string,Card>; attempts:Attempt[]; notes:Note[]; session:Session|null; exams:Exam[]; theme:'dark'|'light'};

export function initialState():State {
  return {version:1, completed:[], lastLesson:lessons[0].id, checks:{}, evidence:{}, cards:{}, attempts:[], notes:[], session:null, exams:[], theme:'dark'};
}

export const questionMap = new Map(questions.map(question => [question.id, question]));
const lessonIds = new Set(lessons.map(lesson => lesson.id));
const procedureMap = new Map(procedures.map(procedure => [procedure.id, procedure]));
const modes = new Set(['quiz','review','errors','exam']);

export function sessionFor(mode:Mode, title:string, ids:string[], id:string, random = Math.random):Session {
  const shuffled = [...new Set(ids)].filter(question => questionMap.has(question));
  for (let index = shuffled.length - 1; index > 0; index--) {
    const other = Math.floor(random() * (index + 1));
    [shuffled[index], shuffled[other]] = [shuffled[other], shuffled[index]];
  }
  return {id, mode, title, ids:shuffled, answers:[], cursor:0, finished:false};
}

export function answer(state:State, choice:number, now:number, sessionId:string, questionId:string):State {
  const session = state.session;
  if (!session || session.id !== sessionId || session.ids[session.cursor] !== questionId || session.finished || session.answers.length !== session.cursor) return state;
  const question = questionMap.get(questionId);
  if (!question || !Number.isInteger(choice) || choice < 0 || choice >= question.choices.length) return state;
  const correct = choice === question.answer;
  const previous = state.cards[question.id];
  const streak = correct ? Math.min((previous?.streak ?? 0) + 1, intervals.length) : 0;
  const card = {streak, due:now + (correct ? intervals[streak - 1] * day : 10 * 60_000),
    wrong:(previous?.wrong ?? 0) + Number(!correct), lastWrong:correct ? (previous?.lastWrong ?? 0) : now, correct};
  return {...state, cards:{...state.cards,[question.id]:card},
    attempts:[...state.attempts,{question:question.id,choice,at:now}].slice(-1500),
    session:{...session, answers:[...session.answers,choice]}};
}

export function next(state:State, now:number, id:string, cursor:number):State {
  const session = state.session;
  if (!session || session.id !== id || session.cursor !== cursor || session.finished || session.answers.length !== cursor + 1) return state;
  if (cursor + 1 < session.ids.length) return {...state, session:{...session,cursor:cursor + 1}};
  const score = getScore(session);
  const exams = session.mode === 'exam' ? [...state.exams,{id:session.id, at:now, correct:score, count:session.ids.length, title:session.title}].slice(-100) : state.exams;
  return {...state, exams, session:{...session,finished:true}};
}

export function getScore(session:Session) {
  return session.ids.reduce((score,id,index) => score + Number(questionMap.get(id)?.answer === session.answers[index]), 0);
}

export function dueIds(state:State, now:number) {
  return Object.entries(state.cards).filter(([,card]) => card.due <= now).sort((a,b) => a[1].due - b[1].due).map(([id]) => id);
}

const record = (value:unknown):value is Record<string,unknown> => typeof value === 'object' && value !== null && !Array.isArray(value);
const integer = (value:unknown, min:number, max:number): value is number =>
  typeof value === 'number' && Number.isSafeInteger(value) && value >= min && value <= max;
const stamp = (value:unknown): value is number => integer(value, 0, 8_640_000_000_000_000);
const str = (value:unknown, max:number):value is string => typeof value === 'string' && value.trim().length > 0 && value.length <= max;
const array = (value:unknown,max:number):value is unknown[] => Array.isArray(value) && value.length <= max;
const validChoice = (id:unknown, choice:unknown) => typeof id === 'string' && questionMap.has(id) && integer(choice,0,questionMap.get(id)!.choices.length - 1);
const uniqueStrings = (items:unknown[]) => new Set(items).size === items.length;

function validSession(value:unknown) {
  if (value === null) return true;
  if (!record(value) || !str(value.id,80) || !str(value.title,150) || typeof value.mode !== 'string' || !modes.has(value.mode)
    || !array(value.ids,questions.length) || !value.ids.length || !uniqueStrings(value.ids)
    || !value.ids.every(id => typeof id === 'string' && questionMap.has(id))
    || !array(value.answers,value.ids.length) || !integer(value.cursor,0,value.ids.length - 1)
    || (value.competency !== undefined && (value.mode !== 'quiz' || typeof value.competency !== 'string' || !competencyMap.has(value.competency)))
    || typeof value.finished !== 'boolean') return false;
  const ids = value.ids;
  return value.answers.every((choice,index) => validChoice(ids[index],choice))
    && (value.finished ? value.cursor === ids.length - 1 && value.answers.length === ids.length
      : value.answers.length === value.cursor || value.answers.length === value.cursor + 1);
}

export function possibleIdentifiers(text:string) {
  return /(?:https?:\/\/|www\.|[\w.+-]+@[\w.-]+\.[a-z]{2,}|(?:\b\d{1,3}\.){3}\d{1,3}\b|\+\d[\d .()-]{7,}|\b0\d(?:[ .()-]*\d){7,9}\b)/iu.test(text);
}

export function saveEvidence(state:State, id:string, summary:string, at:number):State {
  const item = competencyMap.get(id);
  if (!item || state.checks[id]?.length !== item.steps.length || !str(summary,1000) || possibleIdentifiers(summary) || !stamp(at)) return state;
  return {...state,evidence:{...state.evidence,[id]:{summary:summary.trim(),at}}};
}

export function markCheck(state:State, id:string, step:number, active:boolean):State {
  const procedure = procedureMap.get(id);
  if (!procedure || !integer(step,0,procedure.steps.length - 1)) return state;
  const latest = state.checks[id] ?? [];
  if (latest.includes(step) === active) return state;
  const steps = active ? [...latest,step] : latest.filter(value => value !== step);
  return {...state,checks:{...state.checks,[id]:steps}};
}

export function parseState(json:string):State {
  if (json.length > maxBackupBytes) throw new Error('Ce fichier dépasse la limite de sauvegarde.');
  const value:unknown = JSON.parse(json);
  if (!record(value) || value.version !== 1 || !str(value.lastLesson,60) || !lessonIds.has(value.lastLesson)
    || !array(value.completed,lessons.length) || !uniqueStrings(value.completed)
    || !value.completed.every(id => typeof id === 'string' && lessonIds.has(id))
    || !record(value.checks) || !record(value.cards) || !array(value.attempts,1500)
    || !array(value.notes,200) || !array(value.exams,100) || !validSession(value.session)
    || (value.theme !== 'light' && value.theme !== 'dark')) throw new Error('Structure de sauvegarde non reconnue.');
  for (const [id, steps] of Object.entries(value.checks)) {
    const procedure = procedureMap.get(id);
    if (!procedure || !array(steps,procedure.steps.length) || !uniqueStrings(steps)
      || !steps.every(step => integer(step,0,procedure.steps.length - 1))) throw new Error('Checklist invalide.');
  }
  const evidence = value.evidence === undefined ? {} : value.evidence;
  if (!record(evidence) || !Object.entries(evidence).every(([id,item]) =>
    competencyMap.has(id) && record(item) && str(item.summary,1000) && !possibleIdentifiers(item.summary) && stamp(item.at)
  )) throw new Error('Trace d’atelier invalide.');
  for (const [id, card] of Object.entries(value.cards)) {
    if (!questionMap.has(id) || !record(card) || !integer(card.streak,0,intervals.length) || !stamp(card.due)
      || !integer(card.wrong,0,Number.MAX_SAFE_INTEGER - 1) || !stamp(card.lastWrong) || typeof card.correct !== 'boolean') throw new Error('Carte de révision invalide.');
  }
  if (!value.attempts.every(item => record(item) && validChoice(item.question,item.choice) && stamp(item.at))) throw new Error('Historique invalide.');
  if (!value.notes.every(item => record(item) && str(item.id,80) && stamp(item.at) && str(item.title,100) && str(item.observation,1600)
    && str(item.action,1000) && !possibleIdentifiers([item.title,item.observation,item.action].join(' ')))
    || !uniqueStrings(value.notes.map(item => (item as Record<string,unknown>).id))) throw new Error('Note invalide ou contenant un identifiant apparent.');
  if (!value.exams.every(item => record(item) && str(item.id,80) && stamp(item.at) && integer(item.count,1,questions.length)
    && integer(item.correct,0,item.count) && (item.title === undefined || str(item.title,150)))) throw new Error('Résultat d’examen invalide.');
  const { completed, lastLesson, checks, cards, attempts, notes, session, exams, theme } = value;
  return {version:1, completed, lastLesson, checks, evidence, cards, attempts, notes, session, exams, theme} as State;
}

type StorageLike = Pick<Storage,'getItem'|'setItem'>;

export function loadState(storage:StorageLike):{state:State; status:string} {
  const current = storage.getItem(key);
  if (current !== null) {
    try { return {state:parseState(current),status:''}; } catch { /* Try the previous snapshot. */ }
  }
  const previous = storage.getItem(backupKey);
  if (previous !== null) {
    try { return {state:parseState(previous),status:'Copie locale précédente récupérée. Exporte-la pour la conserver.'}; } catch { /* Report the invalid copies. */ }
  }
  return {state:initialState(),status:current !== null || previous !== null ? 'Les copies locales sont illisibles. Tu peux restaurer un export.' : ''};
}

export function saveState(storage:StorageLike, state:State) {
  const serialized = JSON.stringify(state);
  if (serialized.length > maxBackupBytes) throw new Error('Sauvegarde trop volumineuse.');
  const prior = storage.getItem(key);
  if (prior === serialized) return;
  if (prior !== null) {
    let valid = false;
    try { parseState(prior); valid = true; } catch { /* Keep the last known good backup. */ }
    if (valid) storage.setItem(backupKey,prior);
  }
  storage.setItem(key,serialized);
}
