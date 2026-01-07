-- Script para popular a tabela de itens com dados iniciais de materiais para energia solar

-- Módulos Fotovoltaicos
INSERT INTO itens (nome, descricao, unidade, quantidade_estoque) VALUES
('Painel Solar Fotovoltaico 550W', 'Painel solar fotovoltaico monocristalino 550W de alta eficiência', 'un', 120),
('Painel Solar 450W Monocristalino', 'Painel solar monocristalino 450W para instalações residenciais e comerciais', 'un', 85);

-- Inversores
INSERT INTO itens (nome, descricao, unidade, quantidade_estoque) VALUES
('Inversor Solar 5kW String', 'Inversor solar string 5kW monofásico com MPPT', 'un', 15),
('Inversor Solar 10kW Trifásico', 'Inversor solar trifásico 10kW para instalações comerciais', 'un', 8),
('Microinversor 1200W', 'Microinversor 1200W para sistemas descentralizados', 'un', 45);

-- Proteção
INSERT INTO itens (nome, descricao, unidade, quantidade_estoque) VALUES
('String Box 2 entradas', 'Caixa de proteção para strings fotovoltaicas com 2 entradas', 'un', 30),
('String Box 4 entradas', 'Caixa de proteção para strings fotovoltaicas com 4 entradas', 'un', 18),
('Disjuntor CC 32A', 'Disjuntor de corrente contínua 32A para proteção de circuitos fotovoltaicos', 'un', 40),
('DPS Surto CC 1000V', 'Dispositivo de proteção contra surtos em corrente contínua 1000V', 'un', 35),
('Caixa de Junção IP67', 'Caixa de junção para ambientes externos com grau de proteção IP67', 'un', 55);

-- Cabeamento
INSERT INTO itens (nome, descricao, unidade, quantidade_estoque) VALUES
('Cabo Solar 4mm² Preto', 'Cabo solar fotovoltaico preto 4mm² resistente a UV', 'm', 500),
('Cabo Solar 6mm² Vermelho', 'Cabo solar fotovoltaico vermelho 6mm² resistente a UV', 'm', 450);

-- Conectores
INSERT INTO itens (nome, descricao, unidade, quantidade_estoque) VALUES
('Conector MC4 Macho', 'Conector MC4 macho para conexão de painéis solares', 'un', 200),
('Conector MC4 Fêmea', 'Conector MC4 fêmea para conexão de painéis solares', 'un', 200);

-- Estruturas
INSERT INTO itens (nome, descricao, unidade, quantidade_estoque) VALUES
('Estrutura de Fixação Telha Colonial', 'Kit de estrutura para fixação de painéis em telhas coloniais', 'kit', 25),
('Estrutura de Fixação Solo/Laje', 'Kit de estrutura para instalação de painéis em solo ou laje', 'kit', 12),
('Trilho de Alumínio 3m', 'Trilho de alumínio anodizado 3 metros para fixação de painéis', 'un', 80);

-- Fixação
INSERT INTO itens (nome, descricao, unidade, quantidade_estoque) VALUES
('Grampo Terminal 35mm', 'Grampo terminal para fixação de painéis solares 35mm', 'un', 150),
('Grampo Intermediário 35mm', 'Grampo intermediário para fixação de painéis solares 35mm', 'un', 180);

-- Medição
INSERT INTO itens (nome, descricao, unidade, quantidade_estoque) VALUES
('Medidor Bidirecional Digital', 'Medidor digital bidirecional para sistemas de energia solar', 'un', 20);

-- Confirmar inserção
SELECT 'Itens inseridos com sucesso!' as resultado;
