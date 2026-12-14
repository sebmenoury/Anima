import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';
import { preparerSequence, programmes } from '../data/programme.mjs';
import { creerChrono, formatTemps } from '../js/chrono.mjs';

const sequence = preparerSequence(programmes[0]);

async function cheminsHorsLigne() {
  const script = await readFile(new URL('../sw.js', import.meta.url), 'utf8');
  return runInNewContext(script + '\nSOURCES', { self: { addEventListener() {} } });
}

test('les 93 fiches illustrées et les icônes sont disponibles hors ligne', async () => {
  const { mouvementsAtlas } = await import('../data/atlas.mjs');
  const manifeste = JSON.parse(await readFile(new URL('../manifest.webmanifest', import.meta.url), 'utf8'));
  const cache = await cheminsHorsLigne();
  assert.equal(mouvementsAtlas.length, 93);
  for (const mouvement of mouvementsAtlas) {
    assert.equal(mouvement.paire, mouvement.id);
    assert.ok(cache.includes('./assets/atlas/' + mouvement.paire + '.webp'), mouvement.id);
  }
  for (const { src } of manifeste.icons) assert.ok(cache.includes(src), src);
  for (const chemin of cache.filter(chemin => chemin !== './')) {
    assert.ok((await readFile(new URL('../' + chemin.slice(2), import.meta.url))).length > 0, chemin);
  }
  assert.equal(manifeste.start_url, './');
  assert.equal(manifeste.scope, './');
});

test('démarrage, pause, reprise et fin se déroulent correctement', () => {
  let temps = 0;
  const chrono = creerChrono(sequence, () => temps);
  assert.equal(chrono.lire().totalRestant, 438_000);
  chrono.demarrer();
  temps += 12_500;
  assert.equal(chrono.pause().restant, 47_500);
  temps += 100_000;
  assert.equal(chrono.lire().restant, 47_500);
  chrono.demarrer();
  temps += 47_500;
  assert.equal(chrono.lire().index, 1);
  assert.equal(chrono.lire().restant, 3000);
  for (const etape of sequence.slice(1)) {
    temps += etape.secondes * 1000;
    chrono.lire();
  }
  assert.deepEqual(chrono.lire(), { index: 12, restant: 0, actif: false, termine: true, totalRestant: 0 });
  assert.equal(chrono.recommencer().totalRestant, 438_000);
  assert.equal(chrono.lire().actif, false);
});

test('les commandes manuelles gardent le minuteur en pause quand la séance est en pause', () => {
  const chrono = creerChrono(sequence);
  assert.equal(chrono.suivant().index, 1);
  assert.equal(chrono.lire().actif, false);
  assert.equal(chrono.precedent().index, 0);
  assert.equal(chrono.precedent().index, 0);
  for (const _ of sequence) chrono.suivant();
  assert.equal(chrono.lire().index, 12);
  assert.equal(chrono.lire().termine, false);
  assert.equal(formatTemps(437_900), '07:18');
  assert.equal(formatTemps(0), '00:00');
});

test('les 80 références conservent leurs numéros et leurs huit familles', async () => {
  const { mouvementsAtlas, familles, dimensions } = await import('../data/atlas.mjs');
  const references = mouvementsAtlas.filter(m => m.numero);
  assert.deepEqual(references.map(m => m.numero), Array.from({ length: 80 }, (_, i) => i + 1));
  assert.equal(new Set(mouvementsAtlas.map(m => m.id)).size, mouvementsAtlas.length);
  for (const famille of Object.keys(familles)) assert.equal(references.filter(m => m.famille === famille).length, 10);
  assert.equal(Object.keys(dimensions).length, 6);
  for (const m of references) {
    for (const champ of ['nom', 'autreNom', 'niveau', 'depart', 'arrivee', 'respiration', 'erreur', 'facile', 'avance']) {
      assert.ok(m[champ], m.id + ' ' + champ);
    }
    assert.ok(m.zones.length > 0);
  }
});

test('les neuf séances contiennent chacune sept mouvements illustrés et durent 438 secondes par défaut', async () => {
  const { mouvementsAtlas } = await import('../data/atlas.mjs');
  const listeCache = await cheminsHorsLigne();
  const parId = new Map(mouvementsAtlas.map(m => [m.id, m]));
  const vues = new Set();
  assert.equal(programmes.length, 9);
  assert.ok(!parId.has('souffle-debout') && !parId.has('soulever-ciel'));
  for (const planche of programmes) {
    assert.equal(planche.sequence.length, 7);
    for (const etape of planche.sequence) {
      const mouvement = parId.get(etape.mouvementId);
      assert.ok(mouvement?.paire, etape.mouvementId);
      const suffixe = etape.cote === 'gauche' ? '-miroir' : '';
      const image = './assets/atlas/' + mouvement.paire + suffixe + '.webp';
      vues.add(image);
      assert.ok(listeCache.includes(image), image);
      assert.ok((await readFile(new URL('../' + image.slice(2), import.meta.url))).length > 1000, image);
    }
    const sequence = preparerSequence(planche);
    assert.equal(sequence.length, 13);
    assert.equal(sequence.reduce((total, etape) => total + etape.secondes, 0), 438);
    assert.deepEqual(sequence.map(etape => etape.secondes), [60, 3, 60, 3, 60, 3, 60, 3, 60, 3, 60, 3, 60]);
    assert.deepEqual(sequence.filter(etape => etape.phase === 'effort').map(etape => etape.mouvementId),
      planche.sequence.map(etape => etape.mouvementId));
    assert.equal(sequence.at(-1).phase, 'effort');
  }
  assert.equal(vues.size, 52);
});

test('Chaise tonique regroupe les sept exercices actifs avec chaise', async () => {
  const { mouvementsAtlas } = await import('../data/atlas.mjs');
  const seance = programmes.find(seance => seance.id === 'chaise-tonique');
  const exercices = mouvementsAtlas.filter(mouvement => mouvement.discipline === 'chaise-tonique');
  assert.equal(exercices.length, 7);
  assert.deepEqual(new Set(seance.sequence.map(etape => etape.mouvementId)), new Set(exercices.map(mouvement => mouvement.id)));
  assert.ok(exercices.every(mouvement => mouvement.materiel.includes('Chaise stable sans roulettes')));
  assert.ok(exercices.some(mouvement => mouvement.position === 'Assis'));
  assert.ok(exercices.some(mouvement => mouvement.position === 'Debout'));
  assert.ok(!programmes.some(seance => seance.id === 'yoga-chaise'));
});

test('les durées personnalisées s’appliquent à chaque mouvement et seulement entre les mouvements', async () => {
  const { cadenceValide } = await import('../data/programme.mjs');
  const [planche] = programmes;
  const sequence = preparerSequence(planche, { mouvement: 25, recuperation: 6 });
  const mouvement = sequence.filter(etape => etape.phase === 'effort');
  const recuperation = sequence.filter(etape => etape.phase === 'transition');
  assert.equal(mouvement.length, 7);
  assert.equal(recuperation.length, 6);
  assert.ok(mouvement.every(etape => etape.secondes === 25));
  assert.ok(recuperation.every(etape => etape.secondes === 6));
  assert.equal(sequence.reduce((total, etape) => total + etape.secondes, 0), 211);
  const sansRecuperation = preparerSequence(planche, { mouvement: 25, recuperation: 0 });
  assert.equal(sansRecuperation.length, 7);
  assert.ok(sansRecuperation.every(etape => etape.phase === 'effort'));
  for (const cadence of [
    null, { mouvement: 0, recuperation: 3 }, { mouvement: 40, recuperation: -3 },
    { mouvement: 40, recuperation: 1.5 }, { mouvement: NaN, recuperation: 3 },
  ]) assert.equal(cadenceValide(cadence), false);
});
