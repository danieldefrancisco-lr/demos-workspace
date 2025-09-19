package com.liferay.credit.web.commerce.util;

import com.liferay.commerce.util.BaseCommerceCheckoutStep;
import com.liferay.commerce.util.CommerceCheckoutStep;
import com.liferay.commerce.constants.CommerceCheckoutWebKeys;
import com.liferay.commerce.model.CommerceOrder;
import com.liferay.frontend.taglib.servlet.taglib.util.JSPRenderer;
import com.liferay.portal.kernel.json.JSONArray;
import com.liferay.portal.kernel.json.JSONFactoryUtil;
import com.liferay.portal.kernel.json.JSONObject;
import com.liferay.portal.kernel.log.Log;
import com.liferay.portal.kernel.log.LogFactoryUtil;
import com.liferay.portal.kernel.service.ServiceContext;
import com.liferay.portal.kernel.service.ServiceContextThreadLocal;
import com.liferay.portal.kernel.util.Http;
import com.liferay.portal.kernel.util.HttpUtil;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Map;

import javax.portlet.ActionRequest;
import javax.portlet.ActionResponse;

import javax.servlet.ServletContext;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;

import org.osgi.service.component.annotations.Component;
import org.osgi.service.component.annotations.Reference;


@Component(
	property = {
		"commerce.checkout.step.name=credit-commerce-checkout-step",
		"commerce.checkout.step.order:Integer=41"
	},
	service = CommerceCheckoutStep.class
)

public class CreditCommerceCheckoutStep extends BaseCommerceCheckoutStep {

	@Override
	public String getName() {
		return "credit-commerce-checkout-step";
	}

	@Override
	public void processAction(
			ActionRequest actionRequest, ActionResponse actionResponse)
		throws Exception {
	}

	@Override
	public void render(
			HttpServletRequest httpServletRequest,
			HttpServletResponse httpServletResponse)
		throws Exception {
		
		getCreditInfo(httpServletRequest,httpServletResponse);

		_jspRenderer.renderJSP(
			_servletContext, httpServletRequest, httpServletResponse,
			"/terms_and_conditions.jsp");
	}
	
	private void getCreditInfo(HttpServletRequest httpServletRequest,
			HttpServletResponse httpServletResponse) {
		CommerceOrder commerceOrder =
				(CommerceOrder)httpServletRequest.getAttribute(
					CommerceCheckoutWebKeys.COMMERCE_ORDER);
		ServiceContext serviceContext = ServiceContextThreadLocal.getServiceContext();
		long creditId = 0;
		String creditLimit = "0";
		String usedCredit = "0";
		long commerceAccountId = commerceOrder.getCommerceAccountId();
        
        try {
        	 // Get the Portal URL to build the API URL
        	String portalURL = serviceContext.getPortalURL();
        	_log.info("Portal URL: " + portalURL);
        	
            // 1. FIRST CALL: GET to obtain the customerCreditId
        	// Building the URL
        	String apiPath = "/o/c/customercredits/";
            String filter = "r_customer_accountEntryId eq '" + commerceAccountId + "'";
            String encodedFilterValue = URLEncoder.encode(filter, StandardCharsets.UTF_8);
            String finalEncodedFilterValue = encodedFilterValue.replace("+", "%20");
            String fullUrl = portalURL + apiPath + "?filter=" + finalEncodedFilterValue;
            _log.info("Customer Credit GET URL: " + fullUrl);
            
            // Make the GET call
            Map<String, String> getHeaders = new HashMap<>();
            getHeaders.put("Content-Type", "application/json");
            
            Http.Options getOptions = new Http.Options();
            // TODO : Add proper authentication here 
            getOptions.setHeaders(getHeaders);
            getOptions.setLocation(fullUrl);
            String getResponse = HttpUtil.URLtoString(getOptions);
            _log.debug("GET Response:"+getResponse);
            JSONObject getResponseJson = JSONFactoryUtil.createJSONObject(getResponse);
            JSONArray itemsArray = getResponseJson.getJSONArray("items");

            if (itemsArray.length() > 0) {
                JSONObject firstItem = itemsArray.getJSONObject(0);
                creditId = firstItem.getLong("id");
                creditLimit = firstItem.getString("limit");
                usedCredit = firstItem.getString("calculatedUsedQuota");
                _log.info("Customer Credit Id found: " + creditId);
            } else {
                _log.info("No Customer Id was found for this account: " + commerceAccountId);
            }

           
            
        } catch (Exception e) {
            _log.error("Error when calling the REST API", e);
        }
        
        // Convert the String values to double to handle decimals
        double limit = Double.parseDouble(creditLimit);
        double used = Double.parseDouble(usedCredit);
        double orderTotal = commerceOrder.getTotal().doubleValue();

        // Perform the subtraction
        double remaining = limit - used;
        remaining = remaining  - orderTotal;
        // Convert the final result back to a String
        String remainingCredit = String.valueOf(remaining);
        
        httpServletRequest.setAttribute(
				"creditLimit",
				creditLimit);
        httpServletRequest.setAttribute(
				"usedCredit",
				usedCredit);
        httpServletRequest.setAttribute(
				"remainingCredit",
				remainingCredit);
	}
	
	private String getRemainingCredit() {
		return "";
	}

	@Reference
	private JSPRenderer _jspRenderer;

	@Reference(target = "(osgi.web.symbolicname=com.liferay.credit.web)")
	private ServletContext _servletContext;
	
	private static final Log _log = LogFactoryUtil.getLog(
			CreditCommerceCheckoutStep.class);

}