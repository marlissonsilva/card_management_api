Card Management API
API REST para gerenciar compras compartilhadas em cartão de crédito, calcular parcelas e faturas mensais, acompanhar pagamentos e gerar mensagens de cobrança.
Tecnologias
- Node.js
- NestJS + TypeScript
- PostgreSQL
- Prisma ORM
- JWT / Passport
- class-validator
- Swagger / OpenAPI
- Jest
- Docker Compose
Requisitos
- Bun em versão LTS compatível com a versão do NestJS utilizada.
- bun.
- Docker e Docker Compose.
- Git.
Configuração
1. Clone o repositório e entre na pasta do projeto.
2. Instale as dependências:
   bun install
3. Crie o arquivo .env com base no .env.example e configure a conexão PostgreSQL e os segredos necessários.
4. Inicie o PostgreSQL:
   docker compose up -d
5. Gere o Prisma Client:
   npx prisma generate
6. Aplique as migrations no banco de desenvolvimento:
   npx prisma migrate dev
7. Inicie a API:
   bun run dev
Os nomes dos serviços, portas e variáveis devem corresponder à configuração efetivamente presente no repositório. Não inclua credenciais reais no .env.example.
Comandos úteis
# Desenvolvimento
bun run dev

# Build de produção
bun run build

# Testes unitários
bun run test

# Testes end-to-end
bun run test:e2e

# Prisma Studio
npx prisma studio
Confira os scripts existentes no package.json; comandos de teste e execução devem refletir os scripts configurados no projeto.
Documentação da API
Com a aplicação em execução, consulte a interface Swagger no caminho configurado pelo projeto, recomendado como /api/docs.
Documentação do projeto
- [PRD — Requisitos do produto](docs/PRD.md)
- [Architecture — Arquitetura técnica](docs/ARCHITECTURE.md)
Escopo do MVP
- Autenticação do titular.
- Cadastro e gerenciamento de membros.
- Compras à vista e parceladas.
- Distribuição de parcelas entre faturas.
- Resumo financeiro por membro.
- Registro e estorno de pagamentos.
- Relatórios e mensagens de cobrança.
O projeto utiliza um monólito modular NestJS, com PostgreSQL e Prisma. Consulte o PRD para regras de negócio e critérios de aceite, e o documento de arquitetura para módulos, responsabilidades e decisões técnicas.