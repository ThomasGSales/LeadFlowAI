package ai.leadflow.middleware.service

import org.springframework.jdbc.core.JdbcTemplate
import org.springframework.stereotype.Service
import java.util.UUID

@Service
class CreditService(private val jdbc: JdbcTemplate) {

    fun hasCredits(tenantId: UUID): Boolean {
        ensureMonthRow(tenantId)
        val remaining = jdbc.queryForObject(
            """
            SELECT (total_credits - used_credits)
            FROM   tenant_credits
            WHERE  tenant_id = ?
              AND  month = date_trunc('month', now())::date
            """,
            Int::class.java, tenantId,
        ) ?: 0
        return remaining > 0
    }

    fun debit(tenantId: UUID) {
        jdbc.update(
            """
            UPDATE tenant_credits
            SET    used_credits = used_credits + 1
            WHERE  tenant_id = ?
              AND  month = date_trunc('month', now())::date
            """,
            tenantId,
        )
    }

    fun getUsage(tenantId: UUID): Map<String, Int> {
        ensureMonthRow(tenantId)
        val row = jdbc.queryForMap(
            """
            SELECT total_credits, used_credits
            FROM   tenant_credits
            WHERE  tenant_id = ?
              AND  month = date_trunc('month', now())::date
            """,
            tenantId,
        )
        return mapOf(
            "total"     to (row["total_credits"] as Number).toInt(),
            "used"      to (row["used_credits"]  as Number).toInt(),
            "remaining" to ((row["total_credits"] as Number).toInt() - (row["used_credits"] as Number).toInt()),
        )
    }

    private fun ensureMonthRow(tenantId: UUID) {
        jdbc.update(
            """
            INSERT INTO tenant_credits (tenant_id, month, total_credits, used_credits)
            SELECT ?, date_trunc('month', now())::date, credits_pm, 0
            FROM   tenants
            WHERE  id = ?
            ON CONFLICT (tenant_id, month) DO NOTHING
            """,
            tenantId, tenantId,
        )
    }
}
