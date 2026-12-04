package uz.sayohat.app

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.BackHandler
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.lifecycle.viewmodel.compose.viewModel
import uz.sayohat.app.data.Trip
import uz.sayohat.app.data.TripViewModel
import uz.sayohat.app.ui.TripDetailScreen
import uz.sayohat.app.ui.TripFormSheet
import uz.sayohat.app.ui.TripListScreen
import uz.sayohat.app.ui.theme.SayohatTheme

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            SayohatTheme {
                val vm: TripViewModel = viewModel()
                val trips by vm.trips.collectAsStateWithLifecycle()
                var openId by rememberSaveable { mutableStateOf<String?>(null) }
                var formOpen by remember { mutableStateOf(false) }
                var editing by remember { mutableStateOf<Trip?>(null) }

                val openTrip = trips.firstOrNull { it.id == openId }
                BackHandler(enabled = openTrip != null) { openId = null }

                when {
                    !vm.loaded -> Box(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
                        CircularProgressIndicator()
                    }
                    openTrip != null -> TripDetailScreen(
                        trip = openTrip,
                        onBack = { openId = null },
                        onEdit = { editing = openTrip; formOpen = true },
                        onDelete = { vm.delete(openTrip.id); openId = null },
                        onChange = vm::upsert,
                    )
                    else -> TripListScreen(
                        trips = trips,
                        onOpen = { openId = it },
                        onAdd = { editing = null; formOpen = true },
                    )
                }

                if (formOpen) {
                    TripFormSheet(
                        initial = editing,
                        onDismiss = { formOpen = false },
                        onSave = { t ->
                            vm.upsert(t)
                            formOpen = false
                            openId = t.id
                        },
                    )
                }
            }
        }
    }
}
