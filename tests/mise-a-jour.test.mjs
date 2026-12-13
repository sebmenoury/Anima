import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { chercherMiseAJour } from '../js/mise-a-jour.mjs';

function contexte(versionInitiale = '0.2.1') {
  const travailleurs = new EventTarget();

  function nouveauTravailleur(version, state = 'activated') {
    return Object.assign(new EventTarget(), {
      state,
      activations: 0,
      postMessage({ type }, ports = []) {
        if (type === 'LIRE_VERSION') {
          ports[0].postMessage({ version });
          ports[0].close();
        }
        if (type === 'ACTIVER_VERSION') {
          this.activations++;
          queueMicrotask(() => {
            this.state = 'activated';
            travailleurs.controller = this;
            travailleurs.dispatchEvent(new Event('controllerchange'));
          });
        }
      },
    });
  }

  travailleurs.controller = nouveauTravailleur(versionInitiale);
  return { travailleurs, nouveauTravailleur };
}

test('la recherche conserve la version affichée si le serveur ne propose aucune mise à jour', async () => {
  const { travailleurs } = contexte();
  let verifications = 0;
  const enregistrement = { async update() { verifications++; } };
  assert.equal(await chercherMiseAJour(travailleurs, enregistrement, '0.2.1'), null);
  assert.equal(verifications, 1);
});

test('la recherche active une version en attente et confirme la version de remplacement', async () => {
  const { travailleurs, nouveauTravailleur } = contexte();
  const waiting = nouveauTravailleur('0.2.2', 'installed');
  const enregistrement = { waiting, async update() {} };
  assert.equal(await chercherMiseAJour(travailleurs, enregistrement, '0.2.1'), '0.2.2');
  assert.equal(waiting.activations, 1);
  assert.equal(travailleurs.controller, waiting);
});

test('la recherche attend la fin de l’installation avant de demander l’activation', async () => {
  const { travailleurs, nouveauTravailleur } = contexte();
  const installing = nouveauTravailleur('0.2.2', 'installing');
  const enregistrement = {
    installing,
    async update() {
      setImmediate(() => {
        installing.state = 'installed';
        installing.dispatchEvent(new Event('statechange'));
      });
    },
  };
  assert.equal(await chercherMiseAJour(travailleurs, enregistrement, '0.2.1'), '0.2.2');
  assert.equal(installing.activations, 1);
});

test('la recherche détecte aussi une mise à jour déjà activée depuis l’ouverture de la page', async () => {
  const { travailleurs } = contexte('0.2.2');
  assert.equal(await chercherMiseAJour(travailleurs, { async update() {} }, '0.2.1'), '0.2.2');
});

test('une installation invalidée conserve la version active et signale l’échec', async () => {
  const { travailleurs, nouveauTravailleur } = contexte();
  const controller = travailleurs.controller;
  const installing = nouveauTravailleur('0.2.2', 'redundant');
  await assert.rejects(chercherMiseAJour(travailleurs, { installing, async update() {} }, '0.2.1'), /interrompue/);
  assert.equal(installing.activations, 0);
  assert.equal(travailleurs.controller, controller);
});

test('la version de la page correspond à celle du service worker et le bouton est disponible hors ligne', async () => {
  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  const worker = await readFile(new URL('../sw.js', import.meta.url), 'utf8');
  assert.equal(html.match(/name="anima-version" content="([^"]+)"/)[1], worker.match(/const VERSION = '([^']+)'/)[1]);
  assert.match(worker, /'\.\/js\/mise-a-jour\.mjs'/);
});
