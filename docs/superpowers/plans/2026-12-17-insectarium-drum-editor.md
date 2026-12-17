# Plano — INSECTARIUM Etapa 2.3

1. Criar testes RED para modelo de edição: famílias, seleção de fábrica/local, alteração normalizada, snapshots A/B, reset e conversão para preset versionado.
2. Implementar `src/drum-editor.js` com estado puro e funções pequenas; executar testes GREEN.
3. Criar testes RED para preview Web Audio: render determinístico, criação isolada do contexto, source lifecycle, stop/cancelamento e erro de contexto.
4. Implementar controlador de preview injetável e testar GREEN.
5. Integrar painel de browser/editor em `index.html`, `styles.css`, `src/app.js`; renderizar todos os ranges por voz e ligar Save/Apply/Duplicate/Import/Export ao store existente.
6. Testar eventos e garantir que preview/edição não chamem mutações da sessão nem `audio` principal; executar suíte completa e syntax check.
7. Atualizar README, AUDITORIA, CHANGELOG e roadmap; empacotar Windows e verificar o ZIP extraído.
8. Fazer revisão final independente do próprio diff, registrar limitações (sem teste físico de dispositivo) e atualizar Issue #3 sem fechar se faltar critério.
