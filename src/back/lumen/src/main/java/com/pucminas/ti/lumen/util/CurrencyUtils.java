package com.pucminas.ti.lumen.util;

import java.math.BigDecimal;
import java.text.DecimalFormat;
import java.text.DecimalFormatSymbols;
import java.text.NumberFormat;
import java.util.Locale;

public class CurrencyUtils {
    
    private static final Locale BRAZIL_LOCALE = Locale.of("pt", "BR");
    private static final NumberFormat CURRENCY_FORMAT = NumberFormat.getCurrencyInstance(BRAZIL_LOCALE);
    
    static {
        CURRENCY_FORMAT.setMinimumFractionDigits(2);
        CURRENCY_FORMAT.setMaximumFractionDigits(2);
    }

    /**
     * Formata um valor BigDecimal para moeda brasileira (BRL)
     * @param value valor a ser formatado
     * @return string formatada como R$ 1.234,56
     */
    public static String formatBRL(BigDecimal value) {
        if (value == null) {
            return "R$ 0,00";
        }
        return CURRENCY_FORMAT.format(value);
    }

    /**
     * Formata um valor double para moeda brasileira (BRL)
     * @param value valor a ser formatado
     * @return string formatada como R$ 1.234,56
     */
    public static String formatBRL(double value) {
        return formatBRL(BigDecimal.valueOf(value));
    }

    /**
     * Converte string formatada em BRL para BigDecimal
     * @param formattedValue string no formato "R$ 1.234,56" ou "1.234,56"
     * @return BigDecimal correspondente
     */
    public static BigDecimal parseBRL(String formattedValue) {
        if (formattedValue == null || formattedValue.trim().isEmpty()) {
            return BigDecimal.ZERO;
        }

        try {
            // remove simbolos de moedas e espaços
            String cleanValue = formattedValue
                    .replace("R$", "")
                    .replace(" ", "")
                    .trim();

            // cria formato para parsing brasileiro
            DecimalFormatSymbols symbols = new DecimalFormatSymbols(BRAZIL_LOCALE);
            DecimalFormat format = new DecimalFormat("#,##0.00", symbols);
            format.setParseBigDecimal(true);

            return (BigDecimal) format.parse(cleanValue);
        } catch (Exception e) {
            throw new IllegalArgumentException("Formato inválido para moeda brasileira: " + formattedValue, e);
        }
    }

    /**
     * Formata apenas o valor numérico sem símbolo de moeda
     * @param value valor a ser formatado
     * @return string no formato 1.234,56
     */
    public static String formatNumber(BigDecimal value) {
        if (value == null) {
            return "0,00";
        }
        
        DecimalFormatSymbols symbols = new DecimalFormatSymbols(BRAZIL_LOCALE);
        DecimalFormat format = new DecimalFormat("#,##0.00", symbols);
        return format.format(value);
    }

    /**
     * Formata percentual
     * @param value valor percentual (ex: 75.5)
     * @return string no formato 75,50%
     */
    public static String formatPercentage(BigDecimal value) {
        if (value == null) {
            return "0,00%";
        }
        
        DecimalFormatSymbols symbols = new DecimalFormatSymbols(BRAZIL_LOCALE);
        DecimalFormat format = new DecimalFormat("#,##0.00'%'", symbols);
        return format.format(value);
    }
}