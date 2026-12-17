# INSECTARIUM — fábrica de objetos percussivos (DSP v1)

Os nomes identificam comportamento tímbrico, não origem acústica. Todos os objetos são síntese digital determinística, mono na saída DSP; a demonstração WAV é convertida para estéreo duplicado em PCM 24-bit/44.1 kHz.

| Voz | Presets |
|---|---|
| Kick | Sub Bloom — subgrave arredondado; Neon Tight — corpo curto e ataque definido; Cracked Steel — transiente áspero e saturação maior |
| Snare | Dry Cell — seco e ressonância contida; Copper Room — mistura modal/ruído; Static Crush — massa ruidosa brilhante e snap agressivo |
| Closed hi-hat | Carbon Closed — escuro e curto; Glass Closed — brilhante e metálico; Grain Closed — massa mais granulada e ataque suave |
| Open hi-hat | Cobalt Open — cauda longa e hiss amplo; Mist Open — cauda suave; Orbit Open — parciais inarmônicos brilhantes |
| Low tom | Orbit — corpo grave e pitch drop |
| High tom | Orbit — corpo agudo e compacto |
| Clap | Polyburst — cinco rajadas curtas |
| Rim | Glass Edge — ataque seco e parciais agudos |
| Shaker | Swarm — microeventos com jitter determinístico |
| Metal percussion | Bell Lattice — ressonâncias inarmônicas com batimentos lentos |

## Controles

Comuns: `pitch`, `decay`, `transient`, `noise`, `noiseColor`, `body`, `tone`, `saturation`, `velocityResponse`.

Específicos: `pitchSweep`, `sweepTime`, `modalMix`, `snap`, `metallicity`, `burstCount`, `burstSpacing`, `chokeGroup`.

`normalizeDrumParameters` retorna todos os valores normalizados da voz. Parâmetros fora do domínio são recusados quando não numéricos ou não finitos; números finitos fora do range são limitados. `chokeGroup` é atualmente metadado para o choke futuro de hi-hat.

## Reprodutibilidade

Cada render recebe `seed`; mesma voz + parâmetros + sample rate + velocidade + seed produz a mesma sequência de amostras. `npm run render:drums` exporta 18 takes individuais, um arquivo de audição em sequência e `manifest.json` com duração, pico, RMS e zero-crossings/s.
