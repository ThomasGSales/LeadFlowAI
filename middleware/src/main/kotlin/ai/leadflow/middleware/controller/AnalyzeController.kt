package ai.leadflow.middleware.controller

import ai.leadflow.middleware.model.Tenant
import ai.leadflow.middleware.service.CreditService
import jakarta.servlet.http.HttpServletRequest
import org.springframework.beans.factory.annotation.Value
import org.springframework.http.HttpEntity
import org.springframework.http.HttpHeaders
import org.springframework.http.MediaType
import org.springframework.http.ResponseEntity
import org.springframework.jdbc.core.JdbcTemplate
import org.springframework.web.bind.annotation.PostMapping
import org.springframework.web.bind.annotation.RequestBody
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RestController
import org.springframework.web.client.RestTemplate
import java.util.UUID

@RestController
@RequestMapping("/api")
class AnalyzeController(
    private val creditService: CreditService,
    private val jdbc: JdbcTemplate,
    private val restTemplate: RestTemplate,
    @Value("\${leadflow.n8n.webhook-url}") private val n8nUrl: String,
    @Value("\${leadflow.n8n.webhook-token}") private val n8nToken: String,
) {

    @PostMapping("/analyze")
    fun analyze(
        @RequestBody body: Map<String, Any>,
        request: HttpServletRequest,
    ): ResponseEntity<Any> {
        val tenant = request.getAttribute("tenant") as Tenant
        val start  = System.currentTimeMillis()

        return try {
            val headers = HttpHeaders().apply {
                contentType = MediaType.APPLICATION_JSON
                set("x-api-key", n8nToken)
            }
            val response = restTemplate.postForEntity(
                n8nUrl,
                HttpEntity(body, headers),
                Any::class.java,
            )

            val elapsed = (System.currentTimeMillis() - start).toInt()
            creditService.debit(tenant.id)
            logRequest(tenant.id, body, elapsed)

            ResponseEntity.ok(response.body)
        } catch (e: Exception) {
            ResponseEntity.status(502).body(mapOf("error" to "Upstream error"))
        }
    }

    private fun logRequest(tenantId: UUID, body: Map<String, Any>, responseMs: Int) {
        val cacheKey = (body["domain"] ?: body["companyName"] ?: body["linkedin"])?.toString()
        val inputType = when {
            body.containsKey("email")       -> "email"
            body.containsKey("domain")      -> "domain"
            body.containsKey("companyName") -> "company"
            body.containsKey("linkedin")    -> "linkedin"
            else                            -> "unknown"
        }
        jdbc.update(
            """
            INSERT INTO tenant_request_logs
                (tenant_id, cache_key, company_name, area, input_type, from_cache, credits_used, response_ms)
            VALUES (?, ?, ?, ?, ?, false, 1, ?)
            """,
            tenantId, cacheKey, body["companyName"], body["area"], inputType, responseMs,
        )
    }
}
