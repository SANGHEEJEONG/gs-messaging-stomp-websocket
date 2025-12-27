package com.example.messagingstompwebsocket;

public enum Role {
    POLICE,
    THIEF;

    public static Role from(String value) {
        if (value == null) return null;

        return switch (value) {
            case "POLICE" -> Role.POLICE;
            case "THIEF" -> Role.THIEF;
            default -> null;
        };
    }
}
