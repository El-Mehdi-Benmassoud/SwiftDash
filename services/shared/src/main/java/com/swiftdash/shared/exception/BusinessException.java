package com.swiftdash.shared.exception;

/**
 * Base business exception carrying an HTTP status and an error code, used by
 * all services so controller advice can map consistently to 400/401/403/404/409/422.
 */
public class BusinessException extends RuntimeException {
    private final int status;
    private final String code;

    public BusinessException(int status, String code, String message) {
        super(message);
        this.status = status;
        this.code = code;
    }

    public int getStatus() {
        return status;
    }

    public String getCode() {
        return code;
    }
}
