### 3.3.3 Processo 3 – Logística: Gestão de suprimentos e controle de estoque

Este módulo é dedicado à gestão do ciclo de vida dos materiais. O Lúmen permitirá o planejamento e a requisição de compras, o rastreamento de ordens de compra desde o pedido ao fornecedor até o recebimento físico dos materiais, e a gestão do inventário em tempo real. Cada item recebido pode ser alocado a um projeto específico ou ao estoque central. A plataforma gerará alertas para níveis baixos de estoque e fornecerá dados para um planejamento de compras mais eficiente (just-in-gtime), asseurando que os materiais corretos estejam disponíveis no momento certo, evitando atrasos na execução e otimizando o capital de giro da empresa.

![Exemplo de um Modelo BPMN do PROCESSO 3](images/processo-3-Logística.png "Modelo BPMN do Processo 3.")

---

#### Detalhamento das atividades

**Etapa 1: Criar requisição de compra**

O gestor de projetos ou de suprimentos inicia o processo criando uma nova requisição de materiais, seja para abastecer o estoque central ou para uma obra específica.

| Campo | Tipo | Restrições | Valor default |
| :--- | :--- | :--- | :--- |
| `destinoRequisicao` | Seleção única | Opções: "Estoque Central", "Obra Específica" | Estoque Central |
| `selecionarObra` | Seleção única | Visível se `destinoRequisicao` for "Obra Específica" | - |
| `dataNecessidade` | Data | Deve ser uma data futura | Data atual + 7 dias |
| `itensRequisicao` | Tabela | Pelo menos um item deve ser adicionado | - |
| `justificativa` | Área de texto | Opcional | - |
| `solicitante` | Caixa de texto | Preenchido automaticamente com o usuário logado | - |

| Comandos | Destino | Tipo |
| :--- | :--- | :--- |
| `enviarRequisicao` | Envia para o fluxo de aprovação e cria Ordem de Compra | `default` |
| `salvarRascunho` | Salva a requisição para edição posterior | `action` |
| `cancelar` | Descarta a requisição e finaliza o processo | `cancel` |

**Etapa 2: Acompanhar ordem de compra**

Após a aprovação da requisição, uma Ordem de Compra (OC) é gerada. Nesta etapa, a equipe de logística monitora o status da OC até a entrega pelo fornecedor.

| Campo | Tipo | Restrições | Valor default |
| :--- | :--- | :--- | :--- |
| `buscarOrdemCompra` | Caixa de texto | Busca por número da OC, fornecedor ou obra | - |
| `listaOrdensCompra` | Tabela | Exibe todas as OCs com seus status | - |
| `status` | Seleção única | Opções: "Aprovada", "Enviada ao Fornecedor", "Em Trânsito", "Recebida" | - |
| `dataPrevistaEntrega` | Data | - | - |
| `anexarDocumento` | Arquivo | Permite anexar a proposta do fornecedor ou a OC assinada | - |

| Comandos | Destino | Tipo |
| :--- | :--- | :--- |
| `registrarRecebimento` | Avança para a "Etapa 3: Registrar Entrada de Material" | `action` |
| `editarOrdem` | Permite alterar dados da OC antes do envio ao fornecedor | `action` |
| `voltar` | Retorna para o dashboard principal | `cancel` |

**Etapa 3: Registrar entrada de material**

Quando os materiais são entregues, o responsável pelo almoxarifado realiza a conferência e registra a entrada dos itens no sistema.

| Campo | Tipo | Restrições | Valor default |
| :--- | :--- | :--- | :--- |
| `ordemCompraVinculada` | Número | Obrigatório, deve ser uma OC válida e "Em Trânsito" | - |
| `anexarNotaFiscal` | Arquivo | Formatos permitidos: PDF, XML, JPG | - |
| `dataRecebimento` | Data e Hora | - | Data e Hora atual |
| `conferenciaItens` | Tabela | Exibe itens da OC para conferência de quantidade e qualidade | - |
| `observacoes` | Área de texto | Campo para registrar avarias, devoluções ou outras informações | - |

| Comandos | Destino | Tipo |
| :--- | :--- | :--- |
| `confirmarEntrada` | Atualiza o inventário e finaliza o recebimento da OC | `default` |
| `registrarEntradaParcial` | Atualiza o inventário, mas mantém a OC como parcialmente recebida | `action` |
| `rejeitarEntrega` | Inicia o processo de devolução ao fornecedor | `action` |

**Etapa 4: Gerenciar inventário**

Esta tela oferece uma visão geral e em tempo real de todo o estoque, permitindo a consulta de itens, a visualização de alertas e a realização de ajustes.

| Campo | Tipo | Restrições | Valor default |
| :--- | :--- | :--- | :--- |
| `inventarioGeral` | Tabela | Exibe código, nome, quantidade e localização de todos os itens | - |
| `filtroItens` | Caixa de texto | Filtra a tabela de inventário por nome ou código do item | - |
| `alertasEstoqueBaixo`| Tabela | Exibe apenas itens que atingiram o nível mínimo de estoque | - |
| `historicoMovimentacao` | Tabela | Ao selecionar um item, exibe seu histórico de entradas e saídas | - |

| Comandos | Destino | Tipo |
| :--- | :--- | :--- |
| `ajustarEstoque` | Abre tela para ajuste manual de contagem de um item | `action` |
| `transferirMaterial` | Inicia o processo de transferência de material entre estoques ou para obras | `action` |
| `gerarRelatorio` | Exporta a visão atual do inventário em formato de planilha | `action` |

#### Interfaces

##### Visão Geral do Módulo

![Interface Principal de Logística](images/interfaces/logistica/interface-logistica.png "Dashboard Principal do Módulo de Logística")

---

##### Etapa 1: Requisições de Compra

| | |
|:---:|:---:|
| ![Requisição de Compra - Formulário](images/interfaces/logistica/interface-requisicoes-1.png "Formulário de Criação de Requisição") | ![Requisição de Compra - Lista](images/interfaces/logistica/interface-requisicoes-2.png "Lista de Requisições") |

---

##### Etapa 2: Ordens de Compra

| | |
|:---:|:---:|
| ![Ordens de Compra - Lista Principal](images/interfaces/logistica/interface-ordens-de-compra.png "Listagem de Ordens de Compra") | ![Ordens de Compra - Detalhes](images/interfaces/logistica/interface-ordens-de-compra-2.png "Visualização de Detalhes da Ordem") |

| |
|:---:|
| ![Ordens de Compra - Acompanhamento](images/interfaces/logistica/interface-ordens-de-compra-3.png "Status e Acompanhamento da Ordem") |

| |
|:---:|
| ![Ordens de Compra - Modal de Ação](images/interfaces/logistica/interface-ordens-de-compra-modal.png "Modal de Edição/Ação") |

---

##### Etapa 3: Recebimento de Materiais

| | |
|:---:|:---:|
| ![Recebimento - Conferência](images/interfaces/logistica/interface-recebimento-1.png "Tela de Conferência de Itens") | ![Recebimento - Documentação](images/interfaces/logistica/interface-recebimento-2.png "Registro de Nota Fiscal e Observações") |

---

##### Fornecedores

![Gestão de Fornecedores](images/interfaces/logistica/interface-fornecedores.png "Interface de Gerenciamento de Fornecedores")

---

##### Etapa 4: Gestão de Inventário

![Inventário em Tempo Real](images/interfaces/logistica/interface-inventario.png "Dashboard de Estoque e Inventário")
