package com.readingapp.reading_app.service;

import java.util.ArrayList;
import java.util.List;

final class Csv {

    private Csv() {}

    static List<List<String>> leer(String texto) {
        List<List<String>> filas = new ArrayList<>();
        List<String> fila = new ArrayList<>();
        StringBuilder campo = new StringBuilder();
        boolean entreComillas = false;
        int inicio = texto.startsWith("﻿") ? 1 : 0;

        for (int i = inicio; i < texto.length(); i++) {
            char c = texto.charAt(i);
            if (entreComillas) {
                if (c == '"' && i + 1 < texto.length() && texto.charAt(i + 1) == '"') {
                    campo.append('"');
                    i++;
                } else if (c == '"') {
                    entreComillas = false;
                } else {
                    campo.append(c);
                }
            } else if (c == '"') {
                entreComillas = true;
            } else if (c == ',') {
                fila.add(campo.toString());
                campo.setLength(0);
            } else if (c == '\n' || c == '\r') {
                if (c == '\r' && i + 1 < texto.length() && texto.charAt(i + 1) == '\n') i++;
                fila.add(campo.toString());
                campo.setLength(0);
                if (!(fila.size() == 1 && fila.getFirst().isEmpty())) filas.add(fila);
                fila = new ArrayList<>();
            } else {
                campo.append(c);
            }
        }
        if (!campo.isEmpty() || !fila.isEmpty()) {
            fila.add(campo.toString());
            filas.add(fila);
        }
        return filas;
    }

    static String campo(Object valor) {
        if (valor == null) return "";
        return "\"" + valor.toString().replace("\"", "\"\"") + "\"";
    }
}
