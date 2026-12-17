# INSECTARIUM — Mixer FX / Etapa 2.7

**Estado em 17/12/2026:** código integrado ao branch `main`. A execução 67 do workflow publicou um pacote Pages legado que não continha a árvore completa 2.7. O workflow foi corrigido no commit `f4cefb979093d4e254b2e41eef8384f289911431` para copiar o source tree atual, exigir os módulos do mixer/limiter e executar `npm test` + `npm run check` sobre a pasta de publicação. A execução 71 concluiu `build` e `deploy` com sucesso. O job de build executou `npm test` (183 aprovados, zero falhas) e `npm run check`; o artifact contém os módulos de mixer, limiter e peak meter. A publicação integral está confirmada. Teste auditivo humano e teste físico Windows/iPhone continuam pendentes.

## O que aparece no aplicativo

O painel **CHANNEL STRIPS** permite escolher uma pista, `DRUM BUS` ou `MASTER`. Cada canal mantém seus próprios parâmetros e bypass:

- **Equalizer:** high-pass, low shelf, três bandas paramétricas, high shelf e low-pass. Frequências usam escala logarítmica; ganhos em dB e Q limitado.
- **Compressor:** threshold, ratio, attack, release, knee e makeup. O painel mostra gain reduction fornecido pelo `DynamicsCompressorNode`.
- **Reverb:** convolução estéreo com impulso procedural determinístico, decay até 6 s, pre-delay, damping e wet return level.
- **Delay:** tempo livre ou sincronizado ao BPM (1/2, 1/4, 1/8, 1/16, pontuadas e tercinas), feedback limitado a 0.95, tone e wet return level.
- **Limiter:** master-only. Usa AudioWorklet linked-stereo com look-ahead de 1–20 ms quando disponível. Se o módulo não carregar, usa `DynamicsCompressorNode` como compressor de segurança; o fallback não é um brickwall limiter.
- **Peak meter:** leitura estéreo sample-peak e RMS em dBFS, peak hold e indicação de overload. Não é medidor true-peak nem loudness LUFS.

## Fluxo de sinal

```text
Synth track ──> EQ ──> Compressor ──┬──> Dry ───────────────┐
                                    ├──> Reverb send/return ┤
                                    └──> Delay send/return ─┤
                                                           v
Drum voices ──> Drum Bus Strip ───────────────────────> Master Strip
                                                           |
                                      Master EQ/Compressor/Reverb/Delay
                                                           |
                                      Master Gain ──> Limiter bypass/active
                                                           |
                                      Output Bus ──> Meter + Recorder + Output
```

Reverb e delay são retornos paralelos; o sinal seco não é substituído. Wet mix em zero mantém o dry path. A cadeia usa `AudioParam` com suavização e não altera o scheduler nem os algoritmos dos sintetizadores.

## Persistência

A sessão agora usa schema v4. Cada pista contém `fx`; a sessão também contém `drumFx` e `masterFx`. Sessões v1–v3 são migradas para strips flat/bypass. Os presets antigos continuam importáveis. Duplicar uma pista clona os parâmetros FX sem compartilhar estado.

## Fundamentos e escolhas de engenharia

- **EQ:** biquads com base no *Audio EQ Cookbook* de Robert Bristow-Johnson. Controles de frequência logarítmicos refletem a percepção e tornam útil a resolução dos graves.
- **Compressor:** a literatura AES descreve compressor como sistema não linear com memória e mostra que detector, knee, attack e release mudam o comportamento percebido. O Insectarium expõe esses parâmetros via `DynamicsCompressorNode` nativo do Web Audio; não afirma implementar o algoritmo feed-forward analisado por Giannoulis et al.
- **Reverb:** `ConvolverNode` com IR procedural reproduzível. A literatura distingue convolução de sala e reverberadores perceptuais/FDN; a escolha aqui prioriza uma implementação simples, offline-independent e reproduzível para browser/mobile, não uma simulação física de sala.
- **Delay:** `DelayNode` em ciclo com ganho de feedback limitado. O ciclo contém explicitamente o delay, como exigido pela especificação Web Audio.
- **Limiter:** detector linked-stereo, look-ahead e hold para que o ganho calculado alcance o sample atrasado. O fallback é identificado sem prometer teto absoluto.
- **Medição:** sample-peak é distinto de true-peak. A estimativa true-peak requer reconstrução/interpolação por oversampling segundo ITU-R BS.1770; por isso a UI declara claramente o que mede.

## Bibliografia e documentação técnica selecionada

1. Bristow-Johnson, R. *Cookbook formulae for audio equalizer biquad filter coefficients*. <https://webaudio.github.io/Audio-EQ-Cookbook/audio-eq-cookbook.html>
2. Giannoulis, D.; Massberg, M.; Reiss, J. D. (2012). “Digital Dynamic Range Compressor Design—A Tutorial and Analysis.” *Journal of the Audio Engineering Society*, 60(6), 399–408. <https://aes.org/publications/elibrary/elibrary-page/?id=16354>
3. Coggin, J.; Pirkle, W. (2016). “Automatic Design of Feedback Delay Network Reverb Parameters for Impulse Response Matching.” AES Convention 141, Paper 9666. <https://aes.org/publications/elibrary/elibrary-page/?id=18470>
4. Moffat, D.; Sandler, M. (2019). “An Automated Approach to the Application of Reverberation.” AES Convention 147, Paper 10264. <https://aes.org/publications/elibrary/elibrary-page/?id=20637>
5. Acuna, V. M. S. (2015). “Method to Evaluate the Ballistics of Audio Meters.” *JAES*, 63(7/8), 583–589. DOI: <https://doi.org/10.17743/jaes.2015.0060>
6. Audio Engineering Society. *AES-R7-2018: Considerations for accurate peak metering of digital audio signals*. <https://www.aes.org/publications/standards/preview.cfm?ID=54>
7. ITU-R. *Recommendation BS.1770-5 (11/2023): Algorithms to measure audio programme loudness and true-peak audio level*. <https://www.itu.int/rec/R-REC-BS.1770-5-202311-I>
8. W3C. *Web Audio API 1.1*. <https://webaudio.github.io/web-audio-api/>
9. MDN. *AudioWorklet*, *ConvolverNode* e *DelayNode*. <https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Using_AudioWorklet> · <https://developer.mozilla.org/en-US/docs/Web/API/ConvolverNode> · <https://developer.mozilla.org/en-US/docs/Web/API/DelayNode>
10. AES Loudness Project. *True peaks* e *Loudness basics*. <https://aes.org/resources/audio-topics/loudness-project/learn-more/> · <https://aes.org/resources/audio-topics/loudness-project/loudness-basics/>

## Limites conhecidos

- É um channel strip implementado em Web Audio, inspirado no fluxo de trabalho de DAWs como Logic Pro X; não é um Audio Unit nativo nem carrega plugins AU.
- Compressor usa o processador nativo do navegador; parâmetros e medição de redução são expostos, mas a topologia interna não é customizada.
- Reverb é uma IR procedural determinística, não biblioteca de respostas acústicas reais.
- Peak meter é sample-peak/RMS; não calcula dBTP nem LUFS.
- Sem sidechain externo, automação de parâmetros, medidor de loudness integrado, browser de IR ou plugin hosting.
- Testes físicos Windows/iPhone e validação auditiva em hardware ainda são necessários.
