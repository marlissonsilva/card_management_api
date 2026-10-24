PRD — Card Management
1. Visão geral
Card Management é uma aplicação para controlar compras feitas por várias pessoas em um único cartão de crédito. O titular registra as compras, identifica quem é responsável por cada uma e acompanha quanto cada pessoa deve pagar em cada fatura.

O produto busca reduzir o trabalho manual de organizar compras, calcular parcelas, consolidar valores e cobrar familiares ou amigos.
2. Problema
Quando várias pessoas utilizam o mesmo cartão, o titular precisa lembrar quem comprou cada item, identificar em qual fatura a compra será cobrada, somar os valores por pessoa e acompanhar os pagamentos. Esse processo manual é sujeito a erros e dificulta a consulta do histórico.
3. Objetivos
- Centralizar as compras realizadas no cartão.
- Associar cada compra a um membro responsável.
- Distribuir compras parceladas entre as faturas corretas.
- Calcular os totais e saldos por membro.
- Manter o histórico de compras, faturas e pagamentos.
- Facilitar a cobrança por meio de mensagens prontas.
3.1. Fora dos objetivos do MVP
- Processar pagamentos ou transferências bancárias.
- Importar automaticamente transações bancárias.
- Enviar mensagens automaticamente por WhatsApp ou SMS.
- Oferecer aplicativo mobile nativo.
- Implementar microsserviços ou processamento distribuído.
- Suportar múltiplos cartões por titular na primeira versão.
4. Usuários e conceitos
Titular
Pessoa que cria a conta e administra as configurações do cartão, os membros, as compras, as faturas e os pagamentos.
Membro
Pessoa responsável por uma ou mais compras. Um membro não precisa ter conta ou autenticar-se na primeira versão.
Compra
Registro original de uma despesa feita no cartão, com descrição, valor total, data, responsável e quantidade de parcelas.
Parcela
Parte do valor de uma compra atribuída a uma fatura mensal.
Fatura
Ciclo mensal que reúne as parcelas cobradas no cartão, com data de fechamento, vencimento e totais por membro.
Pagamento
Registro manual de um valor pago por um membro referente a uma fatura. Pode ser parcial ou total.
5. Requisitos funcionais
RF-01 — Cadastro e autenticação
- O titular deve poder criar uma conta com nome, email e senha.
- O titular deve poder entrar usando email e senha.
- O titular deve poder consultar e atualizar seu perfil.
- O titular deve poder alterar sua senha.
- Senhas nunca devem ser armazenadas ou retornadas em texto puro.
RF-02 — Gerenciamento de membros
- O titular deve poder criar, listar, consultar e editar membros.
- Um membro deve ter nome e telefone opcional para facilitar cobranças.
- O titular deve poder desativar um membro sem apagar seu histórico.
- Membros desativados não podem ser associados a novas compras.
- O histórico de compras e pagamentos de um membro deve continuar acessível.
RF-03 — Configuração do faturamento
- O titular deve poder configurar o dia de fechamento e o dia de vencimento.
- O sistema deve determinar o ciclo de fatura de uma compra com base na data da compra e nas configurações vigentes.
- O sistema deve tratar meses curtos e anos bissextos.
- Mudanças nas configurações não devem alterar silenciosamente faturas históricas ou já fechadas.
RF-04 — Gerenciamento de compras
- O titular deve poder registrar compras à vista ou parceladas.
- Cada compra deve ter descrição, valor total, data da compra, membro responsável e quantidade de parcelas.
- O titular deve poder listar e consultar compras.
- As listagens devem permitir filtros por período, membro e status.
- Compras poderão ser editadas apenas quando isso não comprometer o histórico financeiro.
- O titular deve poder cancelar uma compra, preservando o histórico e os ajustes necessários.
RF-05 — Geração de parcelas
- Uma compra à vista deve gerar uma parcela.
- Uma compra parcelada deve gerar a quantidade de parcelas informada.
- A soma das parcelas deve ser exatamente igual ao valor original.
- A distribuição de centavos deve ser determinística; por exemplo, R$ 100,00 em três parcelas pode resultar em R$ 33,33, R$ 33,33 e R$ 33,34.
- Cada parcela deve ser vinculada à fatura em que será cobrada.
- A compra e todas as parcelas devem ser criadas atomicamente.
RF-06 — Faturas
- O titular deve poder listar e consultar faturas por mês.
- Cada fatura deve apresentar o período de referência, fechamento, vencimento, status e parcelas relacionadas.
- O sistema deve calcular o total da fatura e os totais por membro.
- O titular deve poder consultar faturas passadas e projeções futuras.
- O titular deve poder fechar uma fatura.
- O fechamento deve ser idempotente e não pode gerar uma segunda fatura para o mesmo cartão e mês.
- Uma fatura fechada deve preservar seus valores e vínculos históricos.
RF-07 — Resumo financeiro por membro
- Para cada fatura, o sistema deve apresentar as parcelas de cada membro.
- O sistema deve calcular total devido, total pago e saldo pendente.
- O cálculo deve considerar pagamentos válidos e estornos.
- Relatórios e mensagens de cobrança devem usar a mesma regra de cálculo.
RF-08 — Pagamentos
- O titular deve poder registrar pagamentos parciais ou totais de um membro em uma fatura.
- O sistema deve permitir consultar os pagamentos de uma fatura e o histórico de um membro.
- O sistema deve calcular o saldo pendente após cada pagamento.
- O titular deve poder estornar um pagamento incorreto sem apagar o registro original.
- O sistema não processa transferências ou pagamentos bancários.
RF-09 — Relatórios
- Resumo mensal da fatura.
- Totais por membro.
- Compras e parcelas que compõem uma fatura.
- Parcelas futuras de uma compra.
- Histórico de compras e pagamentos por membro.
- Valores pagos e pendentes.
RF-10 — Mensagens de cobrança
- O titular deve poder gerar uma mensagem de cobrança para um membro e uma fatura.
- A mensagem deve incluir o nome do membro, saldo pendente, itens/parcelas em aberto e data de vencimento.
- A mensagem deve refletir pagamentos e estornos registrados.
- O sistema retorna texto pronto para copiar; o envio é manual no MVP.
6. Regras de negócio
RN-01 — Propriedade dos dados
Cada conta só pode acessar e alterar seus próprios membros, compras, faturas, configurações e pagamentos.
RN-02 — Consistência entre titular, membro e compra
Uma compra deve pertencer ao mesmo titular proprietário do membro associado. Não é permitido associar uma compra de um titular ao membro de outro.
RN-03 — Valores monetários
Os valores devem ser armazenados como inteiros em centavos. O valor da compra e de cada parcela deve ser positivo. Conversões de valores recebidos pela API devem ser validadas.
RN-04 — Parcelamento
A quantidade de parcelas deve ser um inteiro positivo dentro de um limite definido pelo sistema. A soma das parcelas deve ser igual ao valor original em centavos.
RN-05 — Ciclo de faturamento
A regra para determinar a fatura correspondente deve ficar centralizada e coberta por testes. A regra inicial considera que compras realizadas até o dia de fechamento, inclusive, pertencem ao ciclo que fecha naquele dia; compras posteriores entram no próximo ciclo. Essa regra deve ser confirmada como decisão de produto antes da implementação final.
RN-06 — Datas
O sistema deve tratar corretamente fechamento e vencimento em meses com menos dias. Recomenda-se usar datas civis para referência, fechamento e vencimento, evitando que conversões de fuso horário mudem o dia.
RN-07 — Integridade das operações
A criação de uma compra e suas parcelas deve ser atômica. Não pode haver compra gravada sem todas as parcelas previstas.
RN-08 — Histórico financeiro
Cancelamentos e estornos devem preservar rastreabilidade. Registros financeiros não devem ser apagados em cascata de forma que destrua o histórico.
RN-09 — Faturas fechadas
Alterações de compras associadas a faturas fechadas devem utilizar operações explícitas de ajuste ou cancelamento. Não se deve recalcular silenciosamente uma fatura histórica.
RN-10 — Pagamentos
O saldo pendente é calculado a partir dos valores devidos e dos pagamentos confirmados, descontando estornos válidos. O sistema deve definir e validar como lidar com pagamentos superiores ao saldo pendente.
RN-11 — Idempotência e concorrência
Operações críticas devem prevenir duplicações causadas por reenvios ou requisições concorrentes. Restrições únicas e transações do banco devem reforçar essa garantia.
7. Requisitos não funcionais
- Segurança: senha armazenada com hash seguro; endpoints privados protegidos.
- Autorização: verificar a propriedade do recurso em todas as operações, não apenas a validade do token.
- Validação: validar DTOs, IDs, valores, datas, estados e limites.
- Integridade: usar transações e restrições relacionais para operações financeiras.
- Manutenibilidade: manter regras de negócio em serviços apropriados e evitar duplicação.
- Documentação: expor contratos HTTP no Swagger/OpenAPI.
- Testabilidade: cobrir regras financeiras com testes unitários e integração com PostgreSQL.
- Observabilidade básica: registrar erros e eventos úteis sem incluir senhas, tokens ou dados sensíveis.
- Execução reproduzível: fornecer configuração local por Docker Compose e migrations versionadas.
8. Critérios de aceite do MVP
- O titular consegue cadastrar-se, autenticar-se e atualizar o próprio perfil.
- O titular consegue criar, editar, consultar e desativar membros.
- Compras à vista e parceladas são registradas corretamente.
- A soma das parcelas é exatamente igual ao valor da compra.
- As parcelas são atribuídas às faturas corretas.
- Totais por fatura e por membro são consistentes.
- Faturas futuras e históricas podem ser consultadas.
- Pagamentos parciais, totais e estornos são refletidos no saldo.
- Mensagens de cobrança mostram o saldo pendente correto.
- Um titular não consegue acessar dados de outro.
- Falhas durante a criação de uma compra não deixam registros parciais.
- Os principais fluxos têm testes automatizados.
- A API é documentada por Swagger e pode ser executada seguindo o README.
9. Decisões pendentes antes ou durante a implementação
- Confirmar se compras realizadas no próprio dia do fechamento entram na fatura que fecha naquele dia ou no próximo ciclo.
- Definir o limite máximo de parcelas.
- Definir o comportamento para pagamento acima do saldo pendente.
- Definir se compras podem ser editadas depois de a fatura fechar ou se somente ajustes/cancelamentos serão permitidos.
- Confirmar se o MVP realmente precisa de uma entidade persistida Invoice desde a primeira versão; a recomendação técnica é utilizá-la para preservar o histórico.
- Definir se telefone de membro será opcional e o formato aceito.