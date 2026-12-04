package uz.sayohat.app.ui

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.DatePicker
import androidx.compose.material3.DatePickerDialog
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.FilterChip
import androidx.compose.material3.FilterChipDefaults
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.rememberDatePickerState
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateMapOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import uz.sayohat.app.data.Activity
import uz.sayohat.app.data.DEFAULT_PACKING
import uz.sayohat.app.data.Expense
import uz.sayohat.app.data.ExpenseCategory
import uz.sayohat.app.data.PackingItem
import uz.sayohat.app.data.Trip
import uz.sayohat.app.ui.theme.Muted
import uz.sayohat.app.ui.theme.Primary
import uz.sayohat.app.util.formatDate
import uz.sayohat.app.util.isValidTime
import uz.sayohat.app.util.normalizeTime
import uz.sayohat.app.util.parseAmount
import uz.sayohat.app.util.parseDate
import uz.sayohat.app.util.today
import uz.sayohat.app.util.uid
import java.time.Instant
import java.time.LocalDate
import java.time.ZoneOffset

/** Pastdan chiqadigan forma oynasi */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun FormSheet(title: String, onDismiss: () -> Unit, content: @Composable () -> Unit) {
    ModalBottomSheet(
        onDismissRequest = onDismiss,
        sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true),
        containerColor = Color.White,
    ) {
        Column(
            Modifier
                .fillMaxWidth()
                .imePadding()
                .verticalScroll(rememberScrollState())
                .padding(start = 20.dp, end = 20.dp, bottom = 28.dp),
            verticalArrangement = Arrangement.spacedBy(6.dp),
        ) {
            Text(title, fontSize = 20.sp, fontWeight = FontWeight.Bold, modifier = Modifier.padding(bottom = 8.dp))
            content()
        }
    }
}

@Composable
fun PrimaryButton(text: String, onClick: () -> Unit, modifier: Modifier = Modifier) {
    Button(
        onClick = onClick,
        modifier = modifier.fillMaxWidth().padding(top = 8.dp),
        shape = RoundedCornerShape(12.dp),
        colors = ButtonDefaults.buttonColors(containerColor = Primary),
    ) { Text(text, fontSize = 16.sp, fontWeight = FontWeight.SemiBold, modifier = Modifier.padding(vertical = 4.dp)) }
}

/** Kalendardan sana tanlash maydoni */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun DateField(label: String, value: String, onChange: (String) -> Unit, modifier: Modifier = Modifier, error: String? = null) {
    var open by remember { mutableStateOf(false) }
    Box(modifier) {
        FormField(label, if (parseDate(value) != null) formatDate(value) else value, {}, error = error)
        // Maydon ustidagi shaffof qatlam bosilganda kalendar ochiladi
        Box(
            Modifier
                .matchParentSize()
                .padding(top = 8.dp)
                .then(Modifier.clickableNoRipple { open = true }),
        )
    }
    if (open) {
        val initial = parseDate(value)?.atStartOfDay(ZoneOffset.UTC)?.toInstant()?.toEpochMilli()
        val state = rememberDatePickerState(initialSelectedDateMillis = initial)
        DatePickerDialog(
            onDismissRequest = { open = false },
            confirmButton = {
                TextButton(onClick = {
                    state.selectedDateMillis?.let {
                        onChange(Instant.ofEpochMilli(it).atZone(ZoneOffset.UTC).toLocalDate().toString())
                    }
                    open = false
                }) { Text("Tanlash") }
            },
            dismissButton = { TextButton(onClick = { open = false }) { Text("Bekor qilish") } },
        ) { DatePicker(state = state) }
    }
}

@Composable
fun TripFormSheet(initial: Trip?, onDismiss: () -> Unit, onSave: (Trip) -> Unit) {
    var name by remember { mutableStateOf(initial?.name ?: "") }
    var destination by remember { mutableStateOf(initial?.destination ?: "") }
    var start by remember { mutableStateOf(initial?.startDate ?: today()) }
    var end by remember { mutableStateOf(initial?.endDate ?: LocalDate.now().plusDays(3).toString()) }
    var budget by remember { mutableStateOf(initial?.budget?.takeIf { it > 0 }?.let { formatPlain(it) } ?: "") }
    var currency by remember { mutableStateOf(initial?.currency ?: "so'm") }
    val errors = remember { mutableStateMapOf<String, String>() }

    fun submit() {
        errors.clear()
        if (name.isBlank()) errors["name"] = "Sayohat nomini kiriting"
        if (destination.isBlank()) errors["destination"] = "Manzilni kiriting"
        if (end < start) errors["end"] = "Tugash sanasi boshlanishdan oldin"
        val b = if (budget.isBlank()) 0.0 else parseAmount(budget)
        if (b == null || b < 0) errors["budget"] = "Raqam kiriting"
        if (errors.isNotEmpty() || b == null) return
        onSave(
            Trip(
                id = initial?.id ?: uid(),
                name = name.trim(),
                destination = destination.trim(),
                startDate = start,
                endDate = end,
                budget = b,
                currency = currency.trim().ifBlank { "so'm" },
                activities = initial?.activities ?: emptyList(),
                expenses = initial?.expenses ?: emptyList(),
                packing = initial?.packing ?: DEFAULT_PACKING.map { PackingItem(uid(), it) },
                createdAt = initial?.createdAt ?: System.currentTimeMillis(),
            ),
        )
    }

    FormSheet(if (initial != null) "Sayohatni tahrirlash" else "Yangi sayohat", onDismiss) {
        FormField("Sayohat nomi", name, { name = it }, placeholder = "Masalan: Yozgi ta'til", error = errors["name"])
        FormField("Manzil", destination, { destination = it }, placeholder = "Masalan: Samarqand", error = errors["destination"])
        Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            DateField("Boshlanish", start, { start = it }, Modifier.weight(1f))
            DateField("Tugash", end, { end = it }, Modifier.weight(1f), error = errors["end"])
        }
        Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            FormField("Byudjet (ixtiyoriy)", budget, { budget = it }, Modifier.weight(2f), placeholder = "5000000", error = errors["budget"], numeric = true)
            FormField("Valyuta", currency, { currency = it }, Modifier.weight(1f))
        }
        if (initial == null) {
            Text("💡 Jomadon ro'yxati standart buyumlar bilan to'ldiriladi.", color = Muted, fontSize = 13.sp)
        }
        PrimaryButton(if (initial != null) "Saqlash" else "Sayohat qo'shish", ::submit)
    }
}

@Composable
fun ActivityFormSheet(date: String, initial: Activity?, onDismiss: () -> Unit, onSave: (Activity) -> Unit) {
    var time by remember { mutableStateOf(initial?.time ?: "") }
    var title by remember { mutableStateOf(initial?.title ?: "") }
    var place by remember { mutableStateOf(initial?.place ?: "") }
    var note by remember { mutableStateOf(initial?.note ?: "") }
    val errors = remember { mutableStateMapOf<String, String>() }

    fun submit() {
        errors.clear()
        if (title.isBlank()) errors["title"] = "Nomini kiriting"
        if (time.isNotBlank() && !isValidTime(time)) errors["time"] = "Format: 09:30"
        if (errors.isNotEmpty()) return
        onSave(
            Activity(
                id = initial?.id ?: uid(),
                date = initial?.date ?: date,
                time = if (time.isBlank()) "" else normalizeTime(time),
                title = title.trim(),
                place = place.trim(),
                note = note.trim(),
                done = initial?.done ?: false,
            ),
        )
    }

    val head = if (initial != null) "Tahrirlash" else "Reja qo'shish"
    FormSheet("$head · ${formatDate(initial?.date ?: date)}", onDismiss) {
        Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            FormField("Vaqt", time, { time = it }, Modifier.width(110.dp), placeholder = "09:00", error = errors["time"])
            FormField("Nima qilinadi", title, { title = it }, Modifier.weight(1f), placeholder = "Registon maydoniga sayr", error = errors["title"])
        }
        FormField("Joy / manzil", place, { place = it }, placeholder = "Registon ko'chasi")
        FormField("Izoh", note, { note = it }, placeholder = "Chipta oldindan olinsin...", singleLine = false)
        PrimaryButton("Saqlash", ::submit)
    }
}

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun ExpenseFormSheet(
    currency: String,
    defaultDate: String,
    initial: Expense?,
    onDismiss: () -> Unit,
    onSave: (Expense) -> Unit,
) {
    var title by remember { mutableStateOf(initial?.title ?: "") }
    var amount by remember { mutableStateOf(initial?.amount?.let { formatPlain(it) } ?: "") }
    var category by remember { mutableStateOf(initial?.category ?: ExpenseCategory.OVQAT) }
    var date by remember { mutableStateOf(initial?.date ?: defaultDate) }
    val errors = remember { mutableStateMapOf<String, String>() }

    fun submit() {
        errors.clear()
        if (title.isBlank()) errors["title"] = "Nomini kiriting"
        val a = parseAmount(amount)
        if (a == null || a <= 0) errors["amount"] = "Musbat summa kiriting"
        if (errors.isNotEmpty() || a == null) return
        onSave(Expense(initial?.id ?: uid(), title.trim(), a, category, date))
    }

    FormSheet(if (initial != null) "Xarajatni tahrirlash" else "Yangi xarajat", onDismiss) {
        FormField("Nima uchun", title, { title = it }, placeholder = "Tushlik", error = errors["title"])
        Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            FormField("Summa ($currency)", amount, { amount = it }, Modifier.weight(1f), placeholder = "120000", error = errors["amount"], numeric = true)
            DateField("Sana", date, { date = it }, Modifier.weight(1f))
        }
        Text("Toifa", color = Muted, fontSize = 13.sp, fontWeight = FontWeight.SemiBold)
        FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            ExpenseCategory.entries.forEach { c ->
                FilterChip(
                    selected = c == category,
                    onClick = { category = c },
                    label = { Text("${c.icon} ${c.label}") },
                    colors = FilterChipDefaults.filterChipColors(
                        selectedContainerColor = Primary,
                        selectedLabelColor = Color.White,
                    ),
                )
            }
        }
        PrimaryButton("Saqlash", ::submit)
    }
}

private fun formatPlain(d: Double): String = if (d % 1.0 == 0.0) d.toLong().toString() else d.toString()
