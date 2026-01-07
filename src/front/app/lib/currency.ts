export function formatBRL(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
}

export function parseBRL(str: string): number {
  // Remove formatação brasileira e converte para número
  const cleanStr = str
    .replace(/\./g, '') // Remove pontos (separadores de milhares)
    .replace(/,/g, '.') // Substitui vírgula por ponto (separador decimal)
    .replace(/[^\d.-]/g, ''); // Remove caracteres não numéricos exceto ponto e hífen
  
  const parsed = parseFloat(cleanStr);
  return isNaN(parsed) ? 0 : parsed;
}

export function formatCurrencyInput(value: string): string {
  // Remove caracteres não numéricos
  const numbers = value.replace(/\D/g, '');
  
  if (numbers === '') return '';
  
  // Converte para centavos
  const cents = parseInt(numbers, 10);
  const reais = cents / 100;
  
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(reais);
}

export function currencyInputToNumber(value: string): number {
  if (!value) return 0;
  
  // Remove formatação
  const numbers = value.replace(/\D/g, '');
  const cents = parseInt(numbers, 10);
  
  return cents / 100;
}