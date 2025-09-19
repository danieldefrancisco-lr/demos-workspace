<%@ include file="./init.jsp" %>

<%
CommerceContext commerceContext = (CommerceContext)request.getAttribute(CommerceWebKeys.COMMERCE_CONTEXT);
String creditLimit = (String) request.getAttribute("creditLimit");
String usedCredit = (String) request.getAttribute("usedCredit");
String remainingCredit = (String) request.getAttribute("remainingCredit");
%>


<h1>Credit Usage Summary</h1>

<p>
	Your current credit Limit: <%=creditLimit%>
</p>

<p>
	Credit Used before this order: <%=usedCredit%>
</p>

<p>
	Remaining Credit after this order: <%=remainingCredit%>
</p>

<p>
	By clicking "Continue", you agree to the Terms and Conditions to use your Credit in this order.
</p>

