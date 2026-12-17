# INSECTARIUM — Etapa 2.9: Documented Rhythm Studies

## Objetivo e fronteira

Acrescentar ao INSECTARIUM um pequeno atlas de estudos rítmicos documentados. Cada item contém tradição/região, contexto cultural, guia de escuta, representação na grade, limites da adaptação e bibliografia com links. O catálogo não pretende resumir uma tradição inteira nem transformar seus repertórios em presets intercambiáveis.

## Estudos incluídos

### 1. Ewe standard pattern — aplicação em contexto Agbadza

A fórmula 2+2+1+2+2+2+1 descreve sete ataques em 12 pulsos e corresponde ao chamado “standard pattern”, difundido na África Ocidental. Em seu estudo de Yewevu, Locke (2010, seção Item 4 / Afovu) descreve essa frase de sino como amplamente disseminada na região e observa que a literatura a chama de “standard pattern”, citando King (1961). Portanto, a fórmula não é exclusiva de Agbadza, de Yewevu ou de um único repertório. Pressing (1983) e Locke (2019) ajudam a contextualizar a organização dos tambores e a matriz métrica de Agbadza; não transformam essa linha isolada numa transcrição completa da prática. A representação do app é uma linha de estudo e não reconstrói o conjunto polifônico de sino, tambores, palmas, canto e dança.


- Ciclo: 12 pulsos; agrupamento temporal 2+2+1+2+2+2+1.
- Representação na grade: 12/8 técnico, 24 subdivisões; ataques nos índices [0, 4, 8, 10, 14, 18, 22].
- Contexto: Agbadza é uma prática de canto, dança e percussão Ewe. O gankogui, palmas, chocalho, tambores de apoio, tambor-líder e dança participam da organização temporal. A fórmula chamada standard pattern circula em vários repertórios Ewe e da África Ocidental; não é exclusiva de Agbadza nem descreve todas as suas variantes.
- Limite: o módulo sintetiza apenas uma linha-guia para estudo. METAL PERCUSSION é substituto sonoro, não uma emulação do gankogui nem um arranjo completo de Agbadza.

Fontes: Jeff Pressing, “Rhythmic design in the support drums of Agbadza”, African Music 6(3), 1983, DOI 10.21504/amj.v6i3.1165; David Locke, “An Approach to Musical Rhythm in Agbadza”, em Thought and Play in Musical Rhythm, Oxford University Press, 2019, pp. 100–145, DOI 10.1093/oso/9780190841485.003.0005; David Locke, “Yewevu in the Metric Matrix”, Music Theory Online 16(4), 2010, https://mtosmt.org/issues/mto.10.16.4/mto.10.16.4.locke.php (análise da fórmula de sete ataques).

### 2–3. Son cubano — son clave 3–2 e 2–3

- Ciclo: duas barras de 4/4; 32 subdivisões. A aplicação representa o ciclo como grade técnica 8/4 para manter os dois compassos no mesmo loop.
- 3–2: índices [0, 6, 12, 20, 24].
- 2–3: índices [4, 8, 16, 22, 28].
- Contexto: a clave é uma referência cíclica que afeta o fraseado de canto, baixo, piano e percussão. A direção 3–2/2–3 identifica a ordem dos lados do ciclo.
- Limite: os rótulos são convenções úteis de estudo e arranjo, mas a literatura registra debates sobre a aplicação dessas categorias em diferentes práticas. Não são duas batidas independentes nem mera inversão sem consequências de fraseado.

Fontes: Peter L. Manuel, “From Contradanza to Son: New Perspectives on the Prehistory of Cuban Popular Music”, Latin American Music Review, 2009, https://academicworks.cuny.edu/jj_pubs/315/; Machito and His Afro-Cubans: Selected Transcriptions, Gettysburg College, 2016, https://cupola.gettysburg.edu/cgi/viewcontent.cgi?article=1106&context=books; “Groove in Cuban Dance Music”, Open University repository, https://oro.open.ac.uk/61186/1/680519.pdf.

### 4. Partido-alto — estudo do ponto fixo

- Grade: 4/4, 16 subdivisões.
- Foco: dois ataques de registro mais agudo no terceiro beat (índices 8 e 10), seguidos por um ataque mais grave no quarto beat (índice 12).
- Contexto: partido-alto combina canto, improvisação de versos e acompanhamento. Nina Graeff descreve um ponto fixo no terceiro e quarto beats, com os dois primeiros ataques mais agudos e o terceiro mais grave.
- Limite: trata-se de uma redução analítica do ponto fixo descrito no estudo, não da transcrição integral da Figura 52 nem de um padrão universal do partido-alto. SHAKER e LOW TOM são substitutos sintéticos, não pandeiro.

Fonte principal: Nina Graeff, Os ritmos da roda: tradição e transformação no samba de roda, EDUFBA, 2015, especialmente pp. 132–133 e 140–142. PDF institucional: https://repositorio.ufba.br/ri/bitstream/ri/20351/1/Os-ritmos-da-roda_RI.pdf. A análise também remete ao Dossiê das Matrizes do Samba do IPHAN (2007).

### 5. Tīntāl — ciclo de 16 mātrā

- Ciclo: 16 mātrā, quatro vibhāg de quatro.
- Estrutura corporal: tālī nos ciclos/tempos 1, 5 e 13; khālī no 9; sam no início do ciclo.
- Sequência didática de bols: Dha Dhin Dhin Dha | Dha Dhin Dhin Dha | Na Tin Tin Na | Ta Dhin Dhin Dha.
- Grade técnica: 16/4, 64 subdivisões, apenas para representar o ciclo completo em um loop; não é uma afirmação de que tīntāl seja um compasso ocidental 16/4.
- Limite: LOW TOM, HIGH TOM e RIM são substitutos para visualizar a distribuição dos bols. Não reproduzem a técnica, o timbre nem as articulações de uma tabla real.

Fontes: Richard K. Wolf (ed.), Thought and Play in Musical Rhythm: Asian, African, and Euro-American Perspectives, Oxford University Press, 2019, DOI 10.1093/oso/9780190841485.001.0001; “Teaching Embodied Musickmaking: Pedagogical Perspectives from South Asian Music and Dance”, Society for Ethnomusicology / Music Educators Journal resource, https://symposium.music.org/index.php?id=7671&option=com_content&view=article.

## Comportamento no aplicativo

- src/rhythm-studies.js contém o catálogo imutável, citações, padrões e adaptador puro para o estado da sessão.
- A interface permite selecionar um estudo, ver a grade, ler o contexto e abrir as fontes.
- LOAD INTO DRUM KIT exige confirmação antes de substituir os padrões atuais das dez peças e ajustar a métrica da sessão.
- BPM, parâmetros/timbres das peças, nível, pan e pistas de síntese são preservados. Os padrões de bateria existentes são substituídos intencionalmente.
- O ciclo carregado usa o transporte e o relógio já existentes; não altera o scheduler, o lookahead, o swing ou o mecanismo de áudio.
- A grade e o catálogo são locais; as referências externas são abertas pelo navegador.

## Validação prevista

Testes verificam estrutura e unicidade do catálogo, citações, índices, fórmula intervalar de Agbadza, orientações da son clave, foco analítico do partido-alto, bols e estrutura do tīntāl, preservação de estado ao carregar e rejeição de IDs inválidos. A etapa só pode ser marcada como publicada após CI verde, inspeção do diff, build e confirmação do deploy. Testes auditivos e físicos de navegador/dispositivo continuam separados do CI.
