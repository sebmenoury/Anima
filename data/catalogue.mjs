export const disciplines = {
  respiration: 'Respiration',
  mobilite: 'Mobilité',
  yoga: 'Yoga',
  'chaise-tonique': 'Chaise tonique',
  qigong: 'Qi Gong',
  taichi: 'Tai-chi',
  pilates: 'Pilates',
  callisthenie: 'Callisthénie',
};

export const mouvementsComplementaires = [
  {
    id: 'rotation-buste',
    nom: 'Rotation du buste',
    discipline: 'mobilite',
    zones: ['haut du dos', 'cage thoracique'],
    niveau: 'Douceur',
    position: 'Debout',
    materiel: [],
    lateralite: 'alternee',
    resume: 'Tourner doucement le haut du corps.',
    consigne: 'Tourne légèrement le buste, reviens au centre, puis alterne les côtés.',
    etapes: [
      'Place les pieds parallèles et les avant-bras devant les côtes.',
      'Tourne doucement le haut du buste en gardant les hanches stables.',
      'Reviens au centre, puis laisse le mouvement partir de l’autre côté.',
    ],
  },
  {
    id: 'derouler-dos',
    nom: 'Enroulé du dos au mur',
    discipline: 'pilates',
    zones: ['nuque', 'haut du dos'],
    niveau: 'Douceur',
    position: 'Debout',
    materiel: ['Mur'],
    lateralite: 'aucune',
    resume: 'Mobiliser doucement la nuque et le haut du dos.',
    consigne: 'Dos au mur, laisse la tête et le haut du dos s’arrondir un peu, puis remonte doucement.',
    etapes: [
      'Place-toi dos au mur, pieds légèrement avancés et genoux souples.',
      'Incline la tête puis laisse les épaules s’enrouler un peu. Garde le bassin au mur.',
      'Remonte lentement jusqu’à la verticale et relâche les épaules.',
    ],
  },
];
