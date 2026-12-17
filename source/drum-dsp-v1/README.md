# INSECTARIUM — DSP de bateria v1

Subprojeto de fonte da etapa 2.2A/B. Este recorte contém o motor DSP e suas dependências do modelo de presets/normalização, mais os testes e o exportador WAV. A aplicação completa Windows (incluindo a Tarefa 1 e a interface) está no pacote Windows entregue nesta etapa.

## Testes

```bash
npm test
npm run check
npm run render:drums
```

A síntese retorna Float32Array mono. O arquivo renderizado é estéreo duplicado, PCM 24-bit/44.1 kHz.

Esta etapa não liga as vozes ao sequenciador: editor, preview dentro do app, composição de kit, choke em execução e integração ao relógio de áudio são etapas 2.3/2.4.
