# INSECTARIUM — fábrica de objetos percussivos (DSP v1)

Os nomes identificam comportamento tímbrico, não origem acústica. Todos os objetos são síntese digital determinística, mono na saída DSP; WAV de audition é estéreo duplicado PCM 24-bit/44.1 kHz.

| Voz | Presets |
|---|---|
| Kick | Sub Bloom — subgrave arredondado; Neon Tight — corpo curto/ataque definido; Cracked Steel — transiente áspero/saturação maior |
| Snare | Dry Cell — seco/ressonância contida; Copper Room — mistura modal/ruído; Static Crush — ruído brilhante/snap agressivo |
| Closed hi-hat | Carbon Closed — escuro/curto; Glass Closed — brilhante/metálico; Grain Closed — granuloso/ataque suave |
| Open hi-hat | Cobalt Open — cauda longa/hiss amplo; Mist Open — cauda suave; Orbit Open — parciais inarmônicos brilhantes |
| Low tom | Orbit — corpo grave/pitch drop |
| High tom | Orbit — corpo agudo/compacto |
| Clap | Polyburst — cinco rajadas curtas |
| Rim | Glass Edge — ataque seco/parciais agudos |
| Shaker | Swarm — microeventos com jitter determinístico |
| Metal percussion | Bell Lattice — ressonâncias inarmônicas e batimentos lentos |

## Controles

Comuns: pitch, decay, transient, noise, noiseColor, body, tone, saturation, velocityResponse. Específicos: pitchSweep, sweepTime, modalMix, snap, metallicity, burstCount, burstSpacing e chokeGroup.

normalizeDrumParameters retorna valores normalizados por voz. Números finitos fora do range são limitados; valores não numéricos e não finitos são recusados. chokeGroup é metadado para o choke futuro de hi-hat.

## Reprodutibilidade

A mesma voz + parâmetros + sample rate + velocity + seed geram amostras idênticas. npm run render:drums exporta 18 takes, uma audição sequencial e manifest com duração, pico, RMS e zero-crossings/s.
