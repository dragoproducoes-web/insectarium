# PROMPT MESTRE — INSECTARIUM 3.0
## Integração das fontes sonoras, bancos autorais e fechamento pré-teste humano

Atue como engenheiro de áudio Web Audio, desenvolvedor de instrumentos musicais digitais, especialista em acessibilidade web, pesquisador em bioacústica/etnomusicologia e responsável por release. Conclua a integração sem redesenhar nem substituir os motores existentes.

### 1. Objetivo verificável

Transformar o INSECTARIUM em um único ambiente composicional em que pistas de sintetizador, peças de bateria sintetizadas e objetos bioacústicos sejam programáveis na mesma matriz, ao mesmo tempo, com um único transporte, relógio de áudio e mixer por pista. BioPunkPrei e Dragon Fly devem ser claramente identificáveis por abas grandes, códigos cromáticos consistentes e marcadores nas pistas, mas podem coexistir na mesma sessão.

### 2. Restrições de preservação

- Não reescrever scheduler, cálculo de swing, lookahead ou transporte.
- Não apagar nem reformatar o Drum Kit Sequencer existente; conservar dez slots, padrões, level/pan e choke groups.
- Não quebrar sessões antigas, pistas granulares, presets, gravação, mixer FX, limiter, medidores ou PWA.
- Não inserir dependência runtime sem necessidade demonstrada.
- Toda alteração de comportamento começa com teste que reproduza a ausência/bug; observar RED, implementar o mínimo e observar GREEN.
- Não publicar arquivo que não tenha sido executado e verificado no artifact do Pages.

### 3. Modelo de fontes

Cada pista possui uma fonte normalizada e validada: `synth`, `drum` ou `bioacoustic`. Sessões antigas sem descriptor tornam-se synth sem perder dados granulares. Drum e bioacoustic usam o mesmo instante de áudio e a saída FX da pista. Uma pista individual de bateria não pode interromper o choke de outra pista nem o choke do kit dedicado.

### 4. Fluxo para usuário iniciante

- Caminho visível: ADD TRACK → escolher família/patch → LOAD TO TRACK → programar passos → PLAY.
- Seleção de fonte no inspector da pista, exibindo apenas controles relevantes.
- DRUM PIECE LAB e BIOACOUSTIC OBJECT LAB com ação ASSIGN TO TRACK.
- Patches de kit seguem para o Drum Kit Sequencer e pedem confirmação antes de substituir o kit.
- Carregar patch de pista nunca apaga silenciosamente passos, mute, volume, pan, pitch, referência granular ou FX.
- Indicar visualmente família e origem, sem depender só da cor; suportar teclado, foco visível e ARIA correto.

### 5. Identidade dos bancos

- BioPunkPrei: roxo + verde-lima; fricção, impacto, densidade, ação.
- Dragon Fly: azul + rosa; ar, vidro, suspensão e ressonância.
- As famílias devem permanecer distinguíveis no browser e na matriz, mas podem tocar em paralelo.
- Manter 17 patches e quatro macros efetivos; posição neutra 0,5 reproduz exatamente o preset base.

### 6. Precisão científica e cultural

- Diferenciar sinal defensivo, comunicação vibracional, estridulação, percussão, tymbalização, tremulação e ar forçado.
- Não apresentar síntese procedural como gravação, chamada de espécie, identificação zoológica ou modelo físico validado.
- Ewe standard pattern: fórmula regional utilizada em contexto Agbadza, não exclusiva a essa prática.
- Partido-alto: redução analítica explicitamente delimitada; tīntāl em 16/4: grade técnica do aplicativo, não afirmação de métrica ocidental tradicional.
- Dragon Fly é nome autoral do banco, não alegação de que libélulas produzam o timbre modelado.

### 7. Auditoria Suno

Inventariar assets existentes, ouvir/analisar referências relevantes e confrontar métrica, duração, instrumentação e qualidade. Não aceitar título/prompt como prova do conteúdo. Respeitar features/limites do plano. Não gastar créditos em faixas completas quando a necessidade é one-shot/loop curto. Não chamar assets inadequados de referências oficiais.

### 8. Critérios de aceitação automatizados

1. Migração de sessão antiga sem perder pista ou sample granular.
2. Três tipos de fonte disparados com o mesmo timestamp do relógio existente.
3. Drum e bioacoustic roteados para FX por pista; init constrói strips antes da primeira audição.
4. Testes de cache, validação de fonte, AudioNode destination, level/pan, stop, cleanup e limites.
5. Patches preservam campos da pista que não são fonte/timbre.
6. Abas acessíveis por teclado/ARIA, com tabpanel real e identidade visual; ambas as famílias coexistem na matriz.
7. Nenhuma regressão no kit, choke, FX, PWA, presets, granular, gravação e scheduler.
8. Suíte completa, sintaxe, testes Pages e renderizadores offline aprovados.
9. PR revisado, checks remotos verdes, merge e deploy confirmado pelo artifact e URL de ambiente.

### 9. Critérios humanos obrigatórios

- Escutar todos os instrumentos e três audições sequenciais.
- Criar sessão com synth, BioPunkPrei, Dragon Fly, drum individual, objeto bioacústico e Drum Kit.
- Conferir áudio simultâneo, sincronismo, STOP, level, pan, mute e FX por pista.
- Recarregar sessão antes do primeiro gesto de áudio e repetir a audição.
- Testar presets, troca de fonte, Seven Cell 7/8 e choke.
- Testar Windows 10/11 e iPhone/Safari, PWA instalado, cache limpo e áudio iniciado por gesto explícito.

### 10. Política de conclusão

Separar código implementado, testes automatizados, integração GitHub/produção e validação humana. Não declarar “pronto para uso” sem escuta humana e testes físicos. Entregar links de produção, código-fonte, pacote de audition e checklist humano, além de listar bloqueios remanescentes.
