# Auditoria do INSECTARIUM

Auditoria realizada em 16/12/2026 sobre o pacote Windows anexado pelo usuário e sobre a publicação em GitHub Pages.

## Verificação do pacote e do aplicativo

- Estrutura do pacote conferida: interface, CSS, cinco módulos JavaScript, AudioWorklet, armazenamento, servidor e inicializadores.
- Testes do aplicativo: **8/8 aprovados**.
- `npm run check`: aprovado nos cinco módulos JavaScript.
- Servidor local Python: resposta HTTP 200 em `/index.html`.
- Correções verificadas: conexão do filtro no caminho de áudio; preservação da taxa de amostragem do áudio granular; limite da interface de ambiência alinhado a 60 segundos.

## Verificação da publicação

- GitHub Actions: build e deploy concluídos com sucesso.
- URL pública: https://dragoproducoes-web.github.io/insectarium/
- Verificação em navegador remoto: página exibiu a matriz de passos; stylesheet carregou com 133 regras CSS; módulo `src/app.js` carregou e executou sem erro; controles de transporte, oito pistas e editor de voz foram identificados.
- O teste de navegação não iniciou reprodução de áudio. A audição real ainda deve ser conferida pelo usuário no próprio dispositivo.

## Publicação

O workflow `.github/workflows/pages.yml` prepara os arquivos do pacote e os publica pelo GitHub Pages. O ZIP do repositório permanece como arquivo-fonte da distribuição; as correções são aplicadas no processo de build.
