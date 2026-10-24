Architecture — Card Management API
1. Objetivo
Este documento descreve as decisões técnicas e a organização interna da API Card Management. O PRD define o que o produto deve fazer; este documento define como a solução será estruturada.
2. Decisões arquiteturais
- Estilo: monólito modular.
- Framework: NestJS com TypeScript.
- Banco de dados: PostgreSQL.
- Persistência: Prisma ORM.
- API: REST versionada em /api/v1.
- Autenticação: JWT com Passport.
- Validação: DTOs com class-validator e class-transformer.
- Documentação HTTP: Swagger/OpenAPI.
- Testes: Jest, com testes unitários e de integração.
- Ambiente local: Docker Compose.
Não serão introduzidos microsserviços, filas, event sourcing, CQRS ou uma camada genérica de repositórios sem necessidade concreta.
3. Estrutura de diretórios
src/
├── main.ts
├── app.module.ts
├── common/
│   ├── decorators/
│   ├── filters/
│   ├── guards/
│   └── pipes/
├── database/
│   ├── prisma.module.ts
│   └── prisma.service.ts
├── auth/
│   ├── auth.module.ts
│   ├── auth.controller.ts
│   ├── auth.service.ts
│   ├── strategies/
│   └── dto/
├── users/
│   ├── users.module.ts
│   ├── users.controller.ts
│   ├── users.service.ts
│   └── dto/
├── members/
│   ├── members.module.ts
│   ├── members.controller.ts
│   ├── members.service.ts
│   └── dto/
├── purchases/
│   ├── purchases.module.ts
│   ├── purchases.controller.ts
│   ├── purchases.service.ts
│   ├── installments.service.ts
│   └── dto/
├── invoices/
│   ├── invoices.module.ts
│   ├── invoices.controller.ts
│   ├── invoices.service.ts
│   ├── invoice-calculator.service.ts
│   └── dto/
├── payments/
│   ├── payments.module.ts
│   ├── payments.controller.ts
│   ├── payments.service.ts
│   └── dto/
├── reports/
│   ├── reports.module.ts
│   ├── reports.controller.ts
│   └── reports.service.ts
└── charges/
    ├── charges.module.ts
    ├── charges.controller.ts
    └── charges.service.ts

prisma/
├── schema.prisma
└── migrations/

test/
docs/
├── PRD.md
└── ARCHITECTURE.md
A estrutura é o destino pretendido, não uma exigência para gerar todos os módulos antecipadamente. Criar os módulos conforme as etapas de desenvolvimento evita boilerplate sem benefício.
4. Responsabilidade das camadas
Module
Registra controllers, providers e imports/exports. Deve expor apenas os serviços necessários a outros módulos.
Controller
Define endpoints HTTP, recebe DTOs validados, obtém a identidade autenticada e delega o trabalho ao serviço. Não contém cálculos financeiros nem lógica de persistência complexa.
Service
Coordena casos de uso, valida regras de negócio e utiliza Prisma para persistência. Regras que precisam ser consistentes entre endpoints devem ser centralizadas em serviços reutilizáveis.
DTO
Define o contrato de entrada e valida tipos, formatos, limites e campos permitidos. DTOs de entrada não devem ser tratados como modelos de banco.
PrismaService
É o ponto de acesso ao Prisma Client. Será compartilhado pela aplicação via injeção de dependências. Não deve conter regras de negócio específicas de compras ou faturas.
Common
Contém somente componentes transversais realmente reutilizáveis, como guards, filtros e decorators. Não deve se tornar um local genérico para toda a lógica da aplicação.
5. Módulos e limites de responsabilidade
AuthModule
- Cadastro inicial do titular.
- Login e validação de credenciais.
- Emissão e validação de JWT.
- Fluxos de alteração de senha e, futuramente, recuperação de senha.
UsersModule
- Consulta e atualização do perfil do titular.
- Gerenciamento dos campos de perfil.
- Não emite tokens nem implementa o fluxo de login.
O cadastro inicial pode ser coordenado pelo AuthModule. A lógica de credenciais não deve ser duplicada em UsersModule.
MembersModule
- CRUD de membros.
- Ativação e desativação.
- Validação de propriedade do membro.
- Não calcula a fatura completa.
PurchasesModule
- Registro, consulta, edição permitida e cancelamento de compras.
- Validação de titular e membro.
- Coordenação da criação da compra e de suas parcelas.
- InstallmentsService calcula a distribuição dos valores em centavos.
As parcelas podem continuar dentro do domínio de compras no MVP; não é obrigatório criar um InstallmentsModule separado apenas porque existe o modelo Prisma Installment.
InvoicesModule
- Determinação do ciclo de faturamento.
- Criação e consulta das faturas.
- Associação das parcelas às faturas.
- Fechamento e preservação do histórico.
- Consolidação dos valores devidos por membro.
InvoiceCalculatorService centraliza as regras de datas e agregação. Deve ser testado de forma independente sempre que possível.
PaymentsModule
- Registro de pagamentos parciais ou totais.
- Consulta de pagamentos.
- Estorno com preservação do registro original.
- Cálculo ou consulta do saldo, usando a regra financeira compartilhada e sem duplicá-la.
ReportsModule
- Coordena consultas para relatórios mensais e históricos.
- Reutiliza os cálculos e consultas do domínio de faturas e pagamentos.
- Não implementa uma segunda versão das regras financeiras.
ChargesModule
- Monta o texto de cobrança a partir dos dados da fatura, membro, parcelas e saldo pendente.
- Não envia mensagens externamente no MVP.
- Reutiliza os serviços responsáveis pelos valores financeiros.
6. Comunicação entre módulos
Os módulos devem se comunicar por serviços públicos exportados pelos módulos NestJS, injetados por dependência.
- Importar um módulo quando precisar de um provider exportado por ele.
- Evitar acessar diretamente providers privados de outro módulo.
- Evitar dependências circulares. Se surgirem, revisar os limites e a direção da dependência antes de usar forwardRef.
- Não duplicar regras de negócio em módulos consumidores.
- Não permitir que módulos consumidores alterem arbitrariamente os dados internos de outro domínio.
Exemplo conceitual de fluxo de compra parcelada:
1. PurchasesController recebe e valida a requisição.
2. PurchasesService verifica titular, membro e dados da compra.
3. InstallmentsService calcula os valores exatos das parcelas.
4. A regra de faturamento determina o ciclo de cada parcela.
5. Uma transação Prisma grava a compra, as parcelas e os vínculos com as faturas.
6. A API retorna a compra criada e as parcelas previstas.
Os detalhes de como compartilhar uma transação Prisma entre serviços devem ser definidos com cuidado. Uma operação financeira atômica deve usar a mesma transação, sem abrir transações independentes dentro de cada serviço chamado.
7. Modelo de dados
Entidades principais:
- User
- Member
- Purchase
- Installment
- Invoice
- Payment
User
Representa o titular. Contém identidade, credenciais protegidas e configurações de faturamento enquanto houver um único cartão por titular.

O campo de senha deve armazenar somente hash; preferir um nome explícito como password_hash/passwordHash.
Member
Pertence a um titular. Deve ter nome, telefone opcional e estado de ativação.
Purchase
Representa o valor e os dados originais da compra. Possui titular e membro responsável. A associação entre compra e membro deve garantir que ambos pertençam ao mesmo titular.
Installment
Representa a parte da compra cobrada em uma fatura. Possui número da parcela, valor em centavos, estado e referência à compra e à fatura.
Invoice
Representa o ciclo mensal. Guarda titular ou cartão, mês de referência, data de fechamento, vencimento e estado.

O mês de referência deve ser normalizado para uma data canônica, por exemplo o primeiro dia do mês. Deve existir restrição única para impedir faturas duplicadas para o mesmo cartão e mês. Com um único cartão por titular, a restrição pode usar titular e mês.
Payment
Registra o pagamento associado a uma fatura e a um membro, com valor em centavos, data, estado e informação suficiente para rastrear um estorno. Não apagar pagamentos estornados.
8. Integridade e regras financeiras
Valores
Armazenar dinheiro como inteiro em centavos (amount_cents, value_cents, amount_cents no pagamento). Converter e validar valores de entrada sem usar ponto flutuante como fonte de verdade.
Parcelamento
Calcular a divisão inteira e distribuir os centavos restantes de forma determinística. A soma das parcelas deve coincidir exatamente com o total da compra.
Faturamento
Centralizar a função que determina a fatura de uma compra/parcela. Tratar meses curtos e anos bissextos. Usar datas civis de forma consistente para não deslocar dias por conversão de fuso horário.

A regra inicial proposta é: compra no dia de fechamento, inclusive, entra na fatura que fecha naquele dia; compra posterior entra no ciclo seguinte. Confirmar essa regra como decisão de produto e cobri-la com testes.
Faturas fechadas
O fechamento deve ser uma transição controlada e idempotente. Faturas fechadas não devem ser recalculadas silenciosamente por alterações posteriores de configuração ou compra. Mudanças devem gerar ajustes explícitos ou seguir a política de cancelamento definida.
Pagamentos
Saldo pendente = valores devidos válidos menos pagamentos confirmados, considerando os estornos. Definir o comportamento para pagamentos acima do saldo antes de implementar.
Transações e concorrência
Criar compra, parcelas e vínculos necessários dentro de uma única transação Prisma. Usar constraints únicas para prevenir duplicação. Operações de fechamento e pagamento devem lidar com requisições concorrentes de forma consistente. Considerar idempotency key para endpoints financeiros se o risco de reenvio justificar.
Exclusão e histórico
Evitar onDelete: Cascade quando apagar o registro pai destruiria compras, parcelas, faturas ou pagamentos históricos. Preferir desativação, cancelamento ou estorno. Usar restrições de chave estrangeira adequadas.
9. Segurança e autorização
- JWT para autenticação dos endpoints privados.
- Hash de senha com Argon2id ou solução segura equivalente.
- ValidationPipe global com whitelist e rejeição de propriedades não permitidas.
- Verificação da propriedade do recurso em cada caso de uso.
- Não aceitar o identificador do titular como fonte de autorização vindo do body.
- Verificar que o membro pertence ao titular antes de registrar uma compra.
- Restringir CORS aos clientes autorizados.
- Configurar rate limiting, principalmente em autenticação.
- Não registrar senhas, tokens ou dados sensíveis em logs.
- Usar variáveis de ambiente para segredos.
A autenticação identifica quem fez a requisição; a autorização determina se essa pessoa pode acessar o recurso.
10. Contratos HTTP
Prefixo: /api/v1.
Auth e Users
- POST /auth/register
- POST /auth/login
- GET /users/me
- PATCH /users/me
- PATCH /users/me/password
Members
- POST /members
- GET /members
- GET /members/:id
- PATCH /members/:id
- PATCH /members/:id/status
Purchases
- POST /purchases
- GET /purchases
- GET /purchases/:id
- PATCH /purchases/:id
- POST /purchases/:id/cancel
Invoices
- GET /invoices
- GET /invoices/:id
- GET /invoices/:id/summary
- GET /invoices/:id/members
- POST /invoices/:id/close
Payments
- POST /invoices/:invoiceId/payments
- GET /invoices/:invoiceId/payments
- GET /members/:memberId/payments
- POST /payments/:id/reverse
Reports e Charges
- GET /reports/monthly
- GET /reports/members/:memberId
- GET /invoices/:invoiceId/charges/:memberId
Documentar schemas de requisição e resposta, códigos HTTP, paginação e formato de erros no Swagger. A lista acima é o contrato inicial e poderá ser refinada durante a implementação.
11. Estratégia de testes
Unitários
- Regras de fechamento e vencimento.
- Meses curtos e anos bissextos.
- Divisão de valores em parcelas.
- Totais por membro.
- Saldo pendente com pagamentos e estornos.
- Texto de cobrança.
Integração
- Cadastro e login.
- CRUD de membros e compras.
- Criação atômica de compra e parcelas.
- Persistência de vínculos com faturas.
- Constraints únicas e chaves estrangeiras.
- Fechamento concorrente de fatura.
- Pagamento, pagamento parcial e estorno.
- Tentativas de acessar recursos de outro titular.
- Preservação do histórico ao cancelar compra.
Mocks podem ser úteis para testes unitários, mas não substituem testes de integração com PostgreSQL para provar transações e constraints.
12. Organização da implementação
1. Fundação NestJS, configuração, PostgreSQL, Prisma, Swagger e migrations.
2. AuthModule, UsersModule e MembersModule.
3. PurchasesModule e cálculo de parcelas.
4. InvoicesModule e regras de ciclo.
5. PaymentsModule.
6. ReportsModule e ChargesModule.
7. Revisão de segurança, testes de integração e documentação.
Implementar cada etapa com testes e uma entrega funcional antes de avançar.
13. Decisões a manter simples
- Um único deploy e um único banco PostgreSQL.
- Um módulo por responsabilidade de negócio, não por tabela.
- Sem camada genérica de repositórios por padrão; Prisma pode ser utilizado diretamente nos serviços.
- Sem microsserviços, filas ou CQRS no MVP.
- Sem módulo separado para parcelas até que exista necessidade real.
- Swagger como fonte da documentação HTTP.
- README.md para apresentação, pré-requisitos e instruções para executar o projeto.
- Este documento e o PRD.md devem permanecer focados em arquitetura e requisitos, sem duplicar instruções operacionais do README.