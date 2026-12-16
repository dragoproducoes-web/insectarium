# Auditoria do INSECTARIUM

Auditoria e correção realizadas em 16/12/2026 sobre o pacote Windows e a publicação em GitHub Pages.

## Defeitos encontrados e corrigidos

1. **Vozes silenciosas:** parâmetros ausentes eram reduzidos aos valores mínimos dos sliders. Isso colocava a velocidade em zero, o pan em -1 e outros controles nos limites errados. Agora os parâmetros ausentes recebem os padrões audíveis.
2. **Padrões antigos:** sessões versão 1 são migradas automaticamente para versão 2 e têm os antigos valores mínimos incorretos substituídos pelos padrões, preservando ajustes de pista explicitamente definidos.
3. **Importação de módulos no Pages:** o carregador criava módulos em URLs blob, mas o módulo de áudio ainda importava o núcleo por caminho relativo. O carregador agora reescreve essa importação para o URL blob correto.
4. **Filtro:** o sinal passa pelo filtro passa-baixas comum antes do envelope.
5. **Renderização granular:** preserva a taxa de amostragem real do áudio importado.
6. **Duração da ambiência:** interface e motor usam o mesmo limite de 60 segundos.

## Verificações

- Testes do aplicativo: **11/11 aprovados**.
- npm run check: aprovado nos cinco módulos JavaScript.
- Testes da preparação de Pages: build aprovado no GitHub Actions.
- GitHub Actions: build e deploy concluídos com sucesso.
- Navegador remoto: os oito nomes de pista foram gerados; velocidade padrão exibida em 0,72; sem erros JavaScript.
- Teste de interação: o botão PLAY mudou o estado para SEQUENCER PLAYING e o indicador de passo avançou.

## Limites

O teste remoto confirmou a criação do AudioContext indiretamente pelo início da reprodução e avanço dos passos, mas não realizou gravação física da saída de áudio em alto-falantes ou no aparelho do usuário. A audição final deve ser conferida no dispositivo de destino.

## Publicação

https://dragoproducoes-web.github.io/insectarium/

O workflow .github/workflows/pages.yml extrai o ZIP e aplica as correções compatíveis durante o build. A página inicial também corrige o carregamento de módulos no modo de publicação pela raiz da branch.
