### 3.3.4 Processo 4 – Financeiro: Controle de custos e gestão de estoque

Este módulo integrará o controle orçamentário à gestão de materiais. A plataforma permitirá o registro do orçamento inicial e o lançamento de todos os custos incorridos, fornecendo uma análise comparativa de "Orçado vs. Realizado" em tempo real. Adicionalmente, o sistema fará a gestão do estoque de equipamentos e materiais, dando baixa nos itens utilizados em cada obra. Essa dupla funcionalidade oferece um controle financeiro preciso sobre os custos diretos e sobre o capital imobilizado em estoque.

![Processo 4: Financeiro: Controle de custos e gestão de estoque](images/processo-4-financeiro.png "Modelo BPMN do Processo 4.")

---

#### Detalhamento das atividades

**Etapa 1: Definir orçamento da obra**

O gestor de orçamentos ou o setor financeiro cadastra o orçamento inicial, detalhando os valores previstos para cada categoria de custo do projeto.

| Campo | Tipo | Restrições | Valor default |
| :--- | :--- | :--- | :--- |
| `selecionarObra` | Seleção única | Obrigatório, busca na base de obras cadastradas | - |
| `orcamentoPorCategoria`| Tabela | Pelo menos uma categoria deve ser preenchida | - |
| `valorTotalOrcado` | Número | Somente leitura, calculado automaticamente | R$ 0,00 |
| `responsavel` | Caixa de texto | Preenchido com o usuário logado | - |
| `dataOrcamento` | Data | - | Data atual |

| Comandos | Destino | Tipo |
| :--- | :--- | :--- |
| `salvarOrcamento` | Salva e define o orçamento como linha de base para a obra | `default` |
| `cancelar` | Descarta as alterações e retorna ao painel principal | `cancel` |

**Etapa 2: Lançar custos e despesas da obra**

Nesta etapa, são registrados todos os custos diretos e indiretos associados à obra, como notas fiscais de fornecedores, pagamentos de serviços, entre outros.

| Campo | Tipo | Restrições | Valor default |
| :--- | :--- | :--- | :--- |
| `obraVinculada` | Seleção única | Obrigatório | - |
| `dataCusto` | Data | Obrigatório | Data atual |
| `descricao` | Caixa de texto | Obrigatório, máx. 255 caracteres | - |
| `categoriaCusto` | Seleção única | Lista baseada nas categorias do orçamento da obra | - |
| `valor` | Número | Obrigatório, valor > 0 | - |
| `anexarComprovante` | Arquivo | Opcional, formatos PDF, JPG, PNG | - |

| Comandos | Destino | Tipo |
| :--- | :--- | :--- |
| `lancarCusto` | Salva o lançamento e atualiza o relatório "Orçado vs. Realizado" | `default` |
| `limparFormulario` | Limpa os campos para um novo lançamento | `action` |
| `voltar` | Retorna à Etapa 4 (Visualizar Relatório Financeiro) | `cancel` |

**Etapa 3: Registrar baixa de material do estoque**

Para contabilizar os custos de materiais já existentes no estoque da empresa, o sistema permite registrar a baixa desses itens, transferindo o custo do estoque para a obra.

| Campo | Tipo | Restrições | Valor default |
| :--- | :--- | :--- | :--- |
| `obraDestino` | Seleção única | Obrigatório | - |
| `itensParaBaixa` | Tabela | Obrigatório, busca de itens do inventário | - |
| `custoTotalMateriais` | Número | Somente leitura, calculado com base nos itens e custo do estoque | R$ 0,00 |
| `solicitante` | Caixa de texto | Preenchido com o usuário logado | - |
| `observacoes` | Área de texto | Opcional | - |

| Comandos | Destino | Tipo |
| :--- | :--- | :--- |
| `confirmarBaixa`| Deduz os itens do estoque e lança o valor como custo na obra | `default` |
| `cancelar` | Descarta a operação de baixa | `cancel` |

**Etapa 4: Visualizar relatório financeiro (Orçado vs. Realizado)**

Um dashboard consolidado exibe a saúde financeira da obra, comparando os valores orçados com os custos reais lançados, incluindo as baixas de material.

| Campo | Tipo | Restrições | Valor default |
| :--- | :--- | :--- | :--- |
| `filtroObra` | Seleção única | Permite alternar a visualização entre diferentes obras | - |
| `relatorioComparativo`| Tabela | Colunas: Categoria, Orçado, Realizado, Saldo | - |
| `percentualGasto` | Número | Exibe o percentual total do orçamento já consumido | - |
| `graficoDesempenho` | Imagem | Gráfico de barras ou pizza comparando as categorias | - |
| `extratoLancamentos` | Tabela | Lista detalhada de todos os custos e baixas de estoque da obra | - |

| Comandos | Destino | Tipo |
| :--- | :--- | :--- |
| `exportarPDF` | Gera um arquivo PDF do relatório financeiro completo | `action` |
| `lancarNovoCusto` | Navega para a "Etapa 2: Lançar Custos e Despesas" | `action` |
| `registrarBaixaEstoque` | Navega para a "Etapa 3: Registrar Baixa de Material do Estoque" | `action` |

---

#### Telas
![Tela 01](images/interfaces/tela01_processo04.png "Tela 1.")
![Tela 02](images/interfaces/tela02_processo04.png "Tela 2.")
![Tela 03](images/interfaces/tela03_processo04.png "Tela 3.")
![Tela 04](images/interfaces/tela04_processo04.png "Tela 4.")
![Tela 05](images/interfaces/tela05_processo04.png "Tela 5.")