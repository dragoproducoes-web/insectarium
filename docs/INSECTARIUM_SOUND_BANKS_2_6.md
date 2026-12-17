# INSECTARIUM — Etapa 2.6
## BioPunkPrei / Dragon Fly — bancos autorais de som

**Estado histórico da 2.6:** os 17 patches estão integrados e publicados na base 2.9. Na 3.0, os patches de pista e fontes bioacústicas passam a poder ser carregados em pistas independentes do sequenciador principal; os dois bancos coexistem na mesma sessão. Veja docs/INSECTARIUM_ETAPA3_0_UNIFIED_SEQUENCER.md.

A 2.6 transforma os motores, objetos bioacústicos e kits existentes em dois vocabulários musicais coerentes. Não é um pacote de imitações zoológicas. É uma curadoria autoral de timbres, envelopes, articulações, padrões e macros de performance, informada por mecanismos documentados.

## 1. Os dois bancos

### BioPunkPrei — chitin / colony / impact

Identidade: cinética, áspera, tátil, densa e rítmica. O banco privilegia fricção, ataques curtos, ressonância de substrato, ruído controlado, FM e granularidade compacta. A imagem da colônia é usada como metáfora de coordenação distribuída; não reduz sociedades de insetos a modelos morais de sociedades humanas.

| Patch | Tipo | Centro sonoro |
|---|---|---|
| Chitin Pulse | Track / PULSE | pulso seco, grave e incisivo |
| Larval FM | Track / FM | bandas laterais ásperas e transformação tímbrica |
| Mycelium Granulator | Track / GRANULAR | nuvem compacta e dispersa |
| Substrate Bass | Track / SUB | subgrave articulado e ressonante |
| Cicada Ignition | Bioacoustic | cliques e ressonância de membrana |
| Swarm Lattice | Bioacoustic | osciladores defasados e densidade coletiva |
| Mantid Friction | Bioacoustic | estudo de estridulação inspirado em registros de Mantidae |
| Chitin Forge | Drum Kit | impactos e metais curtos, 4/4 |
| Seven Cell | Drum Kit | agrupamento editável em 7/8, 2+2+3 |

**Mantid Friction:** aqui está a piscadela à louva-a-deus. Low, Naranjo e Yack (2021) registram, na ordem Mantodea, estridulação em Empusidae (tegmino-femoral), Hymenopodidae (asas e abdomino-alar) e Mantidae (abdomino-alar e pronoto-femoral), com função proposta de startle em parte dos casos. Isso não significa que toda espécie de louva-a-deus produza som, nem que o patch reproduza fielmente um exemplar. O patch usa o objeto procedural `cricket-rail` como material de síntese e declara a inspiração sem inventar uma gravação de espécie.

### Dragon Fly — air / glass / suspension

Identidade: aérea, clara, fluida e espacial. O banco trabalha com parciais inarmônicos, batimentos lentos, caudas longas, baixa densidade de eventos, modulação de voo e ressonâncias estreitas.

| Patch | Tipo | Centro sonoro |
|---|---|---|
| Glasswing Additive | Track / ADD | parciais inclinados e cauda longa |
| Aerial FM | Track / FM | modulação leve e batimentos lentos |
| Blue Current | Track / TONE | corpo quase senoidal e respiração lenta |
| Waterline Granular | Track / GRANULAR | grãos longos e dispersão estéreo |
| Wingbeat Halo | Bioacoustic | modulação periódica de voo abstrata |
| Air Cavity | Bioacoustic | fluxo turbulento e ressonância estreita |
| Substrate Mist | Bioacoustic | tremulação baixa e modulação suave |
| Glass Garden | Drum Kit | kit esparso, ataques macios e espaço |

A associação da libélula à vitória e à agilidade aparece em narrativas históricas japonesas. Hoshina (2022), porém, examina os textos Kojiki, Nihonshoki e Fudoki e mostra que os insetos têm papel relativamente pequeno nesses registros; a libélula surge em episódios positivos específicos, mas a mitologia analisada não explica sozinha a afinidade japonesa moderna por insetos. Por isso, Dragon Fly usa essa referência como um fio histórico, não como um significado universal.

## 2. Quatro macros por patch

Cada patch oferece quatro macros normalizados de 0 a 1. A posição **0,5 é neutra** e reproduz exatamente o payload original. Os controles são mapeados para parâmetros concretos do patch; não são knobs decorativos.

- Track patches: MASS, TAIL, EDGE e ORBIT.
- Drum kits: BODY, ORBIT, GRIT e AIR.
- Bioacoustic patches: PITCH, SWARM, TAIL e GRIT.

Cada mapeamento define mínimo, centro e máximo. Os valores são calculados sempre a partir do preset-base imutável; mover um macro para frente e para trás não acumula deriva. Caminhos inválidos, propriedades herdadas/prototype pollution, tipos não numéricos, `NaN`, `Infinity` e valores fora de 0–1 são rejeitados. Um patch só é carregado quando o usuário pressiona **LOAD PATCH**.

Os patches de pista substituem apenas a pista selecionada e pedem confirmação. Os kits substituem apenas o kit atual. Objetos bioacústicos são carregados no laboratório isolado. A biblioteca local também pode salvar, duplicar, importar e exportar presets do tipo `bioacoustic`, sem migrar nem invalidar envelopes antigos do schema v1.

## 3. Parâmetros, envelope, articulação e uso musical

Os valores abaixo são os centros de fábrica. Os ranges dos parâmetros seguem os limites dos motores existentes; os alvos `min/center/max` específicos de cada macro estão registrados por inteiro em `manifest.json`. `Hz` indica frequência fundamental/centro de excitação do patch, não uma frequência zoológica medida.

| Banco / patch | Motor / objeto | Centro e envelope | Articulação / uso sugerido |
|---|---|---|---|
| Chitin Pulse | PULSE | 74 Hz; decay 0,19 s; ataque 0,4 ms | 6/16; ostinato grave, contratempo e acento seco |
| Larval FM | FM | 310 Hz; decay 0,38 s; FM ratio 2,71 / index 13,5 | 6/16; ataques angulares, preenchimentos e tensão harmônica |
| Mycelium Granulator | GRANULAR | 185 Hz; decay 1,25 s; grãos 42 ms / densidade 36 | 4/16; textura de fundo, pontilhismo e nuvem rítmica |
| Substrate Bass | SUB | 48 Hz; decay 0,62 s; cutoff 520 Hz | 5/16; pedal grave e acentos deslocados |
| Cicada Ignition | tymbal procedural | 2750 Hz; rate 42; density 17; decay 0,42 s | cliques densos; camada de ataque e transição |
| Swarm Lattice | swarm-chorus procedural | 640 Hz; rate 188; density 23; decay 1,85 s | três fontes defasadas; crescendo, textura coletiva e nuvem |
| Mantid Friction | cricket-rail procedural | 1850 Hz; rate 31; density 8; decay 0,31 s | fricção curta; articulação nervosa e detalhe rítmico |
| Chitin Forge | Drum Kit | 10 slots; 34 eventos em 16 passos | 4/4; groove industrial, ataques e metais curtos |
| Seven Cell | Drum Kit | 10 slots; 32 eventos em 14 passos | 7/8 (2+2+3); estudo métrico; o compasso muda somente ao carregar |
| Glasswing Additive | ADD | 392 Hz; decay 2,10 s; ataque 18 ms; 23 parciais | 3/16; notas longas, acordes rarefeitos e brilho harmônico |
| Aerial FM | FM | 880 Hz; decay 1,80 s; ataque 22 ms; ratio 1,414 / index 2,8 | 4/16; linhas altas, batimentos e suspensão |
| Blue Current | TONE | 523,25 Hz; decay 2,35 s; ataque 35 ms | 2/16; notas isoladas, drones e ressonância leve |
| Waterline Granular | GRANULAR | 660 Hz; decay 2,40 s; grãos 126 ms / densidade 9 | 3/16; textura espacial, superfície e movimento lento |
| Wingbeat Halo | wingbeat-drone procedural | 510 Hz; rate 168; density 8; decay 2,25 s | modulação periódica; drone móvel e camada aérea |
| Air Cavity | air-jet-whistle procedural | 4650 Hz; rate 9; density 4; decay 1,35 s | ressonância estreita; acentos de ar e tensão aguda |
| Substrate Mist | tremor-piping procedural | 920 Hz; rate 18; density 5; decay 2,20 s | tremulação suave; colchão textural e movimento lento |
| Glass Garden | Drum Kit | 10 slots; 18 eventos em 16 passos | 4/4; groove rarefeito, espaço e pequenos acentos metálicos |

### Ranges dos motores utilizados

- **Pistas:** frequency 30–12.000 Hz; decay 0,05–2,5 s; attack 0,1–100 ms; velocity 0–1; pan −1–1; harmonics 1–32; harmonicTilt 0–3,5; fmRatio 0,1–8; fmIndex 0–24; filterCutoff 100–18.000 Hz; filterResonance 0–1; noiseColor 0–1; grainMs 10–180 ms; grainDensity 1–60; pitchJitter 0–12; positionSpread 0–1.
- **Bioacoustic:** frequency 40–12.000 Hz; rate 1–240; density 1–24; decay 0,04–2,5 s; resonance 0,05–1; roughness, modulation e brightness 0–1.
- **Drums / kits:** ranges comuns por voz — pitch 30–15.000 Hz; decay 0,02–4 s; transient, noise, noiseColor, body, tone e saturation 0–1; velocityResponse 0–2. Campos adicionais quando suportados: pitchSweep 0–48; sweepTime 0,005–0,5 s; modalMix, snap e metallicity 0–1; burstCount 1–12; burstSpacing 0,005–0,1 s. Cada voz valida somente os campos que suporta; os ranges por voz permanecem em `DRUM_PARAMETER_RANGES` em `src/drums.js`.

Os kits usam as dez vozes já existentes (kick, snare, closed-hat, open-hat, low-tom, high-tom, clap, rim, shaker e metal-percussion). Os slots começam com level 0,78, pan central, saturation 0,18 e noise 0,35 quando esses parâmetros existem; os padrões completos e todos os parâmetros por voz estão no manifest. Não foram criados timbres de bateria paralelos.

## 3. Pesquisa científica: o que é fato e o que é metáfora

### 3.1 Mecanismos de produção sonora

Low, Naranjo e Yack (2021) organizam cinco grandes categorias de sons defensivos em insetos: estridulação, percussão, tymbalização, tremulação e ar forçado. A revisão descreve fricção entre partes do corpo, batidas no substrato, deformação súbita de estruturas especializadas, vibração transmitida pelo corpo/substrato e fluxo de ar. Também registra variação entre ordens, famílias, fases de vida e espécies: não existe um único “som dos insetos”.

Baker e Chesmore (2020) defendem vocabulário bioacústico padronizado. A terminologia é importante porque o mesmo rótulo informal pode encobrir mecanismos diferentes. Nesta etapa, os nomes dos patches apontam para famílias de gesto sonoro; não afirmam taxonomia nem equivalência biomecânica.

Virant-Doberlet et al. (2023) mostram que a comunicação vibracional transmitida pelo substrato é ampla e multimodal, e que a natureza física do substrato altera a transmissão. Isso fundamenta a atenção do BioPunkPrei a impactos e ressonâncias de superfície. Não significa que nosso sinal digital modele a propagação em solo, madeira ou folha.

Riede e Balakrishnan (2025) observam que grande parte das ordens de insetos é silenciosa, que os sons de muitos grupos excedem a faixa audível humana e que atribuir sonótipos a espécies em paisagens tropicais é metodologicamente difícil. Esse ponto é central: os bancos são síntese artística inspirada em mecanismos e não gravações de campo, bibliotecas de referência ou identificadores de espécies.

### 3.2 Ecologia sonora

Pijanowski et al. (2011) propõem observar paisagens sonoras por três grandes fontes: biophony (sons de organismos), geophony (sons geofísicos) e anthrophony (sons produzidos por humanos). A 2.6 mistura metáforas dessas três famílias em um instrumento eletrônico, mas não é uma paisagem sonora ecológica real. Schonberg et al. (2023/2024) demonstram como arte sonora ecológica pode ampliar a escuta imaginativa de sons de insetos que ultrapassam a audição humana; aqui seguimos a ideia de auralização artística, sem reivindicar dados de campo.

## 5. Contexto histórico, teológico e sociológico

Não existe uma teologia única dos insetos. Em textos bíblicos, gafanhotos podem aparecer como praga e juízo; Provérbios 6:6–9, por outro lado, convoca a observar a formiga como imagem de diligência. Cherry e Kritsky (1985) documentam a centralidade religiosa e funerária do escaravelho sagrado no Egito antigo, associado a amuletos, imagens e ritos. São tradições distintas, com espécies, textos e contextos próprios.

O estudo de dos Santos e Fiori (2025), sobre Piso e Marcgraf no Brasil holandês do século XVII, é especialmente relevante para a história local da ciência. Ele mostra que a investigação da natureza era simultaneamente utilitária, religiosa e textual: observações e conhecimentos locais conviviam com categorias clássicas e bíblicas. O artigo registra descrições simbólicas de aranhas, formigas, abelhas e louva-a-deus. Na descrição histórica citada, a postura da louva-a-deus foi lida por Piso tanto como presságio de fome quanto como mãos suplicantes erguidas ao céu. Isso é um documento sobre a imaginação europeia colonial do período, não uma crença universal brasileira ou indígena.

Sociologicamente, colônias e castas de insetos são metáforas poderosas para falar de trabalho, coordenação, hierarquia e interdependência. Hugo Ferreira (2017), em artigo publicado na *Ilha do Desterro*, reconstrói como formigas e abelhas foram comparadas a sociedades humanas em Aristóteles, Hobbes, Marx e outros, e como essas analogias ajudaram a traçar fronteiras entre natureza e cultura. Diane Rodgers também mostra como analogias entre insetos sociais e humanos foram co-construídas por entomólogos e cientistas sociais e, em certos contextos dos séculos XIX e XX, naturalizaram hierarquias de raça, classe e gênero. Mas transportar essas imagens diretamente para a política humana pode naturalizar desigualdades — como se uma ordem social fosse inevitável porque “a natureza funciona assim”. O texto e os nomes do banco tratam a colônia como metáfora de ritmo e densidade, não como programa político.

## 6. Astrologia como dramaturgia composicional

Não atribuímos à libélula um signo zodiacal clássico nem alegamos que planetas causem características acústicas. Para dar unidade poética à curadoria, usamos associações contemporâneas e explicitamente autorais:

- **Dragon Fly — Mercúrio / Ar:** movimento, orientação, velocidade de resposta, circulação e sinal.
- **BioPunkPrei — Marte + Plutão / Terra:** impacto, fricção, força, decomposição e metamorfose.

São coordenadas simbólicas para organizar escuta, cor, nome e gesto musical. Não são história documentada da astrologia antiga, nem ciência.

## 7. Renderização e limites técnicos

- `src/sound-banks.js`: catálogo imutável, 17 patches, macros com alvos explícitos e lookup por banco/patch.
- `src/sound-bank-renderer.js`: renderizador offline determinístico de audition. Usa os renderizadores puros existentes de bateria e bioacústica; os patches de pista têm uma renderização de referência por arrays, separada do motor Web Audio ao vivo.
- `scripts/render-sound-banks.mjs`: 17 WAVs individuais, duas audições por banco, uma audição completa e manifest JSON.
- WAV: estéreo PCM 24-bit, 44.1 kHz; saída limitada a pico 0,88.

**Importante:** a renderização offline dos patches de pista é uma referência determinística e não promete equivalência bit a bit com a execução Web Audio em tempo real. A implementação de tempo real continua sendo a autoridade para o som do sequenciador. A renderização offline existe para comparar e compartilhar a curadoria sem abrir um navegador.

## 8. Suno

A conta conectada está no plano Free. A função Suno Sounds necessária para efeitos e amostras está indisponível nesse plano; não gastamos créditos de geração musical em faixas completas que não atenderiam ao pedido. Nenhum som gerado pelo Suno foi incluído ou apresentado como gravação bioacústica.

## 9. Referências

1. Low, A. J.; Naranjo, M. J.; Yack, J. E. (2021). “Survival Sounds in Insects: Diversity, Function, and Evolution.” *Frontiers in Ecology and Evolution*, 9:641740. https://doi.org/10.3389/fevo.2021.641740
2. Baker, E.; Chesmore, D. (2020). “Standardisation of bioacoustic terminology for insects.” *Biodiversity Data Journal*, 8:e54222. https://doi.org/10.3897/BDJ.8.e54222
3. Virant-Doberlet, M.; Stritih-Peljhan, N.; Žunič-Kosi, A.; Polajnar, J. (2023). “Functional Diversity of Vibrational Signaling Systems in Insects.” *Annual Review of Entomology*, 68:191–210. https://doi.org/10.1146/annurev-ento-120220-095459
4. Riede, K.; Balakrishnan, R. (2025). “Acoustic monitoring for tropical insect conservation.” *Philosophical Transactions of the Royal Society B*, 380(1928):20240046. https://doi.org/10.1098/rstb.2024.0046
5. Pijanowski, B. C. et al. (2011). “Soundscape Ecology: The Science of Sound in the Landscape.” *BioScience*, 61(3):203–216. https://doi.org/10.1525/bio.2011.61.3.6
6. Hogue, J. N. (2009). “Cultural Entomology.” In *Encyclopedia of Insects*, 2nd ed., pp. 239–245. https://doi.org/10.1016/B978-0-12-374144-8.00072-2
7. Hoshina, H. (2022). “The Mythology of Insect-Loving Japan.” *Insects*, 13(3):234. https://doi.org/10.3390/insects13030234
8. Cherry, R. H.; Kritsky, G. (1985). “Insects as Sacred Symbols in Ancient Egypt.” *Bulletin of the Entomological Society of America*, 31(2):15–19. https://doi.org/10.1093/besa/31.2.15
9. dos Santos, C. F. M.; Fiori, M. M. (2025). “The theater and economy of nature: religion and the investigation of nature in seventeenth-century Dutch colonial Brazil.” *História, Ciências, Saúde—Manguinhos*, 32:e2025020. https://doi.org/10.1590/S0104-59702025000100020
10. Ferreira, H. (2017). “Antes do Pós-humano: insetos sociais, mamíferos superiores e a (re)construção de fronteiras entre os humanos e os animais na modernidade.” *Ilha do Desterro*, 70(2):15–27. https://doi.org/10.5007/2175-8026.2017v70n2p15
11. Rodgers, D. M. (2013; online 2012). “Insects, instincts and boundary work in early social psychology.” *History of the Human Sciences*, 26(1):68–89. https://doi.org/10.1177/0952695112464000
12. Schonberg, L.; Marinho do Vale, É.; Sobroza, T. V.; Baccaro, F. B. (2023; online 2024). “Cryptic insect soundscapes: Ecological sound art as a prompt for auralization.” *Technoetic Arts*, 21(2):285–300. https://doi.org/10.1386/tear_00115_1

---

**Próximo passo do roadmap:** 2.7 — efeitos por pista/master, limiter e peak meter. A publicação permanece bloqueada até a sincronização e verificação remota do source tree completo das etapas 2.4 e 2.5.
