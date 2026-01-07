### 3.3.5 Processo 5 – Relatórios

A plataforma consolidará os dados coletados de todos os processos para gerar análises e relatórios para os diferentes níveis da organização. Serão disponibilizados dashboards operacionais para gestores de projetos (com status de cronogramas e tarefas), relatórios financeiros para a diretoria (com rentabilidade por projeto e fluxo de caixa) e sumários executivos para as partes interessadas (stakeholders) externas. Essa capacidade analítica transforma dados operacionais em inteligência de negócio, suportando uma tomada de decisão mais estratégica e assertiva.

![Processo 5: Gestão executiva da obra](images/processo-5-relatorios.png "Modelo BPMN do Processo 5.")

---

#### Detalhamento das atividades

**Etapa 1: Acessar a central de relatórios**

O usuário acessa a tela principal do módulo, onde pode selecionar o tipo de análise ou dashboard que deseja visualizar, com base em seu perfil de acesso.

| Campo | Tipo | Restrições | Valor default |
| :--- | :--- | :--- | :--- |
| `tipoRelatorio` | Seleção única | Opções: "Operacional", "Financeiro", "Executivo" | Dashboard padrão do perfil |
| `filtroObras` | Seleção múltipla | Permite selecionar uma ou mais obras para análise | Todas as obras ativas |
| `filtroPeriodo` | Data | Campos `dataInicio` e `dataFim` para filtrar os dados | Últimos 30 dias |

| Comandos | Destino | Tipo |
| :--- | :--- | :--- |
| `gerarVisao` | Carrega o dashboard selecionado com os filtros aplicados | `default` |

**Etapa 2: Visualizar dashboard operacional (para Gestores de Projeto)**

Este painel é focado no acompanhamento do andamento físico e da execução das obras, fornecendo insights sobre prazos, tarefas e produtividade da equipe.

| Campo | Tipo | Restrições | Valor default |
| :--- | :--- | :--- | :--- |
| `statusCronograma` | Imagem | Gráfico de Gantt consolidado mostrando o progresso vs. o planejado | - |
| `indicadoresTarefas` | Tabela | Exibe a quantidade de tarefas: "Atrasadas", "Em Dia", "Concluídas" | - |
| `desempenhoEquipe` | Tabela | Mostra tarefas concluídas por membro da equipe no período | - |
| `ocorrenciasAbertas` | Número | Exibe o total de ocorrências não resolvidas | - |

| Comandos | Destino | Tipo |
| :--- | :--- | :--- |
| `exportarPDF` | Exporta o dashboard atual em formato PDF | `action` |
| `verDetalhesObra` | Navega para o **Processo de Planejamento** da obra selecionada | `action` |
| `voltar` | Retorna para a "Etapa 1: Acessar a Central de Relatórios" | `cancel` |

**Etapa 3: Visualizar relatório financeiro (para Diretoria)**

Painel com foco em indicadores financeiros, como custos, rentabilidade e fluxo de caixa, permitindo uma análise estratégica da saúde financeira dos projetos e da empresa.

| Campo | Tipo | Restrições | Valor default |
| :--- | :--- | :--- | :--- |
| `orcadoVsRealizado` | Tabela | Comparativo consolidado de custos orçados e realizados por obra | - |
| `rentabilidadeProjetos`| Tabela | Colunas: "Obra", "Receita", "Custo Total", "Margem de Lucro (%)" | - |
| `fluxoCaixa` | Imagem | Gráfico de linhas exibindo entradas e saídas ao longo do tempo | - |
| `custoEstoque` | Número | Valor total do capital imobilizado no estoque | - |

| Comandos | Destino | Tipo |
| :--- | :--- | :--- |
| `exportarPlanilha` | Exporta os dados da tabela em formato .XLSX ou .CSV | `action` |
| `verDetalhesFinanceiro`| Navega para o **Processo Financeiro** da obra selecionada | `action` |
| `voltar` | Retorna para a "Etapa 1: Acessar a Central de Relatórios" | `cancel` |

**Etapa 4: Visualizar sumário executivo (para Stakeholders)**

Um relatório de alto nível, limpo e objetivo, projetado para ser compartilhado com clientes e outras partes interessadas, resumindo o progresso e os principais marcos de uma obra.

| Campo | Tipo | Restrições | Valor default |
| :--- | :--- | :--- | :--- |
| `selecionarObra` | Seleção única | Obrigatório | - |
| `progressoFisico` | Imagem | Gráfico do tipo "gauge" ou barra de progresso (ex: 75% concluído) | - |
| `progressoFinanceiro`| Imagem | Barra de progresso mostrando o % do orçamento consumido | - |
| `principaisMarcos` | Tabela | Colunas: "Marco", "Data Prevista", "Data de Conclusão", "Status" | - |
| `resumoNarrativo` | Área de texto | Campo de texto (somente leitura) com um resumo do status atual | - |
| `galeriaImagens` | Imagem | Exibe uma seleção das fotos mais relevantes da obra | - |

| Comandos | Destino | Tipo |
| :--- | :--- | :--- |
| `versaoImpressa` | Gera uma versão em PDF otimizada para impressão | `action` |
| `voltar` | Retorna para a "Etapa 1: Acessar a Central de Relatórios" | `cancel` |

#### Telas

![Tela 01](images/interfaces/interface-relatorios-1.png "Tela 1.")
![Tela 02](images/interfaces/interface-relatorios-2.png "Tela 2.")
