-- Script para adicionar colunas data_inicio e data_fim na tabela obras

ALTER TABLE obras 
ADD COLUMN data_inicio DATE,
ADD COLUMN data_fim DATE;

COMMENT ON COLUMN obras.data_inicio IS 'Data de início da obra';
COMMENT ON COLUMN obras.data_fim IS 'Data de fim prevista da obra';

SELECT column_name, data_type, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'obras' 
AND column_name IN ('data_inicio', 'data_fim');