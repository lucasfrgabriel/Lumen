package com.pucminas.ti.lumen.exception;

public class RecebimentoException extends RuntimeException {
    public RecebimentoException(String message) {
        super(message);
    }

    public RecebimentoException(String message, Throwable cause) {
        super(message, cause);
    }
}