package com.swiftdash.shared.exception;

public class NotFoundException extends BusinessException {
    public NotFoundException(String code, String message) {
        super(404, code, message);
    }

    public NotFoundException(String message) {
        super(404, "NOT_FOUND", message);
    }
}
