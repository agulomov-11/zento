package uz.sayohat.app.data

import android.app.Application
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.drop
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch

class TripViewModel(app: Application) : AndroidViewModel(app) {
    private val repo = TripRepository(app)
    private val _trips = MutableStateFlow<List<Trip>>(emptyList())
    val trips: StateFlow<List<Trip>> = _trips.asStateFlow()

    var loaded by mutableStateOf(false)
        private set

    init {
        viewModelScope.launch {
            _trips.value = repo.load()
            loaded = true
            // Har bir o'zgarishdan keyin faylga yozish
            _trips.drop(1).collect { repo.save(it) }
        }
    }

    fun upsert(trip: Trip) = _trips.update { list ->
        if (list.any { it.id == trip.id }) list.map { if (it.id == trip.id) trip else it } else list + trip
    }

    fun delete(id: String) = _trips.update { list -> list.filterNot { it.id == id } }
}
