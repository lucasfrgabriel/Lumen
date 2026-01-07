### 3.3.1 Processo 1 – Planejamento: Centralização e gestão do cronograma de obras

_O processo de Planejamento na plataforma Lúmen é o núcleo central para a criação, visualização e gestão de todas as obras. Ele permite que os gestores de projeto criem um novo cronograma do zero ou a partir de modelos pré-definidos (templates), garantindo padronização e agilidade. Por padrão, um novo projeto criado com um template já carrega as etapas e tarefas mais comuns de uma obra fotovoltaica.
A interface principal exibe um painel com a listagem de todas as obras e, ao selecionar uma, apresenta seu cronograma detalhado em um formato visual, como um gráfico de Gantt. O gestor pode então adicionar, editar ou remover etapas e tarefas, definir prazos, alocar responsáveis e estabelecer dependências. Após realizar as alterações, o gestor deve salvar para que o cronograma seja atualizado em tempo real para toda a equipe._


![processo 2: Modelagem BPMN: Planejamento e Gestão de Cronograma de Obras](images/processo-1-planejamento.png "Modelo BPMN do Processo 1.")

---

#### Detalhamento das atividades

**Etapa 1: Visualizar portfólio e criar nova obra**

O gestor acessa a tela principal de planejamento, onde pode visualizar todas as obras em andamento e iniciar o cadastro de uma nova.

| Campo | Tipo | Restrições | Valor default |
| :--- | :--- | :--- | :--- |
| `nomeObra` | Texto | Obrigatório | - |
| `selecionarCliente` | Seleção única (com busca) | Busca na base de clientes cadastrados | - |
| `tipoObra` | Seleção única | Lista pré-definida (Residencial, Comercial, Industrial, Rural) | Residencial |
| `usarTemplate` | Checkbox | Seleção booleana | `true` |
| `selecionarTemplate` | Seleção única | Visível se `usarTemplate` for `true` | Template Padrão |

**Etapa 2: Definir etapas e tarefas do cronograma**

Nesta tela, o gestor trabalha sobre o cronograma da obra. A interface permite a edição em linha das tarefas e a adição de novas.

| Campo | Tipo | Restrições | Valor default |
| :--- | :--- | :--- | :--- |
| `nomeTarefa` | Texto | Obrigatório | - |
| `selecionarEtapa`| Seleção única | Lista de etapas do projeto (Homologação, Compras, etc.) | - |
| `dataInicio` | Data | Formato `dd-mm-aaaa` | Data atual |
| `dataFim` | Data | Formato `dd-mm-aaaa`, deve ser >= `dataInicio` | Data atual + 1 dia |
| `selecionarResponsavel` | Seleção única | Lista de usuários cadastrados no sistema | - |
| `adicionarDependencia` | Seleção múltipla (com busca) | Busca nas tarefas existentes no cronograma | - |


| Comandos | Destino | Tipo |
| :--- | :--- | :--- |
| `salvarCronograma`| Cronograma é atualizado e visível para a equipe | `default` |
| `cancelarAlteracoes`| Alterações são descartadas, processo é finalizado | `cancel` |
| `adicionarNovaTarefa`| Adiciona uma nova linha editável à lista de tarefas | `action` |


**Etapa 3: Visualizar cronograma da obra atualizado**
Após salvar, o gestor e a equipe visualizam o cronograma finalizado e interativo, com todas as informações consolidadas.

| Campo | Tipo | Restrições | Valor default |
| :--- | :--- | :--- | :--- |
| `nomeObra` | Texto (somente leitura) | - | - |
| `clienteObra` | Texto (somente leitura) | - | - |
| `visualizacaoGantt` | Gráfico interativo | Exibe etapas, tarefas, prazos e dependências | - |
| `listaTarefas` | Tabela | Exibe detalhes de cada tarefa em formato de lista | - |


| Comandos | Destino | Tipo |
| :--- | :--- | :--- |
| `acessarFinanceiro`| Enviar para **Processo Financeiro** da obra | `navigation` |
| `verificarLogistica` | Enviar para **Processo de Logística** da obra | `navigation` |
| `editarCronograma` | Retornar para a Etapa 2 (Edição do Cronograma) | `action` |


---

#### Telas
![Tela 01](images/interfaces/tela01_processo01.png "Tela 1.")
![Tela 02](images/interfaces/tela02_processo01.png "Tela 2.")
![Tela 03](images/interfaces/tela03_processo01.png "Tela 3.")
![Tela 04](images/interfaces/tela04_processo01.png "Tela 4.")
![Tela 05](images/interfaces/tela05_processo01.png "Tela 5.")
![Tela 06](images/interfaces/tela06_processo01.png "Tela 6.")
![Tela 07](images/interfaces/tela07_processo01.png "Tela 7.")
![Tela 08](images/interfaces/tela08_processo01.png "Tela 8.")
![Tela 09](images/interfaces/tela09_processo01.png "Tela 9.")
![Tela 10](images/interfaces/tela10_processo01.png "Tela 10.")