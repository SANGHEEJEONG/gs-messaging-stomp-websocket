package com.example.messagingstompwebsocket;

public enum MessageType {
    ALL,
    TEAM;

    public static MessageType from(String value) {
        if (value == null) return null;

        return switch (value) {
            case "ALL" -> MessageType.ALL;
            case "TEAM" -> MessageType.TEAM;
            default -> null;
        };
    }
}


