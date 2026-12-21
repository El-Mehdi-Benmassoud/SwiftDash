package com.swiftdash.shared.exception;

public class ConflictException extends BusinessException {
    public ConflictException(String code, String message) {
        super(409, code, message);
    }

    public ConflictException(String message) {
        super(409, "CONFLICT", message);
    }
}
