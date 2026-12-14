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
const cleSequences = 'anima-sequences';
const sequencesPerso = chargerSequences();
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
let filtresOuverts = false;
let positionAtlas = 0;
let fichesNavigation = [];
let retourFiche = '#explorer';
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

function chargerSequences() {
  const sequences = new Map();
  try {
    const donnees = JSON.parse(localStorage.getItem(cleSequences));
    for (const [id, etapes] of Object.entries(donnees || {})) {
      if (!seancesParId.has(id) || !Array.isArray(etapes) || !etapes.length) continue;
      const valides = etapes.filter(etape => etape && parId.has(etape.mouvementId));
      if (valides.length) sequences.set(id, valides.map(({ mouvementId, cote }) => ({
        mouvementId,
        cote: cote === 'droite' || cote === 'gauche' ? cote : undefined,
      })));
    }
  } catch {
    // Les séances de référence sont disponibles même sans stockage local.
  }
  return sequences;
}

function mouvementsProgramme(programme) {
  return sequencesPerso.get(programme.id) || programme.sequence;
}

function nombreMaxMouvements() {
  return Math.max(...programmes.flatMap(programme => [programme.sequence.length, mouvementsProgramme(programme).length]));
}

function memoriserSequence(id, etapes) {
  if (etapes) sequencesPerso.set(id, etapes);
  else sequencesPerso.delete(id);
  lecteurs.delete(id);
  try {
    localStorage.setItem(cleSequences, JSON.stringify(Object.fromEntries(sequencesPerso)));
  } catch {
    // Les changements restent disponibles dans cette session.
  }
}

function chargerCadence() {
  try {
    const conservee = JSON.parse(localStorage.getItem(cleCadence));
    if (cadenceValide(conservee, nombreMaxMouvements())) return conservee;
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
  return dureeSequence(preparerSequence({ ...programme, sequence: mouvementsProgramme(programme) }, cadence));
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
  const programme = seancesParId.get(id) || programmes[0];
  seance = { ...programme, sequence: mouvementsProgramme(programme) };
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

function miniature(mouvement, miroir = false) {
  const source = srcMouvement(mouvement, miroir);
  return source
    ? `<img class="miniature" src="${echapper(source)}" alt="" width="140" height="70" loading="lazy" decoding="async">`
    : '';
}

function carte(mouvement) {
  const libelle = familles[mouvement.famille] || disciplines[mouvement.discipline];
  return `<a class="liste-lien" href="#mouvement/${echapper(mouvement.id)}">
    ${miniature(mouvement)}
    <span class="liste-texte"><strong>${echapper(mouvement.nom)}</strong>
      <small>${echapper(libelle)}</small></span>
    <span class="liste-chevron" aria-hidden="true">›</span>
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
      <div class="liste-compacte">${programmes.slice(0, 3).map(carteSeance).join('')}</div>
    </section>`;
}

function carteSeance(programme) {
  const etapes = mouvementsProgramme(programme);
  const premier = parId.get(etapes[0].mouvementId);
  return `<a class="liste-lien" href="#seance/${programme.id}">
    ${miniature(premier, etapes[0].cote === 'gauche')}
    <span class="liste-texte"><strong>${echapper(programme.nom)}</strong>
      <small>${etapes.length} mouvements · ${formatDuree(dureeProgramme(programme))}</small></span>
    <span class="liste-chevron" aria-hidden="true">›</span>
  </a>`;
}

function listeSeances() {
  contenu.innerHTML = `<section class="interior vue-compacte">
    <header class="entete-compacte"><h1>Séances</h1></header>
    <div class="liste-compacte" aria-label="Séances disponibles">${programmes.map(carteSeance).join('')}</div>
  </section>`;
}

function normaliser(texte) {
  return texte.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '').trim();
}

function texteMouvement(mouvement) {
  return normaliser([
    mouvement.nom, mouvement.autreNom, mouvement.resume, disciplines[mouvement.discipline], ...mouvement.zones,
  ].join(' '));
}

function filtrerMouvements() {
  const mots = normaliser(recherche).split(/\s+/).filter(Boolean);
  return mouvements.filter(mouvement => {
    const correspondance =
      (disciplineChoisie === 'toutes' || disciplineChoisie === mouvement.discipline) &&
      (familleChoisie === 'toutes' || familleChoisie === mouvement.famille) &&
      (dimensionChoisie === 'toutes' || dimensionChoisie === mouvement.dimension ||
        (dimensionChoisie === 'souffle' && mouvement.discipline === 'respiration'));
    const texte = texteMouvement(mouvement);
    return correspondance && mots.every(mot => texte.includes(mot));
  });
}

function actualiserResultats() {
  const selection = filtrerMouvements();
  const actifs = [familleChoisie, disciplineChoisie, dimensionChoisie].filter(valeur => valeur !== 'toutes').length;
  document.querySelector('#compte').textContent = selection.length + (selection.length === 1 ? ' mouvement' : ' mouvements');
  document.querySelector('#ouvrir-filtres').textContent = actifs ? `Filtres (${actifs})` : 'Filtres';
  document.querySelector('#resultats').innerHTML = selection.length
    ? selection.map(carte).join('')
    : '<p class="notice">Aucun mouvement trouvé.</p>';
}

function optionsFiltres(items, selection, tous) {
  return Object.entries({ toutes: tous, ...items }).map(([id, libelle]) =>
    `<option value="${id}" ${id === selection ? 'selected' : ''}>${echapper(libelle)}</option>`
  ).join('');
}

function explorer() {
  contenu.innerHTML = `
    <section class="interior vue-compacte">
      <header class="entete-compacte">
        <h1>Atlas du mouvement</h1><p id="compte" role="status"></p>
      </header>
      <div class="recherche-atlas">
        <label class="search" for="recherche"><span class="search-icon" aria-hidden="true"></span>
          <input id="recherche" type="search" enterkeyhint="search" autocapitalize="off" autocomplete="off" placeholder="Rechercher" value="${echapper(recherche)}">
          <span class="sr-only">Rechercher un mouvement</span>
        </label>
        <button id="ouvrir-filtres" class="button secondary" type="button" aria-controls="filtres-atlas" aria-expanded="${filtresOuverts}">Filtres</button>
      </div>
      <div id="filtres-atlas" class="filtres-compacts" ${filtresOuverts ? '' : 'hidden'}>
        <label>Famille<select id="filtre-famille" aria-label="Famille">${optionsFiltres(familles, familleChoisie, 'Toutes')}</select></label>
        <label>Discipline<select id="filtre-discipline" aria-label="Discipline">${optionsFiltres(disciplinesAtlas, disciplineChoisie, 'Toutes')}</select></label>
        <label>Dimension<select id="filtre-dimension" aria-label="Dimension">${optionsFiltres(dimensions, dimensionChoisie, 'Toutes')}</select></label>
      </div>
      <div class="liste-compacte" id="resultats"></div>
    </section>`;
  const filtres = document.querySelector('#filtres-atlas');
  const bouton = document.querySelector('#ouvrir-filtres');
  bouton.addEventListener('click', () => {
    filtresOuverts = !filtresOuverts;
    filtres.hidden = !filtresOuverts;
    bouton.setAttribute('aria-expanded', filtresOuverts);
  });
  document.querySelector('#recherche').addEventListener('input', event => {
    recherche = event.target.value;
    actualiserResultats();
  });
  filtres.addEventListener('change', () => {
    familleChoisie = document.querySelector('#filtre-famille').value;
    disciplineChoisie = document.querySelector('#filtre-discipline').value;
    dimensionChoisie = document.querySelector('#filtre-dimension').value;
    actualiserResultats();
  });
  actualiserResultats();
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
  const index = fichesNavigation.indexOf(mouvement.id);
  const voisin = sens => fichesNavigation[index + sens];
  const lienVoisin = (sens, fleche, libelle) => voisin(sens)
    ? `<a class="fiche-fleche" href="#mouvement/${voisin(sens)}" aria-label="${libelle}">${fleche}</a>`
    : `<span class="fiche-fleche" aria-hidden="true">${fleche}</span>`;
  const pas = mouvement.depart ? [mouvement.depart, mouvement.arrivee] : mouvement.etapes;
  contenu.innerHTML = `
    <section class="interior vue-compacte vue-fiche">
      <div class="navigation-fiche">
        <a class="back" href="${retourFiche}"><span aria-hidden="true">←</span> ${retourFiche === '#explorer' ? 'Atlas' : 'Séance'}</a>
        <nav aria-label="Parcourir les fiches">
          ${lienVoisin(-1, '‹', 'Mouvement précédent')}
          <span>${index + 1} / ${fichesNavigation.length}</span>
          ${lienVoisin(1, '›', 'Mouvement suivant')}
        </nav>
      </div>
      <article class="fiche-compacte">
        <header class="entete-compacte"><h1>${echapper(mouvement.nom)}</h1></header>
        <p class="fiche-meta">${[mouvement.autreNom, mouvement.niveau, mouvement.position, mouvement.materiel.join(', ')].filter(Boolean).map(echapper).join(' · ')}</p>
        ${visuelFiche(mouvement)}
        <ol class="instructions">${pas.map(etape => `<li>${echapper(etape)}</li>`).join('')}</ol>
        <dl class="fiche-infos">
          ${[
            ['Zones sollicitées', mouvement.zones.join(', ')],
            ['Respiration', mouvement.respiration],
            ['À éviter', mouvement.erreur],
            ['Plus accessible', mouvement.facile],
            ['Progression', mouvement.avance],
          ].filter(([, valeur]) => valeur).map(([label, valeur]) => `<div><dt>${label}</dt><dd>${echapper(valeur)}</dd></div>`).join('')}
        </dl>
      </article>
    </section>`;
  const article = contenu.querySelector('.fiche-compacte');
  let debut;
  article.addEventListener('pointerdown', event => {
    if (event.isPrimary && event.pointerType === 'touch') debut = { x: event.clientX, y: event.clientY };
  });
  article.addEventListener('pointercancel', () => { debut = undefined; });
  article.addEventListener('pointerup', event => {
    if (!debut || !event.isPrimary) return;
    const dx = event.clientX - debut.x;
    const dy = event.clientY - debut.y;
    debut = undefined;
    if (Math.abs(dx) < 48 || Math.abs(dx) < 1.4 * Math.abs(dy)) return;
    const id = voisin(dx < 0 ? 1 : -1);
    if (id) location.hash = '#mouvement/' + id;
  });
}

function nomEtape(mouvement, etape) {
  if (!etape.cote) return mouvement.nom;
  return mouvement.nom + ' · côté ' + (etape.cote === 'droite' ? 'droit' : 'gauche');
}

function vueSeance() {
  contenu.innerHTML = `
    <section class="interior vue-compacte vue-seance">
      <a class="back" href="#seances"><span aria-hidden="true">←</span> Séances</a>
      <header class="entete-compacte"><h1>${echapper(seance.nom)}</h1>
        <p id="duree-seance" aria-live="polite">${formatDuree(duree)}</p></header>
      <p class="fiche-meta" id="materiel-seance"></p>
      <form id="preparer-seance" class="preparer-compact">
        <fieldset class="reglages-cadence">
          <legend class="sr-only">Durées en secondes</legend>
          <label>Mouvement (s)
            <input id="duree-mouvement" type="number" inputmode="numeric" min="1" step="1" value="${cadence.mouvement}" required aria-label="Durée du mouvement en secondes">
          </label>
          <label>Récupération (s)
            <input id="duree-recuperation" type="number" inputmode="numeric" min="0" step="1" value="${cadence.recuperation}" required aria-label="Durée de récupération en secondes">
          </label>
        </fieldset>
        <button type="submit" class="button primary play" id="lancer">${libelleLancement()}</button>
        <p id="aide-cadence" role="status"></p>
      </form>
      <section class="sequence-compacte" aria-labelledby="titre-sequence">
        <div class="entete-sequence">
          <h2 id="titre-sequence"></h2>
          <button type="button" class="button secondary" id="modifier-seance" aria-pressed="false">Modifier</button>
        </div>
        <div id="actions-seance" hidden>
          <button type="button" class="button secondary" id="ajouter-etape">+ Ajouter un mouvement</button>
          <button type="button" class="text-link" id="reinitialiser-seance">Réinitialiser</button>
        </div>
        <p class="sr-only" id="statut-edition" role="status"></p>
        <ol class="liste-compacte" id="etapes-seance"></ol>
      </section>
      <dialog id="choisir-mouvement" class="dialog-mouvements" aria-labelledby="titre-choix">
        <div class="entete-compacte">
          <h2 id="titre-choix">Choisir un mouvement</h2>
          <button type="button" class="button secondary" id="fermer-choix">Fermer</button>
        </div>
        <label class="sr-only" for="recherche-choix">Rechercher dans les mouvements</label>
        <input type="search" id="recherche-choix" placeholder="Nom du mouvement" autocomplete="off">
        <div class="liste-compacte" id="resultats-choix"></div>
      </dialog>
    </section>`;
  const formulaire = document.querySelector('#preparer-seance');
  const bouton = document.querySelector('#lancer');
  const mouvement = document.querySelector('#duree-mouvement');
  const recuperation = document.querySelector('#duree-recuperation');
  const aide = document.querySelector('#aide-cadence');
  const total = document.querySelector('#duree-seance');
  const titre = document.querySelector('#titre-sequence');
  const liste = document.querySelector('#etapes-seance');
  const materiel = document.querySelector('#materiel-seance');
  const modifier = document.querySelector('#modifier-seance');
  const actions = document.querySelector('#actions-seance');
  const reinitialiser = document.querySelector('#reinitialiser-seance');
  const annonce = document.querySelector('#statut-edition');
  const dialogue = document.querySelector('#choisir-mouvement');
  const rechercheChoix = document.querySelector('#recherche-choix');
  const resultatsChoix = document.querySelector('#resultats-choix');
  let edition = false;
  let indexRemplace;
  let boutonRetour;

  function rafraichirCadence() {
    const nouvelle = { mouvement: mouvement.valueAsNumber, recuperation: recuperation.valueAsNumber };
    const valide = cadenceValide(nouvelle, nombreMaxMouvements());
    bouton.disabled = !valide;
    ecrire(aide, valide ? '' : 'Saisis des durées entières, avec un mouvement d’au moins 1 seconde.');
    if (!valide) return;
    memoriserCadence(nouvelle);
    ecrire(total, formatDuree(dureeProgramme(seance)));
    ecrire(bouton, libelleLancement());
    for (const temps of liste.querySelectorAll('time')) ecrire(temps, formatTemps(cadence.mouvement * 1000));
  }

  function afficherEtapes() {
    const etapes = seance.sequence;
    const nombre = etapes.length;
    const listeMateriel = [...new Set(etapes.flatMap(etape => parId.get(etape.mouvementId).materiel))];
    ecrire(materiel, listeMateriel.length ? listeMateriel.join(', ') : 'Sans matériel');
    ecrire(titre, nombre + (nombre === 1 ? ' mouvement' : ' mouvements'));
    reinitialiser.hidden = !sequencesPerso.has(seance.id);
    liste.innerHTML = etapes.map((etape, index) => {
      const ficheEtape = parId.get(etape.mouvementId);
      const nom = echapper(nomEtape(ficheEtape, etape));
      return `<li>
        <a class="liste-lien" href="#mouvement/${ficheEtape.id}">
          ${miniature(ficheEtape, etape.cote === 'gauche')}
          <span class="liste-texte"><strong>${nom}</strong></span>
          <time>${formatTemps(cadence.mouvement * 1000)}</time>
        </a>
        ${edition ? `<div class="actions-etape">
          <button type="button" data-action="remplacer" data-index="${index}" aria-label="Remplacer ${nom}">Remplacer</button>
          <button type="button" data-action="monter" data-index="${index}" aria-label="Monter ${nom}" ${index === 0 ? 'disabled' : ''}>↑</button>
          <button type="button" data-action="descendre" data-index="${index}" aria-label="Descendre ${nom}" ${index === nombre - 1 ? 'disabled' : ''}>↓</button>
          <button type="button" data-action="retirer" data-index="${index}" aria-label="Retirer ${nom}" ${nombre === 1 ? 'disabled' : ''}>Retirer</button>
        </div>` : ''}
      </li>`;
    }).join('');
    rafraichirCadence();
  }

  function changerSequence(etapes, message) {
    memoriserSequence(seance.id, etapes);
    choisirSeance(seance.id);
    afficherEtapes();
    ecrire(annonce, message);
  }

  function afficherChoix() {
    const mots = normaliser(rechercheChoix.value).split(/\s+/).filter(Boolean);
    const choix = mouvements.filter(ficheEtape => {
      const texte = texteMouvement(ficheEtape);
      return mots.every(mot => texte.includes(mot));
    });
    resultatsChoix.innerHTML = choix.length ? choix.map(ficheEtape =>
      `<button class="liste-lien" type="button" data-mouvement="${ficheEtape.id}">
        ${miniature(ficheEtape)}
        <span class="liste-texte"><strong>${echapper(ficheEtape.nom)}</strong></span>
        <span aria-hidden="true">${indexRemplace === undefined ? '+' : '↵'}</span>
      </button>`
    ).join('') : '<p class="notice">Aucun mouvement trouvé.</p>';
  }

  function ouvrirChoix(index, declencheur) {
    indexRemplace = index;
    boutonRetour = declencheur;
    document.querySelector('#titre-choix').textContent = index === undefined ? 'Ajouter un mouvement' : 'Remplacer un mouvement';
    rechercheChoix.value = '';
    afficherChoix();
    dialogue.showModal();
  }

  formulaire.addEventListener('input', rafraichirCadence);
  formulaire.addEventListener('submit', event => {
    event.preventDefault();
    if (bouton.disabled) return;
    demarrageDemande = true;
    location.hash = '#pratique/' + seance.id;
  });
  modifier.addEventListener('click', () => {
    edition = !edition;
    modifier.setAttribute('aria-pressed', edition);
    modifier.textContent = edition ? 'Terminé' : 'Modifier';
    actions.hidden = !edition;
    afficherEtapes();
  });
  document.querySelector('#ajouter-etape').addEventListener('click', event => ouvrirChoix(undefined, event.currentTarget));
  reinitialiser.addEventListener('click', () => {
    changerSequence(null, 'Séance réinitialisée.');
    modifier.focus();
  });
  liste.addEventListener('click', event => {
    const commande = event.target.closest('button[data-action]');
    if (!commande || commande.disabled) return;
    const index = Number(commande.dataset.index);
    const etapes = [...seance.sequence];
    const action = commande.dataset.action;
    if (action === 'remplacer') {
      ouvrirChoix(index, commande);
    } else if (action === 'retirer') {
      etapes.splice(index, 1);
      changerSequence(etapes, 'Mouvement retiré.');
      modifier.focus();
    } else {
      const destination = index + (action === 'monter' ? -1 : 1);
      [etapes[index], etapes[destination]] = [etapes[destination], etapes[index]];
      changerSequence(etapes, 'Mouvement déplacé.');
      const prochain = liste.querySelector(`[data-action="${action}"][data-index="${destination}"]`);
      (prochain.disabled ? modifier : prochain).focus();
    }
  });
  rechercheChoix.addEventListener('input', afficherChoix);
  document.querySelector('#fermer-choix').addEventListener('click', () => dialogue.close());
  dialogue.addEventListener('close', () => (boutonRetour?.isConnected ? boutonRetour : modifier).focus());
  resultatsChoix.addEventListener('click', event => {
    const commande = event.target.closest('button[data-mouvement]');
    if (!commande) return;
    const mouvementId = commande.dataset.mouvement;
    const etapes = [...seance.sequence];
    if (indexRemplace === undefined) {
      if (!cadenceValide(cadence, etapes.length + 1)) {
        dialogue.close();
        ecrire(aide, 'Réduis les durées avant d’ajouter un mouvement.');
        return;
      }
      etapes.push({ mouvementId });
    } else if (etapes[indexRemplace].mouvementId !== mouvementId) {
      etapes[indexRemplace] = { mouvementId };
    }
    changerSequence(etapes, indexRemplace === undefined ? 'Mouvement ajouté.' : 'Mouvement remplacé.');
    dialogue.close();
  });
  afficherEtapes();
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

  const anciennePage = page;
  if (anciennePage === 'explorer' && prochainePage === 'mouvement') positionAtlas = window.scrollY;
  if (prochainePage === 'mouvement' && anciennePage !== 'mouvement') {
    retourFiche = anciennePage === 'seance' ? '#seance/' + seance.id : '#explorer';
    const ids = anciennePage === 'seance' ? seance.sequence.map(etape => etape.mouvementId)
      : anciennePage === 'explorer' ? filtrerMouvements().map(mouvement => mouvement.id)
      : mouvements.map(mouvement => mouvement.id);
    fichesNavigation = [...new Set(ids)];
  }
  if (prochainePage === 'mouvement' && !fichesNavigation.includes(id)) {
    fichesNavigation = mouvements.map(mouvement => mouvement.id);
    retourFiche = '#explorer';
  }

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
    const retourAtlas = anciennePage === 'mouvement' && page === 'explorer';
    window.scrollTo(0, retourAtlas ? positionAtlas : 0);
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
