// Tipos para gerenciamento de usuários

export interface UsuarioDTO {
  id: number;
  nome: string;
  email: string;
  documento: string;
  tipoDocumento: 'CPF' | 'CNPJ';
  roleId?: number;
  roleName?: string;
  empresaId?: number;
  ativo: boolean;
  permissions: string[];
  createdAt?: string;
}

export interface CreateUpdateUsuarioDTO {
  nome: string;
  documento: string;
  email: string;
  roleId: number;
  empresaId: number;
  senha?: string;
  tipoDocumento: 'CPF' | 'CNPJ';
  permissions: string[];
  ativo?: boolean;
}

export interface RoleDTO {
  id: number;
  nome: string;
  descricao?: string;
  isSystem: boolean;
}

export interface EmpresaDTO {
  id: number;
  razaoSocial: string;
  nomeFantasia?: string;
  cnpj: string;
}

export interface SystemRoute {
  name: string;
  href: string;
  description?: string;
}
