package com.swiftdash.shared.exception;

import com.swiftdash.shared.dto.ErrorResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.server.ResponseStatusException;

import java.util.Objects;

/**
 * Shared controller advice. Maps {@link BusinessException} (and standard Spring
 * exceptions) to a consistent {@link ErrorResponse} body with the correct HTTP
 * status.
 */
@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(BusinessException.class)
    public ResponseEntity<ErrorResponse> handleBusiness(BusinessException ex) {
        ErrorResponse body = new ErrorResponse();
        body.setCode(ex.getCode());
        body.setMessage(ex.getMessage());
        return ResponseEntity.status(HttpStatus.valueOf(ex.getStatus())).body(body);
    }

    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<ErrorResponse> handleResponseStatus(ResponseStatusException ex) {
        String code = ex.getReason() != null ? ex.getReason() : "ERROR";
        ErrorResponse body = new ErrorResponse();
        body.setCode(code);
        body.setMessage(Objects.toString(ex.getReason(), "error"));
        return ResponseEntity.status(ex.getStatusCode()).body(body);
    }

    @ExceptionHandler(MethodArgumentTypeMismatchException.class)
    public ResponseEntity<ErrorResponse> handleTypeMismatch(MethodArgumentTypeMismatchException ex) {
        ErrorResponse body = new ErrorResponse();
        body.setCode("BAD_REQUEST");
        body.setMessage("Invalid value for parameter " + ex.getName());
        return ResponseEntity.badRequest().body(body);
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ErrorResponse> handleGeneric(Exception ex) {
        ErrorResponse body = new ErrorResponse();
        body.setCode("INTERNAL_ERROR");
        body.setMessage(ex.getMessage());
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(body);
    }
}
