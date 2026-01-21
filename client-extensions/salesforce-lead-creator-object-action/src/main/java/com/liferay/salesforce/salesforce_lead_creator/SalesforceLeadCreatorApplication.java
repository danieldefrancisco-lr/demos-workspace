package com.liferay.salesforce.salesforce_lead_creator;

import java.util.TimeZone;

import org.springframework.context.annotation.Import;
import com.liferay.client.extension.util.spring.boot3.ClientExtensionUtilSpringBootComponentScan;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.web.client.RestTemplate;

@Import(ClientExtensionUtilSpringBootComponentScan.class)
@SpringBootApplication
public class SalesforceLeadCreatorApplication {

	public static void main(String[] args) {
		// Set the default time zone to GMT before the application starts.
		// This ensures all components, including logging and security, use the correct time zone.
		TimeZone.setDefault(TimeZone.getTimeZone("GMT"));
		SpringApplication.run(SalesforceLeadCreatorApplication.class, args);
	}

	@Bean
	public RestTemplate restTemplate() {
		return new RestTemplate();
	}
}
