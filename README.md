# Lúmen

O crescimento exponencial do setor de energia solar no Brasil evidencia a necessidade de modernizar a gestão de projetos, atualmente marcada pela fragmentação de informações e processos manuais. Este trabalho descreve o desenvolvimento do Lúmen, uma aplicação web responsiva cujo objetivo é centralizar e otimizar o gerenciamento de obras fotovoltaicas. A plataforma integra, em tempo real, o controle de cronogramas, custos, estoque e equipes, consolidando informações e processos. Como resultado, o Lúmen proporciona uma visão unificada do projeto para todos os envolvidos, desde diretores a instaladores, aumentando a eficiência operacional e a previsibilidade dos resultados

## Integrantes

* Anna Chandra Felício Teixeira
* David Olinda Pomine
* Kaio Ferreira Soares
* Lucas Gabriel de Oliveira Franco
* Luis Gustavo Oliveira Costa

## Professor

* Joana Gabriela Ribeiro de Souza
* Michelle Hanne Soares de Andrade

## Acesso Online
O sistema pode ser acessado em: **[lumenoem.com.br](https://lumenoem.com.br)**

Ao criar uma nova conta, a verificação por email foi desativada para facilitar o acesso ao sistema para apresentações e testes, portanto quando solicitado o código de verificação, basta voltar a tela inicial e fazer o login.
Iniciando a sessão pela primeira vez, vá nas configurações e habilite as permissões para permitir acesso à visualização das páginas.

## Instruções de utilização

### Pré-requisitos

Certifique-se de ter instalado em sua máquina:

- **Java 21** ou superior
- **Node.js 18+** e **npm**
- **Docker** e **Docker Compose**
- **Maven** (opcional, o projeto inclui Maven Wrapper)

### Configuração do Ambiente

#### 1. Clone o repositório

```bash
git clone https://github.com/ICEI-PUC-Minas-PMGES-TI/pmg-es-2025-2-ti2-3740100-lumen.git
cd pmg-es-2025-2-ti2-3740100-lumen
```

#### 2. Configurar o Banco de Dados

Inicie o PostgreSQL usando Docker Compose:

```bash
docker-compose up -d
```

Isso criará um container PostgreSQL com as seguintes configurações:
- **Host:** localhost
- **Porta:** 5432
- **Database:** lumendb
- **Usuário:** lumen
- **Senha:** password

#### 3. Configurar o Backend

Navegue até o diretório do backend:

```bash
cd src/back/lumen
```

**Opção 1 - Usando o script (Windows):**
```bash
../../start-backend.bat
```

**Opção 2 - Manualmente:**
```bash
# Compile o projeto
mvn clean install -DskipTests

# Execute a aplicação
mvn spring-boot:run
```

O backend estará disponível em: `http://localhost:8080`

Documentação da API (Swagger): `http://localhost:8080/swagger-ui.html`

#### 4. Configurar o Frontend

Abra um novo terminal e navegue até o diretório do frontend:

```bash
cd src/front
```

Instale as dependências:

```bash
npm install
```

**Opção 1 - Usando o script (Windows):**
```bash
../../start-frontend.bat
```

**Opção 2 - Manualmente:**
```bash
# Modo desenvolvimento
npm run dev

# Ou modo produção
npm run build
npm start
```

O frontend estará disponível em: `http://localhost:3000`

### Executar Testes

**Backend:**
```bash
cd src/back/lumen
mvn test
```

**Frontend:**
```bash
cd src/front
npm run lint
```

### Parar a Aplicação

Para parar o banco de dados:
```bash
docker-compose down
```

### Troubleshooting

- **Erro de conexão com banco:** Verifique se o Docker está rodando e o container PostgreSQL está ativo com `docker ps`
- **Porta já em uso:** Verifique se as portas 8080 (backend), 3000 (frontend) e 5432 (banco) não estão sendo usadas por outros processos
- **Erro de compilação Java:** Confirme que está usando Java 21 com `java -version`
- **Erro de dependências Node:** Tente deletar `node_modules` e `package-lock.json`, depois execute `npm install` novamente

## Histórico de versões

* 1.0.0
    * Implementação completa do sistema Lúmen
    * Sistema RBAC de gerenciamento de usuários e permissões
    * Gestão completa de cargos e configurações
    * Módulo de logística com registro de entrada de materiais
    * Módulo financeiro com controle de orçamento e despesas
    * Sistema de agenda para gestão de compromissos
    * Relatórios com filtros de data e indicadores de desempenho
    * Correções na edição e criação de obras, tarefas e ordens de compra
    * Melhorias no layout e experiência do usuário
    * Atualização completa da documentação com instruções de utilização

* 0.9.0
    * Implementação de indicadores de desempenho
    * Percentual de tarefas concluídas no prazo
    * Percentual do orçamento consumido
    * Tela de relatórios com visualizações
    * Correções em controllers (Cliente, Cronograma, Obra, Estoque, Tarefa)
    * Atualização dos indicadores de desempenho

* 0.8.0 
    * Dashboard com cards de KPIs
    * Geração de relatórios em PDF
    * Gráfico de Gantt para cronogramas
    * Interfaces do sistema e processos 1 e 4

* 0.7.0
    * Módulo de agenda
    * Sistema de notificação por email para ocorrências
    * Visualização, edição e exclusão de ocorrências
    * Endpoints para progresso de tarefas e indicadores financeiros

* 0.6.0
    * Módulo de logística
    * Registro de entrada de materiais
    * Gerenciamento de itens e ordens de compra
    * Entidades Fornecedor, RequisicaoCompra e ItemOrdemCompra

* 0.5.0
    * Sistema de gestão de projetos (obras)
    * Criação e atualização de tarefas com dependências
    * Cronograma com atualização em lote
    * Upload e gerenciamento de documentos de obra
    * Endpoints para listagem de obras e tarefas por técnico

* 0.4.0 
    * Sistema de ocorrências
    * Anexos de ocorrências
    * Endpoints GET e POST para ocorrências
    * Formulários de tarefas no frontend

* 0.3.0
    * Sistema de autenticação com JWT
    * Dashboard de projetos
    * Criação e visualização de projetos
    * Templates de cronograma

* 0.2.0 
    * Configuração de conexão com PostgreSQL
    * Entidades do domínio (Usuario, Cliente, Obra, Tarefa, Etapa, DocumentoObra)
    * Repositories e controllers básicos
    * Cliente service com requisições GET

* 0.1.0 
    * Modelagem de processos de negócio (BPMN)
    * Modelo de dados e arquitetura da solução
    * Definição de tecnologias (Spring Boot 3.5.6, Next.js 15, PostgreSQL)
    * Configuração inicial do projeto
    * Setup: Estrutura Spring Boot e Next.js

