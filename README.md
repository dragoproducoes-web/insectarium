# INSECTARIUM

Sintetizador bioacústico experimental e sequenciador de 16 passos.

**Abrir o instrumento:** https://dragoproducoes-web.github.io/insectarium/

## Recursos

- Sequenciador de 8 pistas × 16 passos.
- Sete motores: PULSE, TONE, NOISE, FM, ADD, SUB e GRANULAR.
- Controles de frequência, envelope, pan, volume, filtro, ressonância, parciais e modulação FM.
- Importação de áudio para síntese granular e renderização de ambiências.
- Gravação de takes, biblioteca local, padrões JSON e exportação WAV estéreo PCM 24-bit.
- Valores padrão audíveis e migração automática de padrões antigos.

## Windows 10/11

1. Baixe o pacote INSECTARIUM_WINDOWS_CORRIGIDO.zip distribuído junto à auditoria.
2. Extraia o arquivo.
3. Abra a pasta INSECTARIUM_WINDOWS.
4. Execute ABRIR_INSECTARIUM_WINDOWS.bat.
5. Mantenha a janela do terminal aberta enquanto usa o instrumento.

Requer Python 3 instalado. Não exige pip nem bibliotecas Python adicionais.

## Linux

Na pasta extraída, execute:

    bash ABRIR_INSECTARIUM_LINUX.sh

## GitHub Pages

A publicação está em:

https://dragoproducoes-web.github.io/insectarium/

O workflow .github/workflows/pages.yml extrai o ZIP, aplica os reparos compatíveis, valida a sintaxe e publica o conteúdo no Pages. O carregador também trata corretamente a importação dos módulos criados a partir do ZIP.

## Armazenamento

A biblioteca fica no armazenamento local do navegador/dispositivo. Limpar os dados do site pode apagar padrões, samples e takes. Exporte os WAVs importantes para uma pasta do computador ou do iPhone.

## Auditoria

Consulte AUDITORIA.md para os defeitos encontrados, correções e resultados dos testes.
