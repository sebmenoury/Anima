export function creerChrono(sequence, horloge = () => performance.now()) {
  let index = 0;
  let restant = sequence[0].secondes * 1000;
  let echeance = null;
  let termine = false;

  function lire() {
    if (echeance !== null) {
      restant = Math.max(0, echeance - horloge());
      if (restant === 0) {
        if (index === sequence.length - 1) {
          echeance = null;
          termine = true;
        } else {
          aller(index + 1, true);
        }
      }
    }
    return {
      index,
      restant,
      actif: echeance !== null,
      termine,
      totalRestant: restant + sequence.slice(index + 1).reduce((total, etape) => total + etape.secondes * 1000, 0),
    };
  }

  function aller(nouvelIndex, actif) {
    index = nouvelIndex;
    restant = sequence[index].secondes * 1000;
    echeance = actif ? horloge() + restant : null;
    termine = false;
  }

  return {
    lire,
    demarrer() {
      if (echeance === null && !termine) echeance = horloge() + restant;
      return lire();
    },
    pause() {
      const etat = lire();
      echeance = null;
      return { ...etat, actif: false };
    },
    suivant() {
      if (index < sequence.length - 1) aller(index + 1, echeance !== null);
      return lire();
    },
    precedent() {
      aller(Math.max(0, index - 1), echeance !== null);
      return lire();
    },
    recommencer() {
      aller(0, false);
      return lire();
    },
  };
}

export function formatTemps(millisecondes) {
  const secondes = Math.ceil(millisecondes / 1000);
  return [Math.floor(secondes / 60), secondes % 60].map(nombre => String(nombre).padStart(2, '0')).join(':');
}
