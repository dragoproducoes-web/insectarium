# INSECTARIUM

Sintetizador bioacústico experimental e sequenciador de 16 passos.

**Abrir o instrumento:** https://dragoproducoes-web.github.io/insectarium/

O GitHub Actions publica o conteúdo do pacote no GitHub Pages a cada atualização da branch `main`. A interface publicada apresenta o sequenciador de 8 pistas × 16 passos, controles de síntese, gravação e biblioteca local.

## Recursos

- Sete motores de síntese: PULSE, TONE, NOISE, FM, ADD, SUB e GRANULAR.
- Controles de frequência, envelope, pan, volume, filtro, ressonância, parciais e modulação FM.
- Importação de áudio para síntese granular e renderização de ambiências.
- Gravação de takes, biblioteca local, padrões JSON e exportação WAV estéreo PCM 24-bit.

## Windows 10/11

1. Baixe `INSECTARIUM_WINDOWS.zip`.
2. Extraia o arquivo.
3. Abra a pasta `INSECTARIUM_WINDOWS`.
4. Execute `ABRIR_INSECTARIUM_WINDOWS.bat`.
5. Mantenha a janela do terminal aberta enquanto usa o instrumento.

Requer Python 3 instalado. Não exige pip nem bibliotecas Python adicionais.

## Linux

Na pasta extraída, execute:

```bash
bash ABRIR_INSECTARIUM_LINUX.sh
```

## GitHub Pages

O workflow `.github/workflows/pages.yml` extrai o ZIP, aplica as correções auditadas, valida o JavaScript e publica o site. Em **Settings → Pages → Build and deployment → Source**, a opção deve ser **GitHub Actions**.

## Armazenamento e exportação

A biblioteca é local ao navegador/dispositivo. Limpar os dados do site pode apagar padrões, samples e takes. Exporte os WAVs importantes para uma pasta do computador ou do iPhone.

## Auditoria

Consulte [AUDITORIA.md](AUDITORIA.md) para os defeitos encontrados, correções e verificações.
