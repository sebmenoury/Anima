import { seances as seancesDouces } from './catalogue.mjs';

export const rythmes = {
  decouverte: { nom: 'Découverte', effort: 20, transition: 40 },
  tonique: { nom: 'Tonique', effort: 40, transition: 20 },
};

const planches = [
  ['reveil-tonique','Réveil tonique','Un réveil complet qui alterne debout et au sol.','force','Mixte',[
    'montees-genoux','squat','fente-arriere','pompes-inclinees','mountain-climber','planche','pont-fessier',
  ]],
  ['cardio-doux','Cardio doux','Un travail continu sans saut, avec un passage au sol.','cardio','Mixte',[
    'step-jack','talons-fesses','squat-pulse','planche-jacks','fente-avant','coude-genou','mountain-climber',
  ]],
  ['bas-du-corps','Bas du corps','Cuisses, fessiers et appuis au sol.','force','Mixte',[
    'squat-sumo','fente-arriere:droite','fente-arriere:gauche','chaise-mur','pont-fessier','montee-pointes','squat-pulse',
  ]],
  ['haut-du-corps','Haut du corps','Poussées, épaules et stabilité du haut du corps.','force','Mixte',[
    'pompes-murales','dips-chaise','planche-toucher','pompes-genoux','planche-laterale:droite','planche-laterale:gauche','superman',
  ]],
  ['abdos-gainage','Abdos et gainage','Travail du centre au sol, avec appui des genoux au besoin.','force','Au sol',[
    'dead-bug','pont-fessier','crunch-velo','planche','planche-laterale:droite','planche-laterale:gauche','russian-twist',
  ]],
  ['mobilite-posture','Mobilité et posture','Mobiliser le dos et les hanches en gardant la tête dans l’axe.','posture','Mixte',[
    'chat-vache','chien-tete-en-bas','rotation-thoracique','fente-etiree:droite','fente-etiree:gauche','squat-profond','good-morning',
  ]],
  ['sans-saut','Sans saut','Des appuis stables et des mouvements accessibles, à ton rythme.','force','Mixte',[
    'marche-dynamique','demi-squat','fente-statique:droite','fente-statique:gauche','bird-dog','pont-fessier','planche-genoux',
  ]],
  ['equilibre-coordination','Équilibre et coordination','Des gestes croisés et des changements d’appui.','equilibre','Mixte',[
    'equilibre-genou-leve:droite','equilibre-genou-leve:gauche','squat-pointes','main-pied','planche-toucher','fente-croisee','bird-dog',
  ]],
];

export const programmes = [
  ...seancesDouces.map(seance => ({ ...seance, dimension: 'souffle' })),
  ...planches.map(([id, nom, resume, dimension, position, mouvements], index) => ({
    id, nom, resume, dimension, position, planche: index + 1,
    sequence: mouvements.map(code => {
      const [mouvementId, cote] = code.split(':');
      return { mouvementId, cote };
    }),
  })),
];

export function preparerSequence(seance, rythme) {
  if (!seance.planche) return seance.sequence;
  const { effort, transition } = rythmes[rythme];
  return seance.sequence.flatMap((etape, index) => [
    { ...etape, mouvementIndex: index, secondes: effort, phase: 'effort' },
    { ...etape, mouvementIndex: index, secondes: transition, phase: 'transition' },
  ]);
}
