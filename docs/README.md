# Lúmen


**Anna Chandra Felício Teixeira, annaftteixeira@gmail.com**

**David Olinda Pomine, olindapominedavid@gmail.com**

**Kaio Ferreira Soares, kaioferreirasoares78@gmail.com**

**Lucas Gabriel de Oliveira Franco, lucasfrgabriel@gmail.com**

**Luis Gustavo Oliveira Costa, luisgustavooliveiracosta14@gmail.com**


---

Professores:

**Joana Gabriela Ribeiro de Souza**

**Michelle Hanne Soares de Andrade**

---

_Curso de Engenharia de Software_

_Instituto de Informática e Ciências Exatas – Pontifícia Universidade Católica de Minas Gerais (PUC MINAS), Belo Horizonte – MG – Brasil_

---

_**Resumo**. O crescimento exponencial do setor de energia solar no Brasil evidencia a necessidade de modernizar a gestão de projetos, atualmente marcada pela fragmentação de informações e processos manuais. Este trabalho descreve o desenvolvimento do Lúmen, uma aplicação web responsiva cujo objetivo é centralizar e otimizar o gerenciamento de obras fotovoltaicas. A plataforma integra, em tempo real, o controle de cronogramas, custos, estoque e equipes, consolidando informações e processos. Como resultado, o Lúmen proporciona uma visão unificada do projeto para todos os envolvidos, desde diretores a instaladores, aumentando a eficiência operacional e a previsibilidade dos resultados._

---


## 1. Introdução

O presente trabalho descreve o desenvolvimento de um software de gerenciamento de obras, denominado Lúmen, projetado em parceria com a empresa Templária Solar para atender às particularidades do setor fotovoltaico. A aplicação foi concebida como uma ferramenta multiplataforma e responsiva, garantindo acesso e usabilidade otimizados em dispositivos desktop e móveis. O objetivo principal é centralizar e otimizar as etapas de planejamento, execução e monitoramento de projetos de instalação de sistemas fotovoltaicos, desde a prospecção inicial até a conclusão da obra e a manutenção pós-instalação.

A crescente demanda por energia solar e a complexidade inerente à gestão de projetos de instalação justificam a criação de uma solução tecnológica robusta e adaptável. O Lúmen buscará integrar funcionalidades essenciais como gestão de equipes, controle de estoque de equipamentos, acompanhamento de cronogramas, monitoramento financeiro e geração de relatórios de progresso.

A natureza responsiva do Lúmen permitirá que gestores de projeto e equipes de campo da Templária Solar acessem informações críticas em tempo real, independentemente de sua localização. Isso facilitará a tomada de decisões ágil, a comunicação eficiente entre os stakeholders e a identificação precoce de possíveis gargalos ou desvios do plano original. A pesquisa e o desenvolvimento do software são fundamentados na necessidade de aumentar a eficiência operacional, reduzir custos e mitigar riscos em projetos fotovoltaicos, contribuindo para a profissionalização e escala do setor.

### 1.1 Contextualização

Nos últimos anos, o debate sobre a sustentabilidade e a busca por fontes de energia renováveis impulsionaram a energia solar a um patamar de destaque global. A Agência Internacional de Energia (IEA) aponta a fonte como um dos pilares da transição energética mundial, com projeções de crescimento expressivas. Conforme relatório da agência, "a energia solar fotovoltaica aumentou na taxa mais rápida de todas as fontes, 46% em 2024, e esperamos uma taxa média de crescimento anual de 22% de 2025 a 2027" [1.1].

No Brasil, esse cenário é ainda mais acentuado. O país se destaca por uma matriz elétrica predominantemente limpa, que atingiu 88,2% de renovabilidade em 2024, segundo o Balanço Energético Nacional (BEN). A geração solar fotovoltaica, especificamente, alcançou 70,7 TWh em 2024, representando um aumento de 39,6% em relação ao ano anterior [1.2]. Esse crescimento exponencial, impulsionado por uma maior acessibilidade e eficiência tecnológica, posiciona o setor como um pilar fundamental da economia e da sustentabilidade nacional.

No entanto, a rápida ascensão do mercado traz consigo desafios significativos. A gestão de múltiplos projetos, o controle rigoroso de insumos, o alinhamento de equipes em campo e o cumprimento de prazos tornam-se obstáculos à medida que as operações ganham escala. A complexidade de coordenar todas essas variáveis em tempo real exige uma modernização dos processos, onde a transformação digital não é apenas uma opção, mas uma necessidade estratégica para manter a competitividade e a eficiência operacional.

É nesse cenário que o presente projeto se insere. O desenvolvimento do Lúmen, uma aplicação web responsiva, representa uma solução direta e inovadora para esses desafios. A plataforma foi concebida para oferecer uma gestão completa e integrada de obras de sistemas de energia solar, centralizando todas as etapas — do planejamento à execução — em um único ambiente digital. Sua arquitetura responsiva garante que a ferramenta possa ser utilizada de forma otimizada em desktops, smartphones e tablets, assegurando que gestores e equipes de campo tenham acesso a informações críticas, automatizem fluxos de trabalho e tomem decisões ágeis. O sistema busca, portanto, contribuir diretamente para a modernização e a excelência na gestão do setor fotovoltaico.

### 1.2 Problema

Apesar do crescimento exponencial do mercado fotovoltaico, a ausência de ferramentas de gestão integradas representa um gargalo significativo para a eficiência operacional. Por se tratar de um mercado relativamente novo, a elaboração de escopos e prazos é frequentemente incerta, tornando a gestão de projetos um dos pontos mais críticos para o sucesso. O desafio de gerenciar instalações, que envolvem logística complexa e equipes multidisciplinares, é agravado por métodos de trabalho desarticulados, que resultam em perda de produtividade, aumento dos riscos operacionais e uma barreira à expansão. A ineficiência no gerenciamento de obras impede que as empresas aproveitem plenamente o potencial de crescimento do mercado, pois os recursos são desperdiçados em tarefas administrativas repetitivas e na correção de falhas que poderiam ser evitadas. O problema central a ser abordado por este trabalho, portanto, é a necessidade premente de uma ferramenta de gestão de obras fotovoltaicas integrada, responsiva e em tempo real que consolide todas as informações e processos essenciais, permitindo que as empresas do setor escalem suas operações com eficiência, previsibilidade e menor risco.

### 1.3 Objetivo geral

O objetivo geral deste trabalho é desenvolver uma aplicação web responsiva, denominada Lúmen, para a gestão integrada e em tempo real de obras de instalação de sistemas fotovoltaicos, visando otimizar processos, centralizar informações e aumentar a eficiência operacional de empresas do setor.

#### 1.3.1 Objetivos específicos

Para alcançar o objetivo geral, este trabalho se propõe a:

- Levantar e analisar os requisitos: Utilizar técnicas de elicitação de requisitos, como entrevistas, para identificar as necessidades funcionais e não funcionais dos stakeholders e traduzi-las em especificações claras para o sistema.

- Projetar uma arquitetura de software responsiva: Empregar tecnologias web modernas e princípios de design responsivo para garantir uma experiência de usuário otimizada e consistente em desktops, tablets e smartphones.

- Desenvolver e implementar funcionalidades-chave: Codificar os módulos essenciais do sistema, incluindo gestão de cronogramas (Gráficos de Gantt), controle de estoque, alocação de equipes e geração de relatórios de progresso.

- Validar a aplicação: Executar um plano de testes abrangente, incluindo testes funcionais para verificar a conformidade com os requisitos e testes de usabilidade para garantir que a interface seja intuitiva e eficaz para os diferentes perfis de usuário.

- Implementar um sistema de rastreamento de custos: Desenvolver módulos para a criação de orçamentos e o acompanhamento de despesas em tempo real, fornecendo uma visão clara da saúde financeira dos projetos.

- Integrar um módulo de relatórios e dashboards: Criar painéis visuais e personalizáveis para a análise de dados, permitindo a geração de insights sobre a produtividade e o desempenho geral das obras.

- Planejar e executar a implantação: Definir uma estratégia para a implantação segura e escalável da aplicação em um ambiente de produção, garantindo sua disponibilidade e confiabilidade para os usuários.

### 1.4 Justificativas

O desenvolvimento do Lúmen se justifica por sua relevância estratégica em um setor que, apesar do crescimento físico, enfrenta uma projeção de queda nos investimentos para 2025, segundo o jornal O Globo, de R$54,9 bilhões em 2024 para R$ 39,4 bilhões [1.3]. Este cenário intensifica a necessidade de eficiência, tornando a otimização de recursos um fator crítico de competitividade. A automação e centralização de processos, que hoje são fragmentados, representam uma oportunidade direta para reduzir custos e mitigar riscos operacionais.

Do ponto de vista econômico, a ferramenta visa solucionar ineficiências que geram custos diretos e indiretos. A implementação de sistemas de gestão integrados (ERP/PMIS) em setores análogos, como o da construção civil, demonstra um impacto positivo na maturidade organizacional, melhorando o fluxo de informação e a integração entre departamentos. Ao agilizar a comunicação e otimizar a alocação de recursos, o Lúmen permitirá que a Templária Solar execute mais projetos em menor tempo, com maior previsibilidade financeira e controle de custos.

A principal contribuição deste trabalho é a criação de uma ferramenta prática, desenvolvida para as necessidades reais do setor. A natureza responsiva da aplicação é um diferencial fundamental, preenchendo uma lacuna ao tornar a gestão de projetos acessível em tempo real para todos os envolvidos, do escritório ao canteiro de obras, um desafio constante em projetos de infraestrutura.

## 2. Participantes do processo

Para garantir que o Lúmen seja uma ferramenta eficaz e centrada no usuário, o processo de desenvolvimento foi guiado pela criação de Personas. Esta metodologia de engenharia de software consiste em criar perfis fictícios, baseados em dados reais, que representam os diferentes grupos de usuários (stakeholders) do sistema. As personas ajudam a evitar o "design autorreferencial", onde os desenvolvedores criam para si mesmos, e garantem que as funcionalidades atendam às necessidades e motivações de cada público-alvo.

| Persona | Perfil | Papel no Sistema | Jornada de Uso |
|---------|--------|------------------|----------------|
| **Diretores** | Indivíduos na faixa dos 30 a 50 anos, com formação superior em Administração, Engenharia ou áreas correlatas. Possuem visão estratégica e estão focados em resultados, rentabilidade, expansão e inovação tecnológica. Preocupam-se com indicadores de ROI, satisfação do cliente e posicionamento competitivo da empresa. | Acessam dashboards executivos com visão macro do negócio. Consultam relatórios estratégicos (financeiros, produtividade, performance das obras) e usam o sistema para apoiar tomadas de decisão. Interação pontual, mas de alto impacto. | **Jornada:** Acessam o sistema semanal ou mensalmente → Consultam dashboards e relatórios estratégicos → Tomam decisões sobre expansão, investimentos e melhorias. |
| **Supervisores de Obras** | Profissionais entre 25 e 40 anos, com formação técnica ou superior em andamento. Experientes em gestão de equipes e logística, são o elo entre campo e escritório. Valorizam organização e comunicação eficiente. | Usuários mais ativos no sistema. Gerenciam cronogramas, atribuem tarefas a instaladores, monitoram materiais em estoque, registram imprevistos e atualizam status em tempo real. Usam versão desktop e mobile diariamente. | **Jornada:** Iniciam o dia revisando cronograma → Distribuem tarefas → Acompanham execução em tempo real → Registram ocorrências e ajustes → Encerram o dia atualizando progresso da obra. |
| **Instaladores de Sistemas Fotovoltaicos** | Equipes próprias ou terceirizadas, entre 20 e 40 anos, com ensino fundamental ou médio. Profissionais práticos, focados na execução em campo. Pouco familiarizados com relatórios, mas ágeis em apps móveis. | Acesso simplificado via mobile. Consultam tarefas designadas, registram conclusão de etapas, atualizam uso de materiais e reportam fotos/status das instalações. Interação rápida, voltada à operação. | **Jornada:** Chegam à obra → Abrem app para ver tarefas → Executam instalação → Atualizam status com fotos e checklists → Reportam conclusão ao supervisor. |
| **Orçamentistas** | Profissionais de 25 a 40 anos, com ensino superior em Engenharia, Administração ou áreas correlatas. Detalhistas, organizados e orientados a custos. Trabalham em conjunto com diretores e supervisores. | Alimentam o sistema com dados de preços de equipamentos, mão de obra e serviços. Geram orçamentos detalhados, simulam cenários e acompanham a diferença entre custos planejados e realizados. | **Jornada:** Inserem dados de custos e cotações → Geram orçamentos → Validam cenários com diretores → Monitoram custos em execução → Ajustam estimativas conforme necessário. |
| **Cliente Final** | Proprietário do imóvel (residencial, comercial ou industrial). Idade variada (30+), com pouco conhecimento técnico. Busca transparência, clareza e confiabilidade no investimento em energia solar. | Possui acesso simplificado com interface amigável. Pode acompanhar status do projeto (planejamento, instalação, conclusão), visualizar fotos, consultar documentos (contratos, relatórios) e se comunicar com a Templária. | **Jornada:** Acessam sistema pelo app ou web → Visualizam status da obra → Acompanham marcos com fotos e notificações → Consultam documentos → Recebem confirmação de conclusão. |


## 3. Modelagem do processo de negócio

### 3.1. Análise da situação atual

A análise da situação atual em empresas especializadas em instalação de sistemas fotovoltaicos, com foco no estudo de caso da Templária Solar, revela um conjunto de desafios operacionais que limitam a escalabilidade e a eficiência. Tais desafios, embora observados em uma organização específica, são representativos de um problema setorial mais amplo, derivado da rápida expansão do mercado e da consequente necessidade de profissionalização da gestão de projetos. O diagnóstico foi estruturado em quatro eixos problemáticos inter-relacionados.

#### 3.1.1. Fragmentação da informação e ausência de padronização de processos
O gerenciamento dos projetos caracteriza-se pela pulverização de dados em silos informacionais, que incluem planilhas eletrônicas, serviços de e-mail, aplicativos de mensagens instantâneas e registros físicos. Essa descentralização impede a consolidação de uma visão holística do portfólio de projetos, gerando inconsistências e demandando esforço manual para a conciliação de informações. A ausência de um fluxo de trabalho padronizado para etapas críticas, como o processo de orçamento e de homologação junto à concessionária de energia, resulta em alta variabilidade nos prazos e dificulta o rastreamento do status real de cada obra, um pilar fundamental da gestão de projetos segundo o guia PMBOK® (PMI, 2021) [1.4].

#### 3.1.2. Desconexão entre o controle financeiro e a execução física
Constata-se a inexistência de um mecanismo sistematizado para a análise comparativa entre os custos orçados e os custos incorridos ao longo da execução do projeto. O controle financeiro opera de forma desvinculada do acompanhamento do avanço físico, o que impede a aplicação de técnicas de gestão de valor agregado (Earned Value Management - EVM) e a identificação tempestiva de desvios orçamentários. Tal lacuna compromete a previsibilidade financeira e a análise de rentabilidade por projeto, elementos cruciais para a tomada de decisão estratégica.

#### 3.1.3. Inadequação tecnológica e barreiras de adoção pelo usuário
As ferramentas tecnológicas em uso mostram-se inadequadas às especificidades do setor. Softwares de gestão de obras civis, embora apresentem boa usabilidade em dispositivos móveis, não contemplam as particularidades dos projetos fotovoltaicos. Por outro lado, a tentativa de implementação de plataformas genéricas de gestão de projetos (e.g., Trello, Monday.com) resultou em baixa adesão. A hipótese para tal rejeição reside no fenômeno de feature fatigue, onde o excesso de funcionalidades e a complexidade da interface geram uma sobrecarga cognitiva no usuário, criando barreiras para a adoção da tecnologia, especialmente pelas equipes de campo (THOMPSON; HAMILTON; RUST, 2005) [1.5].

#### 3.1.4. Falhas na comunicação e na gestão do conhecimento do projeto
A comunicação entre as equipes de campo e o escritório é predominantemente informal e assíncrona, o que leva à perda de registros e decisões relevantes. A ausência de um repositório centralizado para o histórico do projeto, incluindo registros fotográficos, ocorrências e soluções aplicadas, dificulta não apenas a rastreabilidade e a responsabilização (accountability), mas também a gestão do conhecimento organizacional. Consequentemente, atividades de pós-venda, como o gerenciamento de garantias e manutenções, tornam-se reativas e ineficientes.

### 3.2. Descrição geral da proposta de solução

Com base no diagnóstico, propõe-se a Plataforma Lúmen, um sistema de gestão integrado, com abordagem mobile-first, desenhado para solucionar as lacunas operacionais identificadas. A agregação de valor da plataforma é estruturada a partir da otimização de cinco processos essenciais: Planejamento, Execução, Financeiro, Logística e Geração de Relatórios.

#### 3.2.1. Processo de PLANEJAMENTO: Centralização e gestão do cronograma de obras
A Lúmen atuará como um repositório único de verdade (Single Source of Truth), centralizando todas as informações e documentos do projeto. Neste módulo, a plataforma permitirá a criação de cronogramas detalhados a partir de templates padronizados para obras fotovoltaicas. Isso garantirá a visibilidade completa do portfólio de projetos, facilitando a alocação de recursos, a definição de prazos realistas e o acompanhamento de dependências entre tarefas, mitigando diretamente o problema da fragmentação e da falta de padronização.

#### 3.2.2. Processo de EXECUÇÃO: Coordenação em campo e comunicação em tempo real
Com foco na experiência do usuário (User-Centered Design), o aplicativo móvel da Lúmen será a principal ferramenta da equipe de campo. Ele permitirá a atualização do status das tarefas em tempo real, o envio de registros fotográficos e o reporte de ocorrências de forma estruturada. A plataforma otimizará a coordenação da equipe ao fornecer a todos os envolvidos acesso imediato às informações essenciais (como manuais técnicos, projetos atualizados e contatos), substituindo a comunicação informal por um canal oficial e rastreável. Isso garante que as atividades de campo e do escritório estejam perfeitamente sincronizadas, aumentando a produtividade e reduzindo erros de execução.

#### 3.2.3. Processo de LOGÍSTICA: Gestão de suprimentos e controle de estoque
Este módulo é dedicado à gestão do ciclo de vida dos materiais. A Lúmen permitirá o planejamento e a requisição de compras, o rastreamento de ordens de compra desde o pedido ao fornecedor até o recebimento físico dos materiais, e a gestão do inventário em tempo real. Cada item recebido pode ser alocado a um projeto específico ou ao estoque central. A plataforma gerará alertas para níveis baixos de estoque e fornecerá dados para um planejamento de compras mais eficiente (just-in-time), assegurando que os materiais corretos estejam disponíveis no momento certo, evitando atrasos na execução e otimizando o capital de giro da empresa.

#### 3.2.4. Processo FINANCEIRO: Controle de custos e dos estoques
Este módulo integrará o controle orçamentário à gestão de materiais. A plataforma permitirá o registro do orçamento inicial e o lançamento de todos os custos incorridos, fornecendo uma análise comparativa de "Orçado vs. Realizado" em tempo real. Adicionalmente, o sistema fará a gestão do estoque de equipamentos e materiais, dando baixa nos itens utilizados em cada obra. Essa dupla funcionalidade oferece um controle financeiro preciso sobre os custos diretos e sobre o capital imobilizado em estoque.

#### 3.2.5. Processo de RELATÓRIOS: Dashboards para as partes interessadas
A plataforma consolidará os dados coletados de todos os processos para gerar análises e relatórios para os diferentes níveis da organização. Serão disponibilizados dashboards operacionais para gestores de projetos (com status de cronogramas e tarefas), relatórios financeiros para a diretoria (com rentabilidade por projeto e fluxo de caixa) e sumários executivos para as partes interessadas (stakeholders) externas. Essa capacidade analítica transforma dados operacionais em inteligência de negócio, suportando uma tomada de decisão mais estratégica e assertiva.

### 3.3. Modelagem dos processos

[PROCESSO 1 - Planejamento: Centralização e gestão do cronograma de obras](https://github.com/ICEI-PUC-Minas-PMGES-TI/pmg-es-2025-2-ti2-3740100-lumen/blob/main/docs/processo-1-planejamento.md)

[PROCESSO 2 - Execução: coordenação em campo e comunicação em tempo real](https://github.com/ICEI-PUC-Minas-PMGES-TI/pmg-es-2025-2-ti2-3740100-lumen/blob/main/docs/processo-2-execucao.md)

[PROCESSO 3 - Logística: Gestão de suprimentos e controle de estoque](https://github.com/ICEI-PUC-Minas-PMGES-TI/pmg-es-2025-2-ti2-3740100-lumen/blob/main/docs/processo-3-logistica.md)

[PROCESSO 4 - Financeiro: Controle de custos e gestão de estoque](https://github.com/ICEI-PUC-Minas-PMGES-TI/pmg-es-2025-2-ti2-3740100-lumen/blob/main/docs/processo-4-financeiro.md)

[PROCESSO 5 - Relatórios: Dashboards para as partes interessadas](https://github.com/ICEI-PUC-Minas-PMGES-TI/pmg-es-2025-2-ti2-3740100-lumen/blob/main/docs/processo-5-relatorios.md)

## 4. Projeto da solução

_O documento a seguir apresenta o detalhamento do projeto da solução. São apresentadas duas seções que descrevem, respectivamente: modelo relacional e tecnologias._

[Projeto da solução](solution-design.md "Detalhamento do projeto da solução: modelo relacional e tecnologias.")


## 5. Indicadores de desempenho

_O documento a seguir apresenta os indicadores de desempenho dos processos._

[Indicadores de desempenho dos processos](performance-indicators.md)


## 6. Interface do sistema

_A sessão a seguir apresenta a descrição do produto de software desenvolvido._ 

[Documentação da interface do sistema](interface.md)

## 7. Conclusão

O desenvolvimento do Lúmen cumpriu com êxito o objetivo de entregar uma aplicação web capaz de modernizar e integrar a gestão de obras de energia solar, atendendo às demandas específicas de eficiência e controle exigidas pelo setor. A principal contribuição do trabalho foi a mitigação da fragmentação de informações através da centralização dos processos de planejamento, execução, logística e financeiro em um único ambiente digital.
A execução deste projeto proporcionou à equipe uma compreensão aprofundada sobre a complexidade das regras de negócio que regem o mercado fotovoltaico, exigindo um esforço significativo na tradução de necessidades logísticas e operacionais em requisitos de software funcionais. Durante o desenvolvimento, observou-se que o maior desafio técnico não residiu apenas na codificação, mas na criação de uma interface de usuário (UI/UX) que fosse intuitiva o suficiente para garantir a adesão das equipes de campo, superando barreiras de adoção tecnológica.
Para a evolução da plataforma, vislumbram-se diversas oportunidades de trabalhos futuros que podem ampliar a proposta de valor do sistema. Sugere-se a implementação de um modo offline-first para garantir a operatividade em locais remotos sem cobertura de internet, bem como a integração via APIs com inversores solares e dispositivos IoT, permitindo um monitoramento proativo da geração de energia na etapa de pós-venda. Adicionalmente, o uso de Inteligência Artificial para análise preditiva de custos e prazos, baseado no histórico acumulado das obras, representaria um avanço estratégico significativo. Em suma, o Lúmen consolida-se não apenas como uma ferramenta operacional, mas como um alicerce tecnológico escalável, fundamental para conferir previsibilidade, controle e eficiência às empresas do segmento em um mercado em constante expansão.

# REFERÊNCIAS

_Como um projeto de software não requer revisão bibliográfica, a inclusão das referências não é obrigatória. No entanto, caso você deseje incluir referências relacionadas às tecnologias, padrões, ou metodologias que serão usadas no seu trabalho, relacione-as de acordo com a ABNT._

_Verifique no link abaixo como devem ser as referências no padrão ABNT:_

http://portal.pucminas.br/imagedb/documento/DOC_DSC_NOME_ARQUI20160217102425.pdf

**[1.1]** - _NEVES, Lívia. Geração solar crescerá 22% ao ano no Brasil até 2027, diz Agência Internacional de Energia. pv magazine Brasil, 24 fev. 2025. Disponível em: https://www.pv-magazine-brasil.com/2025/02/24/geracao-solar-crescera-22-ao-ano-no-brasil-ate-2027-diz-agencia-internacional-de-energia/. Acesso em: 20 ago. 2025._

**[1.2]** - _GOVERNO FEDERAL. Brasil gera 88% da sua energia elétrica a partir de fontes renováveis. Agência Gov, 26 ago. 2025. Disponível em: https://agenciagov.ebc.com.br/noticias/202508/brasil-gera-88-da-sua-energia-eletrica-a-partir-de-fontes-renovaveis. Acesso em: 21 ago. 2025._

**[1.3]** - _GLOBO, O. Energia: eólicas e solares projetam queda de investimentos no Brasil. O Globo, 2 jan. 2025. Disponível em: https://oglobo.globo.com/economia/noticia/2025/01/02/energia-eolicas-e-solares-projetam-queda-de-investimentos-no-brasil.ghtml. Acesso em: 21 ago. 2025._

**[1.4]** - _PMI - PROJECT MANAGEMENT INSTITUTE. A Guide to the Project Management Body of Knowledge (PMBOK® Guide). 7th ed. Newtown Square, PA: Project Management Institute, 2021._

**[1.5]** - _THOMPSON, D. V.; HAMILTON, R. W.; RUST, R. T. Feature fatigue: When product capabilities become too much of a good thing. Journal of Marketing Research, v. 42, n. 4, p. 431-442, 2005._


# APÊNDICES


_Atualizar os links e adicionar novos links para que a estrutura do código esteja corretamente documentada._


## Apêndice A - Código fonte

[Código do front-end](../src/front) -- repositório do código do front-end

[Código do back-end](../src/back)  -- repositório do código do back-end


## Apêndice B - Apresentação final


[Slides da apresentação final](presentations/)


[Vídeo da apresentação final](video/)






