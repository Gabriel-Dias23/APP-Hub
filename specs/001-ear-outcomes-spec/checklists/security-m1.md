# Checklist de Segurança — OWASP M1 (Improper Credential Usage)

**Propósito:** Verificar requisitos e controles referentes ao uso inadequado de credenciais e segredos na base de código.

**Meta:** Criado a partir da análise automática do repositório em 2026-06-08.

## Credenciais Hardcoded
- [ ] CHK001 - Existem credenciais hardcoded (usuário/senha, tokens, chaves) em código-fonte? [Completeness] Referências observadas: [app/index.tsx](app/index.tsx#L17), [JSONSERVER/db.json](JSONSERVER/db.json#L60)
- [ ] CHK002 - Há endpoints, URLs de túnel (ngrok) ou secrets codificados em `src/services/` que deveriam vir de configuração/ambiente? [Clarity] Referência: [src/services/forumApi.ts](src/services/forumApi.ts#L3)

## Testes e Fixtures
- [ ] CHK003 - Testes automatizados não devem conter credenciais utilizáveis; estas devem vir de variáveis de ambiente/CI. Verifique [tests/navigation.spec.ts](tests/navigation.spec.ts#L39-L43). [Consistency]
- [ ] CHK004 - Fixtures de desenvolvimento (`JSONSERVER/db.json`) não devem conter senhas reais ou reutilizáveis; confirmar que foram substituídas por placeholders ou removidas do histórico. Referência: [JSONSERVER/db.json](JSONSERVER/db.json#L60) [Edge Case]

## Armazenamento e Persistência de Segredos
- [ ] CHK005 - Regras de requisito: tokens de acesso e senhas NÃO podem ser armazenados em AsyncStorage sem criptografia; requisito deve exigir `expo-secure-store` ou equivalente. [Non-Functional Requirement, Spec §Storage]
- [ ] CHK006 - Existe documentação ou política no repositório que descreva o armazenamento seguro de tokens (por exemplo, uso de `SecureStore` e rotação de tokens)? [Coverage]

## Logs e Exposição
- [ ] CHK007 - Não pode haver `console.log`/`console.warn`/`console.error` imprimindo tokens, senhas ou objetos que contenham `token`/`senha` em código de produção. [Measurability]
- [ ] CHK008 - CI/CD e testes não devem expor segredos em artefatos ou screenshots. Validar pipelines e variáveis de ambiente do runner. [Traceability]

## Arquivos de Ambiente e Assets
- [ ] CHK009 - Arquivos `.env` não devem estar comitados; confirmar ausência de `.env` no repositório e presença de `.env.example` com placeholders. [Completeness]
- [ ] CHK010 - Não devem existir certificados, chaves privadas ou arquivos PEM em `assets/` ou pastas públicas. Verificar `assets/` para arquivos de chave (ex.: `.pem`, `.key`, `-----BEGIN PRIVATE KEY`). [Edge Case]

## Correções e Adoção
- [ ] CHK011 - Existe um procedimento definido para rotacionar segredos que foram comitados acidentalmente (ex.: instruções para usar BFG/git-filter-repo)? [Governance]
- [ ] CHK012 - Requisitos de autenticação: toda verificação de credenciais deve ocorrer no backend; o frontend deve usar apenas tokens de sessão armazenados de forma segura. [Acceptance Criteria]

---

**Instruções de execução:**
- Marcar cada item como atendido/pendente e anexar evidências (linha/commit) quando completo.
- Prioridade inicial: CHK001, CHK002, CHK004, CHK005.
