import assert from 'node:assert/strict';
import test from 'node:test';
import { lessons, sources, tracks } from '../src/catalog.ts';
import { competencies } from '../src/competencies.ts';
import { cases, equipment, procedures, questions } from '../src/exercises.ts';
import { answer, backupKey, day, dueIds, getScore, initialState, key, loadState, markCheck, next, parseState, possibleIdentifiers, saveEvidence, saveState, sessionFor } from '../src/model.ts';

const question = questions[0];
const wrong = (question.answer + 1) % question.choices.length;
const now = 1234567;
const fresh = () => ({...initialState(), session:sessionFor('quiz','Quiz',[question.id],'s1')});

test('Chaque leçon a trois questions avec des réponses et références valides', () => {
  assert.equal(questions.length,lessons.length * 3);
  assert.equal(new Set(questions.map(item => item.id)).size,questions.length);
  for (const lesson of lessons) {
    assert.equal(questions.filter(item => item.lesson === lesson.id).length,3);
    assert.ok(lesson.refs.length);
    assert.ok(lesson.refs.every(id => id in sources));
  }
  for (const item of questions) assert.ok(item.choices[item.answer] && item.why);
  for (const item of cases) assert.ok(item.options[item.answer] && item.why);
  for (const item of [...equipment,...procedures]) assert.ok(item.refs.length);
});

test('Le parcours métier recense toutes les leçons, sources et domaines avec une grille exploitable', () => {
  const lessonIds = new Set(lessons.map(item => item.id));
  assert.equal(lessonIds.size,lessons.length);
  assert.deepEqual(new Set(competencies.flatMap(item => item.lessonIds)),lessonIds);
  assert.deepEqual(new Set(lessons.flatMap(item => item.refs)),new Set(Object.keys(sources)));
  assert.deepEqual(new Set(cases.map(item => item.track)),new Set(Object.keys(tracks)));
  assert.equal(new Set(procedures.map(item => item.id)).size,procedures.length);
  assert.ok(competencies.every(item => item.steps.length && item.deliverable && item.scenario));
});

test('La trace d’atelier exige les critères et reste compatible avec une sauvegarde antérieure', () => {
  const legacy:Partial<ReturnType<typeof initialState>> = {...initialState(),completed:['ajax-hub']};
  delete legacy.evidence;
  const old = parseState(JSON.stringify(legacy));
  assert.deepEqual(old.completed,['ajax-hub']);
  assert.deepEqual(old.evidence,{});
  const {id,steps} = competencies[0];
  assert.equal(saveEvidence(old,id,'Une trace',now),old);
  const checked = steps.reduce((state,_,index) => markCheck(state,id,index,true),old);
  assert.equal(markCheck(checked,id,0,true),checked);
  assert.equal(markCheck(checked,id,steps.length,true),checked);
  assert.equal(saveEvidence(checked,id,'test@example.be',now),checked);
  const saved = saveEvidence(checked,id,'Résultat observé sur le banc.',now);
  assert.deepEqual(parseState(JSON.stringify(saved)),saved);
  assert.throws(() => parseState(JSON.stringify({...saved,evidence:{inconnue:{summary:'Trace',at:now}}})),/atelier/);
});

test('Réponse incorrecte, réentraînement immédiat et échéance à 10 minutes', () => {
  const first = answer(fresh(),wrong,now,'s1',question.id);
  assert.equal(first.cards[question.id].wrong,1);
  assert.equal(first.cards[question.id].correct,false);
  assert.deepEqual(dueIds(first,now),[]);
  assert.deepEqual(dueIds(first,now + 600000),[question.id]);
  assert.equal(answer(first,wrong,now,'s1',question.id),first);
  assert.equal(getScore(first.session!),0);
});

test('Bonnes réponses successives, puis réinitialisation de la série', () => {
  let state = fresh();
  for (const interval of [1,3,7,14,30,60,60]) {
    const session = sessionFor('review','Révision',[question.id],'s1');
    state = answer({...state,session},question.answer,now,'s1',question.id);
    assert.equal(state.cards[question.id].due,now + interval * day);
  }
  state = answer({...state,session:fresh().session},wrong,now,'s1',question.id);
  assert.equal(state.cards[question.id].streak,0);
});

test('Un examen repris conserve sa réponse et se finalise une seule fois', () => {
  const exam = {...initialState(),session:sessionFor('exam','Examen',[question.id],'exam1')};
  assert.equal(next(exam,now,'exam1',0),exam);
  const started = answer(exam,question.answer,now,'exam1',question.id);
  const reloaded = parseState(JSON.stringify(started));
  const finished = next(reloaded,now,'exam1',0);
  assert.equal(finished.session?.finished,true);
  assert.equal(finished.exams[0].correct,1);
  assert.equal(next(finished,now,'exam1',0),finished);
});

test('La restauration refuse une version, une réponse et un domaine de stockage non valides', () => {
  assert.throws(() => parseState(JSON.stringify({...initialState(),version:2})));
  assert.throws(() => parseState(JSON.stringify({...fresh(),session:{...fresh().session,answers:[400]}})));
  assert.throws(() => parseState(JSON.stringify({...initialState(),checks:JSON.parse('{"__proto__":[1]}')})));
  assert.throws(() => parseState(JSON.stringify({...fresh(),session:{...fresh().session,cursor:1}})));
  assert.throws(() => parseState(JSON.stringify({...initialState(),notes:[{id:'one',at:now,title:'Test',observation:'Exemple test@example.be',action:'Essai'}]})));
});

test('La dernière copie valide est récupérée si la principale devient illisible', () => {
  const memory = new Map<string,string>();
  const storage = {getItem:(name:string) => memory.get(name) ?? null, setItem:(name:string,value:string) => {memory.set(name,value);}};
  const first = {...initialState(),completed:[lessons[0].id]};
  saveState(storage,first);
  saveState(storage,{...first,theme:'light'});
  assert.equal(loadState(storage).state.theme,'light');
  memory.set(key,'{"broken":');
  assert.equal(loadState(storage).state.completed[0],lessons[0].id);
  assert.match(loadState(storage).status,/récupérée/);
  saveState(storage,{...first,theme:'light'});
  assert.equal(memory.get(backupKey),JSON.stringify(first));
});

test('Le filtre reconnaît certaines coordonnées et conserve une note de banc', () => {
  for (const input of ['test@example.be','192.0.2.47','www.example.com','+32 499 00 11 22','0499 00 11 22']) assert.equal(possibleIdentifiers(input),true);
  assert.equal(possibleIdentifiers('Banc fictif. Lien présent à 09:12, config. 12 V.'),false);
});
