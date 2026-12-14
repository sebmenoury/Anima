import { mouvementsComplementaires } from './catalogue.mjs';

export const familles = {
  jambes: 'Jambes et fessiers',
  haut: 'Haut du corps',
  gainage: 'Abdos et gainage',
  dos: 'Dos et posture',
  cardio: 'Cardio et dynamisation',
  mobilite: 'Mobilité et souplesse',
  equilibre: 'Équilibre et coordination',
  yoga: 'Yoga et relâchement',
};

export const dimensions = {
  force: 'Force',
  cardio: 'Endurance',
  mobilite: 'Mobilité et souplesse',
  posture: 'Posture',
  equilibre: 'Équilibre et coordination',
  souffle: 'Souffle et relâchement',
};

const axes = {
  jambes: 'force', haut: 'force', gainage: 'force', dos: 'posture', cardio: 'cardio',
  mobilite: 'mobilite', equilibre: 'equilibre', yoga: 'souffle',
};

// Identifiant | français | anglais ou nom traditionnel | zones | niveau | position | matériel | départ | arrivée | respiration | erreur courante | variante accessible | progression
const fiches = {
  jambes: [
    'squat|Squat classique|Bodyweight squat|cuisses, fessiers|accessible|debout||Pieds à la largeur des hanches, bras souples.|Recule les hanches. Descends jusqu’à rapprocher les cuisses de l’horizontale en gardant les talons au sol, puis remonte.|Inspire en descendant, expire en remontant.|Décoller les talons en descendant.|Assieds-toi sur une chaise, puis relève-toi.|Marque une pause en bas.',
    'squat-sumo|Squat sumo|Sumo squat|adducteurs, cuisses, fessiers|accessible|debout||Écarte les pieds un peu plus que les épaules, pointes ouvertes.|Fléchis les jambes dans l’axe des pieds, puis remonte.|Inspire en descendant, expire en remontant.|Laisser les genoux tomber vers l’intérieur.|Réduis l’écartement et l’amplitude.|Marque une pause en bas.',
    'squat-profond|Squat profond|Deep squat|cuisses, hanches, chevilles|intermediaire|debout||Place les pieds à ta largeur confortable, bras devant.|Descends aussi bas que tu peux garder les pieds stables, puis remonte.|Respire librement au cours du mouvement.|Forcer la profondeur en décollant les talons.|Fais un squat moins profond.|Reste un instant dans une position confortable.',
    'squat-pulse|Squat pulse|Squat pulse|cuisses, fessiers|intermediaire|debout||Installe-toi dans un squat peu profond.|Remonte et redescends de quelques centimètres.|Garde un souffle régulier.|Rebondir ou accélérer les pieds instables.|Réduis l’amplitude ou reviens debout entre les répétitions.|Allonge progressivement la série.',
    'fente-avant|Fente avant|Forward lunge|cuisses, fessiers|intermediaire|debout||Pieds sous les hanches, buste droit.|Pose un pied devant et fléchis les deux jambes. Approche le genou arrière du sol selon ton amplitude, puis reviens.|Inspire en fléchissant, expire en revenant.|Faire rentrer le genou avant vers l’intérieur.|Fais un petit pas ou tiens un appui stable.|Ralentis la descente.',
    'fente-arriere|Fente arrière|Reverse lunge|fessiers, cuisses|accessible|debout||Pieds sous les hanches, buste droit.|Recule un pied, plie légèrement les deux jambes, puis reviens au centre.|Inspire en descendant, expire en revenant.|Poser les pieds sur une seule ligne et perdre l’équilibre.|Réduis le pas et l’amplitude ou garde la main près d’un mur.|Ralentis le retour.',
    'fente-laterale|Fente latérale|Side lunge|adducteurs, fessiers|intermediaire|debout||Debout, pieds parallèles.|Fais un pas de côté, recule les hanches au-dessus du pied d’appui, puis reviens.|Inspire à l’ouverture, expire au retour.|Décoller le pied de la jambe d’appui.|Raccourcis le pas.|Marque une pause en bas.',
    'fente-croisee|Fente croisée|Curtsy lunge|fessiers, cuisses|intermediaire|debout||Pieds sous les hanches.|Croise un pied derrière l’autre et fléchis les deux genoux pour baisser le bassin. Garde le genou avant dans l’axe du pied.|Expire en revenant debout.|Croiser loin et tordre le genou avant.|Fais une fente arrière simple.|Ralentis la flexion.',
    'chaise-mur|Chaise au mur|Wall sit|quadriceps, fessiers|accessible|debout|Mur|Appuie le dos au mur, les pieds un peu avancés.|Glisse le dos contre le mur, pieds à plat. Vise des cuisses proches de l’horizontale si la position est confortable.|Respire pendant toute la tenue.|Descendre si bas que tu perds l’appui des pieds.|Reste plus haut et tiens moins longtemps.|Allonge progressivement la tenue.',
    'montee-pointes|Montée sur la pointe des pieds|Calf raise|mollets, chevilles|accessible|debout|Chaise stable|Pose les doigts sur un appui stable, talons au sol.|Soulève les talons, puis repose-les lentement.|Expire à la montée, inspire au retour.|Basculer les chevilles vers l’extérieur.|Monte un peu moins haut avec les deux mains en appui.|Marque une pause en haut.',
  ],
  haut: [
    'pompes-classiques|Pompes classiques|Push-up|pectoraux, triceps, épaules|intermediaire|au sol||Place les mains sous les épaules, corps en planche.|Plie les coudes pour approcher la poitrine du sol, puis pousse.|Inspire en descendant, expire en poussant.|Laisser tomber le bassin ou relever le menton.|Fais des pompes inclinées.|Ralentis la descente.',
    'pompes-genoux|Pompes sur les genoux|Knee push-up|pectoraux, triceps|accessible|au sol||En appui sur les mains et les genoux, aligne la tête, les hanches et les genoux.|Descends le buste en pliant les coudes, puis repousse le sol.|Inspire en descendant, expire en poussant.|Garder les hanches en arrière et bouger seulement les épaules.|Fais des pompes murales.|Essaie une pompe inclinée sur un support bas.',
    'pompes-inclinees|Pompes inclinées|Incline push-up|pectoraux, triceps, épaules|accessible|debout|Support stable|Pose les mains sur un support fixe à hauteur confortable, pieds reculés.|Plie les coudes et rapproche le buste du support en gardant le corps aligné, puis pousse.|Inspire en descendant, expire en poussant.|Avancer la tête seule ou creuser le dos.|Choisis un support plus haut, comme un mur.|Choisis un support fixe un peu plus bas.',
    'pompes-murales|Pompes murales|Wall push-up|pectoraux, bras|accessible|debout|Mur|Face au mur, mains à hauteur de poitrine et pieds légèrement en arrière.|Plie les coudes, approche la poitrine du mur, puis repousse-le.|Inspire vers le mur, expire en repoussant.|Relever le menton vers le mur.|Rapproche les pieds du mur.|Recule légèrement les pieds.',
    'pompes-diamant|Pompes diamant|Diamond push-up|triceps, pectoraux|avance|au sol||Mains rapprochées sous la poitrine, corps en planche.|Fléchis les coudes vers l’arrière, puis tends-les.|Inspire en descendant, expire en poussant.|Forcer un placement serré des poignets.|Essaie les mains rapprochées sur un support haut.|Ralentis le retour au sol.',
    'pompes-larges|Pompes larges|Wide push-up|pectoraux, épaules|intermediaire|au sol||Mains un peu plus larges que les épaules, corps en planche.|Approche le buste du sol, puis pousse.|Inspire à la descente, expire en poussant.|Écarter les mains à l’extrême.|Rapproche les mains ou travaille au mur.|Fais une pause de courte durée en bas.',
    'dips-chaise|Dips sur chaise|Bench dip|triceps, épaules|avance|assis|Banc stable|Pose les mains au bord d’un banc fixe, avance les pieds et garde les genoux souples.|Garde le bassin près du banc. Plie les coudes vers l’arrière jusqu’à une flexion confortable, autour de 90°, puis remonte.|Inspire en fléchissant, expire en poussant.|Descendre profondément ou éloigner le bassin du banc.|Remplace par des pompes murales, mains rapprochées.|Augmente graduellement la durée à amplitude maîtrisée.',
    'pike-push-up|Pompes en V|Pike push-up|épaules, triceps|avance|au sol||Mains au sol, hanches hautes, genoux souples.|Plie les coudes pour rapprocher la tête du sol, puis repousse.|Inspire en descendant, expire en poussant.|Faire porter le poids par la tête.|Réduis l’amplitude ou fais des pompes inclinées.|Ralentis la descente.',
    'cercles-bras|Cercles de bras|Arm circles|épaules|accessible|debout||Bras ouverts à une hauteur confortable.|Dessine de petits cercles, puis change de sens.|Respire librement.|Hausser les épaules pour agrandir les cercles.|Travaille bras plus bas.|Élargis un peu les cercles.',
    'elevation-y|Élévations des bras en Y|Y raise|épaules, haut du dos|accessible|debout||Pieds stables, bras bas, pouces dirigés vers le haut.|Lève les bras en diagonale pour former un Y souple, puis redescends.|Expire en levant les bras, inspire au retour.|Cambrer pour atteindre plus haut.|Lève les bras à mi-hauteur.|Marque une pause à la hauteur confortable.',
  ],
  gainage: [
    'planche|Planche classique|Forearm plank|abdominaux, épaules|intermediaire|au sol||Avant-bras au sol, coudes sous les épaules, genoux au sol.|Tends les jambes et appuie-toi sur les orteils, tête dans l’axe.|Respire calmement pendant la tenue.|Creuser le dos ou lever la tête.|Garde les genoux au sol.|Allonge progressivement la tenue.',
    'planche-laterale|Planche latérale|Side plank|obliques, épaules|intermediaire|au sol||Sur le côté, coude sous l’épaule, genoux pliés.|Soulève les hanches et aligne l’épaule, le bassin et les genoux.|Respire pendant la tenue.|Laisser tourner le bassin vers le sol.|Soulève par petites durées ou garde la hanche posée entre essais.|Tends les jambes en appui sur le côté du pied.',
    'planche-inversee|Planche inversée|Reverse plank|dos, fessiers, épaules|avance|au sol||Assieds-toi jambes allongées, mains au sol derrière toi.|Pousse dans les mains et les talons pour soulever les hanches, nuque longue.|Expire en montant puis respire normalement.|Rejeter la tête ou forcer les épaules.|Plie les genoux et garde les pieds au sol.|Vise une tenue un peu plus longue.',
    'planche-toucher|Planche avec toucher d’épaules|Shoulder taps|abdominaux, épaules|intermediaire|au sol||En planche sur les mains, écarte légèrement les pieds.|Pose une main sur le haut de l’épaule opposée, repose-la, puis alterne en gardant le bassin stable.|Expire en levant la main.|Laisser le bassin rouler d’un côté à l’autre.|Pose les genoux au sol.|Rapproche légèrement les pieds.',
    'dead-bug|Dead bug|Dead bug|abdominaux profonds|accessible|au sol||Allonge-toi sur le dos, bras verticaux et genoux pliés au-dessus des hanches.|Éloigne un bras et la jambe opposée, puis reviens et alterne.|Expire en éloignant les membres.|Creuser les lombaires pour descendre plus bas.|Ne bouge qu’une jambe, genou plié.|Allonge progressivement la jambe.',
    'crunch|Crunch classique|Crunch|abdominaux|intermediaire|au sol||Sur le dos, genoux pliés, pieds au sol.|Décolle doucement les omoplates, puis repose-les.|Expire en levant le haut du dos.|Tirer sur la tête avec les mains.|Fais une très petite montée, mains sur les cuisses.|Marque une courte pause en haut.',
    'crunch-velo|Crunch vélo|Bicycle crunch|obliques, abdominaux|intermediaire|au sol||Sur le dos, genoux relevés et mains légères derrière la tête.|Tourne une épaule vers le genou opposé, puis change de côté.|Expire à chaque rotation.|Confondre rotation du buste et traction sur la nuque.|Pose un pied au sol entre les répétitions.|Ralentis l’alternance.',
    'russian-twist|Rotation assise|Russian twist|obliques, abdominaux|intermediaire|assis||Pieds au sol, tronc allongé, mains jointes devant le sternum.|Tourne la cage thoracique de peu d’un côté, puis de l’autre.|Expire à la rotation.|Bouger seulement les mains ou arrondir fortement le dos.|Reste bien vertical et réduis la rotation.|Ajoute une brève pause de chaque côté.',
    'releve-jambes|Relevé de jambes|Leg raise|abdominaux, hanches|avance|au sol||Sur le dos, genoux pliés et pieds levés.|Éloigne les jambes dans la limite où le dos reste stable, puis ramène-les.|Expire pendant la phase la plus exigeante.|Descendre jusqu’à creuser le dos.|Bouge une jambe à la fois.|Allonge graduellement les jambes.',
    'hollow|Hollow body hold|Hollow body hold|abdominaux, hanches|avance|au sol||Sur le dos, genoux ramenés vers toi et bras le long du corps.|Décolle les épaules légèrement et éloigne les jambes à hauteur confortable.|Respire tout au long de la tenue.|Chercher à tendre les jambes malgré le dos qui se creuse.|Garde les deux genoux pliés.|Éloigne les mains au-dessus de la tête.',
  ],
  dos: [
    'superman|Superman|Superman|dos, fessiers|intermediaire|au sol||Allonge-toi sur le ventre, bras vers l’avant et regard au tapis.|Soulève légèrement mains et pieds, puis repose-les.|Respire pendant le geste, puis relâche.|Relever la tête pour chercher de la hauteur.|Soulève seulement un bras ou une jambe.|Ajoute une courte pause, près du tapis.',
    'bird-dog|Bird-dog|Bird dog|dos, abdominaux, fessiers|accessible|au sol||Mains sous les épaules et genoux sous les hanches, regard au tapis.|Allonge un bras et la jambe opposée, reviens et alterne.|Expire en allongeant les membres.|Ouvrir la hanche ou lever la tête.|Allonge un seul membre à la fois.|Marque une pause en restant stable.',
    'good-morning|Bascule des hanches|Good morning|ischio-jambiers, fessiers, dos|accessible|debout||Pieds sous les hanches, genoux souples, mains sur la poitrine.|Recule franchement les hanches, genoux peu pliés. Incline le buste d’un bloc depuis les hanches, puis reviens debout.|Inspire en inclinant, expire en te redressant.|Arrondir le dos ou lever le menton.|Effleure un mur derrière toi avec le bassin.|Ralentis la bascule.',
    'pont-fessier|Pont fessier|Glute bridge|fessiers, ischio-jambiers|accessible|au sol||Sur le dos, genoux pliés et pieds bien au sol.|Pousse par les pieds pour soulever le bassin, puis repose-le.|Expire en soulevant le bassin.|Pousser avec la nuque ou creuser le bas du dos.|Soulève le bassin de quelques centimètres.|Marque une pause douce en haut.',
    'pont-une-jambe|Pont fessier sur une jambe|Single-leg glute bridge|fessiers, bassin|intermediaire|au sol||Pars d’un pont fessier avec les deux pieds au sol.|Soulève un pied avec le bassin à niveau, puis change de côté.|Expire au moment de stabiliser le bassin.|Laisser tomber une hanche.|Garde les deux pieds au sol.|Augmente progressivement la tenue sur une jambe.',
    'extension-dos|Extension dorsale au sol|Prone back extension|haut du dos|intermediaire|au sol||Sur le ventre, front près du tapis, bras le long du corps.|Soulève légèrement le sternum, regard vers le tapis, puis repose.|Inspire à l’ouverture, expire en redescendant.|Mener le mouvement avec la tête.|Soulève de quelques centimètres.|Ajoute une courte pause en haut.',
    'ange-inverse|Ange inversé au sol|Reverse snow angel|omoplates, épaules|intermediaire|au sol||Sur le ventre, front près du tapis, bras près du corps.|Dessine un arc lent avec les bras, puis reviens.|Respire de façon régulière.|Relever la tête au passage des bras.|Travaille bras peu écartés.|Agrandis progressivement l’arc.',
    'ange-mur|Ange contre le mur|Wall angel|épaules, haut du dos|accessible|debout|Mur|Dos près du mur, coudes fléchis devant ou sur les côtés.|Fais glisser les bras vers le haut à une hauteur confortable, puis redescends.|Inspire en ouvrant, expire en revenant.|Cambrer pour coller les bras au mur.|Éloigne les bras du mur si nécessaire.|Ralentis chaque aller-retour.',
    'retraction-omoplates|Rétraction des omoplates|Scapular retraction|omoplates, haut du dos|accessible|debout||Debout, bras relâchés, nuque longue.|Rapproche légèrement les omoplates, puis desserre-les.|Expire au rapprochement.|Monter les épaules vers les oreilles.|Réduis le mouvement.|Répète à tempo lent, bras devant.',
    'retraction-menton|Rétraction du menton|Chin tuck|cervicales|accessible|assis||Assieds-toi droit, regard à l’horizontale.|Fais glisser doucement le menton vers l’arrière en gardant le regard horizontal. Relâche.|Respire tranquillement.|Appuyer fort ou baisser la tête.|Fais un très petit mouvement.|Maintiens brièvement l’alignement avant de relâcher.',
  ],
  cardio: [
    'jumping-jack|Jumping jack|Jumping jack|jambes, épaules, cardio|intermediaire|debout||Pieds rapprochés, bras le long du corps.|Avec un petit saut, écarte les pieds et ouvre les bras, puis reviens.|Garde le souffle libre et régulier.|Atterrir jambes raides.|Fais des pas latéraux sans saut.|Augmente doucement la cadence.',
    'step-jack|Step jack sans saut|Step jack|jambes, épaules, cardio|accessible|debout||Debout, pieds proches et bras relâchés.|Fais un pas sur le côté en ouvrant les bras, puis reviens et alterne.|Respire librement.|Sauter ou ouvrir les bras au-delà de l’amplitude confortable.|Garde les bras à mi-hauteur.|Accélère légèrement tout en gardant l’appui stable.',
    'mountain-climber|Mountain climber|Mountain climber|abdominaux, jambes, épaules|intermediaire|au sol||En planche sur les mains, nuque longue et regard au sol.|Ramène un genou vers le buste en gardant le bassin à la même hauteur. Repose le pied et alterne.|Expire quand le genou avance.|Lever le bassin à chaque changement.|Mains sur un support fixe ou genoux moins hauts.|Alterner à un rythme plus soutenu sans perdre l’alignement.',
    'burpee|Burpee classique|Burpee|jambes, tronc, cardio|avance|mixte||Debout, pieds sous les hanches.|Descends, place les mains au sol, passe en planche, reviens puis redresse-toi avec un petit saut.|Souffle sur la remontée, sans bloquer la respiration.|Précipiter le passage en planche en creusant le dos.|Fais la version sans saut.|Rends les transitions plus fluides.',
    'burpee-sans-saut|Burpee sans saut|Step-back burpee|jambes, tronc, cardio|intermediaire|mixte||Debout, pieds sous les hanches.|Pose les mains au sol ou sur un banc fixe, recule un pied puis l’autre, et reviens debout.|Expire en te redressant.|Se laisser tomber sur les mains.|Travaille avec un support haut.|Réduis progressivement la hauteur du support.',
    'montees-genoux|Montées de genoux|High knees|hanches, jambes, cardio|accessible|debout||Commence par marcher sur place, buste droit.|Lève un genou à une hauteur confortable puis alterne, en gardant les bras actifs.|Respire librement à ton rythme.|Pencher le dos en arrière pour monter plus haut.|Marche avec des genoux plus bas.|Accélère à amplitude stable.',
    'talons-fesses|Talons-fesses|Butt kicks|ischio-jambiers, cardio|accessible|debout||Debout, genoux souples.|Ramène un talon vers la fesse, genou orienté vers le sol, puis alterne. Laisse les bras accompagner le rythme.|Garde un souffle régulier.|Projeter le genou en avant avec le mouvement du talon.|Garde le pied bas, sans saut.|Accélère progressivement.',
    'marche-dynamique|Marche dynamique|Power march|jambes, cardio|accessible|debout||Debout, bras souples, pieds stables.|Marche sur place avec des bras alternés, en restant droit.|Respire librement.|Lever les épaules ou incliner le tronc vers l’arrière.|Réduis la cadence.|Ajoute des mouvements de bras plus amples.',
    'patineur|Pas du patineur|Skater step|fessiers, jambes, cardio|intermediaire|debout||Genoux souples, poids réparti.|Fais un pas de côté et pose le pied libre derrière, puis inverse.|Expire à la poussée latérale.|Se précipiter au point de déstabiliser le genou d’appui.|Fais des petits pas sans saut.|Allonge progressivement le pas.',
    'shadow-boxing|Shadow boxing|Shadow boxing|épaules, bras, cardio|accessible|debout||Debout, une jambe légèrement en avant, poings souples près du visage.|Alterne de petits directs dans le vide, sans verrouiller les coudes.|Expire doucement à chaque geste.|Tendre brutalement les coudes.|Pratique lentement avec peu d’amplitude.|Ajoute un léger transfert de poids.',
  ],
  mobilite: [
    'chat-vache|Chat-vache|Cat–cow|dos, cage thoracique|accessible|au sol||Place-toi à quatre pattes, mains sous les épaules.|Alterne une légère ouverture du buste et un dos rond, tête dans la continuité du dos.|Inspire à l’ouverture, expire en arrondissant.|Forcer au niveau du bas du dos ou relever le menton.|Réduis l’amplitude du bassin et du buste.|Ralentis le parcours de la colonne.',
    'rotation-thoracique|Rotation thoracique|Thoracic rotation|haut du dos, cage thoracique|accessible|au sol||À quatre pattes, pose une main près d’une oreille.|Ouvre le coude sur le côté en suivant avec la cage thoracique, puis referme.|Inspire en ouvrant, expire en revenant.|Tourner principalement le bassin.|Travaille debout avec les avant-bras croisés.|Reste un instant au point d’ouverture confortable.',
    'rotation-bassin|Rotation du bassin|Hip circles|bassin, hanches|accessible|debout||Debout, genoux souples, mains sur les hanches.|Fais passer le bassin à gauche, devant, à droite puis derrière. Garde les épaules tranquilles et inverse le sens.|Respire librement.|Faire partir principalement les épaules.|Réduis la taille du cercle.|Assemble de petits cercles fluides.',
    'cercles-epaules|Rotation des épaules|Shoulder rolls|épaules, haut du dos|accessible|debout||Bras souples le long du buste.|Dessine un cercle avec les épaules, puis inverse le sens.|Respire régulièrement.|Tendre le cou ou précipiter les cercles.|Ralentis et réduis le cercle.|Travaille une épaule à la fois.',
    'essuie-glaces|Essuie-glaces au sol|Windshield wipers|hanches, bassin|accessible|au sol||Allongé sur le dos, genoux fléchis et pieds au sol.|Laisse les deux genoux descendre ensemble du même côté, les épaules au sol. Reviens au milieu et alterne.|Expire en descendant de côté.|Forcer pour toucher le sol.|Réduis la rotation.|Éloigne légèrement les pieds des hanches.',
    'hanches-90-90|Mobilité des hanches 90/90|90/90 hip switch|hanches, bassin|intermediaire|assis||Assieds-toi genoux pliés, pieds écartés devant toi.|Déplace les deux genoux d’un côté à l’autre à une amplitude confortable.|Expire pendant la transition.|Chercher les angles exacts malgré un inconfort.|Place les mains derrière en appui.|Réduis l’appui des mains.',
    'fente-etiree|Fente étirée|Half-kneeling hip flexor stretch|hanches, psoas|accessible|au sol|Tapis|Un genou au sol, autre pied devant et buste droit.|Déplace doucement le bassin vers l’avant, sans cambrer.|Garde le souffle régulier.|Chercher l’amplitude en creusant le dos.|Reste dans une fente plus courte.|Tiens quelques respirations calmes.',
    'papillon|Étirement du papillon|Butterfly stretch|adducteurs, hanches|accessible|assis||Assieds-toi, plantes des pieds rapprochées.|Laisse les genoux descendre sous leur poids, buste allongé.|Expire doucement en relâchant les jambes.|Presser les genoux avec les mains.|Éloigne les talons du bassin.|Incline légèrement le buste depuis les hanches.',
    'flexion-avant|Flexion avant debout|Standing forward fold|ischio-jambiers, dos|accessible|debout||Debout, pieds stables, genoux souples.|Incline-toi lentement depuis les hanches et relâche les bras.|Expire en inclinant le buste.|Verrouiller les genoux ou tirer sur le dos.|Pose les mains sur les cuisses et descends moins bas.|Tiens la position confortable pendant quelques souffles.',
    'rotation-chevilles|Rotation des chevilles|Ankle circles|chevilles, pieds|accessible|assis||Assieds-toi et soulève un pied de quelques centimètres.|Dessine des cercles lents avec le pied, puis change de sens.|Respire librement.|Bouger le genou à la place du pied.|Fais des petits cercles.|Dessine des huit avec la pointe du pied.',
  ],
  equilibre: [
    'equilibre-jambe|Équilibre sur une jambe|Single-leg balance|pieds, jambes, bassin|accessible|debout||Debout, près d’un appui stable.|Transfère le poids sur un pied et décolle l’autre légèrement.|Respire calmement.|Figer le genou d’appui.|Pose un doigt sur un mur.|Allonge progressivement la tenue.',
    'equilibre-genou-leve|Équilibre genou levé|High-knee balance|bassin, jambes, pieds|accessible|debout||Tiens-toi debout, bras souples et regard devant.|Soulève un genou à hauteur confortable et stabilise-toi, puis change.|Respire librement pendant la tenue.|Soulever la hanche du côté du genou levé.|Garde le genou bas ou tiens un mur du bout des doigts.|Maintiens quelques souffles de plus.',
    'bascule-t|Bascule en T|Single-leg T balance|fessiers, jambes, dos|intermediaire|debout||Place-toi sur un pied, genou légèrement fléchi.|Incline le buste pendant que l’autre jambe s’allonge vers l’arrière.|Expire à l’inclinaison, inspire au retour.|Ouvrir la hanche de la jambe arrière.|Pose les doigts sur un support fixe.|Agrandis la bascule tant que le bassin reste stable.',
    'marche-talon-pointe|Marche talon-pointe|Heel-to-toe walk|pieds, jambes, coordination|accessible|debout||Debout près d’un mur dégagé.|Marche lentement en posant le talon devant les orteils de l’autre pied.|Garde un souffle naturel.|Regarder en permanence ses pieds.|Laisse un peu plus d’espace entre les pieds.|Ralentis en marquant une pause entre les pas.',
    'coude-genou|Coude-genou opposé|Standing cross crunch|abdominaux, coordination|accessible|debout||Debout, bras souples, pieds stables.|Rapproche le coude droit du genou gauche en tournant le buste, puis inverse. Garde les mains légères près des tempes.|Expire au rapprochement.|Tirer sur le cou ou forcer le contact.|Lève seulement le genou et tourne légèrement le buste.|Ralentis le retour avant d’alterner.',
    'main-pied|Main-pied opposé|Cross-body toe touch|hanches, dos, coordination|intermediaire|debout||Debout, pieds un peu écartés, genoux souples.|Tends une main vers le tibia opposé et ouvre le bras libre vers le haut. Reviens au centre et alterne.|Expire en inclinant le buste.|Forcer pour toucher les orteils.|Vise le genou opposé.|Fais une pause dans l’inclinaison confortable.',
    'marche-ours|Marche de l’ours|Bear crawl|abdominaux, épaules, jambes|intermediaire|au sol||À quatre pattes, orteils au sol, genoux près du tapis.|Décolle légèrement les genoux et déplace une main et le pied opposé.|Garde le souffle fluide.|Lever les hanches très haut ou tirer le menton en avant.|Déplace-toi à quatre pattes, genoux au sol.|Recule aussi en alternant les appuis.',
    'marche-crabe|Marche du crabe|Crab walk|épaules, fessiers, coordination|intermediaire|au sol||Assis, pieds au sol et mains derrière toi à une distance confortable.|Soulève légèrement le bassin et déplace un pied et une main.|Respire régulièrement.|Forcer l’amplitude dans les épaules.|Soulève seulement les hanches puis repose-les.|Fais quelques pas dans l’autre direction.',
    'squat-pointes|Squat avec montée sur pointes|Squat to calf raise|cuisses, mollets, équilibre|intermediaire|debout||Commence par un squat peu profond, talons au sol.|Redresse-toi, puis soulève légèrement les talons avant de reposer les pieds.|Expire en remontant.|Soulever les talons pendant la flexion.|Sépare les deux gestes, avec un mur à portée.|Ralentis la transition vers les pointes.',
    'equilibre-rotation|Équilibre avec rotation du buste|Single-leg torso rotation|bassin, abdominaux, coordination|intermediaire|debout||Sur un pied, autre pied près du sol, mains devant le buste.|Tourne légèrement la cage thoracique et reviens au centre.|Expire à la rotation.|Tourner le genou et le pied d’appui avec le buste.|Garde la pointe de l’autre pied au sol.|Marque une pause au retour au centre.',
  ],
  yoga: [
    'ancrage-debout|La montagne|Tadasana · Mountain pose|pieds, posture|accessible|debout||Pieds stables, bras relâchés le long du corps.|Grandis-toi doucement et retrouve l’appui sous chaque pied.|Observe le souffle naturel.|Raidir les genoux ou lever le menton.|Écarte un peu les pieds.|Tiens quelques respirations en observant les appuis.',
    'arbre|L’arbre|Vrikshasana · Tree pose|pieds, hanches, équilibre|accessible|debout||Transfère doucement ton poids sur un pied.|Ouvre le genou et pose la plante du pied à l’intérieur de la cuisse, au-dessus du genou. Garde le regard devant.|Respire librement pendant la tenue.|Appuyer le pied contre l’articulation du genou.|Pose le pied à la cheville ou contre le mollet, avec un mur à portée de main.|Éloigne les mains de l’appui.',
    'guerrier-i|Le guerrier I|Virabhadrasana I · Warrior I|jambes, hanches, épaules|intermediaire|debout||Debout, place un pied derrière, légèrement ouvert.|Fléchis le genou avant et allonge le buste, bras à une hauteur confortable.|Respire régulièrement.|Forcer le bassin à se tourner face à l’avant.|Raccourcis le pas, mains aux hanches.|Lève les bras en gardant la nuque longue.',
    'guerrier-ii|Le guerrier II|Virabhadrasana II · Warrior II|jambes, hanches, épaules|intermediaire|debout||Pieds écartés, pied avant vers le bout du tapis.|Fléchis le genou avant et ouvre les bras, regarde vers la main avant.|Respire pendant la tenue.|Laisser le genou avant rentrer vers l’intérieur.|Raccourcis l’écart entre les pieds.|Reste une respiration de plus.',
    'triangle|Le triangle|Trikonasana · Triangle pose|flancs, hanches, ischio-jambiers|intermediaire|debout||Pieds écartés, pied avant ouvert, bras sur les côtés.|Incline le buste vers la jambe avant, main posée sur le tibia ou un support.|Respire sans chercher la profondeur.|Forcer la tête à regarder le plafond.|Garde le regard vers l’avant ou le sol.|Allonge le bras libre seulement si c’est confortable.',
    'cobra|Le cobra|Bhujangasana · Cobra pose|dos, cage thoracique|intermediaire|au sol||Allongé sur le ventre, mains près des côtes.|Détache le haut du buste légèrement, regard vers le tapis devant toi.|Inspire en ouvrant, expire en redescendant.|Lancer la tête en arrière ou pousser trop fort sur les mains.|Soulève à peine le sternum.|Tiens brièvement à une hauteur confortable.',
    'chien-tete-en-bas|Le chien tête en bas|Adho Mukha Svanasana · Downward dog|épaules, dos, ischio-jambiers|intermediaire|au sol||À quatre pattes, mains bien appuyées et orteils repliés.|Repousse le sol, hanches en arrière et en haut, genoux souples.|Respire tranquillement dans la position.|Forcer les talons au sol ou regarder vers l’avant.|Garde les genoux pliés ou prends appui au mur.|Allonge les jambes en gardant le dos long.',
    'enfant|La posture de l’enfant|Balasana · Child’s pose|dos, hanches, relâchement|accessible|au sol||À quatre pattes, genoux à une largeur confortable.|Ramène doucement les hanches vers les talons et repose le front si possible.|Laisse le souffle s’élargir dans le dos.|Forcer les hanches vers les talons.|Place un coussin sous le buste ou garde les hanches hautes.|Allonge les bras devant si les épaules sont à l’aise.',
    'sphinx|Le sphinx|Salamba Bhujangasana · Sphinx pose|dos, cage thoracique|accessible|au sol||Allonge-toi sur le ventre, avant-bras au sol.|Soulève doucement la poitrine, nuque alignée et épaules relâchées.|Respire librement, sans retenir l’air.|Regarder vers le plafond ou hausser les épaules.|Avance légèrement les coudes.|Tiens quelques souffles avec la poitrine ouverte.',
    'savasana|La posture du cadavre|Savasana · Corpse pose|relâchement, souffle|accessible|au sol||Allonge-toi sur le dos, pieds et bras à l’aise.|Laisse les appuis s’alourdir et observe le souffle naturel.|Respire sans effort.|Chercher à imposer un rythme au souffle.|Place un coussin sous les genoux.|Prolonge le repos si tu en as envie.',
  ],
};

const legendesIllustrations = {
  'burpee': ['Planche', 'Saut'],
  'talons-fesses': ['Un côté', 'L’autre côté'],
  'coude-genou': ['Un côté', 'L’autre côté'],
  'crunch-velo': ['Un côté', 'L’autre côté'],
  'retraction-omoplates': ['Épaules relâchées', 'Omoplates rapprochées'],
  'retraction-menton': ['Regard horizontal', 'Menton en arrière'],
  'rotation-bassin': ['Bassin à gauche', 'Bassin à droite'],
  'essuie-glaces': ['Genoux au centre', 'Genoux sur le côté'],
  'cercles-epaules': ['Épaules hautes', 'Épaules basses'],
  'chaise-montagne': ['Mains sur les cuisses', 'Paumes jointes'],
  'chaise-salut': ['Bras relâchés', 'Bras levés'],
  'chaise-chat-vache': ['Dos rond', 'Poitrine ouverte'],
  'chaise-inclinaison': ['Buste droit', 'Buste incliné'],
  'chaise-torsion': ['Face à l’avant', 'Buste tourné'],
  'chaise-flexion': ['Assis droit', 'Buste incliné'],
  'chaise-souffle': ['Inspiration', 'Expiration'],
};

const niveaux = { accessible: 'Accessible', intermediaire: 'Intermédiaire', avance: 'Avancé' };
const disciplineParFamille = {
  jambes: 'callisthenie', haut: 'callisthenie', gainage: 'callisthenie', dos: 'mobilite',
  cardio: 'callisthenie', mobilite: 'mobilite', equilibre: 'mobilite', yoga: 'yoga',
};
const autresDisciplines = { 'dead-bug': 'pilates', 'pont-fessier': 'pilates', 'chat-vache': 'yoga' };

const variantes = [
  ['cardio', 'planche-jacks|Planche jacks sans saut|Step plank jack|abdominaux, épaules, jambes|intermediaire|au sol||En planche sur les mains, place les pieds côte à côte.|Écarte un pied sur le côté, reviens, puis alterne.|Expire avec le pas de côté.|Tourner le bassin à chaque pas.|Fais l’exercice mains sur un support haut et stable.|Augmente légèrement le rythme.'],
  ['jambes', 'fente-statique|Fente statique|Split squat|cuisses, fessiers|accessible|debout||Place un pied en avant et un pied en arrière, chacun sur sa ligne.|Fléchis les deux genoux pour descendre le bassin, puis remonte sans déplacer les pieds.|Inspire en descendant, expire en remontant.|Placer les pieds sur la même ligne.|Réduis la flexion ou garde un doigt près du mur.|Ralentis la descente.'],
  ['gainage', 'planche-genoux|Planche sur les genoux|Kneeling forearm plank|abdominaux, épaules|accessible|au sol||Avant-bras au sol, coudes sous les épaules, genoux en appui.|Avance légèrement le buste pour aligner épaules, hanches et genoux.|Respire naturellement.|Laisser tomber le bassin ou lever le menton.|Tiens par petites durées.|Essaie quelques secondes sur les pieds si l’alignement reste stable.'],
  ['jambes', 'demi-squat|Demi-squat|Half squat|cuisses, fessiers|accessible|debout||Pieds stables sous les épaules, bras relâchés.|Recule les hanches et plie légèrement les genoux, puis remonte.|Inspire en descendant, expire en remontant.|Décoller les talons.|Descends moins bas, doigts près d’un appui fixe.|Augmente graduellement l’amplitude.'],
];

const yogaSurChaise = [
  ['posture', 'chaise-montagne|Montagne assise|Seated mountain pose|posture, appuis|accessible|assis|Chaise stable sans roulettes|Assieds-toi sur une chaise stable, les deux pieds à plat sous les genoux et les mains sur les cuisses.|Joins les paumes devant la poitrine et grandis-toi, menton légèrement rentré et épaules souples.|Prends quelques respirations calmes.|Lever le menton ou raidir les épaules.|Laisse les mains posées sur les cuisses.|Relâche un peu plus les épaules à chaque expiration.'],
  ['mobilite', 'chaise-salut|Salut vers le haut assis|Seated upward salute|épaules, cage thoracique|accessible|assis|Chaise stable sans roulettes|Assieds-toi droit, pieds ancrés et bras relâchés de chaque côté.|Lève les deux bras jusqu’à une hauteur confortable, paumes face à face, puis redescends doucement. Garde le regard devant toi.|Inspire en levant les bras, expire en les redescendant.|Cambrer ou relever le menton pour aller plus haut.|Lève les bras à mi-hauteur, coudes souples.|Marque une respiration en haut à l’amplitude confortable.'],
  ['mobilite', 'chaise-chat-vache|Chat-vache assis|Seated cat–cow|dos, cage thoracique|accessible|assis|Chaise stable sans roulettes|Pieds à plat et mains sur les genoux, arrondis doucement le dos en expirant, menton légèrement rentré.|En inspirant, redresse-toi et ouvre doucement la poitrine, nuque longue. Alterne lentement les deux positions.|Expire dans le dos rond, inspire à l’ouverture.|Rejeter la tête en arrière quand la poitrine s’ouvre.|Réduis le geste à un léger mouvement du bassin et du haut du dos.|Fais durer chaque phase le temps d’un souffle confortable.'],
  ['mobilite', 'chaise-inclinaison|Inclinaison latérale assise|Seated side bend|flancs, épaules|accessible|assis|Chaise stable sans roulettes|Pieds à plat, pose une main sur le siège et lève l’autre bras, coude souple.|Incline le buste vers la main d’appui en allongeant le bras levé. Reviens au centre et alterne les côtés.|Inspire pour te grandir, expire pendant l’inclinaison.|Décoller une hanche ou tourner la poitrine vers le sol.|Pose la main libre à la taille et penche-toi de quelques degrés.|Reste le temps d’un souffle avant de revenir au centre.'],
  ['mobilite', 'chaise-torsion|Torsion assise sur chaise|Seated spinal twist|haut du dos, cage thoracique|accessible|assis|Chaise stable sans roulettes|Assieds-toi droit, pieds ancrés et bassin face à l’avant. Croise les bras en posant les mains sur les épaules opposées.|Tourne doucement la poitrine d’un côté en gardant le bassin et les genoux face à l’avant. Reviens au centre et alterne.|Inspire pour t’allonger, expire en tournant.|Entraîner le bassin et les genoux dans la rotation.|Garde les deux mains sur les cuisses et tourne de quelques degrés.|Marque une respiration à l’amplitude confortable de chaque côté.'],
  ['mobilite', 'chaise-flexion|Flexion avant assise|Seated forward bend|dos, hanches|accessible|assis|Chaise stable sans roulettes|Assieds-toi avec les pieds un peu écartés, bien à plat, et pose les mains sur les cuisses.|Incline doucement le buste depuis les hanches, pose les avant-bras sur les cuisses et garde la nuque dans l’axe. Redresse-toi lentement.|Expire en t’inclinant, inspire en revenant.|Forcer la descente ou se relever d’un coup.|Garde les mains sur les cuisses et incline-toi de quelques degrés.|Fais une ou deux respirations en appui avant de te redresser.'],
  ['souffle', 'chaise-souffle|Respiration sur chaise|Seated breath awareness|côtes, abdomen, relâchement|accessible|assis|Chaise stable sans roulettes|Assieds-toi confortablement. Pose une main sur les côtes basses et l’autre sur le ventre.|Observe le léger mouvement sous les mains à l’inspiration, puis laisse le souffle ressortir librement, épaules détendues.|Respire à ton rythme, sans retenir l’air.|Forcer de grandes inspirations ou monter les épaules.|Pose les deux mains sur les cuisses et observe ton souffle.|Laisse l’expiration s’allonger un peu si c’est confortable.'],
];

function construire(famille, ligne, index) {
  const [id, nom, autreNom, zones, niveau, position, materiel, depart, arrivee, respiration, erreur, facile, avance] = ligne.split('|');
  return {
    id, numero: index, nom, autreNom, famille, dimension: axes[famille],
    discipline: autresDisciplines[id] || disciplineParFamille[famille],
    zones: zones.split(', '), niveau: niveaux[niveau],
    position: position[0].toUpperCase() + position.slice(1), materiel: materiel ? [materiel] : [],
    depart, arrivee, respiration, erreur, facile, avance,
    resume: arrivee, consigne: arrivee,
    paire: id, legendes: legendesIllustrations[id],
  };
}

let numero = 0;
const reference = Object.entries(fiches).flatMap(([famille, lignes]) =>
  lignes.map(ligne => construire(famille, ligne, ++numero)));

export const mouvementsAtlas = [
  ...reference,
  ...variantes.map(([famille, ligne]) => construire(famille, ligne)),
  ...mouvementsComplementaires.map(mouvement => ({ ...mouvement, paire: mouvement.id })),
  ...yogaSurChaise.map(([dimension, ligne]) => ({
    ...construire('yoga', ligne), discipline: 'yoga-chaise', dimension,
  })),
];
