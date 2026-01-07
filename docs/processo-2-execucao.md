### 3.3.2 Processo 2 – Gestão Executiva da Obra

O processo de Gestão Executiva na plataforma Lúmen é focado na equipe de campo e utiliza um aplicativo móvel como ferramenta principal, projetado com base nos princípios de User-Centered Design. Ele permite que técnicos e instaladores atualizem o status das tarefas em tempo real, enviem registros fotográficos como evidência do progresso e reportem ocorrências de forma estruturada e imediata. A plataforma centraliza o acesso a informações essenciais, como manuais, projetos e contatos, substituindo canais de comunicação informais. Isso garante que as atividades de campo e do escritório estejam perfeitamente sincronizadas, aumentando a produtividade e reduzindo erros de execução.

![Processo 2: Execução: coordenação em campo e comunicação em tempo real](images/processo-2-execucao.png "Modelo BPMN do Processo 2.")

#### Detalhamento das atividades

**Etapa 1:  Acessar tarefas e informações da obra no aplicativo**

O técnico de campo acessa o aplicativo móvel, onde visualiza as obras e tarefas que lhe foram atribuídas, com acesso direto a todos os documentos e informações necessárias para a execução.

| Campo | Tipo | Restrições | Valor default |
| :--- | :--- | :--- | :--- |
| `listaMinhasObras` | Lista de seleção | Exibe obras atribuídas ao usuário logado | - |
| `listaTarefasAtribuidas` | Dashboard interativo | Exibe tarefas da obra selecionada, priorizadas por data | - |
| `acessarDocumentacao` | Link/Botão | Abre a biblioteca de documentos da obra (manuais, projetos) | - |
| `buscarTarefa` | Texto (com busca) | Permite buscar uma tarefa específica pelo nome ou código | - |

**Etapa 2: Executar e atualizar status da tarefa**

Ao selecionar uma tarefa, o usuário pode visualizar todos os seus detalhes e, mais importante, atualizar seu andamento em tempo real, adicionando evidências e observações.

| Campo | Tipo | Restrições | Valor default |
| :--- | :--- | :--- | :--- |
| `detalhesTarefa` | Texto (somente leitura) | Exibe nome, descrição e prazos da tarefa selecionada | - |
| `alterarStatus` | Seleção única | Lista pré-definida (A Fazer, Em Andamento, Concluída, Bloqueada) | Status atual |
| `adicionarRegistro` | Upload de arquivo | Permite upload de fotos ou vídeos da galeria ou câmera | - |
| `adicionarObservacao`| Área de texto | Campo para adicionar notas ou observações sobre a tarefa | - |

| Comandos | Destino | Tipo |
| :--- | :--- | :--- |
| `salvarAtualizacao`| Status e registros são salvos e sincronizados com a plataforma | `default` |
| `reportarOcorrencia`| Abre a Etapa 3 (Reportar Ocorrência) | `action` |
| `voltar`| Retorna para a Etapa 1 (Lista de Tarefas) sem salvar | `cancel` |

**Etapa 3: Reportar uma ocorrência**

Caso encontre um problema (ex: falta de material, problema técnico), o técnico pode reportá-lo de forma estruturada, garantindo que a gestão seja notificada instantaneamente para tomar uma providência.

| Campo | Tipo | Restrições | Valor default |
| :--- | :--- | :--- | :--- |
| `tipoOcorrencia` | Seleção única | Lista (Falta de Material, Problema Técnico, Segurança, Outros) | - |
| `descricaoOcorrencia` | Área de texto | Obrigatório, mínimo de 20 caracteres | - |
| `anexarEvidencia` | Upload de arquivo | Permite anexar fotos/vídeos que comprovem a ocorrência | - |
| `nivelUrgencia` | Seleção única | Lista (Baixa, Média, Alta) | Média |

| Comandos | Destino | Tipo |
| :--- | :--- | :--- |
| `enviarRelatorio`| Ocorrência é registrada e notifica o gestor responsável | `default` |
| `cancelarRelatorio`| Descarta a ocorrência e retorna para a Etapa 2 (Detalhes da Tarefa) | `cancel` |
