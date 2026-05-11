package ai.leadflow.middleware.model

import java.util.UUID

data class Tenant(
    val id: UUID,
    val name: String,
    val email: String,
    val plan: String,
    val creditsPerMonth: Int,
)
