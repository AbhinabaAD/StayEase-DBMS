package com.stayease.hotelbooking.exception;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataAccessException;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Converts exceptions into JSON error bodies:
 * { timestamp, status, error, message, errors: { field: message } }
 */
@RestControllerAdvice
public class GlobalExceptionHandler {

    private static final Logger log = LoggerFactory.getLogger(GlobalExceptionHandler.class);

    private static final Pattern DUPLICATE =
            Pattern.compile("Duplicate entry '(.*?)' for key '(.*?)'");
    private static final Pattern CHILD_TABLE =
            Pattern.compile("fails \\(`[^`]+`\\.`([^`]+)`");

    private ResponseEntity<Map<String, Object>> build(
            HttpStatus status, String message, Map<String, String> fieldErrors) {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("timestamp", LocalDateTime.now().toString());
        body.put("status", status.value());
        body.put("error", status.getReasonPhrase());
        body.put("message", message);
        body.put("errors", fieldErrors == null ? Map.of() : fieldErrors);
        return ResponseEntity.status(status).body(body);
    }

    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<Map<String, Object>> handleStatus(ResponseStatusException ex) {
        HttpStatus status = HttpStatus.resolve(ex.getStatusCode().value());
        if (status == null) {
            status = HttpStatus.INTERNAL_SERVER_ERROR;
        }
        String message = ex.getReason() != null ? ex.getReason() : status.getReasonPhrase();
        return build(status, message, null);
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, Object>> handleValidation(MethodArgumentNotValidException ex) {
        Map<String, String> errors = new LinkedHashMap<>();
        ex.getBindingResult().getFieldErrors()
                .forEach(e -> errors.putIfAbsent(e.getField(), e.getDefaultMessage()));
        String firstMessage = errors.values().stream().findFirst().orElse(null);
        // Class-level constraints (e.g. @ValidBookingDates) have no field
        if (firstMessage == null && ex.getBindingResult().hasGlobalErrors()) {
            firstMessage = ex.getBindingResult().getGlobalErrors().get(0).getDefaultMessage();
            errors.put("checkOutDate", firstMessage);
        }
        if (firstMessage == null) {
            firstMessage = "Validation failed";
        }
        return build(HttpStatus.BAD_REQUEST, firstMessage, errors);
    }

    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<Map<String, Object>> handleUnreadable(HttpMessageNotReadableException ex) {
        return build(HttpStatus.BAD_REQUEST,
                "Malformed request body or invalid value format (check dates and numbers)", null);
    }

    @ExceptionHandler(MethodArgumentTypeMismatchException.class)
    public ResponseEntity<Map<String, Object>> handleTypeMismatch(MethodArgumentTypeMismatchException ex) {
        return build(HttpStatus.BAD_REQUEST, "Invalid value for '" + ex.getName() + "'", null);
    }

    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<Map<String, Object>> handleIntegrity(DataIntegrityViolationException ex) {
        String root = ex.getMostSpecificCause() != null && ex.getMostSpecificCause().getMessage() != null
                ? ex.getMostSpecificCause().getMessage()
                : "";

        Matcher dup = DUPLICATE.matcher(root);
        if (dup.find()) {
            return build(HttpStatus.CONFLICT,
                    "Duplicate value '" + dup.group(1) + "': a record with this value already exists", null);
        }
        if (root.contains("Cannot delete or update a parent row")) {
            Matcher child = CHILD_TABLE.matcher(root);
            String where = child.find() ? " (used in table '" + child.group(1) + "')" : "";
            return build(HttpStatus.CONFLICT,
                    "Cannot delete or change this record because other records still reference it" + where, null);
        }
        if (root.contains("Cannot add or update a child row")) {
            return build(HttpStatus.BAD_REQUEST, "A referenced record does not exist", null);
        }
        if (root.contains("cannot be null") || root.contains("doesn't have a default value")) {
            return build(HttpStatus.BAD_REQUEST, "A required field is missing", null);
        }
        if (root.toLowerCase().contains("check constraint")) {
            return build(HttpStatus.BAD_REQUEST, "A value violates a database rule (check constraint)", null);
        }
        if (root.contains("Data too long")) {
            return build(HttpStatus.BAD_REQUEST, "A value is too long for its column", null);
        }
        log.warn("Data integrity violation: {}", root);
        return build(HttpStatus.CONFLICT, "The operation violates a database constraint", null);
    }

    /** Errors raised by database triggers (SIGNAL SQLSTATE '45000') and other DB failures. */
    @ExceptionHandler(DataAccessException.class)
    public ResponseEntity<Map<String, Object>> handleDataAccess(DataAccessException ex) {
        Throwable cause = ex.getMostSpecificCause();
        String root = cause != null && cause.getMessage() != null ? cause.getMessage() : "";
        log.error("Database error", ex);
        if (root.startsWith("Room ") || root.startsWith("Payment ")) {
            return build(HttpStatus.BAD_REQUEST, root, null);
        }
        return build(HttpStatus.INTERNAL_SERVER_ERROR, "A database error occurred", null);
    }
}
