-- Criar tabela de permissões de usuários (PostgreSQL)
CREATE TABLE IF NOT EXISTS usuario_permissions (
    id BIGSERIAL PRIMARY KEY,
    usuario_id BIGINT NOT NULL,
    permission VARCHAR(100) NOT NULL,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
    CONSTRAINT uk_usuario_permission UNIQUE (usuario_id, permission)
);

-- Adicionar campo ativo na tabela usuarios (caso não exista)
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'usuarios' AND column_name = 'ativo'
    ) THEN
        ALTER TABLE usuarios ADD COLUMN ativo BOOLEAN NOT NULL DEFAULT TRUE;
    END IF;
END $$;

-- Índices para melhorar performance
CREATE INDEX IF NOT EXISTS idx_usuario_permissions_usuario_id ON usuario_permissions(usuario_id);
CREATE INDEX IF NOT EXISTS idx_usuarios_ativo ON usuarios(ativo);
