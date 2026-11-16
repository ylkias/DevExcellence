# Database checklist

- [ ] Entities, relationships, cardinality, and constraints are correct.
- [ ] Column types, nullability, defaults, and uniqueness are appropriate.
- [ ] Field sizes and maximum lengths are justified by business rules, not arbitrary defaults.
- [ ] API/application validation limits match database constraints.
- [ ] Numeric precision and scale are explicit; exact monetary values avoid floating-point storage.
- [ ] Identifiers such as tax IDs and phone numbers use suitable string types when arithmetic is not intended.
- [ ] Unicode, character-versus-byte length, normalization, and collation behavior are considered.
- [ ] NULL, empty string, omitted values, and defaults have deliberate semantics.
- [ ] Boundary tests cover minimum, maximum, overflow, Unicode, and truncation behavior.
- [ ] Indexes support measured query patterns without excessive write cost.
- [ ] Queries are parameterized; untrusted input is never concatenated into SQL.
- [ ] N+1 queries and unbounded reads are addressed.
- [ ] Pagination and stable ordering are used where result sets may grow.
- [ ] Critical query plans and execution times are reviewed.
- [ ] Transactions protect multi-step invariants.
- [ ] Rollback and partial-failure behavior are defined.
- [ ] Connections, cursors, statements, and streams are reliably released.
- [ ] Pool limits fit database and application concurrency budgets.
- [ ] Locks, deadlocks, isolation, and race conditions are evaluated.
- [ ] Migrations are versioned, reviewed, and recoverable.
- [ ] Backups and restores are tested according to criticality.
- [ ] Tenant/user data isolation is enforced and tested.

## Isolamento e políticas por usuário/tenant

- [ ] Quando PostgreSQL RLS é usado, RLS está habilitado em todas as tabelas expostas por API e políticas são avaliadas por operação (SELECT, INSERT, UPDATE, DELETE).
- [ ] Políticas de UPDATE/INSERT combinam filtros de linha (USING) e validação de novos valores (WITH CHECK) conforme a operação; testar tentativa de trocar user_id/tenant_id.
- [ ] Políticas permissivas como USING (true) ou allow-all não são aceitas para dados privados; acesso público é explicitamente justificado por requisito do produto.
- [ ] Quando Firebase/Firestore é usado, regras seguem deny-by-default e autorizam somente o usuário/tenant correto.
- [ ] Chaves service-role/admin e credenciais privilegiadas são usadas somente no backend; chaves públicas de cliente não são confundidas com autorização de dados.
- [ ] Dados públicos, privados e administrativos são separados por tabelas/views ou projeções apropriadas quando regras de acesso e exposição forem diferentes.
- [ ] Consultas e serializers selecionam somente os campos necessários; não expor hashes, notas internas, identificadores de cobrança ou flags administrativas por conveniência.
- [ ] Testes negativos tentam ler, alterar, inserir e excluir registros de outro usuário/tenant, inclusive alterando IDs e campos de propriedade.
