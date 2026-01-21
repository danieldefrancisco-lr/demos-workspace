package com.liferay.oib.invoice.step;

import com.liferay.commerce.constants.CommerceCheckoutWebKeys;
import com.liferay.commerce.model.CommerceOrder;
import com.liferay.commerce.service.CommerceOrderService;
import com.liferay.commerce.util.BaseCommerceCheckoutStep;
import com.liferay.commerce.util.CommerceCheckoutStep;
import com.liferay.frontend.taglib.servlet.taglib.util.JSPRenderer;
import com.liferay.portal.kernel.json.JSONFactoryUtil;
import com.liferay.portal.kernel.json.JSONObject;
import com.liferay.portal.kernel.log.Log;
import com.liferay.portal.kernel.log.LogFactoryUtil;
import com.liferay.portal.kernel.service.ServiceContext;
import com.liferay.portal.kernel.service.ServiceContextThreadLocal;
import com.liferay.portal.kernel.util.ParamUtil;
import org.osgi.service.component.annotations.Component;
import org.osgi.service.component.annotations.Reference;

import javax.portlet.ActionRequest;
import javax.portlet.ActionResponse;
import javax.servlet.ServletContext;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;

@Component(
	property = {
		"commerce.checkout.step.name=" + OibInvoiceCommerceCheckoutStep.NAME,
		"commerce.checkout.step.order:Integer=45"
	},
	service = CommerceCheckoutStep.class
)
public class OibInvoiceCommerceCheckoutStep extends BaseCommerceCheckoutStep {

	public static final String NAME = "oib-invoice-format-step";

	@Override
	public String getName() {
		return NAME;
	}

	@Override
	public void processAction(
			ActionRequest actionRequest, ActionResponse actionResponse)
		throws Exception {

		CommerceOrder commerceOrder =
			(CommerceOrder)actionRequest.getAttribute(
				CommerceCheckoutWebKeys.COMMERCE_ORDER);

		String oib = ParamUtil.getString(actionRequest, "oib");
		String invoiceFormat = ParamUtil.getString(
			actionRequest, "invoiceFormat");

		JSONObject dataJSONObject = JSONFactoryUtil.createJSONObject();

		dataJSONObject.put("oib", oib);
		dataJSONObject.put("invoiceFormat", invoiceFormat);

		ServiceContext serviceContext =
			ServiceContextThreadLocal.getServiceContext();

		// _commerceOrderService.updateCommerceOrderData(
		// 	commerceOrder.getCommerceOrderId(), dataJSONObject.toString(),
		// 	serviceContext);

		if (_log.isInfoEnabled()) {
			_log.info(
				"Saved OIB and Invoice Format for order " +
					commerceOrder.getCommerceOrderId());
		}
	}

	@Override
	public void render(
			HttpServletRequest httpServletRequest,
			HttpServletResponse httpServletResponse)
		throws Exception {

		CommerceOrder commerceOrder =
			(CommerceOrder)httpServletRequest.getAttribute(
				CommerceCheckoutWebKeys.COMMERCE_ORDER);

		String oib = "";
		String invoiceFormat = "e-invoice";

		// try {
		// 	JSONObject dataJSONObject = JSONFactoryUtil.createJSONObject(
		// 		commerceOrder.getData());

		// 	oib = dataJSONObject.getString("oib", "");
		// 	invoiceFormat = dataJSONObject.getString(
		// 		"invoiceFormat", "e-invoice");
		// }
		// catch (Exception e) {
		// 	if (_log.isDebugEnabled()) {
		// 		_log.debug(
		// 			"Could not parse custom data JSON: " + e.getMessage());
		// 	}
		// }

		httpServletRequest.setAttribute("oib", oib);
		httpServletRequest.setAttribute("invoiceFormat", invoiceFormat);

		_jspRenderer.renderJSP(
			_servletContext, httpServletRequest, httpServletResponse,
			"/oib_invoice_form.jsp");
	}

	@Reference
	private CommerceOrderService _commerceOrderService;

	@Reference
	private JSPRenderer _jspRenderer;

	@Reference(target = "(osgi.web.symbolicname=com.liferay.oib.invoice.step)")
	private ServletContext _servletContext;

	private static final Log _log = LogFactoryUtil.getLog(
		OibInvoiceCommerceCheckoutStep.class);

}
