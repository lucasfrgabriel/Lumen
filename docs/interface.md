
## 6. Interface do sistema

Visão geral da interação do usuário por meio das telas do sistema. O Lúmen apresenta interfaces intuitivas e organiza as principais funcionalidades por processos de negócio, permitindo que cada usuário acesse rapidamente as ferramentas necessárias para sua atividade.

---

## 6.1. Tela principal do sistema

A tela principal do sistema serve como dashboard central, exibindo um resumo de requisições pendentes, obras em andamento, itens com estoque baixo e total de itens. A partir desta tela, o usuário pode navegar para qualquer um dos cinco processos principais da plataforma.

![Dashboard Principal - Visão Geral](images/interfaces/interface-obras.png "Tela principal com resumo de obras e acesso aos processos")

# 6.2. Tela de perfil do usuário

![Perfil do usuário](images/interfaces/interface-perfil.png "Tela de perfil do usuário")

# 6.3. Tela de agenda de atividades

![Agenda - Tela 01](images/interfaces/interface-agenda.png "Tela de agenda de atividades")

![Agenda - Tela 02](images/interfaces/interface-agenda-2.png "Tela de agenda de atividades")

## 6.4. Telas do Processo 1 - Planejamento

O processo de planejamento permite o cadastro de novas obras e o gerenciamento das informações relacionadas, como cliente e documentos relevantes.

### 6.4.1. Tela de Listagem de Obras

Esta tela exibe todas as obras cadastradas no sistema com informações resumidas como nome, status, data de início e responsável. O usuário pode filtrar, ordenar e acessar detalhes de cada obra.

![Listagem de Obras - Tela 01](images/interfaces/tela01_processo01.png "Lista de todas as obras com informações básicas")

### 6.4.2. Tela de Criação/Edição de Obra

Formulário completo para criar uma nova obra ou editar uma existente. Inclui campos como nome da obra, cliente, tipo de obra, datas de início e fim previstas, além de localização, descrição detalhada e documentos.

#### 6.4.2.1. Informações do Cliente

![Criação de Obra - Tela 01](images/interfaces/tela02_processo01.png "Formulário de informação de clientes da obra")

#### 6.4.2.2. Informações da Obra

![Criação de Obra - Tela 02](images/interfaces/tela03_processo01.png "Formulário de informações da obra")

#### 6.4.2.3. Documentos da Obra

![Criação de Obra - Tela 03](images/interfaces/tela04_processo01.png "Upload de documentos da obra")

## 6.5. Telas do Processo 2 - Execução

O processo de execução é onde as atividades planejadas são efetivamente realizadas. As telas deste processo permitem registrar tarefas e relatar ocorrências.

### 6.5.1. Tela de Detalhes da Obra

Exibe informações consolidadas de uma obra específica, incluindo cronograma de tarefas. Permite acesso a visualização de ocorrências da obra e ao cronograma.

![Detalhes da Obra - Tela 03](images/interfaces/tela07_processo01.png "Visualização completa dos dados da obra")

### 6.5.1. Tela de Cronograma (Gantt)

Apresenta uma visualização em Diagrama de Gantt com as tarefas e durações. Permite ajustar datas diretamente no gráfico e visualizar o caminho crítico.

![Cronograma - Tela 04](images/interfaces/tela10_processo01.png "Visualização de Gantt do cronograma da obra")

### 6.5.3. Tela de Ocorrências

Interface para gerenciar as ocorrências cadastradas da obra. Exibe o tipo de ocorrência, descrição, nível de prioridade e status da ocorrência. É possível filtrar por status, tipo e urgência.

![Ocorrências - Tela 05](images/interfaces/tela09_processo01.png "Visualização das ocorrências da obra")


## 6.6. Telas do Processo 3 - Logística

O módulo de logística gerencia todo o ciclo de vida dos materiais: requisição, compra, recebimento e armazenagem. As interfaces facilitam o planejamento de suprimentos e o controle de estoque.

![Processo 3 - Logistica](images/interfaces/logistica/interface-logistica.png "Interface de logistica")

### 6.6.1. Telas de Requisição de Compra

#### Formulário de Criação de Requisição

Interface para criar uma nova requisição de compra, definindo o destino (estoque central ou obra específica), itens desejados, data de necessidade e justificativa.

![Formulário de Requisição - Tela 01](images/interfaces/logistica/interface-requisicoes-1.png "Criação de nova requisição")

![Lista de Requisições - Tela 02](images/interfaces/logistica/interface-requisicoes-2.png "Histórico e acompanhamento de requisições")

### 6.6.2. Telas de Ordens de Compra

#### Lista de Ordens de Compra

Interface para visualização de ordens de compra.

![Lista de Ordens - Tela 01](images/interfaces/logistica/interface-ordens-de-compra.png "Listagem de todas as OCs")

![Listagem de Ordens - Tela 02](images/interfaces/logistica/interface-ordens-de-compra-3.png "Rastreamento do status da OC")

#### Requisições de Compra

Exibe todas as requisições cadastradas, com filtros por status (aprovada, rejeitada), data e responsável. Permite aprovar ou rejeitar uma requisição.

![OC - Requisicoes - Tela 01](images/interfaces/logistica/interface-ordens-de-compra-2.png "Visualização de requisições de compra")

#### Modal de Criação de Ordem de Compra

Interface modal para criação de uma nova ordem de compra de determinada requisição. Informa os itens e solicita fornecedor, data prevista de entrega e descrição.

![Modal de Ações - Tela 04](images/interfaces/logistica/interface-ordens-de-compra-modal.png "Ferramentas de edição e ação")

### 6.6.4. Telas de Recebimento de Materiais

Tela para conferir os itens recebidos comparando com a OC original. Permite registrar quantidades, identificar discrepâncias, informar sata/hora de recebimento e anexar documentos comprobatórios. Permite também rejeitar a entrega ou registrar entrada parcial.

![Conferência - Tela 01](images/interfaces/logistica/interface-recebimento-1.png "Validação de materiais recebidos")

![Documentação - Tela 02](images/interfaces/logistica/interface-recebimento-2.png "Registro formal de entrada de material")

### 6.6.5. Tela de Gestão de Fornecedores

Cadastro e manutenção de fornecedores: nome fantasia, razão social, CNPJ.

![Gestão de Fornecedores](images/interfaces/logistica/interface-fornecedores.png "Cadastro e avaliação de fornecedores")

### 6.6.5. Tela de Inventário

Dashboard do estoque com visualização em tempo real de todos os itens armazenados. Mostra quantidade disponível e descrição dos itens. Permite fazer buscas, ajustes e transferências.

![Inventário](images/interfaces/logistica/interface-inventario.png "Gestão e monitoramento de estoque")

---

## 6.7. Telas do Processo 4 - Financeiro

O módulo financeiro gerencia orçamentos, despesas, receitas e análises de lucratividade das obras. Oferece visibilidade sobre a saúde financeira de cada projeto.

### 6.7.1. Tela de Acompanhamento Financeiro

Dashboard financeiro consolidado mostrando indicadores de receita planejada vs realizada, despesas por categoria e margem de lucro esperada.

![Acompanhamento Financeiro - Tela 01](images/interfaces/tela01_processo04.png "Visão consolidada da saúde financeira")

### 6.7.2. Tela de Orçamento

Interface para criar e manter orçamentos por obra, incluindo estimativas de receita, custo de materiais e mão de obra. Permite comparar planejado vs realizado.

![Orçamento - Tela 02](images/interfaces/tela02_processo04.png "Elaboração e acompanhamento de orçamento")

![Orçamento - Tela 03](images/interfaces/tela03_processo04.png "Controle de gastos e despesas")

### 6.7.4. Tela de Lançamento de Custos

Permite registrar e acompanhar os custos da obra, informando a categoria, descrição, valor e um comprovante. É possível editar e remover custos lançados.

![Lançamento de Custos - Tela 04](images/interfaces/tela04_processo04.png "Geração e acompanhamento de cobranças")

## 6.8 Telas do Processo 5 - Relatórios / KPI

Permite acompanhar o desempenho da obra ao longo de terminado período.

![Relatórios - Tela 01](images/interfaces/interface-relatorios-1.png "Tela de relatórios / indicadores de desempenho")

![Relatórios - Tela 02](images/interfaces/interface-relatorios-2.png "Tela de relatórios / indicadores de desempenho")