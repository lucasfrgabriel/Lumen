-- Script simples para adicionar a coluna obra_id na tabela tarefas
-- Execute este script no pgAdmin ou qualquer cliente PostgreSQL

-- 1. Adicionar a coluna obra_id
ALTER TABLE tarefas ADD COLUMN obra_id INTEGER;

-- 2. Preencher a coluna obra_id com base na etapa_obra_id
UPDATE tarefas 
SET obra_id = (
    SELECT eo.obra_id 
    FROM etapas_obra eo 
    WHERE eo.id = tarefas.etapa_obra_id
)
WHERE etapa_obra_id IS NOT NULL;

-- 3. Adicionar a chave estrangeira
ALTER TABLE tarefas 
ADD CONSTRAINT fk_tarefas_obra 
FOREIGN KEY (obra_id) REFERENCES obras(id);

-- 4. Criar índice para melhor performance
CREATE INDEX idx_tarefas_obra_id ON tarefas(obra_id);

-- Verificar se funcionou
SELECT 'Coluna obra_id adicionada com sucesso!' as resultado;
