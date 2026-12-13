import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { disciplines, mouvements, seances } from '../data/catalogue.mjs';
import { creerChrono, formatTemps } from '../js/chrono.mjs';

const [seance] = seances;
const { sequence } = seance;

test('le catalogue contient dix mouvements uniques et illustrés dans les sept disciplines', async () => {
  const manifeste = JSON.parse(await readFile(new URL('../manifest.webmanifest', import.meta.url), 'utf8'));
  const worker = await readFile(new URL('../sw.js', import.meta.url), 'utf8');
  assert.equal(mouvements.length, 10);
  assert.equal(new Set(mouvements.map(({ id }) => id)).size, 10);
  assert.equal(new Set(mouvements.map(({ image }) => image)).size, 10);
  assert.deepEqual(new Set(mouvements.map(({ discipline }) => discipline)), new Set(Object.keys(disciplines)));
  const images = mouvements.map(({ image }) => './assets/mouvements/' + image + '.webp');
  const chemins = [...images, ...manifeste.icons.map(({ src }) => src), './assets/icon-180.png', './assets/guide.webp'];
  for (const chemin of chemins) assert.ok((await readFile(new URL('../' + chemin.slice(2), import.meta.url))).length > 0);
  assert.ok(worker.includes("length: 10"));
  assert.equal(manifeste.start_url, './');
  assert.equal(manifeste.scope, './');
});

test('la séance référence des fiches valides pour exactement 420 secondes', () => {
  assert.equal(sequence.length, 7);
  assert.equal(sequence.reduce((total, etape) => total + etape.secondes, 0), 420);
  for (const etape of sequence) {
    const mouvement = mouvements.find(({ id }) => id === etape.mouvementId);
    assert.ok(mouvement);
    assert.ok(etape.secondes > 0);
    assert.ok(mouvement.materiel.every(objet => seance.materiel.includes(objet)));
    if (etape.inversionApres) {
      assert.ok(etape.inversionApres < etape.secondes);
      assert.ok(mouvement.inversion);
    }
  }
});

test('démarrage, pause, reprise et fin se déroulent correctement', () => {
  let temps = 0;
  const chrono = creerChrono(sequence, () => temps);
  assert.equal(chrono.lire().totalRestant, 420_000);
  chrono.demarrer();
  temps += 12_500;
  assert.equal(chrono.pause().restant, 47_500);
  temps += 100_000;
  assert.equal(chrono.lire().restant, 47_500);
  chrono.demarrer();
  temps += 47_500;
  assert.equal(chrono.lire().index, 1);
  for (const etape of sequence.slice(1)) {
    temps += etape.secondes * 1000;
    chrono.lire();
  }
  assert.deepEqual(chrono.lire(), { index: 6, restant: 0, actif: false, termine: true, totalRestant: 0 });
  assert.equal(chrono.recommencer().totalRestant, 420_000);
  assert.equal(chrono.lire().actif, false);
});

test('les commandes manuelles gardent le minuteur en pause quand la séance est en pause', () => {
  const chrono = creerChrono(sequence);
  assert.equal(chrono.suivant().index, 1);
  assert.equal(chrono.lire().actif, false);
  assert.equal(chrono.precedent().index, 0);
  assert.equal(chrono.precedent().index, 0);
  for (const _ of sequence) chrono.suivant();
  assert.equal(chrono.lire().index, 6);
  assert.equal(chrono.lire().termine, false);
  assert.equal(formatTemps(419_900), '07:00');
  assert.equal(formatTemps(0), '00:00');
});
