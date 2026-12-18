import { normalizeSession, stepsPerBarForMeter } from './core.js';
import { createDefaultDrumKit } from './drum-kit.js';
import { DRUM_VOICES } from './drums.js';

const freeze = value => {
  if (!value || typeof value !== 'object' || Object.isFrozen(value)) return value;
  Object.freeze(value);
  Object.values(value).forEach(freeze);
  return value;
};

export const RHYTHM_STUDIES = freeze([
  {
    id: 'ewe-agbadza-standard',
    title: 'Ewe standard pattern · Agbadza context',
    tradition: 'Ewe · Ghana and Togo',
    region: 'Southeastern Ghana / southern Togo',
    cycleSteps: 24,
    meter: { beatsPerBar: 12, beatUnit: 8 },
    tempoHint: 112,
    grouping: '12 pulsos · 2+2+1+2+2+2+1',
    intervalFormula: [2, 2, 1, 2, 2, 2, 1],
    context: 'Agbadza é música de canto, dança e percussão Ewe. A linha do sino gankogui funciona como referência temporal recorrente, em interação com palmas, chocalho, tambores de apoio, tambor-líder e dança. A fórmula chamada standard pattern circula em vários repertórios Ewe e da África Ocidental; não é exclusiva de Agbadza nem descreve todas as suas variantes.',
    listeningGuide: 'Ouça o ciclo de doze pulsos e a assimetria da linha do sino contra a sensação de quatro tempos. Depois imagine as outras partes entrando em interdependência, sem reduzir o conjunto a uma grade de acentos iguais.',
    transcriptionNote: 'Redução de uma ocorrência da linha-guia de sete ataques cuja distância entre ataques é 2–2–1–2–2–2–1 pulsos. A grade do app duplica cada pulso em duas subdivisões. A fórmula é estudada como standard pattern em contextos Ewe; não deve ser tomada como a totalidade da prática Agbadza. O som METAL PERCUSSION é um substituto sintético, não uma reprodução do timbre ou da técnica do gankogui.',
    lanes: [{ voice: 'metal-percussion', steps: [0, 4, 8, 10, 14, 18, 22], role: 'linha-guia / sino (substituto sintético)' }],
    sources: [
      { author: 'Jeff Pressing', year: 1983, title: 'Rhythmic design in the support drums of Agbadza', publication: 'African Music: Journal of the International Library of African Music, 6(3)', url: 'https://doi.org/10.21504/amj.v6i3.1165', type: 'artigo acadêmico; transcrições baseadas em performances e demonstrações de conjuntos Ewe' },
      { author: 'David Locke', year: 2019, title: 'An Approach to Musical Rhythm in Agbadza', publication: 'Thought and Play in Musical Rhythm, Oxford University Press, pp. 100–145', url: 'https://doi.org/10.1093/oso/9780190841485.003.0005', type: 'capítulo acadêmico; análise etnográfica de dança, métrica, canto e conjunto instrumental' },
      { author: 'David Locke', year: 2010, title: 'Yewevu in the Metric Matrix', publication: 'Music Theory Online, 16(4)', url: 'https://mtosmt.org/issues/mto.10.16.4/mto.10.16.4.locke.php', type: 'artigo acadêmico; análise da linha de sino Ewe e da fórmula de sete ataques 2+2+1+2+2+2+1' }
    ]
  },
  {
    id: 'cuban-son-clave-3-2',
    title: 'Son cubano · clave 3–2',
    tradition: 'Son cubano · matriz afro-cubana',
    region: 'Cuba',
    cycleSteps: 32,
    meter: { beatsPerBar: 8, beatUnit: 4 },
    tempoHint: 104,
    grouping: 'ciclo de 2 compassos de 4/4 · 3 ataques + 2 ataques',
    context: 'No son cubano, a clave é uma relação cíclica que orienta fraseado, acompanhamento e alinhamento entre partes. O rótulo 3–2 descreve a ordem dos dois lados do ciclo, não apenas uma batida de percussão.',
    listeningGuide: 'Sinta os três ataques do primeiro compasso e os dois do segundo. Em seguida, perceba como baixo, piano, canto e outras partes podem antecipar ou responder à clave sem duplicá-la literalmente.',
    transcriptionNote: 'Redução da son clave em dois compassos 4/4, representados no sequenciador como um ciclo técnico de 8/4 com 32 semicolcheias. Os ataques são posições de estudo, não uma transcrição de arranjo completo.',
    lanes: [{ voice: 'metal-percussion', steps: [0, 6, 12, 20, 24], role: 'clave / madeira (substituto sintético)' }],
    sources: [
      { author: 'Peter L. Manuel', year: 2009, title: 'From Contradanza to Son: New Perspectives on the Prehistory of Cuban Popular Music', publication: 'Latin American Music Review', url: 'https://academicworks.cuny.edu/jj_pubs/315/', type: 'artigo acadêmico; história e consolidação do son e de seus traços rítmicos' },
      { author: 'Machito and His Afro-Cubans: Selected Transcriptions', year: 2016, title: 'Selected Transcriptions', publication: 'Gettysburg College, Sunderman Conservatory', url: 'https://cupola.gettysburg.edu/cgi/viewcontent.cgi?article=1106&context=books', type: 'edição pedagógica com discussão e transcrição da clave 3–2 e 2–3' }
    ]
  },
  {
    id: 'cuban-son-clave-2-3',
    title: 'Son cubano · clave 2–3',
    tradition: 'Son cubano · matriz afro-cubana',
    region: 'Cuba',
    cycleSteps: 32,
    meter: { beatsPerBar: 8, beatUnit: 4 },
    tempoHint: 104,
    grouping: 'ciclo de 2 compassos de 4/4 · 2 ataques + 3 ataques',
    context: 'A orientação 2–3 nomeia um ciclo em que o lado de dois ataques vem primeiro. A direção percebida depende do fraseado e da relação entre as partes; não é um botão de inverter uma célula sem consequências musicais.',
    listeningGuide: 'Compare com 3–2. O conjunto de ataques é o mesmo, mas a posição inicial do ciclo muda. Experimente cantar uma frase curta começando em lados diferentes e observe a sensação de apoio e resposta.',
    transcriptionNote: 'Redução da son clave em dois compassos 4/4, representados no sequenciador como um ciclo técnico de 8/4 com 32 semicolcheias. A literatura registra debates sobre a interpretação 2–3/3–2; o estudo apresenta a convenção de orientação usada em arranjos, sem declará-la universal.',
    lanes: [{ voice: 'metal-percussion', steps: [4, 8, 16, 22, 28], role: 'clave / madeira (substituto sintético)' }],
    sources: [
      { author: 'Peter L. Manuel', year: 2009, title: 'From Contradanza to Son: New Perspectives on the Prehistory of Cuban Popular Music', publication: 'Latin American Music Review', url: 'https://academicworks.cuny.edu/jj_pubs/315/', type: 'artigo acadêmico; história e consolidação do son' },
      { author: 'Machito and His Afro-Cubans: Selected Transcriptions', year: 2016, title: 'Selected Transcriptions', publication: 'Gettysburg College, Sunderman Conservatory', url: 'https://cupola.gettysburg.edu/cgi/viewcontent.cgi?article=1106&context=books', type: 'edição pedagógica com discussão e transcrição da clave 3–2 e 2–3' }
    ]
  },
  {
    id: 'brazilian-partido-alto-ponto-fixo',
    title: 'Partido-alto · estudo do ponto fixo',
    tradition: 'Samba de partido-alto · Brasil',
    region: 'Rio de Janeiro, em diálogo com tradições afro-brasileiras',
    cycleSteps: 16,
    meter: { beatsPerBar: 4, beatUnit: 4 },
    tempoHint: 96,
    grouping: '4/4 · foco nos beats 3 e 4',
    context: 'O partido-alto articula canto responsorial, versos improvisados e acompanhamento percussivo. A análise de Nina Graeff destaca um ponto fixo recorrente no terceiro e quarto beats do ciclo: dois ataques mais agudos seguidos por um ataque mais grave.',
    listeningGuide: 'Ouça primeiro os dois ataques agudos como um par e depois o ataque grave como resposta. O exercício isola uma relação de timbre e posição temporal; não pretende representar sozinho a roda, o canto improvisado, a dança ou todas as variantes do partido-alto.',
    transcriptionNote: 'Redução analítica do ponto fixo descrito por Graeff, e não transcrição integral da Figura 52 nem um padrão universal do partido-alto. SHAKER representa apenas a diferença relativa de registro dos dois ataques agudos; LOW TOM representa o ataque grave. São timbres sintéticos aproximativos, não pandeiro.',
    lanes: [
      { voice: 'shaker', steps: [8, 10], role: 'dois ataques agudos do ponto fixo (substituto sintético)' },
      { voice: 'low-tom', steps: [12], role: 'terceiro ataque, de registro mais grave (substituto sintético)' }
    ],
    sources: [
      { author: 'Nina Graeff', year: 2015, title: 'Os ritmos da roda: tradição e transformação no samba de roda', publication: 'EDUFBA, especialmente pp. 132–133 e 140–142', url: 'https://repositorio.ufba.br/ri/bitstream/ri/20351/1/Os-ritmos-da-roda_RI.pdf', type: 'monografia etnomusicológica baseada em pesquisa de campo, análise musical e documentação audiovisual' },
      { author: 'IPHAN', year: 2007, title: 'Dossiê das Matrizes do Samba no Rio de Janeiro: partido-alto, samba de terreiro, samba-enredo', publication: 'Instituto do Patrimônio Histórico e Artístico Nacional', url: 'https://portal.iphan.gov.br/', type: 'documentação patrimonial primária citada na análise de Graeff' }
    ]
  },
  {
    id: 'north-indian-tintal',
    title: 'Tīntāl · ciclo de 16 mātrā',
    tradition: 'Música clássica do norte da Índia · Hindustani',
    region: 'Norte da Índia',
    cycleSteps: 64,
    meter: { beatsPerBar: 16, beatUnit: 4 },
    tempoHint: 88,
    grouping: '16 mātrā · 4 vibhāg de 4 · tālī 1/5/13 · khālī 9',
    bols: ['Dha', 'Dhin', 'Dhin', 'Dha', 'Dha', 'Dhin', 'Dhin', 'Dha', 'Na', 'Tin', 'Tin', 'Na', 'Ta', 'Dhin', 'Dhin', 'Dha'],
    vibhagStarts: [0, 4, 8, 12],
    clapBeats: [0, 4, 12],
    khaliBeat: 8,
    context: 'Tīntāl é um ciclo de dezesseis mātrā organizado em quatro vibhāg de quatro. A estrutura corporal de palmas e gesto de mão vazia (khālī), junto à sílaba de retorno (sam), é parte do modo de orientar o ciclo. Os bols nomeiam articulações de tabla e não são meras notas em uma grade ocidental.',
    listeningGuide: 'Conte quatro grupos de quatro. Marque sam no primeiro tempo; reconheça as palmas nos tempos 1, 5 e 13 e o gesto khālī no tempo 9. Fale os bols enquanto acompanha o ciclo. O objetivo é aprender a arquitetura cíclica, não confundir o padrão com um compasso ocidental.',
    transcriptionNote: 'A grade de 16/4 é uma representação técnica para manter os 16 mātrā em um único loop do sequenciador; não afirma que tīntāl seja um compasso ocidental 16/4. Os sons LOW TOM, HIGH TOM e RIM são substitutos sintéticos para visualizar a distribuição dos bols; não simulam a técnica nem a sonoridade de uma tabla real.',
    lanes: [
      { voice: 'low-tom', steps: [0, 12, 16, 28, 60], role: 'família Dha · redução grave sintética' },
      { voice: 'high-tom', steps: [4, 8, 20, 24, 52, 56], role: 'família Dhin · redução aguda sintética' },
      { voice: 'rim', steps: [32, 36, 40, 44, 48], role: 'Na / Tin / Ta · redução percussiva sintética' }
    ],
    sources: [
      { author: 'Richard K. Wolf', year: 2019, title: 'Thought and Play in Musical Rhythm: Asian, African, and Euro-American Perspectives', publication: 'Oxford University Press', url: 'https://doi.org/10.1093/oso/9780190841485.001.0001', type: 'coletânea acadêmica; discussão de tāl, tīntāl, mātrā, vibhāg, sam, khālī e ṭhekā' },
      { author: 'Society for Ethnomusicology', year: 2016, title: 'Teaching Embodied Musickmaking: Pedagogical Perspectives from South Asian Music and Dance', publication: 'Music Educators Journal / symposium resource', url: 'https://symposium.music.org/index.php?id=7671&option=com_content&view=article', type: 'material pedagógico especializado sobre tāl, ciclos, tīntāl e bols' }
    ]
  }
]);

export function getRhythmStudy(id) {
  const study = RHYTHM_STUDIES.find(item => item.id === String(id));
  if (!study) throw new RangeError(`Unknown rhythm study: ${String(id)}.`);
  return study;
}

export function validateRhythmStudies(studies = RHYTHM_STUDIES) {
  const errors = [];
  const ids = new Set();
  for (const study of studies) {
    if (!study || typeof study !== 'object') { errors.push('Study must be an object.'); continue; }
    if (!study.id || ids.has(study.id)) errors.push(`Missing or duplicate study id: ${study.id || '(empty)'}.`);
    ids.add(study.id);
    if (!Number.isInteger(study.cycleSteps) || study.cycleSteps < 1 || study.cycleSteps > 128) errors.push(`${study.id}: invalid cycle length.`);
    if (!study.meter || stepsPerBarForMeter(study.meter.beatsPerBar, study.meter.beatUnit) !== study.cycleSteps) errors.push(`${study.id}: cycle length does not match meter grid.`);
    if (!Array.isArray(study.lanes) || study.lanes.length === 0) errors.push(`${study.id}: at least one lane is required.`);
    for (const lane of study.lanes || []) {
      if (!DRUM_VOICES.includes(lane.voice) || !Array.isArray(lane.steps) || lane.steps.length === 0) errors.push(`${study.id}: invalid lane.`);
      if ((lane.steps || []).some(step => !Number.isInteger(step) || step < 0 || step >= study.cycleSteps)) errors.push(`${study.id}: lane step outside cycle.`);
      if (new Set(lane.steps || []).size !== (lane.steps || []).length) errors.push(`${study.id}: duplicate lane steps.`);
    }
    if (!Array.isArray(study.sources) || study.sources.length === 0) errors.push(`${study.id}: source citation missing.`);
    if (!study.context || !study.listeningGuide || !study.transcriptionNote) errors.push(`${study.id}: cultural context or transcription note missing.`);
  }
  return { valid: errors.length === 0, errors };
}

export function applyRhythmStudy(session, studyId) {
  const study = getRhythmStudy(studyId);
  const validation = validateRhythmStudies([study]);
  if (!validation.valid) throw new TypeError(validation.errors.join(' '));
  const stepCount = stepsPerBarForMeter(study.meter.beatsPerBar, study.meter.beatUnit);
  const previousSlots = new Map((session?.drumKit?.slots || []).map(slot => [slot.id, slot]));
  const kit = createDefaultDrumKit(stepCount);
  for (const slot of kit.slots) {
    const previous = previousSlots.get(slot.id);
    if (previous) {
      slot.parameters = structuredClone(previous.parameters);
      slot.level = previous.level;
      slot.pan = previous.pan;
      slot.chokeGroup = previous.chokeGroup;
      slot.presetId = previous.presetId;
    }
  }
  for (const lane of study.lanes) {
    const slot = kit.slots.find(item => item.voice === lane.voice);
    if (!slot) throw new TypeError(`Unsupported study voice: ${lane.voice}.`);
    slot.steps = Array(stepCount).fill(false);
    for (const index of lane.steps) slot.steps[index] = true;
  }
  return normalizeSession({
    ...session,
    beatsPerBar: study.meter.beatsPerBar,
    beatUnit: study.meter.beatUnit,
    loopBars: 1,
    beatsInLoop: study.meter.beatsPerBar,
    stepsPerBar: stepCount,
    drumKit: kit,
  });
}
