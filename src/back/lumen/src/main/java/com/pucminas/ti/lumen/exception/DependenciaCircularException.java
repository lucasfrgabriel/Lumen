package com.pucminas.ti.lumen.exception;

public class DependenciaCircularException extends RuntimeException {
    public DependenciaCircularException(String message) {
        super(message);
    }
}