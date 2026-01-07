-- Corrigir colunas legado na tabela ordens_compra
-- Execute em PostgreSQL ANTES de usar o sistema

-- CRÍTICO: Tornar ordem_compra_id nullable (coluna redundante, JPA não pode preencher antes do INSERT)
ALTER TABLE ordens_compra ALTER COLUMN ordem_compra_id DROP NOT NULL;

-- OPCIONAL: Tornar item_id nullable também (coluna legado sem uso)
ALTER TABLE ordens_compra ALTER COLUMN item_id DROP NOT NULL;

-- RECOMENDADO: Remover colunas completamente se não forem usadas em produção
-- ALTER TABLE ordens_compra DROP COLUMN IF EXISTS item_id;
-- ALTER TABLE ordens_compra DROP COLUMN IF EXISTS ordem_compra_id;

-- Verificação: listar colunas da tabela
SELECT column_name, data_type, is_nullable, column_default 
FROM information_schema.columns 
WHERE table_name = 'ordens_compra' 
ORDER BY ordinal_position;
