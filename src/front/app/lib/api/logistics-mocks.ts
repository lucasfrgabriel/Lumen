export interface MockSolicitante {
  id: number;
  nome: string;
  cargo: string;
  email: string;
}

export interface MockItem {
  id: number;
  nome: string;
  unidade: string;
  categoria: string;
  estoque?: number;
}

export const MOCK_SOLICITANTES: MockSolicitante[] = [
  { id: 1, nome: "João Silva", cargo: "Engenheiro", email: "joao.silva@lumen.com" },
  { id: 2, nome: "Maria Santos", cargo: "Arquiteta", email: "maria.santos@lumen.com" },
  { id: 3, nome: "Pedro Costa", cargo: "Construtor", email: "pedro.costa@lumen.com" },
  { id: 4, nome: "Ana Oliveira", cargo: "Supervisora", email: "ana.oliveira@lumen.com" },
  { id: 5, nome: "Carlos Mendes", cargo: "Gerente de Obras", email: "carlos.mendes@lumen.com" },
  { id: 6, nome: "Juliana Ferreira", cargo: "Analista de Compras", email: "juliana.ferreira@lumen.com" },
];

export const MOCK_ITENS: MockItem[] = [
  { id: 1, nome: "Painel Solar Fotovoltaico 550W", unidade: "un", categoria: "Módulos Fotovoltaicos", estoque: 120 },
  { id: 2, nome: "Painel Solar 450W Monocristalino", unidade: "un", categoria: "Módulos Fotovoltaicos", estoque: 85 },
  { id: 3, nome: "Inversor Solar 5kW String", unidade: "un", categoria: "Inversores", estoque: 15 },
  { id: 4, nome: "Inversor Solar 10kW Trifásico", unidade: "un", categoria: "Inversores", estoque: 8 },
  { id: 5, nome: "Microinversor 1200W", unidade: "un", categoria: "Inversores", estoque: 45 },
  { id: 6, nome: "String Box 2 entradas", unidade: "un", categoria: "Proteção", estoque: 30 },
  { id: 7, nome: "String Box 4 entradas", unidade: "un", categoria: "Proteção", estoque: 18 },
  { id: 8, nome: "Cabo Solar 4mm² Preto", unidade: "m", categoria: "Cabeamento", estoque: 500 },
  { id: 9, nome: "Cabo Solar 6mm² Vermelho", unidade: "m", categoria: "Cabeamento", estoque: 450 },
  { id: 10, nome: "Conector MC4 Macho", unidade: "un", categoria: "Conectores", estoque: 200 },
  { id: 11, nome: "Conector MC4 Fêmea", unidade: "un", categoria: "Conectores", estoque: 200 },
  { id: 12, nome: "Estrutura de Fixação Telha Colonial", unidade: "kit", categoria: "Estruturas", estoque: 25 },
  { id: 13, nome: "Estrutura de Fixação Solo/Laje", unidade: "kit", categoria: "Estruturas", estoque: 12 },
  { id: 14, nome: "Trilho de Alumínio 3m", unidade: "un", categoria: "Estruturas", estoque: 80 },
  { id: 15, nome: "Grampo Terminal 35mm", unidade: "un", categoria: "Fixação", estoque: 150 },
  { id: 16, nome: "Grampo Intermediário 35mm", unidade: "un", categoria: "Fixação", estoque: 180 },
  { id: 17, nome: "Disjuntor CC 32A", unidade: "un", categoria: "Proteção", estoque: 40 },
  { id: 18, nome: "DPS Surto CC 1000V", unidade: "un", categoria: "Proteção", estoque: 35 },
  { id: 19, nome: "Medidor Bidirecional Digital", unidade: "un", categoria: "Medição", estoque: 20 },
  { id: 20, nome: "Caixa de Junção IP67", unidade: "un", categoria: "Proteção", estoque: 55 },
];

export const MOCK_FORNECEDORES = [
  { id: 1, nome: "Construções MG Ltda", cnpj: "12.345.678/0001-90" },
  { id: 2, nome: "Materiais Brasil S.A.", cnpj: "98.765.432/0001-10" },
  { id: 3, nome: "Ferro e Aço Forte", cnpj: "11.222.333/0001-44" },
  { id: 4, nome: "Tintas & Acabamentos", cnpj: "55.666.777/0001-88" },
];
