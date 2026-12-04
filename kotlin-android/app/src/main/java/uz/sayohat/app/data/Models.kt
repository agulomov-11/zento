package uz.sayohat.app.data

import kotlinx.serialization.Serializable

@Serializable
data class Activity(
    val id: String,
    val date: String, // yyyy-MM-dd
    val time: String = "", // HH:mm yoki bo'sh
    val title: String,
    val place: String = "",
    val note: String = "",
    val done: Boolean = false,
)

@Serializable
enum class ExpenseCategory(val label: String, val icon: String) {
    TRANSPORT("Transport", "✈️"),
    TURAR("Turar joy", "🏨"),
    OVQAT("Ovqat", "🍽️"),
    KONGILOCHAR("Ko'ngilochar", "🎡"),
    XARID("Xaridlar", "🛍️"),
    BOSHQA("Boshqa", "📦"),
}

@Serializable
data class Expense(
    val id: String,
    val title: String,
    val amount: Double,
    val category: ExpenseCategory,
    val date: String,
)

@Serializable
data class PackingItem(
    val id: String,
    val name: String,
    val packed: Boolean = false,
)

@Serializable
data class Trip(
    val id: String,
    val name: String,
    val destination: String,
    val startDate: String,
    val endDate: String,
    val budget: Double = 0.0,
    val currency: String = "so'm",
    val activities: List<Activity> = emptyList(),
    val expenses: List<Expense> = emptyList(),
    val packing: List<PackingItem> = emptyList(),
    val createdAt: Long = System.currentTimeMillis(),
) {
    val spent: Double get() = expenses.sumOf { it.amount }
    val packedCount: Int get() = packing.count { it.packed }
}

val DEFAULT_PACKING = listOf(
    "Pasport / ID karta",
    "Chiptalar",
    "Telefon quvvatlagichi",
    "Powerbank",
    "Kiyimlar",
    "Gigiyena vositalari",
    "Dori-darmonlar",
    "Naqd pul va karta",
)
