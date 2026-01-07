-- Adicionar coluna progresso na tabela tarefas
-- Esta coluna armazena a porcentagem de progresso da tarefa (0-100)

ALTER TABLE tarefas 
ADD COLUMN IF NOT EXISTS progresso INTEGER DEFAULT 0;

-- Adicionar constraint para garantir que o valor está entre 0 e 100
ALTER TABLE tarefas 
ADD CONSTRAINT check_progresso_range 
CHECK (progresso >= 0 AND progresso <= 100);

-- Atualizar tarefas existentes com progresso 0
UPDATE tarefas 
SET progresso = 0 
WHERE progresso IS NULL;

-- Verificar se a coluna foi adicionada
SELECT column_name, data_type, column_default 
FROM information_schema.columns 
WHERE table_name = 'tarefas' 
AND column_name = 'progresso';

-- Listar todas as colunas da tabela tarefas para conferência
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'tarefas' 
ORDER BY ordinal_position;
