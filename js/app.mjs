import { disciplines } from '../data/catalogue.mjs';
import { dimensions, familles, mouvementsAtlas as mouvements } from '../data/atlas.mjs';
import { cadenceParDefaut, cadenceValide, preparerSequence, programmes } from '../data/programme.mjs';
import { creerChrono, formatTemps } from './chrono.mjs';
import { installerBoutonMiseAJour } from './mise-a-jour.mjs';

const contenu = document.querySelector('#contenu');
const navigation = [...document.querySelectorAll('.navigation a')];
const parId = new Map(mouvements.map(mouvement => [mouvement.id, mouvement]));
const disciplinesAtlas = Object.fromEntries([...new Set(mouvements.map(mouvement => mouvement.discipline))]
  .map(id => [id, disciplines[id]]));
const seancesParId = new Map(programmes.map(programme => [programme.id, programme]));
const cleCadence = 'anima-cadence';
let cadence = chargerCadence();
const lecteurs = new Map();
let seance;
let sequence;
let duree;
let chrono;

let page = '';
let disciplineChoisie = 'toutes';
let familleChoisie = 'toutes';
let dimensionChoisie = 'toutes';
let recherche = '';
let vueChrono;
let animation = 0;
let verrou;
let verrouEnCours = false;
let demarrageDemande = false;

const echapper = valeur => String(valeur).replace(/[&<>"']/g, caractere => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[caractere]);
function srcMouvement(mouvement, miroir = false) {
  if (mouvement.paire) return './assets/atlas/' + mouvement.paire + (miroir ? '-miroir' : '') + '.webp';
  if (mouvement.image) return './assets/mouvements/' + mouvement.image + '.webp';
  return null;
}

function img(mouvement, options = '') {
  const src = srcMouvement(mouvement);
  if (!src) return '';
  const alt = mouvement.paire ? mouvement.nom + ' en deux positions' : mouvement.alt;
  return '<img src="' + echapper(src) + '" alt="' + echapper(alt) + '" ' + options + '>';
}

function chargerCadence() {
  try {
    const conservee = JSON.parse(localStorage.getItem(cleCadence));
    if (cadenceValide(conservee)) return conservee;
  } catch {
    // Les réglages restent utilisables même sans stockage local.
  }
  return cadenceParDefaut;
}

function memoriserCadence(nouvelle) {
  if (nouvelle.mouvement === cadence.mouvement && nouvelle.recuperation === cadence.recuperation) return;
  cadence = nouvelle;
  try {
    localStorage.setItem(cleCadence, JSON.stringify(cadence));
  } catch {
    // Le réglage reste disponible jusqu’à la fermeture de l’application.
  }
}

function dureeSequence(etapes) {
  return etapes.reduce((total, etape) => total + etape.secondes, 0);
}

function dureeProgramme(programme) {
  return dureeSequence(preparerSequence(programme, cadence));
}

function formatDuree(secondes) {
  const minutes = Math.floor(secondes / 60);
  const reste = secondes % 60;
  return [minutes && minutes + ' min', reste && reste + ' s'].filter(Boolean).join(' ');
}

function cleLecteur() {
  return cadence.mouvement + '/' + cadence.recuperation;
}

function choisirSeance(id) {
  seance = seancesParId.get(id) || programmes[0];
  const cle = cleLecteur();
  if (lecteurs.get(seance.id)?.cle !== cle) {
    const etapes = preparerSequence(seance, cadence);
    lecteurs.set(seance.id, { cle, sequence: etapes, chrono: creerChrono(etapes) });
  }
  ({ sequence, chrono } = lecteurs.get(seance.id));
  duree = dureeSequence(sequence);
}

function libelleLancement() {
  const lecteur = lecteurs.get(seance.id);
  if (lecteur?.cle === cleLecteur()) {
    const etat = lecteur.chrono.lire();
    if (!etat.termine && etat.totalRestant < dureeSequence(lecteur.sequence) * 1000) {
      return 'Reprendre la séance';
    }
  }
  return 'Commencer la séance';
}

function declencherChrono() {
  afficherChrono(chrono.demarrer());
  demanderVerrou();
  planifierLecture();
}

function carte(mouvement) {
  const libelle = familles[mouvement.famille] || disciplines[mouvement.discipline];
  const visuel = srcMouvement(mouvement)
    ? '<div class="card-image ' + (mouvement.paire ? 'paire' : '') + '">' + img(mouvement, 'loading="lazy" decoding="async"') + '</div>'
    : '<div class="card-no-image" aria-hidden="true"><img src="./assets/marque.png" alt=""></div>';
  return `
    <a class="movement-card" href="#mouvement/${echapper(mouvement.id)}">
      ${visuel}
      <div class="card-body">
        <p class="eyebrow">${echapper(libelle)}</p>
        <h3>${echapper(mouvement.nom)}</h3>
        <p>${echapper(mouvement.autreNom || mouvement.resume)}</p>
        <span class="card-arrow" aria-hidden="true">↗</span>
      </div>
    </a>`;
}

function accueil() {
  const tonique = programmes[0];
  contenu.innerHTML = `
    <section class="hero" aria-labelledby="titre-accueil">
      <div class="hero-copy">
        <p class="eyebrow hero-label"><span></span> Ton rendez-vous avec le mouvement</p>
        <h1 id="titre-accueil">Revenir à soi,<br><em>en mouvement.</em></h1>
        <p class="hero-description">Quelques minutes pour réveiller ton souffle, tes muscles et tes appuis.</p>
        <a class="button primary play" href="#seance/${tonique.id}">Réveil tonique · ${formatDuree(dureeProgramme(tonique))}</a>
      </div>
      <div class="hero-art">
        <img src="./assets/guide.webp" alt="Un guide aux tempes grisonnantes médite dans une pièce baignée de lumière naturelle." fetchpriority="high">
      </div>
    </section>
    <section class="home-bottom" aria-labelledby="titre-decouvrir">
      <div class="section-head">
        <h2 id="titre-decouvrir">Choisir une séance</h2>
        <a href="#seances" class="text-link">Toutes les séances <span aria-hidden="true">↗</span></a>
      </div>
      <div class="featured-grid">${programmes.slice(0, 3).map(carteSeance).join('')}</div>
    </section>`;
}

function carteSeance(programme) {
  const premier = parId.get(programme.sequence[0].mouvementId);
  return `<a class="movement-card session-card" href="#seance/${programme.id}">
      <div class="card-image ${premier.paire ? 'paire' : ''}">${img(premier, 'loading="lazy" decoding="async"')}</div>
      <div class="card-body"><p class="eyebrow">${echapper(dimensions[programme.dimension])} · ${formatDuree(dureeProgramme(programme))}</p>
      <h3>${echapper(programme.nom)}</h3><p>${echapper(programme.resume)}</p>
      <span class="card-arrow" aria-hidden="true">↗</span></div>
    </a>`;
}

function listeSeances() {
  contenu.innerHTML = `<section class="interior">
    <header class="page-heading"><h1>Séances</h1>
      <p>Choisis une séance et règle la durée des mouvements et des récupérations.</p></header>
    <div class="catalogue-grid sessions-grid">${programmes.map(carteSeance).join('')}</div>
  </section>`;
}

function normaliser(texte) {
  return texte.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '').trim();
}

function filtrerMouvements() {
  const mots = normaliser(recherche).split(/\s+/).filter(Boolean);
  return mouvements.filter(mouvement => {
    const correspondance =
      (disciplineChoisie === 'toutes' || disciplineChoisie === mouvement.discipline) &&
      (familleChoisie === 'toutes' || familleChoisie === mouvement.famille) &&
      (dimensionChoisie === 'toutes' || dimensionChoisie === mouvement.dimension ||
        (dimensionChoisie === 'souffle' && mouvement.discipline === 'respiration'));
    const texte = normaliser([
      mouvement.nom, mouvement.autreNom, mouvement.resume, disciplines[mouvement.discipline], ...mouvement.zones,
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
    : '<p class="notice">Aucun mouvement trouvé. Essaie un autre mot ou élargis les filtres.</p>';
}

function optionsFiltres(items, selection, tous) {
  return Object.entries({ toutes: tous, ...items }).map(([id, libelle]) =>
    `<option value="${id}" ${id === selection ? 'selected' : ''}>${echapper(libelle)}</option>`
  ).join('');
}

function explorer() {
  contenu.innerHTML = `
    <section class="interior">
      <header class="page-heading">
        <p class="eyebrow">Le répertoire</p>
        <h1>Atlas du mouvement</h1>
        <p>80 mouvements de référence, complétés par des variantes et des mouvements de souffle.</p>
      </header>
      <div class="atlas-dimensions" aria-label="Les six dimensions du mouvement">
        ${Object.entries(dimensions).map(([id, libelle]) =>
          `<button class="pill" data-dimension="${id}" type="button" aria-pressed="${id === dimensionChoisie}">${libelle}</button>`
        ).join('')}
      </div>
      <label class="search" for="recherche"><span class="search-icon" aria-hidden="true"></span>
        <input id="recherche" type="search" enterkeyhint="search" autocapitalize="off" autocomplete="off" placeholder="Rechercher un mouvement" value="${echapper(recherche)}">
        <span class="sr-only">Rechercher un mouvement</span>
      </label>
      <div class="filters atlas-filters">
        <label>Famille<select id="filtre-famille">${optionsFiltres(familles, familleChoisie, 'Toutes les familles')}</select></label>
        <label>Discipline<select id="filtre-discipline">${optionsFiltres(disciplinesAtlas, disciplineChoisie, 'Toutes les disciplines')}</select></label>
      </div>
      <p class="result-count" id="compte" role="status"></p>
      <div class="catalogue-grid" id="resultats"></div>
    </section>`;
  document.querySelector('#recherche').addEventListener('input', event => {
    recherche = event.target.value;
    actualiserResultats();
  });
  document.querySelector('#filtre-famille').addEventListener('change', event => {
    familleChoisie = event.target.value;
    actualiserResultats();
  });
  document.querySelector('#filtre-discipline').addEventListener('change', event => {
    disciplineChoisie = event.target.value;
    actualiserResultats();
  });
  document.querySelector('.atlas-dimensions').addEventListener('click', event => {
    const bouton = event.target.closest('button');
    if (!bouton) return;
    dimensionChoisie = dimensionChoisie === bouton.dataset.dimension ? 'toutes' : bouton.dataset.dimension;
    for (const filtre of document.querySelectorAll('.atlas-dimensions button')) {
      filtre.setAttribute('aria-pressed', filtre.dataset.dimension === dimensionChoisie);
    }
    actualiserResultats();
  });
  actualiserResultats();
}

const motifsZones = {
  tete: /cervicales|nuque/,
  epaules: /epaules|omoplates/,
  bras: /bras|triceps/,
  torse: /thoracique|pectoraux|dos/,
  centre: /abdominaux|obliques|flancs|tronc|ventre|posture/,
  bassin: /hanches|bassin|fessiers|psoas/,
  cuisses: /cuisses|jambes|quadriceps|adducteurs|ischio-jambiers/,
  pieds: /mollets|chevilles|pieds|appuis/,
};

function carteZones(mouvement) {
  const regions = Object.keys(motifsZones);
  const actives = new Set(mouvement.zones.flatMap(zone =>
    regions.filter(region => motifsZones[region].test(normaliser(zone)))));
  return `<div class="zones-atlas">
    ${actives.size ? `<div class="silhouette" aria-hidden="true">${regions.map(region =>
      `<span class="zone zone-${region} ${actives.has(region) ? 'zone-active' : ''}"></span>`).join('')}</div>` : ''}
    <div><h2>Zones sollicitées</h2><ul class="zone-tags">${mouvement.zones.map(zone => {
      const region = regions.find(nom => motifsZones[nom].test(normaliser(zone)));
      return `<li class="region-${region || 'autre'}">${echapper(zone)}</li>`;
    }).join('')}</ul></div>
  </div>`;
}

const legendesParDefaut = ['Départ', 'Arrivée'];

function legendesVisuel(mouvement) {
  return mouvement.legendes || legendesParDefaut;
}

function visuelFiche(mouvement) {
  if (!srcMouvement(mouvement)) return '';
  const [premiere, seconde] = legendesVisuel(mouvement);
  return `<figure class="detail-image ${mouvement.paire ? 'paire' : ''}">${img(mouvement)}
    ${mouvement.paire ? `<figcaption class="pair-labels"><span>${echapper(premiere)}</span><span>${echapper(seconde)}</span></figcaption>` : ''}
  </figure>`;
}

function fiche(mouvement) {
  const visuel = visuelFiche(mouvement);
  const pas = mouvement.depart ? [mouvement.depart, mouvement.arrivee] : mouvement.etapes;
  contenu.innerHTML = `
    <section class="interior">
      <a class="back" href="#explorer"><span aria-hidden="true">←</span> Atlas du mouvement</a>
      <article class="detail detail-atlas ${visuel ? '' : 'sans-visuel'}">
        ${visuel}
        <div class="detail-body">
          <p class="eyebrow">${echapper(familles[mouvement.famille] || disciplines[mouvement.discipline])}</p>
          <h1>${echapper(mouvement.nom)}</h1>
          <p class="lede">${echapper(mouvement.autreNom || mouvement.resume)}</p>
          <ul class="facts">
            <li>${echapper(mouvement.niveau)}</li><li>${echapper(mouvement.position)}</li>
            <li>${echapper(mouvement.materiel.join(', ') || 'Sans matériel')}</li>
          </ul>
          <h2>Le mouvement</h2>
          <ol class="instructions">${pas.map(etape => `<li>${echapper(etape)}</li>`).join('')}</ol>
          ${mouvement.respiration ? `<div class="fiche-conseils">
            <h2>Respiration</h2><p>${echapper(mouvement.respiration)}</p>
            <h2>À éviter</h2><p>${echapper(mouvement.erreur)}</p>
            <h2>Variantes</h2>
            <dl><dt>Plus accessible</dt><dd>${echapper(mouvement.facile)}</dd>
            <dt>Progression</dt><dd>${echapper(mouvement.avance)}</dd></dl>
          </div>` : ''}
          ${carteZones(mouvement)}
        </div>
      </article>
    </section>`;
}

function nomEtape(mouvement, etape) {
  if (!etape.cote) return mouvement.nom;
  return mouvement.nom + ' · côté ' + (etape.cote === 'droite' ? 'droit' : 'gauche');
}

function vueSeance() {
  const materiel = [...new Set(seance.sequence.flatMap(etape => parId.get(etape.mouvementId).materiel))];
  const premier = parId.get(seance.sequence[0].mouvementId);
  contenu.innerHTML = `
    <section class="interior narrow">
      <a class="back" href="#seances"><span aria-hidden="true">←</span> Toutes les séances</a>
      <div class="session-overview">
        <div class="session-intro">
          <p class="eyebrow">${echapper(dimensions[seance.dimension])}</p>
          <h1>${echapper(seance.nom)}</h1>
          <p class="lede">${echapper(seance.resume)}</p>
          <ul class="facts">
            <li id="duree-seance" aria-live="polite">${formatDuree(duree)}</li>
            <li>${echapper(seance.position)}</li>
            <li>${echapper(materiel.join(', ') || 'Sans matériel')}</li>
          </ul>
          <form id="preparer-seance">
            <fieldset class="reglages-cadence">
              <legend>Durées en secondes</legend>
              <label>Durée du mouvement
                <input id="duree-mouvement" type="number" inputmode="numeric" min="1" step="1" value="${cadence.mouvement}" required>
              </label>
              <label>Durée de récupération
                <input id="duree-recuperation" type="number" inputmode="numeric" min="0" step="1" value="${cadence.recuperation}" required>
              </label>
              <p id="aide-cadence" role="status">La récupération s’applique entre les mouvements.</p>
            </fieldset>
            <button type="submit" class="button primary play" id="lancer">${libelleLancement()}</button>
          </form>
        </div>
        <div class="session-photo ${premier.paire ? 'paire' : ''}">${img(premier)}</div>
      </div>
      <section class="sequence" aria-labelledby="titre-sequence">
        <h2 id="titre-sequence">Les ${seance.sequence.length} mouvements</h2>
        <ol>${seance.sequence.map(etape => {
          const mouvement = parId.get(etape.mouvementId);
          return `<li><a href="#mouvement/${mouvement.id}">${echapper(nomEtape(mouvement, etape))}</a><time>${formatTemps(cadence.mouvement * 1000)}</time></li>`;
        }).join('')}</ol>
      </section>
    </section>`;
  const formulaire = document.querySelector('#preparer-seance');
  const bouton = document.querySelector('#lancer');
  const mouvement = document.querySelector('#duree-mouvement');
  const recuperation = document.querySelector('#duree-recuperation');
  const aide = document.querySelector('#aide-cadence');
  const total = document.querySelector('#duree-seance');
  const dureesMouvements = document.querySelectorAll('.sequence time');

  formulaire.addEventListener('input', () => {
    const nouvelle = { mouvement: mouvement.valueAsNumber, recuperation: recuperation.valueAsNumber };
    const valide = cadenceValide(nouvelle);
    bouton.disabled = !valide;
    ecrire(aide, valide
      ? 'La récupération s’applique entre les mouvements.'
      : 'Saisis des durées entières, avec un mouvement d’au moins 1 seconde.');
    if (!valide) return;
    memoriserCadence(nouvelle);
    ecrire(total, formatDuree(dureeProgramme(seance)));
    ecrire(bouton, libelleLancement());
    for (const temps of dureesMouvements) ecrire(temps, formatTemps(cadence.mouvement * 1000));
  });
  formulaire.addEventListener('submit', event => {
    event.preventDefault();
    if (bouton.disabled) return;
    demarrageDemande = true;
    location.hash = '#pratique/' + seance.id;
  });
}

function dessinerPratique() {
  contenu.innerHTML = `
    <section class="practice">
      <a class="back" href="#seance/${seance.id}"><span aria-hidden="true">←</span> La séance</a>
      <div class="player">
        <div class="player-image"><img id="image-active" alt=""><p id="phases-actives" class="pair-labels" hidden><span id="premiere-phase"></span><span id="seconde-phase"></span></p></div>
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
          <time class="countdown" id="compteur" aria-label="Temps restant pour cette phase"></time>
          <div class="controls">
            <button type="button" id="precedent" class="button secondary" aria-label="Phase précédente">←</button>
            <button type="button" id="lecture" class="button primary">Démarrer</button>
            <button type="button" id="suivant" class="button secondary" aria-label="Phase suivante">→</button>
          </div>
          <p class="player-note" id="mouvement-suivant"></p>
          <p class="player-note" id="variante-active" hidden></p>
        </div>
      </div>
    </section>`;
  vueChrono = Object.fromEntries([
    'image-active', 'etape-active', 'temps-total', 'progression', 'mouvement-actif',
    'consigne-active', 'compteur', 'precedent', 'lecture', 'suivant', 'mouvement-suivant', 'phases-actives', 'premiere-phase', 'seconde-phase', 'variante-active',
  ].map(id => [id, document.getElementById(id)]));
  vueChrono.precedent.addEventListener('click', () => afficherChrono(chrono.precedent()));
  vueChrono.suivant.addEventListener('click', () => afficherChrono(chrono.suivant()));
  vueChrono.lecture.addEventListener('click', () => {
    if (chrono.lire().actif) {
      interrompre();
    } else {
      declencherChrono();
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
  const apres = sequence[etat.index + 1];
  const transition = etape.phase === 'transition';
  const etapeImage = transition ? apres : etape;
  const mouvement = parId.get(etape.mouvementId);
  const imageMouvement = parId.get(etapeImage.mouvementId);
  const miroir = etapeImage.cote === 'gauche';
  const image = srcMouvement(imageMouvement, miroir);
  const visuel = vueChrono['image-active'];
  if (visuel.getAttribute('src') !== image) {
    visuel.src = image;
    visuel.alt = imageMouvement.paire ? imageMouvement.nom + ' en deux positions' : imageMouvement.alt;
    const [premiere, seconde] = legendesVisuel(imageMouvement);
    ecrire(vueChrono['premiere-phase'], premiere);
    ecrire(vueChrono['seconde-phase'], seconde);
  }
  visuel.parentElement.classList.toggle('paire', Boolean(imageMouvement.paire));
  vueChrono['phases-actives'].hidden = !imageMouvement.paire;
  const numero = (etape.mouvementIndex ?? etat.index) + 1;
  ecrire(vueChrono['etape-active'], (transition ? 'Récupération' : 'Mouvement') + ' ' + numero + ' / ' + seance.sequence.length);
  ecrire(vueChrono['temps-total'], formatTemps(etat.totalRestant) + ' restant');
  vueChrono.progression.style.width = (100 * (1 - etat.totalRestant / (duree * 1000))) + '%';
  ecrire(vueChrono['mouvement-actif'], nomEtape(imageMouvement, etapeImage));
  const consigne = transition
    ? 'Prépare le mouvement suivant.'
    : mouvement.consigne;
  ecrire(vueChrono['consigne-active'], consigne);
  const variante = !transition && mouvement.niveau === 'Avancé' ? mouvement.facile : '';
  vueChrono['variante-active'].hidden = !variante;
  ecrire(vueChrono['variante-active'], variante);
  ecrire(vueChrono.compteur, formatTemps(etat.restant));
  ecrire(vueChrono.lecture, etat.actif ? 'Pause' : etat.totalRestant === duree * 1000 ? 'Démarrer' : 'Reprendre');
  vueChrono.precedent.disabled = etat.index === 0;
  vueChrono.suivant.disabled = etat.index === sequence.length - 1;
  const prochaine = apres?.phase === 'transition' ? sequence[etat.index + 2] : apres;
  ecrire(vueChrono['mouvement-suivant'], transition ? '' : prochaine
    ? 'Ensuite · ' + nomEtape(parId.get(prochaine.mouvementId), prochaine)
    : 'Dernier mouvement');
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
      <p class="eyebrow">${formatDuree(duree)} · ${echapper(seance.nom)}</p>
      <h1 tabindex="-1">Séance terminée</h1>
      <p class="lede">Prends un instant pour retrouver ton souffle. Comment te sens-tu après cette séance&nbsp;?</p>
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
  let [route, id] = location.hash.slice(1).split('/');
  if (route === 'contenu') {
    contenu.focus();
    return;
  }
  if ((route === 'seance' || route === 'pratique') && id && !seancesParId.has(id)) route = 'seances';
  const prochainePage = ['explorer', 'seances', 'seance', 'pratique'].includes(route) || (route === 'mouvement' && parId.has(id))
    ? route
    : 'accueil';

  if (page === 'pratique') {
    cancelAnimationFrame(animation);
    chrono.pause();
    libererVerrou();
    vueChrono = undefined;
  }

  page = prochainePage;
  const selection = { mouvement: 'explorer', pratique: 'seances', seance: 'seances' }[page] || page;
  for (const lien of navigation) {
    if (lien.dataset.page === selection) lien.setAttribute('aria-current', 'page');
    else lien.removeAttribute('aria-current');
  }

  if (page === 'seance' || page === 'pratique') choisirSeance(id);
  if (page === 'explorer') explorer();
  else if (page === 'mouvement') fiche(parId.get(id));
  else if (page === 'seances') listeSeances();
  else if (page === 'seance') vueSeance();
  else if (page === 'pratique') {
    if (chrono.lire().termine) chrono.recommencer();
    dessinerPratique();
    if (demarrageDemande) {
      demarrageDemande = false;
      declencherChrono();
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
installerBoutonMiseAJour();
