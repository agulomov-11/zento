import Foundation

/// Sayohatlarni xotirada ushlaydi va har o'zgarishda JSON faylga yozadi.
@MainActor
final class TripStore: ObservableObject {
    @Published private(set) var trips: [Trip] = []

    private let fileURL: URL = FileManager.default
        .urls(for: .documentDirectory, in: .userDomainMask)[0]
        .appendingPathComponent("trips.json")

    init() {
        if let data = try? Data(contentsOf: fileURL),
           let decoded = try? JSONDecoder().decode([Trip].self, from: data) {
            trips = decoded
        }
    }

    func trip(id: String) -> Trip? { trips.first { $0.id == id } }

    func upsert(_ trip: Trip) {
        if let i = trips.firstIndex(where: { $0.id == trip.id }) {
            trips[i] = trip
        } else {
            trips.append(trip)
        }
        save()
    }

    /// Bitta sayohatni joyida o'zgartirish
    func update(_ id: String, _ change: (inout Trip) -> Void) {
        guard let i = trips.firstIndex(where: { $0.id == id }) else { return }
        change(&trips[i])
        save()
    }

    func delete(_ id: String) {
        trips.removeAll { $0.id == id }
        save()
    }

    private func save() {
        do {
            let data = try JSONEncoder().encode(trips)
            try data.write(to: fileURL, options: .atomic)
        } catch {
            print("Saqlashda xatolik: \(error)")
        }
    }
}
