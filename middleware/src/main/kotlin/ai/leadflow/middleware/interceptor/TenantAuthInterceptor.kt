package ai.leadflow.middleware.interceptor

import ai.leadflow.middleware.service.CreditService
import ai.leadflow.middleware.service.TenantService
import jakarta.servlet.http.HttpServletRequest
import jakarta.servlet.http.HttpServletResponse
import org.springframework.stereotype.Component
import org.springframework.web.servlet.HandlerInterceptor

@Component
class TenantAuthInterceptor(
    private val tenantService: TenantService,
    private val creditService: CreditService,
) : HandlerInterceptor {

    override fun preHandle(
        request: HttpServletRequest,
        response: HttpServletResponse,
        handler: Any,
    ): Boolean {
        val tenantId = request.getHeader("x-tenant-id")
        val apiKey   = request.getHeader("x-api-key")

        if (tenantId.isNullOrBlank() || apiKey.isNullOrBlank()) {
            response.sendError(HttpServletResponse.SC_UNAUTHORIZED, "Missing x-tenant-id or x-api-key")
            return false
        }

        val tenant = tenantService.findAndValidate(tenantId, apiKey)
        if (tenant == null) {
            response.sendError(HttpServletResponse.SC_UNAUTHORIZED, "Invalid credentials")
            return false
        }

        if (!creditService.hasCredits(tenant.id)) {
            response.sendError(429, "Credit limit reached for this billing period")
            return false
        }

        request.setAttribute("tenant", tenant)
        return true
    }
}
