package com.pucminas.ti.lumen.util;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;

public class DateUtils {
    
    private static final ZoneId BRAZIL_ZONE = ZoneId.of("America/Sao_Paulo");
    private static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("dd/MM/yyyy");
    private static final DateTimeFormatter DATETIME_FORMATTER = DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm");
    
    // Construtores privados impedem instanciação
    private DateUtils() {
        throw new AssertionError("Não deve ser instanciada");
    }

    /**
     * Obtém a data atual no fuso horário do Brasil
     */
    public static LocalDate nowDate() {
        return LocalDate.now(BRAZIL_ZONE);
    }

    /**
     * Obtém a data e hora atual no fuso horário do Brasil
     */
    public static LocalDateTime nowDateTime() {
        return LocalDateTime.now(BRAZIL_ZONE);
    }

    /**
     * Formata uma data para o padrão brasileiro (dd/MM/yyyy)
     */
    public static String formatDate(LocalDate date) {
        if (date == null) {
            return "";
        }
        return date.format(DATE_FORMATTER);
    }

    /**
     * Formata uma data e hora para o padrão brasileiro (dd/MM/yyyy HH:mm)
     */
    public static String formatDateTime(LocalDateTime dateTime) {
        if (dateTime == null) {
            return "";
        }
        return dateTime.format(DATETIME_FORMATTER);
    }

    /**
     * Converte string no formato dd/MM/yyyy para LocalDate
     */
    public static LocalDate parseDate(String dateString) {
        if (dateString == null || dateString.trim().isEmpty()) {
            return null;
        }
        return LocalDate.parse(dateString, DATE_FORMATTER);
    }

    /**
     * Converte string no formato dd/MM/yyyy HH:mm para LocalDateTime
     */
    public static LocalDateTime parseDateTime(String dateTimeString) {
        if (dateTimeString == null || dateTimeString.trim().isEmpty()) {
            return null;
        }
        return LocalDateTime.parse(dateTimeString, DATETIME_FORMATTER);
    }
}