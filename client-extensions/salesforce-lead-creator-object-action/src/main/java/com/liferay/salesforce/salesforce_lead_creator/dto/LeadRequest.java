package com.liferay.salesforce.salesforce_lead_creator.dto;

import lombok.Data;

@Data
public class LeadRequest {
    private String firstName;
    private String surname;
    private String companyName;
    private String email;
    private String phoneNumber;
    // Add other fields as needed for your Salesforce Web-to-Lead form
}
