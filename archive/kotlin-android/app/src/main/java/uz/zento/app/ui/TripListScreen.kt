package uz.zento.app.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.FloatingActionButton
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import uz.zento.app.data.Trip
import uz.zento.app.ui.theme.Accent
import uz.zento.app.ui.theme.Bg
import uz.zento.app.ui.theme.Danger
import uz.zento.app.ui.theme.Muted
import uz.zento.app.ui.theme.OnPrimarySoft
import uz.zento.app.ui.theme.Primary
import uz.zento.app.ui.theme.Success
import uz.zento.app.util.StatusKind
import uz.zento.app.util.formatMoney
import uz.zento.app.util.formatRange
import uz.zento.app.util.tripStatus

fun statusColor(kind: StatusKind) = when (kind) {
    StatusKind.UPCOMING -> Accent
    StatusKind.ACTIVE -> Success
    StatusKind.PAST -> Muted
}

@Composable
fun TripListScreen(trips: List<Trip>, onOpen: (String) -> Unit, onAdd: () -> Unit) {
    val sorted = remember(trips) {
        trips.sortedWith(
            compareBy<Trip> { tripStatus(it.startDate, it.endDate).kind.ordinal.let { o -> listOf(1, 0, 2)[o] } }
                .thenComparator { a, b ->
                    if (tripStatus(a.startDate, a.endDate).kind == StatusKind.PAST) b.startDate.compareTo(a.startDate)
                    else a.startDate.compareTo(b.startDate)
                },
        )
    }

    Scaffold(
        containerColor = Bg,
        topBar = {
            Column(
                Modifier
                    .fillMaxWidth()
                    .background(Primary, RoundedCornerShape(bottomStart = 24.dp, bottomEnd = 24.dp))
                    .statusBarsPadding()
                    .padding(start = 20.dp, end = 20.dp, top = 18.dp, bottom = 22.dp),
            ) {
                Text("ZENTO · TRAVEL PLANNER", color = Accent, fontSize = 12.sp, fontWeight = FontWeight.ExtraBold, letterSpacing = 1.5.sp, modifier = Modifier.padding(bottom = 6.dp))
                Text("Salom, sayohatchi! 👋", color = OnPrimarySoft, fontSize = 15.sp)
                Text("Mening sayohatlarim", color = Color.White, fontSize = 26.sp, fontWeight = FontWeight.ExtraBold)
            }
        },
        floatingActionButton = {
            FloatingActionButton(onClick = onAdd, containerColor = Accent, contentColor = Color.White) {
                Text("+", fontSize = 30.sp)
            }
        },
    ) { inner ->
        LazyColumn(
            Modifier.fillMaxSize().padding(inner),
            contentPadding = PaddingValues(start = 16.dp, end = 16.dp, top = 16.dp, bottom = 96.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            if (sorted.isEmpty()) {
                item {
                    EmptyState("🧳", "Hali sayohat yo'q", "Pastdagi “+” tugmasini bosib birinchi sayohatingizni rejalashtiring.")
                }
            }
            items(sorted, key = { it.id }) { trip -> TripCard(trip) { onOpen(trip.id) } }
        }
    }
}

@Composable
private fun TripCard(trip: Trip, onClick: () -> Unit) {
    val status = tripStatus(trip.startDate, trip.endDate)
    val color = statusColor(status.kind)
    AppCard(Modifier.clickable(onClick = onClick)) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Text(
                "📍 ${trip.destination}",
                color = Primary,
                fontWeight = FontWeight.Bold,
                fontSize = 14.sp,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis,
                modifier = Modifier.weight(1f),
            )
            Text(
                status.label,
                color = color,
                fontSize = 12.sp,
                fontWeight = FontWeight.Bold,
                modifier = Modifier
                    .background(color.copy(alpha = 0.13f), RoundedCornerShape(12.dp))
                    .padding(horizontal = 10.dp, vertical = 4.dp),
            )
        }
        Spacer(Modifier.height(6.dp))
        Text(trip.name, fontSize = 20.sp, fontWeight = FontWeight.Bold)
        Text("🗓️ ${formatRange(trip.startDate, trip.endDate)}", color = Muted, fontSize = 14.sp)
        Spacer(Modifier.height(12.dp))
        Row(horizontalArrangement = Arrangement.spacedBy(14.dp)) {
            Text("📝 ${trip.activities.size} reja", fontSize = 13.sp)
            Text("🎒 ${trip.packedCount}/${trip.packing.size}", fontSize = 13.sp)
            Text("💰 ${formatMoney(trip.spent, trip.currency)}", fontSize = 13.sp)
        }
        if (trip.budget > 0) {
            Spacer(Modifier.height(10.dp))
            Progress((trip.spent / trip.budget).toFloat(), if (trip.spent > trip.budget) Danger else Primary)
        }
    }
}
