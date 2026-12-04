import SwiftUI

@main
struct SayohatRejasiApp: App {
    @StateObject private var store = TripStore()

    var body: some Scene {
        WindowGroup {
            TripListView()
                .environmentObject(store)
                .tint(Theme.primary)
        }
    }
}
