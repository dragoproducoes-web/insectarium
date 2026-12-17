# INSECTARIUM — Prompt Mestre de Expansão do Motor Musical

## Missão

Expandir o INSECTARIUM sem alterar sua identidade visual aprovada. Transformá-lo em um sequenciador bioacústico generativo multitrilha, com organização tonal e pós-tonal independente em cada pista, controles de aleatoriedade musicalmente coerentes e integração real com o motor de áudio.

## Princípios inegociáveis

1. Preservar skin, paleta, tipografia, hierarquia, proporções e linguagem visual. Não redesenhar a interface.
2. Não remover nem degradar os sete motores, importação granular, gravação, biblioteca local, exportação WAV ou compatibilidade Windows/Linux/iPhone.
3. Cada pista é uma entidade independente: motor, parâmetros, volume, mute, modo de altura, escala/coleção, método atonal, série e sequência de alturas próprios.
4. Aleatoriedade controlável e musicalmente coerente. Randomizar não pode zerar inadvertidamente velocity/volume nem gerar NaN, Infinity ou valores fora dos limites.
5. Migração sem perda: padrões anteriores continuam importáveis; campos novos recebem defaults; pistas, passos e parâmetros explícitos são preservados.
6. Todas as pistas compartilham o relógio musical global. Independência tonal não significa relógios separados.
7. Nomear tradições com rigor. Uma coleção de alturas não equivale a um raga, maqam, pathet ou sistema de afinação completo.

## 1. Randomização por controle

Cada controle editável de uma pista deve ter um botão de randomização individual, discreto e junto ao controle. Incluir sliders, motor, perfil harmônico, nível da pista, modo de altura, tônica, escala, coleção, registro, método serial, forma serial e transposição.

O randomizador individual altera somente o parâmetro escolhido, atualiza a interface e salva automaticamente.

Disponibilizar também:
- Randomizar todos os parâmetros da pista sem alterar sua matriz rítmica;
- Gerar nova sequência de alturas preservando os passos ativos;
- Randomizar somente as notas dos passos ativos;
- Respeitar a escala/coleção escolhida no modo tonal e no modo atonal-modal;
- No serialismo, gerar uma série válida com as doze classes de altura sem repetição antes de completar o agregado.

Usar distribuições adequadas: logarítmica para frequência e cutoff; linear para controles proporcionais; escolhas discretas para engine, profile, scale e mode. Randomização deve ser testável com RNG/seed injetável.

## 2. Pistas dinâmicas

- Iniciar com as oito pistas existentes, preservando nomes, motores, parâmetros e padrões.
- Adicionar pista, duplicar a selecionada e remover a selecionada com confirmação.
- Limite inicial de 32 pistas, documentado e configurável.
- Novas pistas recebem parâmetros padrão audíveis, nome único e matriz vazia.
- Seleção, mute, controles, organização de alturas, importação/exportação e playback devem funcionar com 1–32 pistas.
- Quantidade de pistas e passos sempre dinâmica; não deixar rótulos fixos de oito vozes ou dezesseis passos.

## 3. Métrica e matriz

- Numerador configurável de 1 a 16; denominador 2, 4, 8 ou 16.
- A matriz usa subdivisão fixa de semicolcheias: quatro passos por semínima.
- stepsPerBar = beatsPerBar × 16 / beatUnit.
- Exemplos: 4/4 = 16 passos; 3/4 = 12; 5/4 = 20; 6/8 = 12; 7/8 = 14.
- BPM permanece referenciado à semínima; denominador determina a duração do compasso.
- Swing atua em pares de semicolcheias.
- Matriz, playhead, duração do loop, scheduler, gravação e serialização usam stepsPerBar, sem constantes ocultas de 16.
- Padrões antigos sem métrica explícita assumem 4/4.
- Compasso ímpar, composto e denominadores alternativos devem ser testados.

## 4. Organização de alturas independente por pista

Cada pista possui pitch.mode: tonal ou atonal. Alterar uma pista não modifica as demais.

### 4.1 Modo tonal

Campos por pista: tônica C–B, escala, registro mínimo/máximo e estratégia de geração. O gerador deve emitir apenas alturas pertencentes à escala escolhida, respeitando registro e oitavas. A frequência-base da voz é referência de timbre/registro, não autorização para escapar da coleção.

Catálogo inicial:

**Diatônicas e modos:** maior/ionian, dórico, frígio, lídio, mixolídio, eólio/menor natural e lócrio.

**Campos harmônicos tradicionais:** menor harmônica, menor melódica ascendente, maior harmônica e modos derivados das coleções menor harmônica e menor melódica. Incluir as sete rotações de cada coleção quando reconhecidas na literatura, com nomenclatura consistente.

**Outras coleções ocidentais:** pentatônica maior/menor, blues, cromática, tons inteiros, octatônica tom-semitom e semitom-tom, aumentada, diminuta, napolitana maior/menor, húngara maior/menor, dupla harmônica, persa, prometeu e enigmática.

**Japonesas:** In, Yo, Hirajoshi, Kumoi e Iwato. Registrar que as nomenclaturas e intervalos podem variar por fonte e contexto.

**Índia:** dez thaats (Bilawal, Khamaj, Kafi, Asavari, Bhairavi, Bhairav, Kalyan, Marwa, Purvi e Todi) e coleções de referência associadas a Bhupali, Malkauns, Durga e Hamsadhwani. Identificar como inventários de alturas de referência, não como representação integral de ragas. Um raga inclui gramática melódica, movimentos ascendentes/descendentes, notas de repouso, ornamentos e contexto.

**Maqamat:** Ajam, Nahawand, Kurd, Hijaz e coleções de Rast, Bayati, Saba e Sikah em aproximação 24-EDO. Preservar intervalos fracionários e convertê-los em frequências contínuas. Identificar claramente 24-EDO como aproximação pedagógica, não afinação universal. Maqam inclui ajnas, caminhos melódicos, entonação contextual e práticas locais.

**Indonésia:** aproximações de Slendro/Pelog devem ser identificadas como aproximações de alturas em 12-TET. Não alegar reproduzir a afinação real de conjuntos gamelão; afinações variam entre conjuntos e não equivalem necessariamente ao temperamento ocidental.

### 4.2 Modo atonal

Duas opções independentes por pista:

**Serial — dodecafônico**
- Criar série com as doze classes de altura sem repetição.
- Expor a série e as formas P, I, R e RI, com transposição.
- Percorrer a série ordenadamente; não repetir classe antes de completar o agregado, salvo reinício explícito.
- Cada pista pode ter série diferente.
- Distinguir série ordenada de classe de conjunto não ordenada.

**Modalismo atonal — coleção livre**
- Não pressupor tônica ou hierarquia funcional.
- Permitir cromática, tons inteiros, octatônica, agregados simétricos, hexacordes e coleções definidas pelo usuário no futuro.
- Selecionar classes/intervalos da coleção sem peso tonal implícito.
- Permitir registro e transposição sem converter a coleção em escala tonal.
- Não usar um campo de tônica oculto para transpor o material atonal.

### 4.3 Teoria dos conjuntos

Usar classes de altura módulo 12 para análise 12-TET e 24 divisões para coleções 24-EDO. Implementar funções puras para:
- normal form;
- prime form;
- transposição Tn;
- inversão TnI;
- vetor intervalar para conjuntos 12-TET;
- transformações P, I, R e RI para séries ordenadas.

Não confundir classe de conjunto com série: a teoria de conjuntos analisa coleções sem ordem; serialismo conserva a ordem. Para coleções microtonais, não aplicar vetor intervalar mod 12 sem conversão explicitamente identificada.

## 5. Análise do repertório dos séculos XX e XXI

A teoria dos conjuntos é uma ferramenta, não uma explicação universal da música pós-tonal.

- **Schoenberg, Berg e Webern:** séries, subconjuntos, invariância, simetria, combinatorialidade hexacordal e relações P/I/R/RI. Considerar diferenças entre os compositores; algumas séries de Berg contêm subconjuntos que evocam coleções tonais.
- **Webern, Variations for Piano, Op. 27:** simetria e relações inversionais entre segmentos e registros; relacionar forma serial e segmentação em conjuntos não ordenados.
- **Schoenberg, Piano Piece, Op. 23 n.º 3:** segmentação, relações de classe de conjunto e conexões estruturais de maior alcance.
- **Bartók:** polimodalidade, eixos, ciclos intervalares, sobreposição de coleções diatônicas e contexto folclórico. Não o reduzir a serialismo.
- **Messiaen:** modos de transposição limitada e simetrias cíclicas; considerar ritmo, registro e contexto harmônico.
- **Ligeti, Requiem e Lux aeterna:** micropolyphony, regras locais de altura/ritmo, densidade, registro e transformação gradual de sonoridade; não tratar textura como acorde estático.
- **Xenakis:** processos estocásticos, distribuições, densidades e estruturas algébricas. Aleatoriedade composicional é parametrizada e condicionada, não sorteio arbitrário.
- **Espectralismo e pós-espectralismo:** espectro, parciais, inarmonicidade, timbre, frequência e percepção. Conjuntos de classes de altura são insuficientes quando o material é organizado por relações frequenciais.

Manter timbre, envelope, registro, densidade, ritmo e interação entre pistas como parâmetros composicionais autônomos. “Modalismo atonal” significa coleção sem centro funcional; não confundir escala exótica com atonalidade histórica.

## 6. Dados, compatibilidade e migração

- Atualizar versão do padrão.
- Preservar tracks, steps, parâmetros, samples e takes antigos.
- Adicionar campos de métrica, pitch, stepPitches e série sem apagar campos legados.
- Validar limites, comprimento de arrays, classes de altura, escala, forma serial e engine.
- Padrões parciais recebem defaults seguros, sem travar o app.
- Preservar explicitamente valores válidos; migrar apenas os campos sabidamente corrompidos por versões antigas.
- Não sobrescrever parâmetros antigos com defaults silenciosamente.

## 7. Interface

- Manter a estética atual: verde profundo, lima, teal, coral, bordas e tipografia monoespaçada.
- Controles de métrica no transport.
- ADD / DUPLICATE / REMOVE TRACK junto à matriz.
- Aba PITCH / THEORY no editor de pista.
- Modo tonal mostra tônica, escala e registro; modo atonal mostra serial/coleção e ferramentas de conjunto.
- Mostrar série, coleção ativa, forma normal/prima e vetor intervalar quando aplicável.
- Randomizadores discretos junto ao controle afetado, sem cobrir sliders.
- Em telas pequenas, preservar scroll horizontal da matriz e alvos de toque utilizáveis.

## 8. Testes e critérios de aceite

1. Padrões antigos carregam e preservam as oito pistas.
2. Padrões com 1, 8, 16 e 32 pistas normalizam; acima do limite é tratado com segurança.
3. 4/4, 3/4, 5/4, 6/8 e 7/8 produzem comprimentos corretos.
4. Scheduler percorre stepsPerBar e reinicia no ponto correto.
5. Randomizador individual altera somente o controle escolhido.
6. Randomizador tonal emite apenas notas da coleção e do registro escolhidos.
7. Serial gera doze classes únicas e respeita P/I/R/RI e transposição.
8. Modalismo atonal não recebe transposição tonal oculta.
9. Coleções 24-EDO preservam intervalos fracionários na conversão para frequência.
10. Normalizadores impedem NaN, Infinity, arrays fora de tamanho e séries inválidas.
11. Regressões preservam os motores, granular, WAV, defaults audíveis e gravação.
12. Build, testes e sintaxe passam; navegador abre, cria pistas, muda métrica, randomiza, gera alturas e inicia/para o sequenciador.

## 9. Referências acadêmicas e fontes de enquadramento

- Forte, Allen. The Structure of Atonal Music (1973).
- Straus, Joseph N. Introduction to Post-Tonal Theory; The Art of Post-Tonal Analysis (2022).
- Schuijer, Michiel. Analyzing Atonal Music: Pitch-Class Set Theory and Its Contexts (2008; edição online 2023).
- Pople, Anthony. “Messiaen's modes à transpositions limitées”, em Messiaen: Quatuor pour la fin du temps.
- Neidhöfer, Christoph. “A Theory of Harmony and Voice Leading for the Music of Olivier Messiaen”, Music Theory Spectrum 27/1 (2005), pp. 1–34.
- von Hippel, Paul T.; Huron, David. “Tonal and ‘Anti-Tonal’ Cognitive Structure in Viennese Twelve-Tone Rows”, Empirical Musicology Review 15/1–2 (2020).
- Waldbauer, Ivan. “Analytical responses to Bartók's music: pitch organization”, The Cambridge Companion to Bartók (2001).
- Levy, Benjamin R. “‘Rules as Strict as Palestrina's’: The Regulation of Pitch and Rhythm in Ligeti's Requiem and Lux aeterna”, Twentieth-Century Music (2013).
- Besada, José L. “Overcoming amnesia: on Xenakis's algebraic sources for musical theorization and composition”, Journal of Mathematics and Music 19/2 (2025).
- Bauer, Amy; Cagney, Liam; Mason, William (eds.). The Oxford Handbook of Spectral Music.
- Frishkopf, Michael. “Some common maqamat (melodic modes) in Arabic music of Egypt and the Levant” (2002).
- National Library of Israel, “The Maqām in Arabic Music”.
- Oxford Handbook Topics in Music, “Ragas, Recipes, and Rasas”.
- Schachter, Carl. “Structural Levels in South Indian Music”, Music Theory Online (2015).
- Popławska, Marzanna. “Indonesian Music-Culture as a Personal and Research Experience”, Ethnologia Polona 39 (2019).

Fontes online consultadas:
- https://academic.oup.com/book/41565/chapter-abstract/353047921
- https://pmc.ncbi.nlm.nih.gov/articles/PMC10817210/
- https://www.cambridge.org/core/books/abs/cambridge-companion-to-bartok/analytical-responses-to-bartoks-music-pitch-organization/179E7297FF228B1E01EE199BE5595DAE
- https://www.cambridge.org/core/journals/twentieth-century-music/article/abs/rules-as-strict-as-palestrinas-the-regulation-of-pitch-and-rhythm-in-ligetis-requiem-and-lux-aeterna/6F18D8E9E64B983A25F66B73F002ADED
- https://www.tandfonline.com/doi/full/10.1080/17459737.2025.2465976
- https://academic.oup.com/edited-volume/37085
- https://www.cambridge.org/core/books/analyzing-atonal-music/EF138166FDEE36B32AB27564F8815DF1/listing
- https://www.cambridge.org/core/books/abs/messiaen-quatuor-pour-la-fin-du-temps/appendix-messiaens-modes-a-transpositions-limitees/0B06FB13A965B834F77F1A7113E246A5
- https://academic.oup.com/mts/article-abstract/27/1/1/997964
- https://sites.ualberta.ca/~michaelf/Theory/MAQAM%20chart.pdf
- https://www.nli.org.il/en/discover/music/jewish-music/piyut/articles/the-maqam-in-arabic-music
- https://academic.oup.com/edited-volume/42059/chapter/355876153
- https://mtosmt.org/issues/mto.15.21.4/mto.15.21.4.schachter.php
- https://www.rcin.org.pl/Content/122008/PDF/WA308_152208_P366_Indonesian-Music-Cul_I.pdf
