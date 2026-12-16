# INSECTARIUM

Instrumento musical experimental e ambiente de sound design inspirado em padrões rítmicos e sonoros de insetos.

## Estado desta publicação

Este repositório está sendo preparado para receber a versão portátil do projeto. A distribuição executável para Linux está no pacote `INSECTARIUM_LINUX_PORTATIL.zip`, e a versão web/PWA foi preparada para iPhone.

## Versões

- **Linux portátil:** aplicação web local, servida por Python 3 (biblioteca padrão), sem instalação de dependências, `pip`, `venv` ou `sudo`.
- **iPhone/PWA:** versão web instalável na tela inicial, servida por HTTPS. As gravações ficam no armazenamento local do navegador; exportação WAV pelo compartilhamento/Arquivos.

## Recursos principais

- Sequenciador de 16 passos.
- Geradores e síntese de sons inspirados em insetos.
- Controles de timbre e componentes harmônicos.
- Gravação e biblioteca local de takes.
- Exportação de áudio WAV.

## Execução Linux

Após extrair a pasta da distribuição portátil, execute:

```bash
bash ABRIR_INSECTARIUM_LINUX.sh
```

O servidor local abre a aplicação em `http://127.0.0.1:8765/index.html`. Mantenha o terminal aberto enquanto usa o instrumento; `Ctrl+C` encerra o servidor.

## Observação

Esta publicação inicial documenta o projeto. Os arquivos-fonte e ativos da distribuição devem ser adicionados em seguida para que o repositório seja uma cópia completa e reproduzível do pacote.
