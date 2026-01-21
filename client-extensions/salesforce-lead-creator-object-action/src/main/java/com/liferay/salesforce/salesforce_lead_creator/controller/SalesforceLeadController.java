package com.liferay.salesforce.salesforce_lead_creator.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.liferay.client.extension.util.spring.boot3.BaseRestController;
import com.liferay.salesforce.salesforce_lead_creator.dto.LeadRequest;
import com.liferay.salesforce.salesforce_lead_creator.dto.ObjectActionRequest;
import com.liferay.salesforce.salesforce_lead_creator.service.SalesforceService;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;

import java.util.Map;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/object/salesforce-lead")
public class SalesforceLeadController extends BaseRestController{

    private final SalesforceService salesforceService;

    private static final Logger _log = LoggerFactory.getLogger(SalesforceLeadController.class);

    @Autowired
	private ObjectMapper objectMapper;

    public SalesforceLeadController(SalesforceService salesforceService) {
        this.salesforceService = salesforceService;
    }

    @PostMapping
    public ResponseEntity<String> createSalesforceLead(
            @AuthenticationPrincipal Jwt jwt, 
            @RequestBody ObjectActionRequest actionRequest) {

        _log.info("--- createSalesforceLead Action Triggered ---");

        // 1. Extraer el mapa de valores (los datos del formulario)
        Map<String, Object> values = actionRequest.getObjectEntry().getValues();

        // 2. Mapear los valores extraídos al DTO de Salesforce (LeadRequest)
        LeadRequest leadRequest = new LeadRequest();
        // **IMPORTANTE: Mapeo manual de campos**
        leadRequest.setFirstName((String) values.get("firstName"));
        leadRequest.setSurname((String) values.get("surname"));
        leadRequest.setCompanyName((String) values.get("companyName"));
        leadRequest.setEmail((String) values.get("email"));
        leadRequest.setPhoneNumber((String) values.get("phoneNumber"));
        // ... (otros campos que necesites) ...

        // --- Código de Logging ---
        try {
            String leadRequestJson = objectMapper.writeValueAsString(leadRequest);
            _log.info("Mapped Salesforce LeadRequest content: {}", leadRequestJson);
            
            // Log de control
            _log.info("Processing action for Request with email: {}", leadRequest.getEmail());
            
        } catch (Exception e) {
            // Maneja la excepción si la serialización falla
            _log.error("Error serializing ActionRequest for logging", e);
        }

        boolean success = salesforceService.createLead(leadRequest);
        if (success) {
            return ResponseEntity.ok("Lead created successfully in Salesforce.");
        } else {
            return ResponseEntity.internalServerError().body("Failed to create lead in Salesforce.");
        }
    }
}
