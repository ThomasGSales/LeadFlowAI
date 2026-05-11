package ai.leadflow.middleware.service

import ai.leadflow.middleware.model.Tenant
import org.springframework.dao.EmptyResultDataAccessException
import org.springframework.jdbc.core.JdbcTemplate
import org.springframework.stereotype.Service
import java.util.UUID

@Service
class TenantService(private val jdbc: JdbcTemplate) {

    fun findAndValidate(tenantId: String, apiKey: String): Tenant? {
        val uuid = runCatching { UUID.fromString(tenantId) }.getOrNull() ?: return null
        return try {
            jdbc.queryForObject(
                """
                SELECT id, name, email, plan, credits_pm
                FROM   tenants
                WHERE  id      = ?
                  AND  active  = true
                  AND  crypt(?, api_key_hash) = api_key_hash
                """,
                { rs, _ ->
                    Tenant(
                        id             = UUID.fromString(rs.getString("id")),
                        name           = rs.getString("name"),
                        email          = rs.getString("email"),
                        plan           = rs.getString("plan"),
                        creditsPerMonth = rs.getInt("credits_pm"),
                    )
                },
                uuid, apiKey,
            )
        } catch (_: EmptyResultDataAccessException) {
            null
        }
    }
}
