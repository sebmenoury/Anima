function attendreControle(travailleurs, candidat) {
  return new Promise((resolve, reject) => {
    let activationDemandee = false;
    const delai = setTimeout(() => finir(new Error('Activation trop longue')), 20_000);

    function finir(erreur) {
      clearTimeout(delai);
      candidat.removeEventListener('statechange', verifier);
      travailleurs.removeEventListener('controllerchange', verifier);
      if (erreur) reject(erreur);
      else resolve();
    }

    function verifier() {
      if (travailleurs.controller === candidat) {
        finir();
      } else if (candidat.state === 'redundant') {
        finir(new Error('Installation interrompue'));
      } else if (candidat.state === 'installed' && !activationDemandee) {
        activationDemandee = true;
        try {
          candidat.postMessage({ type: 'ACTIVER_VERSION' });
        } catch (erreur) {
          finir(erreur);
        }
      }
    }

    travailleurs.addEventListener('controllerchange', verifier);
    candidat.addEventListener('statechange', verifier);
    verifier();
  });
}

function lireVersion(travailleur) {
  if (!travailleur) return Promise.resolve(null);
  return new Promise(resolve => {
    const { port1, port2 } = new MessageChannel();
    const delai = setTimeout(() => finir(null), 1200);

    function finir(version) {
      clearTimeout(delai);
      port1.close();
      resolve(version);
    }

    port1.onmessage = ({ data }) => finir(typeof data?.version === 'string' ? data.version : null);
    try {
      travailleur.postMessage({ type: 'LIRE_VERSION' }, [port2]);
    } catch {
      port2.close();
      finir(null);
    }
  });
}

export async function chercherMiseAJour(travailleurs, enregistrement, versionInterface) {
  await enregistrement.update();
  const candidat = enregistrement.waiting ?? enregistrement.installing ??
    (enregistrement.active?.state === 'activating' ? enregistrement.active : null);

  if (candidat) await attendreControle(travailleurs, candidat);

  const versionActive = await lireVersion(travailleurs.controller);
  if (!versionActive) throw new Error('Version active indisponible');
  return versionActive === versionInterface ? null : versionActive;
}

export function installerBoutonMiseAJour() {
  const bouton = document.querySelector('#mise-a-jour');
  const statut = document.querySelector('#statut-mise-a-jour');
  const version = document.querySelector('meta[name="anima-version"]').content;
  const travailleurs = navigator.serviceWorker;
  if (!travailleurs || location.protocol === 'file:') return;

  const annoncer = message => { statut.textContent = message; };
  const enPratique = () => /^#pratique(?:\/|$)/.test(location.hash);
  const rendreVisible = () => { bouton.hidden = enPratique(); };
  rendreVisible();
  window.addEventListener('hashchange', () => {
    rendreVisible();
    if (!bouton.disabled) annoncer('');
  });

  const cleAnnonce = 'anima-mise-a-jour-appliquee';
  try {
    if (sessionStorage.getItem(cleAnnonce) === version) {
      annoncer('Anima a été mise à jour.');
    }
    sessionStorage.removeItem(cleAnnonce);
  } catch {
    // Le navigateur peut restreindre le stockage de session.
  }

  const enregistrer = () => travailleurs.register('./sw.js', { updateViaCache: 'none' });
  let enregistrementInitial = enregistrer().catch(() => null);

  bouton.addEventListener('click', async () => {
    if (!navigator.onLine) {
      annoncer('Connecte-toi à Internet pour mettre Anima à jour.');
      return;
    }

    bouton.disabled = true;
    annoncer('Recherche d’une mise à jour…');
    try {
      const enregistrement = await enregistrementInitial ?? await enregistrer();
      enregistrementInitial = Promise.resolve(enregistrement);
      const nouvelleVersion = await chercherMiseAJour(travailleurs, enregistrement, version);

      if (!nouvelleVersion) {
        annoncer('Anima est à jour.');
      } else if (enPratique()) {
        annoncer('Mise à jour prête. Reviens à l’accueil après ta séance, puis touche Mettre à jour.');
      } else {
        annoncer('Installation de la nouvelle version…');
        try { sessionStorage.setItem(cleAnnonce, nouvelleVersion); } catch { /* Stockage facultatif. */ }
        location.reload();
      }
    } catch {
      annoncer('La mise à jour n’a pas abouti. Réessaie dans un instant.');
    } finally {
      bouton.disabled = false;
    }
  });
}
