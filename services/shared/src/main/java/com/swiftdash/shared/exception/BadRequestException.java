package com.swiftdash.shared.exception;

public class BadRequestException extends BusinessException {
    public BadRequestException(String code, String message) {
        super(400, code, message);
    }

    public BadRequestException(String message) {
        super(400, "BAD_REQUEST", message);
    }
}
