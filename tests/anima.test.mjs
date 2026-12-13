import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { disciplines, mouvementsComplementaires } from '../data/catalogue.mjs';
import { preparerSequence, programmes } from '../data/programme.mjs';
import { creerChrono, formatTemps } from '../js/chrono.mjs';

const sequence = preparerSequence(programmes[0]);

test('les fiches complémentaires et les icônes de l’application disposent de leurs images', async () => {
  const manifeste = JSON.parse(await readFile(new URL('../manifest.webmanifest', import.meta.url), 'utf8'));
  const images = mouvementsComplementaires.map(({ image, discipline }) => {
    assert.ok(disciplines[discipline]);
    return './assets/mouvements/' + image + '.webp';
  });
  const chemins = [...images, ...manifeste.icons.map(({ src }) => src), './assets/icon-180.png', './assets/guide.webp'];
  for (const chemin of chemins) assert.ok((await readFile(new URL('../' + chemin.slice(2), import.meta.url))).length > 0);
  assert.equal(manifeste.start_url, './');
  assert.equal(manifeste.scope, './');
});

test('démarrage, pause, reprise et fin se déroulent correctement', () => {
  let temps = 0;
  const chrono = creerChrono(sequence, () => temps);
  assert.equal(chrono.lire().totalRestant, 298_000);
  chrono.demarrer();
  temps += 12_500;
  assert.equal(chrono.pause().restant, 27_500);
  temps += 100_000;
  assert.equal(chrono.lire().restant, 27_500);
  chrono.demarrer();
  temps += 27_500;
  assert.equal(chrono.lire().index, 1);
  assert.equal(chrono.lire().restant, 3000);
  for (const etape of sequence.slice(1)) {
    temps += etape.secondes * 1000;
    chrono.lire();
  }
  assert.deepEqual(chrono.lire(), { index: 12, restant: 0, actif: false, termine: true, totalRestant: 0 });
  assert.equal(chrono.recommencer().totalRestant, 298_000);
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
  assert.equal(formatTemps(297_900), '04:58');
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

test('les huit planches contiennent chacune sept mouvements illustrés et durent 298 secondes par défaut', async () => {
  const { mouvementsAtlas } = await import('../data/atlas.mjs');
  const { runInNewContext } = await import('node:vm');
  const cache = await readFile(new URL('../sw.js', import.meta.url), 'utf8');
  const listeCache = runInNewContext(cache + '\nSOURCES', { self: { addEventListener() {} } });
  const parId = new Map(mouvementsAtlas.map(m => [m.id, m]));
  const vues = new Set();
  assert.equal(programmes.length, 8);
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
    assert.equal(sequence.reduce((total, etape) => total + etape.secondes, 0), 298);
    assert.deepEqual(sequence.map(etape => etape.secondes), [40, 3, 40, 3, 40, 3, 40, 3, 40, 3, 40, 3, 40]);
    assert.deepEqual(sequence.filter(etape => etape.phase === 'effort').map(etape => etape.mouvementId),
      planche.sequence.map(etape => etape.mouvementId));
    assert.equal(sequence.at(-1).phase, 'effort');
  }
  assert.equal(vues.size, 45);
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
