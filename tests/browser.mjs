import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { chromium } from 'playwright-core';
import { lessons } from '../src/catalog.ts';
import { questions } from '../src/exercises.ts';
import { diagramLessons } from '../src/diagram-lessons.ts';

const require = createRequire(import.meta.url);
const child = spawn(process.execPath,['serve.mjs'],{env:{...process.env,LEARNINGFORGE_PORT:'0'},stdio:['ignore','pipe','inherit'],windowsHide:true});
const ready = await Promise.race([
  once(child.stdout,'data').then(([buffer]) => buffer.toString().trim()),
  once(child,'exit').then(() => {throw new Error('Le serveur local s’est arrêté avant le démarrage.');}),
]);
const browserPath = process.env.LEARNINGFORGE_BROWSER ?? 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
let browser;

try {
  assert.match(ready,/^http:\/\/127\.0\.0\.1:\d+$/);
  const headers = await fetch(ready);
  assert.equal(headers.status,200);
  assert.match(headers.headers.get('content-security-policy'),/default-src 'self'/);
  browser = await chromium.launch({executablePath:browserPath,headless:true,args:['--disable-gpu','--no-first-run']});
  const context = await browser.newContext({viewport:{width:1440,height:950},acceptDownloads:true});
  const page = await context.newPage();
  const clientErrors = [];
  page.on('pageerror',error => clientErrors.push(error.message));
  page.on('console',message => {if (message.type() === 'error') clientErrors.push(message.text());});
  const heading = title => page.getByRole('heading',{name:title,exact:true});
  const button = name => page.getByRole('button',{name,exact:true});
  const navigate = async hash => {
    await page.goto(`${ready}/#${hash}`);
    await page.locator('h1').waitFor();
  };
  const axe = await readFile(require.resolve('axe-core/axe.min.js'),'utf8');
  const audit = async label => {
    const violations = await page.evaluate(async script => {
      (0,eval)(script);
      const results = await window.axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}});
      return results.violations.map(item => ({id:item.id,nodes:item.nodes.map(node => node.target)}));
    },axe);
    assert.deepEqual(violations,[],label);
  };
  const screenshot = kind => process.env.LEARNINGFORGE_SCREENSHOTS ? page.screenshot({path:`${process.env.LEARNINGFORGE_SCREENSHOTS}/${kind}.png`,fullPage:true}) : Promise.resolve();
  await navigate('accueil');
  await heading('Tableau de bord').waitFor();
  assert.equal(await page.getByRole('link',{name:'Commencer le parcours'}).count(),1);
  assert.equal((await fetch(`${ready}/atelier.jpg`)).status,200);
  await screenshot('learningforge-desktop');
  await page.keyboard.press('Tab');
  assert.match(await page.evaluate(() => document.activeElement?.textContent ?? ''),/Aller au contenu/);
  await page.keyboard.press('Enter');
  assert.equal(await page.evaluate(() => document.activeElement?.id),'main-content');
  await audit('Tableau de bord sombre');
  await page.getByRole('link',{name:'Commencer le parcours'}).click();
  await heading('Comprendre la centrale Ajax').waitFor();
  const lab = page.getByRole('region',{name:'Labo 2D · Trajet d’un événement'});
  const scenario = lab.getByRole('combobox',{name:'Scénario'});
  const hypothesis = lab.getByRole('group',{name:'Quelle hypothèse ou vérification proposer ?'});
  const stage = name => lab.getByRole('button',{name:new RegExp('^' + name)});
  assert.equal(await hypothesis.count(),0);
  await stage('Détecteur').click();
  assert.match(await lab.getByRole('status').textContent(),/Relis l’observation/);
  assert.equal(await hypothesis.count(),0);
  await lab.locator('[draggable=true]').dragTo(stage('Centrale'));
  await hypothesis.waitFor();
  await hypothesis.getByRole('button').nth(1).click();
  assert.match(await hypothesis.getByRole('status').textContent(),/Essaie l’autre proposition/);
  await hypothesis.getByRole('button').first().click();
  assert.match(await hypothesis.getByRole('status').textContent(),/réception par la centrale/);
  await audit('Labo 2D après placement');
  await screenshot('learningforge-lab-desktop');
  await page.setViewportSize({width:390,height:844});
  await scenario.selectOption('1');
  assert.equal(await hypothesis.count(),0);
  await stage('Détecteur').focus();
  await page.keyboard.press('Enter');
  await hypothesis.waitFor();
  await screenshot('learningforge-lab-mobile');
  for (const [index,destination] of [['2','Liaison extérieure'],['3','Destinataire']]) {
    await scenario.selectOption(index);
    assert.equal(await hypothesis.count(),0);
    await stage(destination).click();
    await hypothesis.waitFor();
  }
  await page.setViewportSize({width:1440,height:950});
  await button('Marquer comme terminée').click();
  await button('Leçon terminée').waitFor();
  await page.reload();
  await button('Leçon terminée').waitFor();
  await button('Quiz de la leçon').click();
  await page.getByRole('radio').first().check();
  await button('Valider ma réponse').click();
  await page.getByRole('status').waitFor();
  await page.reload();
  await button('Question suivante').waitFor();
  await button('Question suivante').click();
  await page.getByRole('radio').last().check();
  await button('Valider ma réponse').click();
  await button('Question suivante').click();
  await page.getByRole('radio').nth(1).check();
  await button('Valider ma réponse').click();
  await button('Voir mon résultat').click();
  await heading('Corrections').waitFor();
  await page.getByRole('link',{name:'Aller aux révisions'}).click();
  await heading('Révisions et journal des erreurs').waitFor();
  const stateBefore = await page.evaluate(() => JSON.parse(localStorage.getItem('learningforge.v1')));
  assert.equal(stateBefore.attempts.length,3);
  assert.equal(stateBefore.completed[0],'ajax-hub');

  const wrongIds = Object.keys(stateBefore.cards).filter(id => !stateBefore.cards[id].correct);
  if (!wrongIds.length) {
    await navigate('cours/ajax-hub');
    await button('Quiz de la leçon').click();
    const text = await page.locator('fieldset legend').textContent();
    const correctChoice = text.includes('DoorProtect') ? 1 : text.includes('destinataire') ? 0 : 2;
    await page.getByRole('radio').nth((correctChoice+1)%3).check();
    await button('Valider ma réponse').click();
    await page.getByText('À revoir',{exact:true}).waitFor();
    await navigate('revisions');
  }
  await button('Retravailler mes erreurs').click();
  if (await page.getByRole('dialog').isVisible()) await button('Ouvrir la nouvelle session').click();
  await heading('Réentraînement ciblé').waitFor();

  await navigate('procedures');
  const checkbox = page.getByRole('checkbox').first();
  await checkbox.click();
  await page.waitForFunction(() => document.querySelector('input[type="checkbox"]').checked);
  await page.reload();
  assert.equal(await checkbox.isChecked(),true);
  const secondTab = await context.newPage();
  await secondTab.goto(`${ready}/#procedures`);
  await secondTab.getByRole('checkbox').nth(1).click();
  await page.waitForFunction(() => document.querySelectorAll('input[type="checkbox"]:checked').length >= 2);
  await secondTab.close();

  await navigate('journal');
  await page.getByLabel('Titre',{exact:true}).fill('Essai sur banc');
  await page.getByLabel('Observation et vérification').fill('Contact test@example.be');
  await page.getByLabel('Action ou leçon retenue').fill('Vérifier la chronologie.');
  await page.getByLabel('J’ai retiré les éléments identifiants.').check();
  await button('Enregistrer la note').click();
  await page.getByText('Un numéro, une adresse réseau', {exact:false}).waitFor();
  await page.getByLabel('Observation et vérification').fill('Le détecteur a répondu lors du test de démonstration.');
  await button('Enregistrer la note').click();
  await heading('Essai sur banc').waitFor();
  await button('Modifier').click();
  await page.getByLabel('Titre',{exact:true}).fill('Essai édité');
  await page.getByLabel('J’ai retiré les éléments identifiants.').check();
  await button('Enregistrer la modification').click();
  await heading('Essai édité').waitFor();
  await audit('Journal terrain');

  const input = page.getByRole('searchbox').or(page.getByRole('textbox',{name:'Rechercher dans LearningForge'}));
  await input.fill('reglementation');
  await input.press('Enter');
  await heading('Recherche').waitFor();
  await input.fill('MotionProtect');
  await input.press('Enter');
  await page.getByRole('link',{name:/Matériel MotionProtect Jeweller/}).click();
  await heading('MotionProtect Jeweller').waitFor();
  assert.match(await page.evaluate(() => document.activeElement?.id),/equipement-/);
  await navigate('simulateur');
  await button('Réseaux').click();
  await button('Vérifier le budget global et les allocations par port').click();
  await page.getByText('Bonne piste',{exact:true}).waitFor();

  await navigate('examens');
  await button('Démarrer l’examen Ajax').click();
  await button('Ouvrir la nouvelle session').click();
  await heading('Examen Ajax').waitFor();
  for (let index = 0; index < 12; index++) {
    await page.getByText(`Question ${index + 1} sur 12`,{exact:true}).waitFor();
    await page.getByRole('radio').first().check();
    await button('Valider ma réponse').click();
    await page.getByText('Réponse enregistrée',{exact:true}).waitFor();
    await button(index === 11 ? 'Voir mon résultat' : 'Question suivante').click();
  }
  await heading('Corrections').waitFor();
  await navigate('examens');
  await page.getByText('Examen Ajax',{exact:true}).waitFor();
  await navigate('competences');
  await heading('Compétences métier').waitFor();
  await audit('Liste des compétences');
  await page.getByRole('link',{name:/Mettre en service un contrôle d’accès/}).click();
  await heading('Mettre en service un contrôle d’accès').waitFor();
  await audit('Atelier contrôle d’accès');
  await screenshot('learningforge-atelier-desktop');
  for (const id of ['access-basics','access-receipt']) {
    await navigate(`cours/${id}`);
    await button('Marquer comme terminée').click();
    await button('Leçon terminée').waitFor();
  }
  await navigate('competences/recette-acces');
  await button('Quiz de la compétence').click();
  for (let index = 0; index < 6; index++) {
    await page.getByText(`Question ${index + 1} sur 6`,{exact:true}).waitFor();
    const prompt = await page.locator('fieldset legend').textContent();
    const question = questions.find(item => prompt?.includes(item.text));
    assert.ok(question);
    await page.getByRole('radio').nth(question.answer).check();
    await button('Valider ma réponse').click();
    await button(index === 5 ? 'Voir mon résultat' : 'Question suivante').click();
  }
  await page.getByRole('link',{name:'Revenir à la compétence'}).click();
  const summary = page.getByLabel('Trace d’atelier anonymisée');
  await summary.fill('Le badge de maquette est accepté à dix heures et refusé hors plage.');
  assert.equal(await button('Enregistrer la trace').isDisabled(),true);
  const criteria = await page.getByRole('checkbox').all();
  for (const [index,checkbox] of criteria.entries()) {
    await checkbox.click();
    await page.waitForFunction(count => document.querySelectorAll('input[type="checkbox"]:checked').length === count,index + 1);
  }
  await button('Enregistrer la trace').click();
  await page.getByText('Compétence auto-évaluée',{exact:true}).waitFor();
  await page.reload();
  await page.getByText('Compétence auto-évaluée',{exact:true}).waitFor();
  await navigate('recherche/vid%C3%A9osurveillance');
  await page.getByRole('link',{name:/Compétence Mettre en service une vidéosurveillance/}).waitFor();
  await navigate('sauvegarde');
  const downloadEvent = page.waitForEvent('download');
  await button('Exporter ma sauvegarde').click();
  const downloaded = await downloadEvent;
  const exportPath = await downloaded.path();
  const snapshot = JSON.parse(await readFile(exportPath,'utf8'));
  assert.equal(snapshot.notes[0].title,'Essai édité');
  assert.equal(snapshot.exams.length,1);
  assert.equal(snapshot.evidence['recette-acces'].summary,'Le badge de maquette est accepté à dix heures et refusé hors plage.');
  const file = page.getByLabel('Choisir un fichier JSON');
  await file.setInputFiles({name:'invalid.json',mimeType:'application/json',buffer:Buffer.from('{"version":123}')});
  await page.getByText('Import refusé.',{exact:false}).waitFor();
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await file.setInputFiles({name:'learningforge.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(snapshot))});
  await button('Confirmer la restauration').click();
  await page.getByText('Sauvegarde restaurée', {exact:false}).waitFor();
  await navigate('accueil');
  assert.equal(await page.getByText(`3 sur ${lessons.length} leçons terminées`,{exact:true}).count(),1);
  await button('Activer le thème clair').click();
  await page.locator('[data-theme="light"]').waitFor();
  await audit('Tableau de bord clair');

  await page.setViewportSize({width:320,height:800});
  await button('Ouvrir le menu').click();
  await page.getByRole('link',{name:'Fiches matériel',exact:true}).click();
  await heading('Fiches matériel').waitFor();
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),true);
  await audit('Fiches matériel sur mobile');
  await navigate('competences/recette-acces');
  await page.getByText('Compétence auto-évaluée',{exact:true}).waitFor();
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),true);
  await audit('Atelier contrôle d’accès sur mobile');
  await screenshot('learningforge-atelier-mobile');
  await navigate('accueil');
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),true);
  await screenshot('learningforge-mobile');

  await page.setViewportSize({width:1440,height:950});
  await navigate('cours/site-plans');
  const planLab = page.getByRole('region',{name:'Labo 2D · Du plan au schéma'});
  const planDoc = planLab.getByRole('group',{name:'Plan d’implantation'});
  const wiringDoc = planLab.getByRole('list',{name:'Schéma de liaison'});
  const draftRequest = planLab.getByRole('textbox',{name:'Demande de confirmation avant réception'});
  await planDoc.getByText('D2',{exact:true}).waitFor();
  await planLab.getByRole('button',{name:'Schéma de liaison'}).click();
  await wiringDoc.getByText('C1',{exact:true}).waitFor();
  assert.equal(await wiringDoc.getByText('D2',{exact:true}).count(),0);
  for (const [label,value] of [['D1 sur le plan','yes'],['D1 sur le schéma','yes'],['D2 sur le plan','yes'],['D2 sur le schéma','yes']]) {
    await planLab.getByLabel(label,{exact:true}).selectOption(value);
  }
  await button('Vérifier le tableau').click();
  assert.match(await planLab.getByRole('status').textContent(),/ne correspondent pas/);
  assert.equal(await draftRequest.count(),0);
  await planLab.getByLabel('D2 sur le schéma').selectOption('no');
  await button('Vérifier le tableau').click();
  await draftRequest.fill('Pouvez-vous confirmer comment D2 se rattache à C1 et corriger le dossier avant réception ?');
  await button('Comparer avec un exemple').click();
  await planLab.getByText('Exemple de demande',{exact:true}).waitFor();
  await audit('Comparaison plan et schéma, thème clair');
  await screenshot('learningforge-plan-desktop');
  await page.setViewportSize({width:320,height:800});
  await planLab.getByRole('button',{name:'Plan d’implantation'}).click();
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),true);
  await audit('Plan d’implantation sur mobile');
  await screenshot('learningforge-plan-mobile');
  await navigate('cours/intrusion-install');
  const coverage = page.getByRole('region',{name:'Labo 2D · Plan de couverture'});
  const functions = coverage.getByRole('combobox');
  for (const [index,value] of ['ouverture','mouvement','signalisation'].entries()) {
    await functions.nth(index).selectOption(value);
  }
  await button('Vérifier le plan').click();
  await coverage.getByText(/Les trois fonctions correspondent/).waitFor();
  await audit('Plan de couverture sur mobile');

  for (const [id,diagram] of Object.entries(diagramLessons)) {
    await navigate(`cours/${id}`);
    const topology = page.getByRole('region',{name:`Labo 2D · ${diagram.title}`});
    const nodes = topology.getByRole('list',{name:'Schéma fonctionnel de la maquette'}).getByRole('button');
    for (const [index,item] of diagram.scenarios.entries()) {
      if (diagram.scenarios.length > 1) await topology.getByRole('combobox',{name:'Scénario'}).selectOption(String(index));
      const question = topology.getByRole('group',{name:item.question,exact:true});
      assert.equal(await question.count(),0);
      await nodes.nth(item.point).click();
      await question.getByRole('button',{name:item.options[item.answer],exact:true}).click();
      await question.getByText(item.correction,{exact:true}).waitFor();
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),true,id);
    }
    if (id === 'poe') {
      await audit('Topologie PoE sur mobile');
      await screenshot('learningforge-poe-mobile');
    }
  }
  assert.deepEqual(clientErrors,[]);
  console.log('Edge : leçons et labos 2D, reprise de quiz, réentraînement, checklists multi-onglet, journal, recherche, simulateur, examen, import/export, thèmes et mobile. Contrôles axe sans violation sur les vues auditées.');
} finally {
  await browser?.close();
  child.kill();
}
