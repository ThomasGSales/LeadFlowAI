package ai.leadflow.middleware.controller

import ai.leadflow.middleware.model.Tenant
import ai.leadflow.middleware.service.CreditService
import jakarta.servlet.http.HttpServletRequest
import org.springframework.jdbc.core.JdbcTemplate
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RestController

@RestController
@RequestMapping("/api/dashboard")
class DashboardController(
    private val creditService: CreditService,
    private val jdbc: JdbcTemplate,
) {

    @GetMapping
    fun dashboard(request: HttpServletRequest): Map<String, Any> {
        val tenant = request.getAttribute("tenant") as Tenant

        val credits = creditService.getUsage(tenant.id)

        val recentRequests = jdbc.queryForList(
            """
            SELECT company_name, area, input_type, from_cache, credits_used,
                   to_char(created_at AT TIME ZONE 'America/Sao_Paulo', 'YYYY-MM-DD HH24:MI') AS created_at
            FROM   tenant_request_logs
            WHERE  tenant_id = ?
            ORDER  BY created_at DESC
            LIMIT  20
            """,
            tenant.id,
        )

        return mapOf(
            "tenant"         to mapOf("name" to tenant.name, "email" to tenant.email, "plan" to tenant.plan),
            "credits"        to credits,
            "recentRequests" to recentRequests,
        )
    }
}
