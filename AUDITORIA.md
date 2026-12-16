# Auditoria do INSECTARIUM

Auditoria realizada em 16/12/2026 sobre o arquivo ZIP anexado pelo usuário.

## Resultado local

- Estrutura do pacote: conferida (interface, CSS, motores de áudio, núcleo, armazenamento, AudioWorklet, servidor e inicializadores).
- Servidor Python local: iniciado; resposta HTTP 200 em `/index.html`.
- Sintaxe: `node --check` aprovado nos cinco módulos JavaScript.
- Testes funcionais de núcleo/armazenamento/áudio: 8/8 aprovados.
- Limitação: o navegador automatizado desta sessão foi bloqueado pelo ambiente (`ERR_BLOCKED_BY_ADMINISTRATOR`). Não foi possível concluir um teste visual/interativo completo em navegador.

## Defeitos corrigidos na versão de validação

1. O filtro passa-baixas era instanciado, mas o sinal não passava por ele. O caminho agora é `output → filter → envelope`.
2. A renderização granular usava 44,1 kHz fixos, mesmo em amostras importadas com outra taxa. Agora usa a taxa real do `AudioBuffer`.
3. O campo de duração da ambiência anunciava 120 segundos, mas o código limitava a 60. A interface agora anuncia o mesmo limite do código.

## Publicação web no GitHub

O ZIP atualmente armazenado no repositório é o original enviado pelo usuário. O workflow `.github/workflows/pages.yml` extrai esse ZIP e aplica as três correções acima antes de publicar o site estático. O script de preparação possui testes próprios e valida o caminho de extração e os marcadores de correção.

O pacote Windows corrigido gerado nesta auditoria é entregue separadamente no chat. A cópia do ZIP dentro do repositório ainda não foi substituída por esse arquivo.
