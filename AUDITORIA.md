# Auditoria do pacote INSECTARIUM

O pacote foi extraído e validado localmente em 16/12/2026. Testes automatizados: 8/8 aprovados. `npm run check` aprovado. A execução do servidor Python local respondeu HTTP 200. O teste de navegador automatizado ficou bloqueado pelo ambiente (`ERR_BLOCKED_BY_ADMINISTRATOR`), portanto não há certificação de teste visual/interativo nessa sessão.

Correções incluídas: conexão correta do filtro passa-baixas no caminho de áudio; preservação da taxa de amostragem do áudio importado no renderizador granular; limite de duração de ambiência da interface alinhado ao limite do código. Foram adicionados testes de regressão, README e package.json.
