package com.swiftdash.payment.service;

import com.swiftdash.payment.dto.PaymentDto;
import com.swiftdash.payment.dto.RefundDto;
import com.swiftdash.payment.entity.Payment;
import com.swiftdash.payment.entity.Refund;
import com.swiftdash.payment.repository.PaymentRepository;
import com.swiftdash.payment.repository.RefundRepository;
import com.swiftdash.shared.exception.NotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final RefundRepository refundRepository;
    private final KafkaTemplate<String, Object> kafkaTemplate;

    public PaymentDto getPayment(UUID paymentId) {
        Payment payment = paymentRepository.findById(paymentId)
            .orElseThrow(() -> new com.swiftdash.shared.exception.NotFoundException("PAYMENT_NOT_FOUND", "Payment not found"));
        return toPaymentDto(payment);
    }

    @Transactional
    public PaymentDto createPayment(UUID orderId, BigDecimal amount, String currency, UUID paymentMethodId) {
        Payment payment = new Payment();
        payment.setOrderId(null); // Will be set when order is created
        payment.setAmount(null); // Will be set from order
        payment.setCurrency("USD");
        payment.setPaymentMethodId(paymentMethodId);
        payment.setStatus(Payment.PaymentStatus.PENDING);

        // TODO: Call payment provider to reserve payment
        // String providerPaymentId = paymentProvider.reserve(amount, currency, paymentMethodId);
        // payment.setProviderPaymentId(providerPaymentId);
        // payment.setProvider("stripe"); // or other provider

        Payment saved = paymentRepository.save(payment);
        return toPaymentDto(saved);
    }

    @Transactional
    public PaymentDto processPayment(UUID paymentId) {
        Payment payment = paymentRepository.findById(paymentId)
            .orElseThrow(() -> new com.swiftdash.shared.exception.NotFoundException("PAYMENT_NOT_FOUND", "Payment not found"));

        // TODO: Call payment provider to capture payment
        // boolean success = paymentProvider.capture(payment.getProviderPaymentId());
        boolean success = true; // Stub for now

        if (success) {
            payment.setStatus(Payment.PaymentStatus.PAID);
            payment.setProviderPaymentId("provider_" + UUID.randomUUID());
        } else {
            payment.setStatus(Payment.PaymentStatus.FAILED);
        }

        return toPaymentDto(paymentRepository.save(payment));
    }

    @Transactional
    public RefundDto requestRefund(UUID paymentId, BigDecimal amount, String reason) {
        Payment payment = paymentRepository.findById(paymentId)
            .orElseThrow(() -> new com.swiftdash.shared.exception.NotFoundException("PAYMENT_NOT_FOUND", "Payment not found"));

        if (payment.getStatus() != com.swiftdash.payment.entity.Payment.PaymentStatus.PAID) {
            throw new com.swiftdash.shared.exception.BadRequestException("PAYMENT_NOT_PAID", "Cannot refund unpaid payment");
        }

        BigDecimal maxRefundable = payment.getAmount().subtract(payment.getRefundedAmount());
        if (amount.compareTo(maxRefundable) > 0) {
            throw new com.swiftdash.shared.exception.BadRequestException("REFUND_EXCEEDS_AMOUNT", "Refund amount exceeds paid amount");
        }

        Refund refund = new Refund();
        refund.setPaymentId(payment.getId());
        refund.setAmount(amount);
        refund.setStatus(Refund.RefundStatus.REQUESTED);
        refund.setReason("Refund requested");

        Refund saved = refundRepository.save(refund);

        // TODO: Publish refund.requested event to Kafka

        return toRefundDto(saved);
    }

    @Transactional
    public RefundDto processRefund(UUID refundId, boolean approve) {
        Refund refund = refundRepository.findById(refundId)
            .orElseThrow(() -> new com.swiftdash.shared.exception.NotFoundException("REFUND_NOT_FOUND", "Refund not found"));

        if (approve) {
            refund.setStatus(Refund.RefundStatus.APPROVED);
            // TODO: Call payment provider to process refund
            // String providerRefundId = paymentProvider.refund(payment.getProviderPaymentId(), refund.getAmount());
            // refund.setProviderRefundId(providerRefundId);
            refund.setStatus(Refund.RefundStatus.PROCESSED);

            // Update payment refunded amount
            Payment payment = paymentRepository.findById(refund.getPaymentId())
                .orElseThrow(() -> new com.swiftdash.shared.exception.NotFoundException("PAYMENT_NOT_FOUND", "Payment not found"));
            payment.setRefundedAmount(payment.getRefundedAmount().add(refund.getAmount()));
            if (payment.getRefundedAmount().compareTo(payment.getAmount()) >= 0) {
                payment.setStatus(com.swiftdash.payment.entity.Payment.PaymentStatus.REFUNDED);
            } else {
                payment.setStatus(com.swiftdash.payment.entity.Payment.PaymentStatus.PARTIALLY_REFUNDED);
            }
            paymentRepository.save(payment);
        } else {
            refund.setStatus(Refund.RefundStatus.REJECTED);
        }

        // TODO: Publish refund.processed or refund.rejected event to Kafka

        return toRefundDto(refundRepository.save(refund));
    }

    private PaymentDto toPaymentDto(Payment payment) {
        PaymentDto dto = new PaymentDto();
        dto.setId(payment.getId());
        dto.setOrderId(payment.getOrderId());
        dto.setAmount(payment.getAmount());
        dto.setCurrency(payment.getCurrency());
        dto.setStatus(payment.getStatus().name());
        dto.setProvider(payment.getProvider());
        dto.setProviderPaymentId(payment.getProviderPaymentId());
        dto.setPaymentMethodId(payment.getPaymentMethodId());
        dto.setRefundedAmount(payment.getRefundedAmount());
        dto.setCreatedAt(payment.getCreatedAt());
        dto.setUpdatedAt(payment.getUpdatedAt());
        return dto;
    }

    private RefundDto toRefundDto(Refund refund) {
        RefundDto dto = new RefundDto();
        dto.setId(refund.getId());
        dto.setPaymentId(refund.getPaymentId());
        dto.setAmount(refund.getAmount());
        dto.setStatus(refund.getStatus().name());
        dto.setReason(refund.getReason());
        dto.setProviderRefundId(refund.getProviderRefundId());
        dto.setCreatedAt(refund.getCreatedAt());
        dto.setUpdatedAt(refund.getUpdatedAt());
        return dto;
    }
}