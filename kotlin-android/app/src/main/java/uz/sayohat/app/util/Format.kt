package uz.sayohat.app.util

import java.text.DecimalFormat
import java.text.DecimalFormatSymbols
import java.time.LocalDate
import java.time.format.DateTimeParseException
import java.time.temporal.ChronoUnit
import java.util.Locale
import java.util.UUID

fun uid(): String = UUID.randomUUID().toString()

private val MONTHS = listOf(
    "yanvar", "fevral", "mart", "aprel", "may", "iyun",
    "iyul", "avgust", "sentabr", "oktabr", "noyabr", "dekabr",
)
private val WEEKDAYS = listOf("Dushanba", "Seshanba", "Chorshanba", "Payshanba", "Juma", "Shanba", "Yakshanba")

fun parseDate(s: String): LocalDate? = try { LocalDate.parse(s.trim()) } catch (_: DateTimeParseException) { null }

fun today(): String = LocalDate.now().toString()

fun formatDate(s: String, withWeekday: Boolean = false): String {
    val d = parseDate(s) ?: return s
    val base = "${d.dayOfMonth}-${MONTHS[d.monthValue - 1]}"
    return if (withWeekday) "$base, ${WEEKDAYS[d.dayOfWeek.value - 1]}" else base
}

fun formatRange(start: String, end: String): String {
    val e = parseDate(end) ?: return "$start – $end"
    return "${formatDate(start)} – ${formatDate(end)} ${e.year}"
}

fun daysBetween(start: String, end: String): Long {
    val a = parseDate(start) ?: return 0
    val b = parseDate(end) ?: return 0
    return ChronoUnit.DAYS.between(a, b)
}

fun tripDays(start: String, end: String): List<String> {
    val a = parseDate(start) ?: return emptyList()
    val n = daysBetween(start, end)
    if (n < 0) return emptyList()
    return (0..minOf(n, 365)).map { a.plusDays(it).toString() }
}

enum class StatusKind { UPCOMING, ACTIVE, PAST }
data class TripStatus(val label: String, val kind: StatusKind)

fun tripStatus(start: String, end: String): TripStatus {
    val t = today()
    return when {
        t < start -> {
            val n = daysBetween(t, start)
            TripStatus(if (n == 1L) "Ertaga boshlanadi" else "$n kundan keyin", StatusKind.UPCOMING)
        }
        t > end -> TripStatus("Yakunlangan", StatusKind.PAST)
        else -> TripStatus(
            "Davom etmoqda · ${daysBetween(start, t) + 1}/${daysBetween(start, end) + 1}-kun",
            StatusKind.ACTIVE,
        )
    }
}

private val moneyFormat = DecimalFormat("#,##0.##", DecimalFormatSymbols(Locale.ROOT).apply {
    groupingSeparator = ' '
    decimalSeparator = ','
})

fun formatMoney(n: Double, currency: String = ""): String =
    moneyFormat.format(n) + if (currency.isNotBlank()) " $currency" else ""

fun parseAmount(s: String): Double? = s.replace(" ", "").replace(',', '.').toDoubleOrNull()

private val TIME_RE = Regex("^([01]?\\d|2[0-3]):[0-5]\\d$")
fun isValidTime(s: String) = TIME_RE.matches(s.trim())
fun normalizeTime(s: String) = s.trim().padStart(5, '0')
