package commerce.order.model.listener.api;

/**
 * @author Dani
 */
import com.liferay.commerce.model.CommerceOrder;
import com.liferay.portal.kernel.exception.ModelListenerException;
import com.liferay.portal.kernel.json.JSONArray;
import com.liferay.portal.kernel.json.JSONFactoryUtil;
import com.liferay.portal.kernel.json.JSONObject;
import com.liferay.portal.kernel.log.Log;
import com.liferay.portal.kernel.log.LogFactoryUtil;
import com.liferay.portal.kernel.model.BaseModelListener;
import com.liferay.portal.kernel.model.ModelListener;
import com.liferay.portal.kernel.service.ServiceContext;
import com.liferay.portal.kernel.service.ServiceContextThreadLocal;
import com.liferay.portal.kernel.util.Http;
import com.liferay.portal.kernel.util.HttpUtil;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Map;

import org.osgi.service.component.annotations.Component;
import org.osgi.service.component.annotations.Reference;


@Component(service = ModelListener.class)
public class CommerceOrderModelListener extends BaseModelListener<CommerceOrder>{
	
	public void onAfterCreate(CommerceOrder commerceOrder)
			throws ModelListenerException {

			if (_log.isInfoEnabled()) {
				_log.info("Added commerce order " + commerceOrder.getCommerceOrderId());
			}
		}
	
	public void onAfterUpdate(CommerceOrder previousCommerceOrder, CommerceOrder commerceOrder)
			throws ModelListenerException {
			
			// Model Listener logic should be triggered only when Commerce Order Status transitions to Accepted (10)
			if (previousCommerceOrder.getOrderStatus()!=10 && commerceOrder.getOrderStatus()==10) {
				ServiceContext serviceContext = ServiceContextThreadLocal.getServiceContext();
				if (_log.isInfoEnabled()) {
					_log.info("Changed commerce order status to " + commerceOrder.getOrderStatus());
				}
				
				if (_log.isInfoEnabled()) {
					_log.info("Total commerce order amount is " + commerceOrder.getTotal());
				}
			
			long creditId = 0;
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
	                _log.info("Customer Credit Id found: " + creditId);
	            } else {
	                _log.info("No Customer Id was found for this account: " + commerceAccountId);
	            }

	            // 2. SECOND API CALL: POST to create a new Credit Payment Record
	            String postApiUrl = portalURL + "/o/c/creditpayments/";
	            
	            // Create JSON for the call body
	            JSONObject postBody = JSONFactoryUtil.createJSONObject();
	            postBody.put("amount", String.valueOf(commerceOrder.getTotal()));
	            postBody.put("r_payingCustomer_accountEntryId", String.valueOf(commerceAccountId));
	            postBody.put("r_customerCredit_c_customerCreditId", String.valueOf(creditId));

	            // Prepare call headers
	            Map<String, String> headers = new HashMap<>();
	            headers.put("Content-Type", "application/json");

	            // Make the POST call
	            Http.Options options = new Http.Options();
	            options.setHeaders(headers);
	            options.setLocation(postApiUrl);
	            options.setPost(true);
	            options.setBody(postBody.toString(), "json", "utf-8");
	            //options.setPostContent(postBody.toString());

	            String postResponseString = HttpUtil.URLtoString(options);

	            _log.debug("API POST Respònse: " + postResponseString);

	        } catch (Exception e) {
	            _log.error("Error when calling the REST API", e);
	        }

			}
		}
	

		private static final Log _log = LogFactoryUtil.getLog(
				CommerceOrderModelListener.class);
		 
		 @Reference
		    private Http _http;

}