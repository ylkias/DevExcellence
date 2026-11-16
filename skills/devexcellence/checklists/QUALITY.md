# Padrão de qualidade e integridade do código

A qualidade deve ser mantida ao longo de toda a evolução do projeto, não apenas verificada uma vez.

- [ ] Pedido, requisitos e critérios de aceite estão compreendidos.
- [ ] Padrões de arquitetura, organização, nomenclatura e estilo existentes foram identificados e respeitados.
- [ ] A alteração mantém ou melhora a qualidade do código; não introduz regressões deliberadas.
- [ ] Fluxos estão completos, sem branches, funções, estados ou transições inacabadas.
- [ ] Não há respostas falsas de sucesso, mocks apresentados como integração real ou placeholders esquecidos.
- [ ] Código morto, duplicação, complexidade desnecessária e dependências novas foram avaliados.
- [ ] Erros, limites, estados vazios, cancelamento e falhas externas são tratados conforme o contexto.
- [ ] Recursos e conexões são liberados corretamente em sucesso e falha.
- [ ] Interfaces preservam o design system, responsividade e acessibilidade existentes.
- [ ] Contratos de API, banco de dados, integrações e compatibilidade foram preservados ou atualizados conscientemente.
- [ ] Testes cobrem comportamentos importantes, cenários negativos e regressões relevantes.
- [ ] Segurança e autorização são consideradas nas alterações que afetam dados e operações protegidas.
- [ ] Documentação reflete mudanças de comportamento, configuração ou uso.
- [ ] Verificações relevantes foram executadas e seus resultados registrados com honestidade.
- [ ] Em toda tarefa, foram verificados endpoints temporários de teste/debug/dev/mock e sobras de Vibe Coding; os resíduos confirmados foram removidos do runtime.
- [ ] Não há chaves, tokens, senhas, credenciais de desenvolvimento, bypasses de autenticação ou configurações secretas hardcoded.
- [ ] Testes automatizados legítimos foram preservados; endpoints de teste não são publicados como rotas da aplicação.
- [ ] O diff final não contém alterações sem relação com a tarefa, arquivos temporários, artefatos de depuração ou segredos.
- [ ] Problemas de qualidade fora do escopo foram registrados sem espalhar o problema para código novo.
