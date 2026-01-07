/**
 * Utilitários para manipulação de datas no frontend
 * Resolve problemas de fuso horário ao converter strings de data
 */

/**
 * Converte string de data para Date sem problemas de fuso horário
 * @param dateString - String da data (ex: "2024-10-20" ou "2024-10-20T10:30:00Z")
 * @returns Date object ou null se inválida
 */
export const parseLocalDate = (dateString: string): Date | null => {
  if (!dateString) return null;
  
  try {
    // Se a string está no formato YYYY-MM-DD (formato ISO date)
    if (dateString.match(/^\d{4}-\d{2}-\d{2}$/)) {
      const [year, month, day] = dateString.split('-').map(Number);
      // Cria data local ao meio-dia para evitar problemas de timezone
      // Isso garante que a data sempre será exibida corretamente
      return new Date(year, month - 1, day, 12, 0, 0, 0); // month é 0-indexado
    }
    
    // Para formatos com timestamp (ISO 8601 com hora)
    if (dateString.includes('T')) {
      const date = new Date(dateString);
      if (!isNaN(date.getTime())) {
        // Retorna a data no timezone local, preservando o dia
        return new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12, 0, 0, 0);
      }
    }
    
    // Para outros formatos, tenta conversão direta
    const date = new Date(dateString);
    if (!isNaN(date.getTime())) {
      return new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12, 0, 0, 0);
    }
  } catch (error) {
    console.warn('Erro ao processar data:', dateString, error);
  }
  
  return null;
};

/**
 * Formata data para exibição em português brasileiro
 * @param dateString - String da data
 * @param format - Formato de exibição ('short' | 'long')
 * @returns String formatada ou "-" se inválida
 */
export const formatLocalDate = (
  dateString: string, 
  format: 'short' | 'long' = 'short'
): string => {
  const date = parseLocalDate(dateString);
  if (!date) return "-";
  
  const options: Intl.DateTimeFormatOptions = format === 'long' 
    ? { day: '2-digit', month: 'long', year: 'numeric' }
    : { day: '2-digit', month: '2-digit', year: 'numeric' };
  
  return date.toLocaleDateString("pt-BR", options);
};

/**
 * Converte Date para string no formato YYYY-MM-DD (para inputs date)
 * @param date - Date object
 * @returns String no formato YYYY-MM-DD
 */
export const dateToInputString = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

/**
 * Presets suportados para filtros de tempo em relatórios
 */
export type DatePreset = 'este_mes' | 'ultimos_90_dias' | 'ultimos_6_meses' | 'customizado';

export interface DateRangeResult {
  start: Date;
  end: Date;
  startIsoUtc: string;
  endIsoUtc: string;
}

/**
 * Calcula intervalo de datas para relatórios considerando fuso local e exporta em ISO UTC
 * - Limites inclusivos: end no fim do dia (23:59:59.999)
 * - Sem dependências extras (usa Date nativa)
 */
export const getDateRange = (
  preset: DatePreset,
  now: Date = new Date(),
  customStart?: Date,
  customEnd?: Date
): DateRangeResult => {
  const localNow = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    now.getHours(),
    now.getMinutes(),
    now.getSeconds(),
    now.getMilliseconds()
  );

  const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, 0, 0, 0);
  const endOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59, 59, 999);

  let start: Date;
  let end: Date;

  switch (preset) {
    case 'este_mes': {
      start = new Date(localNow.getFullYear(), localNow.getMonth(), 1, 0, 0, 0, 0);
      end = endOfDay(localNow);
      break;
    }
    case 'ultimos_90_dias': {
      const startCandidate = new Date(localNow);
      startCandidate.setDate(startCandidate.getDate() - 90);
      start = startOfDay(startCandidate);
      end = endOfDay(localNow);
      break;
    }
    case 'ultimos_6_meses': {
      const startCandidate = new Date(localNow);
      startCandidate.setMonth(startCandidate.getMonth() - 6);
      start = startOfDay(startCandidate);
      end = endOfDay(localNow);
      break;
    }
    case 'customizado': {
      const s = customStart ? startOfDay(customStart) : startOfDay(localNow);
      const e = customEnd ? endOfDay(customEnd) : endOfDay(localNow);
      start = s;
      end = e;
      break;
    }
    default: {
      // Fallback para este mês
      start = new Date(localNow.getFullYear(), localNow.getMonth(), 1, 0, 0, 0, 0);
      end = endOfDay(localNow);
      break;
    }
  }

  // Bloqueia datas futuras no resultado final
  const todayEnd = endOfDay(localNow);
  if (end.getTime() > todayEnd.getTime()) {
    end = todayEnd;
  }

  const startIsoUtc = start.toISOString();
  const endIsoUtc = end.toISOString();

  return { start, end, startIsoUtc, endIsoUtc };
};
