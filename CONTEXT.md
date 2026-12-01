# CONTEXT

## Visão Geral do Projeto

- Projeto: Sistema de Vendas / Cadastro de Clientes
- Tecnologia: Angular (estilo funcional/standalone) com `bootstrapApplication`
- Arquitetura: Componentes standalone + serviços HTTP + formulários reativos
- Localização: `pt-BR` configurado em `src/app/app.config.ts`
- Padrão de carregamento: `main.ts` inicializa `App` com `appConfig`

## Estrutura Principal

- `src/main.ts`
  - Ponto de entrada da aplicação
  - Utiliza `bootstrapApplication(App, appConfig)` para startup standalone

- `src/app/app.ts`
  - Componente raiz `App`
  - Renderiza `Header`, `Footer` e `<router-outlet>`
  - Usa `signal()` para título reativo

- `src/app/app.config.ts`
  - Fornece roteamento via `provideRouter(routes)`
  - Habilita `HttpClient` com `provideHttpClient()`
  - Define `LOCALE_ID` como `pt-BR`

- `src/app/app.routes.ts`
  - Define as rotas principais do sistema:
    - `/` → `Home`
    - `/about` → `About`
    - `/cliente` → lista e formulário de clientes
    - `/usuario` → lista e formulário de usuários
    - `/produtos` → lista e formulário de produtos
    - `/categorias` → lista e formulário de categorias
    - `/ncms` → lista e formulário de NCMs
    - `/litragem` → lista e formulário de litragem
    - `/ncms-estados/:id` → formulário de estados do NCM

## Serviços

- `ClienteService`
- `UsuarioService`
- `ProdutoService` + `ProdutoLitragemService`
- `CategoriaService`
- `NcmService` + `NcmEstadoService`

Cada serviço usa `HttpClient` com tipos definidos em `src/app/interface`.

## Componentes Relevantes

- `src/app/components/header/header.ts`
- `src/app/components/footer/footer.ts`
- `src/app/components/pages/home/home.ts`
- `src/app/components/pages/about/about.ts`
- `src/app/components/cliente/client-comp/client-comp.ts`
- `src/app/components/cliente/cliente-form/cliente-form.ts`
- `src/app/components/usuario/usuario-comp/usuario-comp.ts`
- `src/app/components/usuario/usuario-form/usuario-form/usuario-form.ts`
- `src/app/components/produto/produto-comp/produto-comp.ts`
- `src/app/components/produto/produto-form/produto-form.ts`
- `src/app/components/categoria/categoria-comp/categoria-comp.ts`
- `src/app/components/categoria/categoria-form/categoria-form.ts`
- `src/app/components/ncm/ncm-comp/ncm-comp.ts`
- `src/app/components/ncm/ncm-form/ncm-form.ts`
- `src/app/components/ncm/ncm-estado-form/ncm-estado-form.ts`
- `src/app/components/litragem/litragem-comp/litragem-comp.ts`
- `src/app/components/litragem/litragem-form/litragem-form.ts`

## Adaptações Realizadas

- Corrigido metadata de componentes: trocado `styleUrl` por `styleUrls`
- Corrigidos seletores incorretos de `ncm-form` e `litragem-form`
- Corrigida recarga de estados no `NcmEstadoForm` após exclusão
- Removidos trechos de código copiados/incorretos em formulários (`abertura` em categoria/litragem)
- Adicionado comentários sucintos em métodos-chave de formulários e listagens
- Ajustado `UsuarioForm` para implementar `OnInit`

## Boas Práticas Aplicadas

- Uso de componentes standalone (Angular 21 moderno)
- Separação clara entre componentes e serviços
- Forms reativos para entrada e validação de dados
- Tipagem de modelos via interfaces
- Configuração de rotas com rotas filhas para recursos relacionados
- Localização `pt-BR` registrada no app

## Recomendações Futuras

- Adotar `inject()` para injeção de dependência em classes standalone, quando adequado
- Usar `takeUntilDestroyed()` ou `untilDestroyed()` para evitar vazamentos em subscriptions
- Consolidar lógica de tratamento de erros HTTP em interceptors
- Concluir comentários em getters de formulários e adicionar testes unitários de componentes
- Revisar e tipar formulários com `FormControl<string>` e `Typed Forms` do Angular
- Usar signals também para estados de listagem onde hoje há arrays diretos

## Regra de atualização via IA

- Toda implementação feita via IA deve ser registrada imediatamente em `CONTEXT.md`.
- Novas funcionalidades devem incluir atualização do contexto para:
  - novos componentes e rotas
  - novos serviços e endpoints
  - novas interfaces/DTOs
  - regras de negócio e cálculos de domínio
- Antes de concluir qualquer alteração, verifique se o `CONTEXT.md` já contém a descrição da mudança ou atualize-o junto com o código.
