# INSECTARIUM

Sintetizador bioacústico experimental e sequenciador de 16 passos.

**Abrir o instrumento:** https://dragoproducoes-web.github.io/insectarium/

A página inicial carrega a aplicação diretamente do pacote `INSECTARIUM_WINDOWS.zip`. O áudio, samples, padrões e gravações são processados e guardados no navegador/dispositivo.

## Recursos

- Sequenciador de 8 pistas × 16 passos.
- Sete motores de síntese: PULSE, TONE, NOISE, FM, ADD, SUB e GRANULAR.
- Controles de frequência, envelope, pan, volume, filtro, ressonância, parciais e modulação FM.
- Importação de áudio para síntese granular e renderização de ambiências.
- Gravação de takes, biblioteca local, salvar/carregar padrões JSON e exportação WAV estéreo PCM 24-bit.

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

O site usa a publicação da branch `main`, pasta `/(root)`. Em **Settings → Pages → Build and deployment**, deixe **Deploy from a branch**, branch `main`, pasta `/(root)`.

O arquivo `index.html` na raiz carrega a interface e os módulos de áudio do ZIP existente. Não é necessário descompactar manualmente os fontes no repositório.

## Armazenamento e exportação

A biblioteca é local ao navegador/dispositivo. Limpar os dados do site pode apagar padrões, samples e takes. Exporte os WAVs importantes para uma pasta do computador ou do iPhone.

## Auditoria

Consulte [AUDITORIA.md](AUDITORIA.md) para os defeitos encontrados, correções e limites dos testes.
