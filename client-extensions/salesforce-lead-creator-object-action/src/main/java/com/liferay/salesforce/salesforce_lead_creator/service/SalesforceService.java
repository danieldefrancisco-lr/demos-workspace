package com.liferay.salesforce.salesforce_lead_creator.service;

import org.springframework.http.HttpStatus;

import com.liferay.salesforce.salesforce_lead_creator.controller.SalesforceLeadController;
import com.liferay.salesforce.salesforce_lead_creator.dto.LeadRequest;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.RestTemplate;

@Service
public class SalesforceService {

    @Value("${salesforce.web-to-lead.url}")
    private String salesforceWebToLeadUrl;

    @Value("${salesforce_org_ooid}")
    private String salesforceOrgOOIDString;

    private final RestTemplate restTemplate;

        private static final Logger _log = LoggerFactory.getLogger(SalesforceService.class);


    public SalesforceService(RestTemplate restTemplate) {
        this.restTemplate = restTemplate;
    }

    public boolean createLead(LeadRequest leadRequest) {
        _log.info("Creating lead in Salesforce for email: {}", leadRequest.getEmail());
        try {
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_FORM_URLENCODED);

            MultiValueMap<String, String> map = new LinkedMultiValueMap<>();
            // These field names (oid, first_name, last_name, etc.) must match
            // the field names defined in your Salesforce Web-to-Lead form HTML.
            // You can find these by inspecting the HTML of your Salesforce Web-to-Lead form.
            map.add("oid", salesforceOrgOOIDString); // Replace with your Salesforce Organization ID
            map.add("first_name", leadRequest.getFirstName());
            map.add("last_name", leadRequest.getSurname());
            map.add("company", leadRequest.getCompanyName());
            map.add("email", leadRequest.getEmail());
            map.add("phone", leadRequest.getPhoneNumber());
           // map.add("description", leadRequest.getDescription());
            // Add other fields as needed, matching Salesforce Web-to-Lead field names

            HttpEntity<MultiValueMap<String, String>> request = new HttpEntity<>(map, headers);

            // Salesforce Web-to-Lead typically returns a 302 redirect,
            // so we might not get a 200 OK directly.
            // The important thing is that the request was sent successfully.
            restTemplate.postForLocation(salesforceWebToLeadUrl, request);

            return true;
        } catch (Exception e) {
            System.err.println("Error creating lead in Salesforce: " + e.getMessage());
            return false;
        }
    }
}
