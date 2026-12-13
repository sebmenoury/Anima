import { disciplines, mouvements, seances } from '../data/catalogue.mjs';
import { creerChrono, formatTemps } from './chrono.mjs';

const contenu = document.querySelector('#contenu');
const navigation = [...document.querySelectorAll('.navigation a')];
const parId = new Map(mouvements.map(mouvement => [mouvement.id, mouvement]));
const seance = seances[0];
const sequence = seance.sequence;
const duree = sequence.reduce((total, etape) => total + etape.secondes, 0);
const chrono = creerChrono(sequence);
const materielSeance = seance.materiel.length ? seance.materiel.join(', ') : 'Sans matériel';

let page = '';
let disciplineChoisie = 'toutes';
let recherche = '';
let vueChrono;
let animation = 0;
let verrou;
let verrouEnCours = false;
let demarrageDemande = false;

const echapper = valeur => String(valeur).replace(/[&<>"']/g, caractere => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[caractere]);
const img = (mouvement, options = '') => '<img src="./assets/mouvements/' + echapper(mouvement.image) +
  '.webp" alt="' + echapper(mouvement.alt) + '" ' + options + '>';

function carte(mouvement) {
  return `
    <a class="movement-card" href="#mouvement/${echapper(mouvement.id)}">
      <div class="card-image">${img(mouvement, 'loading="lazy" decoding="async"')}</div>
      <div class="card-body">
        <p class="eyebrow">${echapper(disciplines[mouvement.discipline])}</p>
        <h3>${echapper(mouvement.nom)}</h3>
        <p>${echapper(mouvement.resume)}</p>
        <span class="card-arrow" aria-hidden="true">↗</span>
      </div>
    </a>`;
}

function accueil() {
  contenu.innerHTML = `
    <section class="hero" aria-labelledby="titre-accueil">
      <div class="hero-copy">
        <p class="eyebrow hero-label"><span></span> Ton rendez-vous avec le mouvement</p>
        <h1 id="titre-accueil">Revenir à soi,<br><em>en mouvement.</em></h1>
        <p class="hero-description">Un moment pour respirer, délier le corps et retrouver ses appuis.</p>
        <a class="button primary play" href="#seance">Ma séance de 7 minutes</a>
      </div>
      <div class="hero-art">
        <img src="./assets/guide.webp" alt="Un guide aux tempes grisonnantes médite dans une pièce baignée de lumière naturelle." fetchpriority="high">
      </div>
    </section>
    <div class="home-bottom">
      <section class="ritual" aria-labelledby="titre-rituel">
        <p class="eyebrow">La séance du jour</p>
        <div class="ritual-mark" aria-hidden="true"><img src="./assets/marque.png" alt=""></div>
        <h2 id="titre-rituel">${echapper(seance.nom)}</h2>
        <p>${echapper(seance.resume)}</p>
        <ul class="facts"><li>${duree / 60} min</li><li>${echapper(seance.position)}</li><li>${echapper(materielSeance)}</li></ul>
        <a href="#seance" class="text-link">Voir la séance <span aria-hidden="true">↗</span></a>
      </section>
      <section class="discover" aria-labelledby="titre-decouvrir">
        <div class="section-head">
          <div><p class="eyebrow">Le répertoire</p><h2 id="titre-decouvrir">Explorer les mouvements</h2></div>
          <a href="#explorer" class="text-link">Tous les mouvements <span aria-hidden="true">↗</span></a>
        </div>
        <div class="featured-grid">${['souffle-debout', 'ouverture-buste', 'soulever-ciel'].map(id => carte(parId.get(id))).join('')}</div>
      </section>
    </div>`;
}

function normaliser(texte) {
  return texte.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '').trim();
}

function filtrerMouvements() {
  const mots = normaliser(recherche).split(/\s+/).filter(Boolean);
  return mouvements.filter(mouvement => {
    const correspondance = disciplineChoisie === 'toutes' || disciplineChoisie === mouvement.discipline;
    const texte = normaliser([
      mouvement.nom, mouvement.resume, disciplines[mouvement.discipline], ...mouvement.zones,
    ].join(' '));
    return correspondance && mots.every(mot => texte.includes(mot));
  });
}

function actualiserResultats() {
  const selection = filtrerMouvements();
  const pluriel = selection.length > 1 ? 's' : '';
  document.querySelector('#compte').textContent = selection.length + ' mouvement' + pluriel;
  document.querySelector('#resultats').innerHTML = selection.length
    ? selection.map(carte).join('')
    : '<p class="notice">Aucun mouvement trouvé. Essaie un autre mot ou une autre discipline.</p>';
}

function explorer() {
  const filtres = { toutes: 'Toutes', ...disciplines };
  contenu.innerHTML = `
    <section class="interior">
      <header class="page-heading">
        <p class="eyebrow">Le répertoire</p>
        <h1>Explorer</h1>
        <p>Choisis un mouvement par discipline ou par zone du corps.</p>
      </header>
      <label class="search" for="recherche"><span class="search-icon" aria-hidden="true"></span>
        <input id="recherche" type="search" enterkeyhint="search" autocapitalize="off" autocomplete="off" placeholder="Rechercher un mouvement" value="${echapper(recherche)}">
        <span class="sr-only">Rechercher un mouvement</span>
      </label>
      <div class="filters" aria-label="Filtrer par discipline">${Object.entries(filtres).map(([id, libelle]) =>
        `<button class="pill" data-discipline="${id}" type="button" aria-pressed="${id === disciplineChoisie}">${libelle}</button>`
      ).join('')}</div>
      <p class="result-count" id="compte" role="status"></p>
      <div class="catalogue-grid" id="resultats"></div>
    </section>`;
  document.querySelector('#recherche').addEventListener('input', event => {
    recherche = event.target.value;
    actualiserResultats();
  });
  document.querySelector('.filters').addEventListener('click', event => {
    const bouton = event.target.closest('button');
    if (!bouton) return;
    disciplineChoisie = bouton.dataset.discipline;
    for (const filtre of document.querySelectorAll('.filters button')) {
      filtre.setAttribute('aria-pressed', filtre === bouton);
    }
    actualiserResultats();
  });
  actualiserResultats();
}

function fiche(mouvement) {
  contenu.innerHTML = `
    <section class="interior">
      <a class="back" href="#explorer"><span aria-hidden="true">←</span> Explorer</a>
      <article class="detail">
        <div class="detail-image">${img(mouvement)}</div>
        <div class="detail-body">
          <p class="eyebrow">${echapper(disciplines[mouvement.discipline])}</p>
          <h1>${echapper(mouvement.nom)}</h1>
          <p class="lede">${echapper(mouvement.resume)}</p>
          <ul class="facts">
            <li>${echapper(mouvement.niveau)}</li><li>${echapper(mouvement.position)}</li>
            <li>${echapper(mouvement.materiel.join(', ') || 'Sans matériel')}</li>
          </ul>
          <h2>Le mouvement</h2>
          <ol class="instructions">${mouvement.etapes.map(etape => `<li>${echapper(etape)}</li>`).join('')}</ol>
        </div>
      </article>
    </section>`;
}

function vueSeance() {
  const etat = chrono.lire();
  contenu.innerHTML = `
    <section class="interior narrow">
      <a class="back" href="#accueil"><span aria-hidden="true">←</span> Accueil</a>
      <div class="session-overview">
        <div class="session-intro">
          <p class="eyebrow">La séance du jour</p>
          <h1>${echapper(seance.nom)}</h1>
          <p class="lede">${echapper(seance.resume)}</p>
          <ul class="facts"><li>${duree / 60} min</li><li>${echapper(seance.position)}</li><li>${echapper(materielSeance)}</li></ul>
          <a class="button primary play" id="lancer" href="#pratique">${etat.termine || etat.totalRestant === duree * 1000 ? 'Commencer la séance' : 'Reprendre la séance'}</a>
        </div>
        <div class="session-photo">${img(parId.get('soulever-ciel'))}</div>
      </div>
      <section class="sequence" aria-labelledby="titre-sequence">
        <h2 id="titre-sequence">Les ${sequence.length} étapes</h2>
        <ol>${sequence.map(etape => {
          const mouvement = parId.get(etape.mouvementId);
          return `<li><a href="#mouvement/${mouvement.id}">${echapper(mouvement.nom)}</a><time>${formatTemps(etape.secondes * 1000)}</time></li>`;
        }).join('')}</ol>
      </section>
    </section>`;
  document.querySelector('#lancer').addEventListener('click', event => {
    if (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) demarrageDemande = true;
  });
}

function dessinerPratique() {
  contenu.innerHTML = `
    <section class="practice">
      <a class="back" href="#seance"><span aria-hidden="true">←</span> La séance</a>
      <div class="player">
        <div class="player-image"><img id="image-active" alt=""></div>
        <div class="player-content">
          <div class="player-top">
            <p class="eyebrow" id="etape-active"></p>
            <span class="total" id="temps-total"></span>
          </div>
          <div class="progress-track" aria-hidden="true"><div id="progression"></div></div>
          <div role="status" aria-live="polite" aria-atomic="true">
            <h1 id="mouvement-actif"></h1>
            <p class="move-cue" id="consigne-active"></p>
          </div>
          <time class="countdown" id="compteur" aria-label="Temps restant pour le mouvement"></time>
          <div class="controls">
            <button type="button" id="precedent" class="button secondary" aria-label="Mouvement précédent">←</button>
            <button type="button" id="lecture" class="button primary">Démarrer</button>
            <button type="button" id="suivant" class="button secondary" aria-label="Mouvement suivant">→</button>
          </div>
          <p class="player-note" id="mouvement-suivant"></p>
        </div>
      </div>
    </section>`;
  vueChrono = Object.fromEntries([
    'image-active', 'etape-active', 'temps-total', 'progression', 'mouvement-actif',
    'consigne-active', 'compteur', 'precedent', 'lecture', 'suivant', 'mouvement-suivant',
  ].map(id => [id, document.getElementById(id)]));
  vueChrono.precedent.addEventListener('click', () => afficherChrono(chrono.precedent()));
  vueChrono.suivant.addEventListener('click', () => afficherChrono(chrono.suivant()));
  vueChrono.lecture.addEventListener('click', () => {
    if (chrono.lire().actif) {
      interrompre();
    } else {
      afficherChrono(chrono.demarrer());
      demanderVerrou();
      planifierLecture();
    }
  });
  afficherChrono(chrono.lire());
}

function ecrire(element, valeur) {
  if (element.textContent !== valeur) element.textContent = valeur;
}

function afficherChrono(etat) {
  if (page !== 'pratique' || !vueChrono) return;
  if (etat.termine) {
    terminerSeance();
    return;
  }
  const etape = sequence[etat.index];
  const mouvement = parId.get(etape.mouvementId);
  const inverse = etape.inversionApres && etape.secondes * 1000 - etat.restant >= etape.inversionApres * 1000;
  const image = './assets/mouvements/' + mouvement.image + '.webp';

  if (vueChrono['image-active'].getAttribute('src') !== image) {
    vueChrono['image-active'].src = image;
    vueChrono['image-active'].alt = mouvement.alt;
  }
  vueChrono['image-active'].classList.toggle('miroir', Boolean(inverse));
  ecrire(vueChrono['etape-active'], 'Mouvement ' + (etat.index + 1) + ' / ' + sequence.length);
  ecrire(vueChrono['temps-total'], formatTemps(etat.totalRestant) + ' restant');
  vueChrono.progression.style.width = (100 * (1 - etat.totalRestant / (duree * 1000))) + '%';
  ecrire(vueChrono['mouvement-actif'], mouvement.nom);
  ecrire(vueChrono['consigne-active'], inverse ? mouvement.inversion : mouvement.consigne);
  ecrire(vueChrono.compteur, formatTemps(etat.restant));
  ecrire(vueChrono.lecture, etat.actif ? 'Pause' : etat.totalRestant === duree * 1000 ? 'Démarrer' : 'Reprendre');
  vueChrono.precedent.disabled = etat.index === 0;
  vueChrono.suivant.disabled = etat.index === sequence.length - 1;
  const apres = sequence[etat.index + 1];
  ecrire(vueChrono['mouvement-suivant'], apres ? 'Ensuite · ' + parId.get(apres.mouvementId).nom : 'Dernier mouvement');
}

function planifierLecture() {
  cancelAnimationFrame(animation);
  animation = requestAnimationFrame(function lireChrono() {
    const etat = chrono.lire();
    afficherChrono(etat);
    if (etat.actif && page === 'pratique') animation = requestAnimationFrame(lireChrono);
  });
}

async function demanderVerrou() {
  if (!navigator.wakeLock || verrou || verrouEnCours || document.hidden) return;
  verrouEnCours = true;
  try {
    const obtenu = await navigator.wakeLock.request('screen');
    if (page !== 'pratique' || !chrono.lire().actif || document.hidden) {
      await obtenu.release();
      return;
    }
    verrou = obtenu;
    obtenu.addEventListener('release', () => {
      if (verrou === obtenu) verrou = undefined;
    });
  } catch {
    // Le minuteur reste utilisable quand le téléphone refuse le maintien de l’écran.
  } finally {
    verrouEnCours = false;
  }
}

function libererVerrou() {
  const obtenu = verrou;
  verrou = undefined;
  if (obtenu) obtenu.release().catch(() => {});
}

function interrompre() {
  cancelAnimationFrame(animation);
  afficherChrono(chrono.pause());
  libererVerrou();
}

function terminerSeance() {
  cancelAnimationFrame(animation);
  libererVerrou();
  vueChrono = undefined;
  contenu.innerHTML = `
    <section class="interior fin">
      <img src="./assets/marque.png" width="72" height="72" alt="">
      <p class="eyebrow">${duree / 60} minutes · ${echapper(seance.nom)}</p>
      <h1 tabindex="-1">Séance terminée</h1>
      <p class="lede">Reste un instant debout. Qu’est-ce qui a changé dans ton souffle ou tes appuis&nbsp;?</p>
      <a class="button primary" href="#accueil">Revenir à l’accueil</a>
      <button class="text-link" type="button" id="rejouer">Refaire la séance</button>
    </section>`;
  document.querySelector('#rejouer').addEventListener('click', () => {
    chrono.recommencer();
    dessinerPratique();
    vueChrono.lecture.focus();
  });
  contenu.querySelector('h1').focus({ preventScroll: true });
}

function afficherPage({ initial = false } = {}) {
  const [route, id] = location.hash.slice(1).split('/');
  if (route === 'contenu') {
    contenu.focus();
    return;
  }
  const prochainePage = ['explorer', 'seance', 'pratique'].includes(route) || (route === 'mouvement' && parId.has(id))
    ? route
    : 'accueil';

  if (page === 'pratique' && prochainePage !== 'pratique') {
    cancelAnimationFrame(animation);
    chrono.pause();
    libererVerrou();
    vueChrono = undefined;
  }

  page = prochainePage;
  const selection = { mouvement: 'explorer', pratique: 'seance' }[page] || page;
  for (const lien of navigation) {
    if (lien.dataset.page === selection) lien.setAttribute('aria-current', 'page');
    else lien.removeAttribute('aria-current');
  }

  if (page === 'explorer') explorer();
  else if (page === 'mouvement') fiche(parId.get(id));
  else if (page === 'seance') vueSeance();
  else if (page === 'pratique') {
    if (chrono.lire().termine) chrono.recommencer();
    dessinerPratique();
    if (demarrageDemande) {
      demarrageDemande = false;
      afficherChrono(chrono.demarrer());
      demanderVerrou();
      planifierLecture();
    }
  } else accueil();

  document.title = page === 'accueil'
    ? 'Anima — Corps, Souffle, Mouvement, Équilibre'
    : contenu.querySelector('h1').textContent.trim() + ' — Anima';
  if (!initial) {
    window.scrollTo(0, 0);
    contenu.focus({ preventScroll: true });
  }
}

document.querySelector('.skip').addEventListener('click', event => {
  event.preventDefault();
  contenu.focus();
});
window.addEventListener('hashchange', () => afficherPage());
document.addEventListener('visibilitychange', () => {
  if (document.hidden && page === 'pratique') interrompre();
});
window.addEventListener('pagehide', () => {
  if (page === 'pratique') interrompre();
});
afficherPage({ initial: true });

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('./sw.js').catch(() => {
    // L’application reste utilisable en ligne.
  });
}
