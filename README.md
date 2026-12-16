# INSECTARIUM

Sintetizador bioacústico experimental e sequenciador de 16 passos.

A aplicação roda no navegador. O pacote portátil para Windows/Linux é mantido em `INSECTARIUM_WINDOWS.zip`; a publicação web extrai esse pacote e o disponibiliza pelo GitHub Pages.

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

## Publicar pelo GitHub Pages

O workflow em `.github/workflows/pages.yml` extrai o ZIP, aplica as correções de áudio auditadas, valida a sintaxe JavaScript e publica o conteúdo estático.

Depois de integrar esta branch à `main`:

1. Abra **Settings → Pages** no repositório.
2. Em **Build and deployment → Source**, selecione **GitHub Actions**.
3. Aguarde o workflow **Publish INSECTARIUM** concluir.
4. O site ficará disponível em:

   https://dragoproducoes-web.github.io/insectarium/

A hospedagem é estática. O áudio, samples, padrões e gravações continuam sendo processados/armazenados localmente no navegador; não são enviados para o GitHub Pages.

## Armazenamento e exportação

A biblioteca é local ao navegador/dispositivo. Limpar os dados do site pode apagar padrões e takes. Exporte os WAVs importantes para uma pasta do computador ou do iPhone.

## Auditoria

Consulte [AUDITORIA.md](AUDITORIA.md) para os defeitos encontrados, correções e limites dos testes.
