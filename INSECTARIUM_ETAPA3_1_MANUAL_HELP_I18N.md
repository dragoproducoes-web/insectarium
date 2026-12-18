# INSECTARIUM 3.1 — Manual, ajuda contextual e idiomas

**Escopo:** camada de orientação sobre a versão 3.0. Nenhum motor de áudio, sequenciador, preset, sessão ou estrutura musical foi alterado.

## Manual visual

O arquivo `manual.html` é o manual interativo e imprimível do aplicativo. Explica, sem pressupor conhecimento musical ou de síntese, o que é um sintetizador, como o som percorre a cadeia de sinal, como ler a matriz de passos, o que significam tempo/compasso/swing, os três tipos de fonte, como modelar timbre, como usar áudio granular e microfone, e como começar a misturar os sons. Diagramas SVG mostram a cadeia de sinal, a grade do sequenciador, o envelope e o fluxo do mixer.

O PDF A4 correspondente é gerado a partir do HTML e distribuído como arquivo de manual para leitura offline e impressão.

## Ajuda rápida estilo Logic

- O botão `? AJUDA RÁPIDA` ativa/desativa o modo de consulta.
- Com o modo ativo, apontar, focar ou tocar em um botão/controle atualiza o painel com o que aquele elemento faz.
- O controle consultado **não executa sua ação** enquanto o modo estiver ativo.
- `Esc` ou o botão `?` encerra a consulta. `Tab` permanece disponível para navegar por teclado.
- Os controles do próprio modo de ajuda, o seletor de idioma e o link do manual ficam fora da captura para permitir saída e navegação.
- Elementos criados dinamicamente (por exemplo, parâmetros do mixer) recebem explicação genérica útil baseada no rótulo e tipo; os controles principais têm descrições específicas.

## Idiomas

A interface oferece Português, English, Español, 中文 (chinês simplificado), 日本語, Français e Italiano. A primeira abertura tenta usar o idioma configurado no navegador quando suportado; caso contrário, começa em Português. A preferência escolhida é guardada localmente em `localStorage` na chave `insectarium-language`. Não há chamadas a serviços de tradução nem transmissão da preferência.

O idioma selecionado atualiza rótulos marcados da interface, títulos, placeholders, nomes acessíveis e descrições da ajuda. Chaves ainda não traduzidas retornam ao Português. A linguagem técnica das unidades (Hz, ms, dBFS, BPM), nomes dos bancos, identificadores musicais e nomenclatura de patches é preservada quando necessário.

O manual de iniciação entregue nesta etapa está em Português; a interface e a ajuda contextual estão disponíveis nos sete idiomas.

## Compatibilidade e preservação

- Preferência de idioma é separada da sessão musical.
- Não altera o schema de sessão, os dados do usuário, BPM, métrica, swing, passos, fontes, FX ou gravações.
- O modo de ajuda intercepta pointer/click e teclas de edição apenas enquanto está ativo.
- O Service Worker usa cache `insectarium-iphone-v11` e pré-carrega `i18n.js`, `quick-help.js` e `manual.html` para uso offline.

## Verificação

- Node test suite: 234 testes, 0 falhas.
- `npm run check`: aprovado.
- Python Pages preparation tests: 5/5 aprovados.
- Manual PDF: 7 páginas A4; páginas renderizadas e inspecionadas visualmente.

**Limite declarado:** o smoke test headless do Chromium não foi concluído neste ambiente, por falha de inicialização de DBus/renderer. O teste final de uso real deve ser feito no navegador e nos dispositivos do usuário, principalmente no iPhone/Safari e Windows.
