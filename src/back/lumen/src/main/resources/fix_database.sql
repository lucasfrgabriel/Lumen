-- ===============================================================
-- LIMPEZA DA TABELA ORDENS_COMPRA (Remover colunas legadas)
-- ===============================================================
-- Remove item_id (agora usamos a tabela itens_ordem_compra 1:N)
ALTER TABLE ordens_compra DROP COLUMN IF EXISTS item_id;

-- Remove valor_unitario (agora o valor é por item)
ALTER TABLE ordens_compra DROP COLUMN IF EXISTS valor_unitario;

-- Remove ordem_compra_id (coluna duplicada/legado)
ALTER TABLE ordens_compra DROP COLUMN IF EXISTS ordem_compra_id;

-- ===============================================================
-- LIMPEZA DA TABELA MOVIMENTACOES_ESTOQUE (Resolver erros de INSERT)
-- ===============================================================
-- Remove colunas de "Origem" que causavam erro de violação de integridade
ALTER TABLE movimentacoes_estoque DROP COLUMN IF EXISTS origem_id;
ALTER TABLE movimentacoes_estoque DROP COLUMN IF EXISTS origem_tipo;

-- Remove coluna de usuário antiga (substituída por solicitante_id)
ALTER TABLE movimentacoes_estoque DROP COLUMN IF EXISTS usuario_id;

-- Remove vínculo direto antigo com Ordem de Compra (se existir)
ALTER TABLE movimentacoes_estoque DROP COLUMN IF EXISTS ordem_compra_id;

-- Remove a regra antiga que proíbe o tipo "TRANSFERENCIA"
ALTER TABLE movimentacoes_estoque DROP CONSTRAINT IF EXISTS movimentacoes_estoque_tipo_check;