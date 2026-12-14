export const cadenceParDefaut = Object.freeze({ mouvement: 60, recuperation: 3 });

export function cadenceValide(cadence, nombreMouvements = 7) {
  return Number.isSafeInteger(cadence?.mouvement) && cadence.mouvement > 0 &&
    Number.isSafeInteger(cadence.recuperation) && cadence.recuperation >= 0 &&
    Number.isSafeInteger((cadence.mouvement + cadence.recuperation) * nombreMouvements * 1000);
}

const planches = [
  ['reveil-tonique','Réveil tonique','Un réveil complet qui alterne debout et au sol.','force','Mixte',[
    'montees-genoux','squat','fente-arriere','pompes-inclinees','mountain-climber','planche','pont-fessier',
  ]],
  ['chaise-tonique','Chaise tonique','Cardio, jambes et gainage avec une chaise comme appui.','cardio','Mixte',[
    'chaise-genoux-hauts','chaise-pointes-arriere','chaise-assis-debout','chaise-touche-talon','chaise-fente-arriere','chaise-step-jack','chaise-coude-genou',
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

export const programmes = planches.map(([id, nom, resume, dimension, position, mouvements]) => ({
  id, nom, resume, dimension, position,
  sequence: mouvements.map(code => {
    const [mouvementId, cote] = code.split(':');
    return { mouvementId, cote };
  }),
}));

export function preparerSequence(seance, cadence = cadenceParDefaut) {
  if (!cadenceValide(cadence, seance.sequence.length)) throw new RangeError('Durées de séance invalides');
  const { mouvement, recuperation } = cadence;
  return seance.sequence.flatMap((etape, index) => {
    const bloc = [{ ...etape, mouvementIndex: index, secondes: mouvement, phase: 'effort' }];
    if (recuperation > 0 && index < seance.sequence.length - 1) {
      bloc.push({ ...etape, mouvementIndex: index, secondes: recuperation, phase: 'transition' });
    }
    return bloc;
  });
}
