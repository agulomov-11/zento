import SwiftUI

@main
struct ZentoApp: App {
    @StateObject private var store = TripStore()

    var body: some Scene {
        WindowGroup {
            TripListView()
                .environmentObject(store)
                .tint(Theme.primary)
        }
    }
}
