-- Script SQL para adicionar coluna obra_id na tabela tarefas
-- Execute este script no seu cliente PostgreSQL (pgAdmin, DBeaver, etc.)

-- 1. Adicionar a coluna obra_id
ALTER TABLE tarefas ADD COLUMN IF NOT EXISTS obra_id INTEGER;

-- 2. Preencher a coluna obra_id com base na etapa_obra_id
UPDATE tarefas 
SET obra_id = (
    SELECT eo.obra_id 
    FROM etapas_obra eo 
    WHERE eo.id = tarefas.etapa_obra_id
)
WHERE etapa_obra_id IS NOT NULL AND obra_id IS NULL;

-- 3. Adicionar a chave estrangeira
ALTER TABLE tarefas 
ADD CONSTRAINT IF NOT EXISTS fk_tarefas_obra 
FOREIGN KEY (obra_id) REFERENCES obras(id);

-- 4. Criar índice para melhor performance
CREATE INDEX IF NOT EXISTS idx_tarefas_obra_id ON tarefas(obra_id);

-- 5. Verificar resultado
SELECT 'Coluna obra_id adicionada com sucesso!' as resultado;
SELECT COUNT(*) as total_tarefas FROM tarefas;
SELECT COUNT(*) as tarefas_com_obra FROM tarefas WHERE obra_id IS NOT NULL;
