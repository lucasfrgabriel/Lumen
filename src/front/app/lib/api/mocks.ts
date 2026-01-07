// Simple frontend mocks to enable local UI work without the backend

export type CategoriaMock = {
  id: number;
  nome: string;
};

export const MOCK_CATEGORIAS: CategoriaMock[] = [
  { id: 1, nome: 'Materiais' },
  { id: 2, nome: 'Mão de Obra' },
  { id: 3, nome: 'Transporte' },
  { id: 4, nome: 'Equipamentos' },
  { id: 5, nome: 'Serviços Terceirizados' },
];

export function makeMockOrcamento(obraId: number) {
  return {
    id: 0,
    obraId,
    obraNome: `Obra ${obraId}`,
    responsavelId: 1,
    responsavelNome: 'Mock Responsável',
    dataOrcamento: new Date().toISOString().slice(0, 10),
    itens: [
      { id: 1, categoriaCustoId: 1, categoriaCustoNome: 'Materiais', valorOrcado: 15000 },
      { id: 2, categoriaCustoId: 2, categoriaCustoNome: 'Mão de Obra', valorOrcado: 25000 },
    ],
    valorTotalOrcado: 40000,
  };
}
