# INSECTARIUM — Etapa 2.8: Microphone Capture → Granular

## Objetivo

Capturar fontes acústicas reais diretamente do microfone e transformá-las em material granular sem obrigar o usuário a gravar o master, exportar um arquivo e importá-lo novamente.

## Fluxo de uso

1. Abrir a aba **GRANULAR / FIELD AUDIO**.
2. Pressionar **RECORD MIC** e autorizar o microfone no navegador.
3. Capturar o som ambiente, instrumento, objeto ou voz. O transporte do sequenciador pode continuar rodando; a captura não o inicia nem interrompe.
4. Pressionar **STOP & REVIEW**.
5. Confirmar uma ação:
   - **SAVE + USE AS GRANULAR SOURCE**: salva o take na biblioteca e o carrega na pista selecionada, mudando o motor para GRANULAR.
   - **SAVE TAKE ONLY**: salva na biblioteca sem alterar a pista.
   - **DISCARD TAKE**: descarta o áudio ainda não persistido.
6. Takes salvos também oferecem **LOAD GRANULAR** na biblioteca.

## Arquitetura de áudio

- getUserMedia solicita somente áudio e a taxa de amostragem do contexto.
- Desativa echo cancellation, noise suppression e auto gain control para evitar processamento automático que descaracterize gravações de campo.
- AudioWorklet recebe a entrada e envia blocos PCM de 4096 frames para a thread principal. O nó gera saída silenciosa e não monitora o microfone.
- ScriptProcessor é fallback para contextos sem AudioWorklet.
- O fluxo não passa por channel strips, limiter, master gain nem recorder do master.
- O bloco final é descarregado antes de encerrar a captura; tracks do MediaStream são sempre paradas.
- Take estéreo WAV PCM 24-bit; limite de 180 segundos para proteger memória, especialmente em dispositivos móveis.

## Privacidade e compatibilidade

A captura só ocorre após ação explícita do usuário e concessão de permissão do navegador. Exige HTTPS ou localhost. Os dados permanecem no dispositivo; não há upload. Se o navegador negar a permissão, não encontrar um dispositivo ou informar que ele está ocupado, a interface apresenta uma mensagem específica.

## Verificação

GitHub Actions run 78: 5 testes Python de preparação Pages aprovados, suíte Node 187/187 aprovada, npm run check aprovado e artifact criado. O job de deploy foi ignorado no PR. A captura real de microfone, revisão auditiva e teste físico em Windows e Safari iOS continuam pendentes; portanto, CI verde não equivale a validação de hardware.