package com.navis.poc26.infrastructure.exceptions;

public class RouteNichtGefundenException extends RuntimeException {
    public RouteNichtGefundenException(String routenName) {
        super("Keine Route mit Name gefunden: " + routenName);
    }
}
