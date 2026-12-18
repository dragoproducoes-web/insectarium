# INSECTARIUM — Prompt Mestre de Expansão do Motor Musical

## Missão

Expandir o INSECTARIUM, mantendo integralmente a identidade visual, a arquitetura de síntese e a compatibilidade com os padrões existentes, para transformá-lo em um sequenciador bioacústico generativo com organização tonal e pós-tonal independente por pista.

## Princípios inegociáveis

1. Preservar skin, paleta, tipografia, hierarquia e linguagem visual existentes. Não redesenhar a interface.
2. Não remover nem degradar os sete motores, importação granular, gravação, biblioteca local, exportação WAV ou compatibilidade Windows/Linux/iPhone.
3. Cada pista é uma entidade musical independente: motor, parâmetros, volume, mute, modo de altura, escala/coleção, método atonal e sequência de alturas próprios.
4. Aleatoriedade controlável, reproduzível por seed nos testes e musicalmente coerente. Randomizar nunca pode zerar inadvertidamente volume/velocity nem gerar valores inválidos.
5. Migração sem perda: padrões versão 1/2 continuam importáveis; novos campos recebem defaults; qualquer número de pistas salvo é preservado até o limite suportado.
6. O sequenciador precisa manter o mesmo relógio musical para todas as pistas; a independência tonal não implica relógios separados.
7. Sistemas culturais são nomeados e descritos com rigor. Uma coleção de alturas não equivale a um raga, maqam, pathet ou sistema de afinação completo.

## 1. Randomização por controle

Cada controle editável de uma pista deve possuir um botão de randomização individual, pequeno e claramente associado ao próprio controle. Incluir sliders, seletores de motor, perfil harmônico, nível da pista e parâmetros de organização de alturas. O botão altera somente aquele parâmetro, atualiza o valor visível, mantém o estado coerente e salva automaticamente.

Além do randomizador individual, disponibilizar:
- Randomizar parâmetros da pista inteira, sem mudar a sequência rítmica;
- Gerar/embaralhar sequência de alturas da pista;
- Randomizar somente os passos ativos, preservando a matriz de ativação;
- Respeitar escala/coleção quando a pista estiver em modo tonal ou atonal-modal;
- No modo serial, gerar uma série dodecafônica válida com as 12 classes de altura sem repetição antes de completar a série.

Distribuições devem ser adequadas ao parâmetro: logarítmica para frequência e cutoff, linear para controles proporcionais, valores discretos para engine/profile/scale/mode. Não usar sorteio uniforme cego para tudo.

## 2. Pistas dinâmicas

- Iniciar com as oito pistas atuais, preservando seus nomes, motores, parâmetros e padrões.
- Permitir adicionar pista, duplicar a selecionada e remover a selecionada, com confirmação antes de excluir.
- Limite inicial de 32 pistas para proteger CPU e memória em dispositivos móveis; deixar a constante documentada para expansão posterior.
- Novas pistas recebem parâmetros padrão audíveis, nome único e padrão vazio.
- Seleção, mute, controles, pitch mode e exportação/importação devem funcionar com qualquer quantidade entre 1 e 32.
- Interface deve refletir a quantidade real de pistas; não deixar texto fixo “8 VOICES”.

## 3. Métrica e grade

- Configurar numerador (1–16) e denominador (2, 4, 8, 16) da assinatura de compasso.
- A grade usa subdivisão fixa de semicolcheias (quatro passos por semínima).
- `stepsPerBar = beatsPerBar * 16 / beatUnit`; exemplos: 4/4 = 16 passos, 3/4 = 12, 5/4 = 20, 6/8 = 12, 7/8 = 14.
- BPM continua referenciado à semínima; o denominador determina quantas subdivisões cabem no compasso. Swing atua em pares de semicolcheias.
- Matriz, playhead, duração do loop, sequenciador, gravação e serialização usam o comprimento calculado, sem constantes ocultas de 16.
- Importação de padrões antigos sem métrica explícita assume 4/4.

## 4. Organização de alturas independente por pista

Cada pista recebe `pitch.mode` com `tonal` ou `atonal`. A seleção não altera as outras pistas.

### 4.1 Modo tonal

Campos por pista: tônica (C a B), escala, registro mínimo/máximo e estratégia de geração. O randomizador de alturas escolhe apenas notas pertencentes à escala selecionada, respeitando o registro. A frequência-base da voz funciona como referência de transposição/registro, não como autorização para escapar da coleção selecionada.

Catálogo inicial de coleções 12-TET:
- Diatônicas e modos: maior/ionian, dórico, frígio, lídio, mixolídio, eólio/menor natural, lócrio.
- Menores e campos harmônicos: menor harmônica, menor melódica ascendente, maior harmônica, menor natural; modos derivados da menor harmônica e da menor melódica.
- Outras ocidentais: pentatônica maior/menor, blues, cromática, tons inteiros, octatônica tom-semitom e semitom-tom, aumentada, diminuta, napolitana maior/menor, húngara maior/menor, dupla harmônica, persa, prometeu e enigmática.
- Japonesas: In, Yo, Hirajoshi, Kumoi e Iwato.
- Coleções indianas de referência: dez thaats (Bilawal, Khamaj, Kafi, Asavari, Bhairavi, Bhairav, Kalyan, Marwa, Purvi e Todi) e coleções pentatônicas associadas a Bhupali, Malkauns, Durga e Hamsadhwani. Identificar como coleções/estruturas de referência, não como representação completa de ragas.
- Oriente Médio: Ajam, Nahawand, Kurd, Hijaz e coleções de Rast, Bayati, Saba e Sikah em 24-EDO aproximado. Guardar intervalos fracionários de semitom e reproduzir frequências contínuas; indicar explicitamente que 24-EDO é aproximação pedagógica, não afinação universal.
- Indonésia: aproximações de 12-TET para Slendro e Pelog devem ser identificadas como aproximações de alturas. Não alegar reproduzir a afinação real de conjuntos gamelão, cuja afinação varia entre conjuntos e pode usar intervalos não equivalentes ao temperamento ocidental.

### 4.2 Modo atonal

Duas opções independentes:

**Serial (dodecafônico):**
- Criar uma série com as 12 classes de altura sem repetição.
- Expor a série e as formas P, I, R e RI, com transposição selecionável.
- Percorrer a série ordenadamente; não repetir uma classe antes de completar os 12 elementos, salvo reinício explícito da série.
- A série é por pista; pistas podem ter séries diferentes e sobrepor-se.

**Modalismo atonal / coleção livre:**
- Não pressupor tônica ou hierarquia funcional.
- Selecionar coleção de classes de altura: cromática, tons inteiros, octatônica, hexacordes complementares, agregados simétricos, conjuntos definidos pelo usuário no futuro.
- Gerar notas por seleção de classes/intervalos, sem peso tonal implícito.
- Permitir transposição e registro sem transformar a coleção em escala tonal.

### 4.3 Teoria dos conjuntos

A implementação deve usar classes de altura módulo 12 para análise/organização 12-TET e, quando necessário, passos de 24-EDO para coleções microtonais. Incluir funções puras para normal form, prime form, transposição Tn, inversão TnI e vetor intervalar (quando a coleção for 12-TET). Não confundir classe de conjunto com série ordenada: a serialização conserva ordem, enquanto a teoria de conjuntos analisa coleções sem ordem.

## 4.4 Referencial de análise do repertório dos séculos XX e XXI

A teoria dos conjuntos será uma ferramenta analítica, não uma alegação de que toda música pós-tonal é serial ou redutível a uma coleção de notas. O repertório exige modelos diferentes:

- **Segunda Escola de Viena:** Schoenberg, Berg e Webern. Investigar ordenação de alturas, séries, subconjuntos, invariância, simetria, combinatorialidade hexacordal e relações entre formas P/I/R/RI. Em Schoenberg e Webern, algumas séries foram construídas para enfraquecer perfis tonais; Berg também explorou séries com subconjuntos que evocam coleções tonais.
- **Webern, *Variations for Piano*, Op. 27:** simetria e relações inversionais entre segmentos e registros. A análise pode observar forma serial e também a segmentação em conjuntos não ordenados.
- **Schoenberg, *Piano Piece*, Op. 23, n.º 3:** segmentação, relações de classe de conjunto e conexões estruturais de maior alcance.
- **Bartók:** não reduzir a obra a uma série dodecafônica. Considerar polimodalidade, simetria, eixos, ciclos intervalares, coleções diatônicas sobrepostas e contexto folclórico.
- **Messiaen:** modos de transposição limitada e simetrias cíclicas; a coleção é reconhecida por sua invariância sob determinadas transposições, mas a análise deve considerar ritmo, registro e contexto harmônico.
- **Ligeti, *Requiem* e *Lux aeterna*:** micropolyphony, regras de organização de altura e ritmo, densidade, registro e transformações graduais de sonoridade. Não tratar textura como mero acorde estático.
- **Xenakis:** processos estocásticos, distribuições, densidades e estruturas algébricas; aleatoriedade composicional é parametrizada e condicionada, não sorteio arbitrário.
- **Espectralismo e música pós-espectral:** relações entre espectro, parciais, inarmonicidade, timbre, frequência e percepção; conjuntos de classes de altura são insuficientes para descrever o material quando o foco está em relações frequenciais e espectrais.

Para o INSECTARIUM, isso implica oferecer ferramentas de conjunto e serialismo no nível das classes de altura, mas manter timbre, envelope, registro, densidade, ritmo e interação entre pistas como parâmetros composicionais autônomos. O modo “modalismo atonal” deve significar uso de coleções sem centro tonal funcional, e não confundir qualquer escala exótica com atonalidade histórica.

## 5. Dados e compatibilidade

- Atualizar versão do padrão.
- Preservar `tracks[]`, `steps[]`, parâmetros, samples e takes antigos.
- Adicionar campos de métrica, `pitch`, `stepPitches` e série sem apagar campos legados.
- Normalizadores devem validar limites, comprimentos, classes de altura, escala conhecida, formas seriais e engine.
- Padrões inválidos ou parciais devem cair em defaults seguros, sem travar o app.

## 6. Interface

- Manter a estética atual: verde profundo, lima, teal, coral, bordas e tipografia monoespaçada.
- Adicionar controles de métrica no transport.
- Adicionar botões ADD / DUPLICATE / REMOVE TRACK na área da matriz.
- Adicionar uma aba PITCH / THEORY no editor da pista, com modo, tônica/escala/registro ou serial/coleção.
- Mostrar a série serial e a coleção ativa de forma legível.
- Botões de randomização discretos, próximos do controle que afetam; não cobrir sliders nem poluir a grade.
- Em telas pequenas, manter scroll horizontal da matriz e agrupar controles de teoria sem reduzir alvos de toque a dimensões impraticáveis.

## 7. Testes e critérios de aceite

1. Padrões antigos continuam carregando e preservam as oito pistas originais.
2. Padrões com 1, 8, 16 e 32 pistas normalizam corretamente; 33 é limitado/rejeitado de forma segura.
3. Métrica 4/4, 3/4, 5/4, 6/8 e 7/8 gera os comprimentos esperados.
4. Scheduler percorre `stepsPerBar` e reinicia no ponto correto.
5. Randomização individual altera somente o controle escolhido.
6. Randomização tonal gera apenas classes pertencentes à escala escolhida, incluindo escalas com intervalos fracionários em 24-EDO.
7. Serial gera 12 classes únicas e respeita P/I/R/RI e transposição.
8. Coleções atonais não introduzem classes externas.
9. Normalizadores impedem NaN, Infinity, array fora de tamanho e dados seriais inválidos.
10. Testes de regressão garantem motores, granular, exportação WAV e defaults audíveis.
11. Build, testes e validação de sintaxe passam; publicação Pages abre e cria pistas, permite editar controles, randomizar, trocar métrica e iniciar/parar sequenciador.

## 8. Referências teóricas e escopo epistemológico

- Forte, Allen. *The Structure of Atonal Music* (1973). Base clássica da teoria de conjuntos de classes de altura.
- Straus, Joseph N. *Introduction to Post-Tonal Theory*; e *The Art of Post-Tonal Analysis* (2022). Classes de altura, relações Tn/TnI, forma normal/prima e análise pós-tonal.
- Schuijer, Michiel. *Analyzing Atonal Music: Pitch-Class Set Theory and Its Contexts* (2008; edição online 2023). Contextualização crítica e complexos de conjuntos.
- Pople, Anthony. “Messiaen's modes à transpositions limitées”, em *Messiaen: Quatuor pour la fin du temps* (Cambridge University Press). Modos de transposição limitada.
- Neidhöfer, Christoph. “A Theory of Harmony and Voice Leading for the Music of Olivier Messiaen”, *Music Theory Spectrum* 27/1 (2005), pp. 1–34.

- von Hippel, Paul T.; Huron, David. “Tonal and ‘Anti-Tonal’ Cognitive Structure in Viennese Twelve-Tone Rows”, *Empirical Musicology Review* 15/1–2 (2020). Comparação entre séries de Schoenberg, Webern e Berg e perfis tonais.
- Waldbauer, Ivan. “Analytical responses to Bartók's music: pitch organization”, em *The Cambridge Companion to Bartók* (2001). Polimodalidade e abordagens analíticas da organização de alturas.
- Levy, Benjamin R. “‘Rules as Strict as Palestrina's’: The Regulation of Pitch and Rhythm in Ligeti's Requiem and Lux aeterna”, *Twentieth-Century Music* (2013). Regras locais de altura e ritmo na micropolyphony.
- Besada, José L. “Overcoming amnesia: on Xenakis's algebraic sources for musical theorization and composition”, *Journal of Mathematics and Music* 19/2 (2025). Processos estocásticos e estruturas algébricas.
- Bauer, Amy; Cagney, Liam; Mason, William (eds.). *The Oxford Handbook of Spectral Music* (2021/2025). Contexto espectral e legado pós-espectral.
- Frishkopf, Michael. “Some common maqamat (melodic modes) in Arabic music of Egypt and the Levant” (University of Alberta, 2002). Estruturas em quartos de tom e variações ascendentes/descendentes.
- National Library of Israel, “The Maqām in Arabic Music”. Ajnas, tetrachords e diferenças entre escala e percurso melódico.
- *Oxford Handbook Topics in Music*, “Ragas, Recipes, and Rasas”. Aroha/avaroha, vadi/samvadi, chalan e pakad.
- Schachter, Carl (2015), “Structural Levels in South Indian Music”, *Music Theory Online*. Gamaka, svara, prayoga e estrutura.
- Popławska, Marzanna (2019), “Indonesian Music-Culture as a Personal and Research Experience”, *Ethnologia Polona* 39. Slendro, Pelog e diferenças de afinação.

Links consultados:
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
