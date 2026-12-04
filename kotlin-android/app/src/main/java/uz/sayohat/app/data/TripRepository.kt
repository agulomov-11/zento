package uz.sayohat.app.data

import android.content.Context
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import kotlinx.serialization.encodeToString
import kotlinx.serialization.json.Json
import java.io.File

/** Sayohatlarni qurilmadagi JSON faylga saqlaydi. */
class TripRepository(context: Context) {
    private val file = File(context.filesDir, "trips.json")
    private val json = Json { ignoreUnknownKeys = true; encodeDefaults = true }

    suspend fun load(): List<Trip> = withContext(Dispatchers.IO) {
        runCatching { if (file.exists()) json.decodeFromString<List<Trip>>(file.readText()) else emptyList() }
            .getOrDefault(emptyList())
    }

    suspend fun save(trips: List<Trip>) = withContext(Dispatchers.IO) {
        runCatching {
            val tmp = File(file.parentFile, "trips.json.tmp")
            tmp.writeText(json.encodeToString(trips))
            tmp.renameTo(file)
        }
    }
}
