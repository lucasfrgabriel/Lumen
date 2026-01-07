-- Adicionar campos extras na tabela obras
ALTER TABLE obras 
ADD COLUMN IF NOT EXISTS orcamento DECIMAL(15, 2),
ADD COLUMN IF NOT EXISTS descricao TEXT;

-- Comentários para documentação
COMMENT ON COLUMN obras.orcamento IS 'Orçamento previsto da obra em R$';
COMMENT ON COLUMN obras.descricao IS 'Descrição detalhada da obra, objetivos e características';
