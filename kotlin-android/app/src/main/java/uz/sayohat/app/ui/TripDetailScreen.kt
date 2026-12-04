package uz.sayohat.app.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Checkbox
import androidx.compose.material3.CheckboxDefaults
import androidx.compose.material3.FloatingActionButton
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Tab
import androidx.compose.material3.TabRow
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextDecoration
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import uz.sayohat.app.data.Activity
import uz.sayohat.app.data.Expense
import uz.sayohat.app.data.ExpenseCategory
import uz.sayohat.app.data.PackingItem
import uz.sayohat.app.data.Trip
import uz.sayohat.app.ui.theme.Accent
import uz.sayohat.app.ui.theme.Bg
import uz.sayohat.app.ui.theme.BorderColor
import uz.sayohat.app.ui.theme.Danger
import uz.sayohat.app.ui.theme.Muted
import uz.sayohat.app.ui.theme.OnPrimarySoft
import uz.sayohat.app.ui.theme.Primary
import uz.sayohat.app.ui.theme.PrimaryDark
import uz.sayohat.app.ui.theme.PrimaryLight
import uz.sayohat.app.ui.theme.Success
import uz.sayohat.app.util.formatDate
import uz.sayohat.app.util.formatMoney
import uz.sayohat.app.util.formatRange
import uz.sayohat.app.util.today
import uz.sayohat.app.util.tripDays
import uz.sayohat.app.util.tripStatus
import uz.sayohat.app.util.uid

private val TABS = listOf("🗺️ Reja", "💰 Byudjet", "🎒 Jomadon")

/** O'chirishni tasdiqlash uchun kutilayotgan amal */
private data class PendingDelete(val title: String, val message: String, val action: () -> Unit)

@Composable
fun TripDetailScreen(
    trip: Trip,
    onBack: () -> Unit,
    onEdit: () -> Unit,
    onDelete: () -> Unit,
    onChange: (Trip) -> Unit,
) {
    var tab by rememberSaveable { mutableStateOf(0) }
    val days = remember(trip.startDate, trip.endDate) { tripDays(trip.startDate, trip.endDate) }
    val todayStr = today()
    var selectedDay by rememberSaveable(trip.id) { mutableStateOf(if (todayStr in days) todayStr else days.firstOrNull() ?: trip.startDate) }
    val day = if (selectedDay in days) selectedDay else days.firstOrNull() ?: trip.startDate

    var activityForm by remember { mutableStateOf<Pair<Boolean, Activity?>>(false to null) }
    var expenseForm by remember { mutableStateOf<Pair<Boolean, Expense?>>(false to null) }
    var pendingDelete by remember { mutableStateOf<PendingDelete?>(null) }

    val status = tripStatus(trip.startDate, trip.endDate)
    val defaultExpenseDate = if (todayStr in trip.startDate..trip.endDate) todayStr else trip.startDate

    Scaffold(
        containerColor = Bg,
        topBar = {
            Column {
                Column(
                    Modifier
                        .fillMaxWidth()
                        .background(Primary)
                        .statusBarsPadding()
                        .padding(start = 20.dp, end = 20.dp, top = 8.dp, bottom = 18.dp),
                ) {
                    Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
                        TextButton(onClick = onBack, contentPadding = PaddingValues(0.dp)) {
                            Text("‹ Orqaga", color = Color.White, fontSize = 17.sp, fontWeight = FontWeight.SemiBold)
                        }
                        Spacer(Modifier.weight(1f))
                        TextButton(onClick = onEdit) { Text("✏️", fontSize = 18.sp) }
                        TextButton(onClick = {
                            pendingDelete = PendingDelete(
                                "Sayohatni o'chirish",
                                "“${trip.name}” va undagi barcha ma'lumotlar o'chiriladi.",
                                onDelete,
                            )
                        }) { Text("🗑️", fontSize = 18.sp) }
                    }
                    Text("📍 ${trip.destination}", color = OnPrimarySoft, fontSize = 14.sp, fontWeight = FontWeight.SemiBold)
                    Text(trip.name, color = Color.White, fontSize = 24.sp, fontWeight = FontWeight.ExtraBold)
                    Text(
                        "${formatRange(trip.startDate, trip.endDate)} · ${days.size} kun · ${status.label}",
                        color = OnPrimarySoft,
                        fontSize = 13.sp,
                    )
                }
                TabRow(selectedTabIndex = tab, containerColor = Color.White, contentColor = Primary) {
                    TABS.forEachIndexed { i, label ->
                        Tab(
                            selected = tab == i,
                            onClick = { tab = i },
                            text = { Text(label, fontWeight = FontWeight.SemiBold) },
                            selectedContentColor = Primary,
                            unselectedContentColor = Muted,
                        )
                    }
                }
            }
        },
        floatingActionButton = {
            if (tab != 2) {
                FloatingActionButton(
                    onClick = { if (tab == 0) activityForm = true to null else expenseForm = true to null },
                    containerColor = Accent,
                    contentColor = Color.White,
                ) { Text("+", fontSize = 30.sp) }
            }
        },
    ) { inner ->
        Box(Modifier.fillMaxSize().padding(inner)) {
            when (tab) {
                0 -> PlanTab(
                    trip = trip,
                    days = days,
                    day = day,
                    onSelectDay = { selectedDay = it },
                    onToggle = { id -> onChange(trip.copy(activities = trip.activities.map { if (it.id == id) it.copy(done = !it.done) else it })) },
                    onEdit = { activityForm = true to it },
                    onRemove = { a ->
                        pendingDelete = PendingDelete("Rejani o'chirish", "“${a.title}” o'chirilsinmi?") {
                            onChange(trip.copy(activities = trip.activities.filterNot { it.id == a.id }))
                        }
                    },
                )
                1 -> BudgetTab(
                    trip = trip,
                    dayCount = days.size,
                    onEdit = { expenseForm = true to it },
                    onRemove = { e ->
                        pendingDelete = PendingDelete("Xarajatni o'chirish", "“${e.title}” o'chirilsinmi?") {
                            onChange(trip.copy(expenses = trip.expenses.filterNot { it.id == e.id }))
                        }
                    },
                )
                else -> PackingTab(trip, onChange)
            }
        }
    }

    if (activityForm.first) {
        ActivityFormSheet(
            date = day,
            initial = activityForm.second,
            onDismiss = { activityForm = false to null },
            onSave = { a ->
                val exists = trip.activities.any { it.id == a.id }
                onChange(trip.copy(activities = if (exists) trip.activities.map { if (it.id == a.id) a else it } else trip.activities + a))
                activityForm = false to null
            },
        )
    }
    if (expenseForm.first) {
        ExpenseFormSheet(
            currency = trip.currency,
            defaultDate = defaultExpenseDate,
            initial = expenseForm.second,
            onDismiss = { expenseForm = false to null },
            onSave = { e ->
                val exists = trip.expenses.any { it.id == e.id }
                onChange(trip.copy(expenses = if (exists) trip.expenses.map { if (it.id == e.id) e else it } else trip.expenses + e))
                expenseForm = false to null
            },
        )
    }
    pendingDelete?.let { p ->
        ConfirmDeleteDialog(p.title, p.message, onConfirm = p.action, onDismiss = { pendingDelete = null })
    }
}

// ---------------- Reja ----------------
@Composable
private fun PlanTab(
    trip: Trip,
    days: List<String>,
    day: String,
    onSelectDay: (String) -> Unit,
    onToggle: (String) -> Unit,
    onEdit: (Activity) -> Unit,
    onRemove: (Activity) -> Unit,
) {
    val dayActivities = trip.activities.filter { it.date == day }.sortedBy { it.time.ifBlank { "99:99" } }
    val rowState = rememberLazyListState()
    LaunchedEffect(Unit) { days.indexOf(day).takeIf { it > 0 }?.let { rowState.scrollToItem(it) } }

    Column(Modifier.fillMaxSize()) {
        LazyRow(
            state = rowState,
            contentPadding = PaddingValues(12.dp),
            horizontalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            items(days.size) { i ->
                val d = days[i]
                val active = d == day
                val count = trip.activities.count { it.date == d }
                Column(
                    Modifier
                        .widthIn(min = 76.dp)
                        .background(if (active) Primary else Color.White, RoundedCornerShape(14.dp))
                        .clickable { onSelectDay(d) }
                        .padding(vertical = 8.dp, horizontal = 14.dp),
                    horizontalAlignment = Alignment.CenterHorizontally,
                ) {
                    Text("${i + 1}-kun", fontWeight = FontWeight.Bold, fontSize = 14.sp, color = if (active) Color.White else Color.Unspecified)
                    Text(formatDate(d), fontSize = 12.sp, color = if (active) PrimaryLight else Muted)
                    Box(
                        Modifier
                            .padding(top = 4.dp)
                            .size(6.dp)
                            .background(if (count > 0) (if (active) Accent else Primary) else Color.Transparent, CircleShape),
                    )
                }
            }
        }
        LazyColumn(
            contentPadding = PaddingValues(start = 16.dp, end = 16.dp, bottom = 96.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp),
        ) {
            item { Text(formatDate(day, true), fontSize = 16.sp, fontWeight = FontWeight.Bold, modifier = Modifier.padding(vertical = 4.dp)) }
            if (dayActivities.isEmpty()) {
                item { EmptyState("🗺️", "Bu kun uchun reja yo'q", "“+” tugmasi orqali joy, tadbir yoki ish qo'shing.") }
            }
            items(dayActivities, key = { it.id }) { a ->
                AppCard(Modifier.clickable { onEdit(a) }) {
                    Row(verticalAlignment = Alignment.Top) {
                        Checkbox(
                            checked = a.done,
                            onCheckedChange = { onToggle(a.id) },
                            colors = CheckboxDefaults.colors(checkedColor = Primary, uncheckedColor = Primary),
                            modifier = Modifier.size(28.dp),
                        )
                        Column(Modifier.weight(1f).padding(start = 10.dp)) {
                            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                if (a.time.isNotBlank()) {
                                    Text(
                                        a.time,
                                        color = PrimaryDark,
                                        fontWeight = FontWeight.Bold,
                                        fontSize = 13.sp,
                                        modifier = Modifier.background(PrimaryLight, RoundedCornerShape(6.dp)).padding(horizontal = 8.dp, vertical = 2.dp),
                                    )
                                }
                                Text(
                                    a.title,
                                    fontSize = 16.sp,
                                    fontWeight = FontWeight.SemiBold,
                                    color = if (a.done) Muted else Color.Unspecified,
                                    textDecoration = if (a.done) TextDecoration.LineThrough else null,
                                )
                            }
                            if (a.place.isNotBlank()) Text("📍 ${a.place}", color = Muted, fontSize = 13.sp, modifier = Modifier.padding(top = 4.dp))
                            if (a.note.isNotBlank()) Text("📝 ${a.note}", color = Muted, fontSize = 13.sp, modifier = Modifier.padding(top = 4.dp))
                        }
                        Text("✕", color = Muted, fontSize = 16.sp, modifier = Modifier.clickable { onRemove(a) }.padding(4.dp))
                    }
                }
            }
        }
    }
}

// ---------------- Byudjet ----------------
@Composable
private fun BudgetTab(trip: Trip, dayCount: Int, onEdit: (Expense) -> Unit, onRemove: (Expense) -> Unit) {
    val spent = trip.spent
    val byCategory = ExpenseCategory.entries
        .map { c -> c to trip.expenses.filter { it.category == c }.sumOf { it.amount } }
        .filter { it.second > 0 }
        .sortedByDescending { it.second }
    val sorted = trip.expenses.sortedByDescending { it.date }

    LazyColumn(
        contentPadding = PaddingValues(start = 16.dp, end = 16.dp, top = 16.dp, bottom = 96.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        item {
            AppCard {
                Text("Sarflangan", color = Muted, fontSize = 13.sp)
                Text(formatMoney(spent, trip.currency), fontSize = 28.sp, fontWeight = FontWeight.ExtraBold)
                if (trip.budget > 0) {
                    val over = spent > trip.budget
                    Spacer(Modifier.height(10.dp))
                    Progress((spent / trip.budget).toFloat(), if (over) Danger else Primary)
                    Row(Modifier.fillMaxWidth().padding(top = 8.dp)) {
                        Text("Byudjet: ${formatMoney(trip.budget, trip.currency)}", color = Muted, fontSize = 13.sp, modifier = Modifier.weight(1f))
                        Text(
                            if (over) "Oshib ketdi: ${formatMoney(spent - trip.budget)}" else "Qoldi: ${formatMoney(trip.budget - spent)}",
                            color = if (over) Danger else Success,
                            fontWeight = FontWeight.Bold,
                            fontSize = 13.sp,
                        )
                    }
                    if (dayCount > 0) {
                        Text(
                            "Kunlik o'rtacha limit: ${formatMoney(Math.round(trip.budget / dayCount).toDouble(), trip.currency)}",
                            color = Muted,
                            fontSize = 13.sp,
                            modifier = Modifier.padding(top = 6.dp),
                        )
                    }
                } else {
                    Text("Byudjet belgilanmagan. ✏️ tugmasi orqali qo'shishingiz mumkin.", color = Muted, fontSize = 13.sp, modifier = Modifier.padding(top = 6.dp))
                }
            }
        }
        if (byCategory.isNotEmpty()) {
            item {
                AppCard {
                    Text("Toifalar bo'yicha", fontSize = 16.sp, fontWeight = FontWeight.Bold)
                    byCategory.forEach { (c, total) ->
                        Row(Modifier.fillMaxWidth().padding(top = 10.dp, bottom = 4.dp)) {
                            Text("${c.icon} ${c.label}", fontSize = 14.sp, modifier = Modifier.weight(1f))
                            Text(formatMoney(total), fontSize = 14.sp)
                        }
                        Progress((total / spent).toFloat(), Accent)
                    }
                }
            }
        }
        item { Text("Xarajatlar", fontSize = 16.sp, fontWeight = FontWeight.Bold) }
        if (sorted.isEmpty()) item { EmptyState("💸", "Hali xarajat yo'q", "“+” tugmasi orqali xarajat qo'shing.") }
        items(sorted, key = { it.id }) { e ->
            AppCard(Modifier.clickable { onEdit(e) }) {
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                    Text(e.category.icon, fontSize = 26.sp)
                    Column(Modifier.weight(1f)) {
                        Text(e.title, fontSize = 16.sp, fontWeight = FontWeight.SemiBold)
                        Text("${e.category.label} · ${formatDate(e.date)}", color = Muted, fontSize = 13.sp)
                    }
                    Text(formatMoney(e.amount), fontWeight = FontWeight.Bold, fontSize = 15.sp)
                    Text("✕", color = Muted, fontSize = 16.sp, modifier = Modifier.clickable { onRemove(e) }.padding(4.dp))
                }
            }
        }
    }
}

// ---------------- Jomadon ----------------
@Composable
private fun PackingTab(trip: Trip, onChange: (Trip) -> Unit) {
    var newItem by remember { mutableStateOf("") }
    val packed = trip.packedCount
    val total = trip.packing.size
    val list = trip.packing.sortedBy { it.packed }

    fun add() {
        val name = newItem.trim()
        if (name.isEmpty()) return
        onChange(trip.copy(packing = trip.packing + PackingItem(uid(), name)))
        newItem = ""
    }

    LazyColumn(
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        item {
            AppCard {
                Row(Modifier.fillMaxWidth()) {
                    Text("Tayyorgarlik", fontSize = 16.sp, fontWeight = FontWeight.Bold, modifier = Modifier.weight(1f))
                    Text("$packed/$total", color = Muted, fontSize = 13.sp)
                }
                Spacer(Modifier.height(10.dp))
                Progress(if (total > 0) packed.toFloat() / total else 0f, Success)
                if (total > 0 && packed == total) {
                    Text("🎉 Hammasi tayyor! Yaxshi yo'l!", color = Success, fontWeight = FontWeight.SemiBold, modifier = Modifier.padding(top = 8.dp))
                }
            }
        }
        item {
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                OutlinedTextField(
                    value = newItem,
                    onValueChange = { newItem = it },
                    placeholder = { Text("Yangi buyum qo'shish...") },
                    singleLine = true,
                    shape = RoundedCornerShape(12.dp),
                    modifier = Modifier.weight(1f),
                )
                Button(
                    onClick = ::add,
                    shape = RoundedCornerShape(12.dp),
                    colors = ButtonDefaults.buttonColors(containerColor = Primary),
                ) { Text("Qo'shish") }
            }
        }
        item {
            AppCard {
                if (list.isEmpty()) EmptyState("🎒", "Ro'yxat bo'sh")
                list.forEachIndexed { i, p ->
                    Row(
                        Modifier.fillMaxWidth().clickable {
                            onChange(trip.copy(packing = trip.packing.map { if (it.id == p.id) it.copy(packed = !it.packed) else it }))
                        }.padding(vertical = 6.dp),
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        Checkbox(
                            checked = p.packed,
                            onCheckedChange = null,
                            colors = CheckboxDefaults.colors(checkedColor = Primary, uncheckedColor = Primary),
                        )
                        Text(
                            p.name,
                            fontSize = 16.sp,
                            color = if (p.packed) Muted else Color.Unspecified,
                            textDecoration = if (p.packed) TextDecoration.LineThrough else null,
                            modifier = Modifier.weight(1f).padding(start = 12.dp),
                        )
                        Text(
                            "✕",
                            color = Muted,
                            fontSize = 16.sp,
                            modifier = Modifier.clickable { onChange(trip.copy(packing = trip.packing.filterNot { it.id == p.id })) }.padding(4.dp),
                        )
                    }
                    if (i < list.lastIndex) HorizontalDivider(color = BorderColor)
                }
            }
        }
    }
}
