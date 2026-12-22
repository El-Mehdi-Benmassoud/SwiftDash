package com.swiftdash.order.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class FsmTransitionRequest {
    @NotBlank
    private String to;

    private String actor;

    public String getTo() { return to; }
    public void setTo(String to) { this.to = to; }

    public String getActor() { return actor; }
    public void setActor(String actor) { this.actor = actor; }
}