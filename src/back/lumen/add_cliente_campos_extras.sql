-- Adicionar campos extras na tabela clientes
ALTER TABLE clientes 
ADD COLUMN IF NOT EXISTS data_nascimento DATE,
ADD COLUMN IF NOT EXISTS estado_civil VARCHAR(50),
ADD COLUMN IF NOT EXISTS genero VARCHAR(50),
ADD COLUMN IF NOT EXISTS nacionalidade VARCHAR(100),
ADD COLUMN IF NOT EXISTS endereco VARCHAR(255),
ADD COLUMN IF NOT EXISTS numero VARCHAR(20),
ADD COLUMN IF NOT EXISTS cidade VARCHAR(100),
ADD COLUMN IF NOT EXISTS estado VARCHAR(2),
ADD COLUMN IF NOT EXISTS cep VARCHAR(10);

-- Comentários para documentação
COMMENT ON COLUMN clientes.data_nascimento IS 'Data de nascimento do cliente';
COMMENT ON COLUMN clientes.estado_civil IS 'Estado civil: solteiro, casado, divorciado, viuvo, uniao_estavel';
COMMENT ON COLUMN clientes.genero IS 'Gênero: masculino, feminino, outro, nao_informar';
COMMENT ON COLUMN clientes.nacionalidade IS 'Nacionalidade do cliente';
COMMENT ON COLUMN clientes.endereco IS 'Endereço completo (rua, número, bairro)';
COMMENT ON COLUMN clientes.numero IS 'Número do endereço';
COMMENT ON COLUMN clientes.cidade IS 'Cidade';
COMMENT ON COLUMN clientes.estado IS 'Estado (UF) - 2 caracteres';
COMMENT ON COLUMN clientes.cep IS 'CEP do endereço';
