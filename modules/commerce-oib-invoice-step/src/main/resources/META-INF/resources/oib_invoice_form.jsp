<%@ include file="/init.jsp" %>

<%
String oib = (String)request.getAttribute("oib");
String invoiceFormat = (String)request.getAttribute("invoiceFormat");
%>

<h1><liferay-ui:message key="oib-and-invoice-information" /></h1>

<div class="form-group">
    <label for="oib"><liferay-ui:message key="oib-title" /></label>

    <aui:input name="oib" type="text" value="<%= oib %>" />
</div>

<div class="form-group">
    <label for="invoiceFormat"><liferay-ui:message key="invoice-format-title" /></label>

    <aui:select name="invoiceFormat">
        <aui:option label="e-invoice" selected='<%= "e-invoice".equals(invoiceFormat) %>' value="e-invoice" />
        <aui:option label="paper-bill" selected='<%= "paper-bill".equals(invoiceFormat) %>' value="paper-bill" />
    </aui:select>
</div>

<p><liferay-ui:message key="by-clicking-continue-you-confirm-the-details-above" /></p>
