import SwiftUI
import UIKit

struct TripListView: View {
    @EnvironmentObject private var store: TripStore
    @State private var path: [String] = []
    @State private var showForm = false

    private var sortedTrips: [Trip] {
        func rank(_ t: Trip) -> Int {
            switch TripStatus(start: t.startDate, end: t.endDate).kind {
            case .active: return 0
            case .upcoming: return 1
            case .past: return 2
            }
        }
        return store.trips.sorted { a, b in
            let ra = rank(a), rb = rank(b)
            if ra != rb { return ra < rb }
            return ra == 2 ? a.startDate > b.startDate : a.startDate < b.startDate
        }
    }

    var body: some View {
        NavigationStack(path: $path) {
            ZStack(alignment: .bottomTrailing) {
                Theme.bg.ignoresSafeArea()
                ScrollView {
                    VStack(spacing: 0) {
                        header
                        LazyVStack(spacing: 12) {
                            if sortedTrips.isEmpty {
                                EmptyStateView(icon: "🧳", title: "Hali sayohat yo'q",
                                               hint: "Pastdagi “+” tugmasini bosib birinchi sayohatingizni rejalashtiring.")
                            }
                            ForEach(sortedTrips) { trip in
                                NavigationLink(value: trip.id) { TripCard(trip: trip) }
                                    .buttonStyle(.plain)
                            }
                        }
                        .padding(16)
                        .padding(.bottom, 80)
                    }
                }
                .ignoresSafeArea(edges: .top)
                FabButton { showForm = true }
            }
            .toolbar(.hidden, for: .navigationBar)
            .navigationDestination(for: String.self) { id in TripDetailView(tripID: id) }
            .sheet(isPresented: $showForm) {
                TripFormView(initial: nil) { trip in
                    store.upsert(trip)
                    showForm = false
                    path.append(trip.id)
                }
            }
        }
    }

    private var header: some View {
        VStack(alignment: .leading, spacing: 4) {
            Text("ZENTO · TRAVEL PLANNER").font(.caption.weight(.heavy)).tracking(1.5).foregroundStyle(Theme.accent).padding(.bottom, 4)
            Text("Salom, sayohatchi! 👋").foregroundStyle(Theme.onPrimarySoft)
            Text("Mening sayohatlarim").font(.system(size: 26, weight: .heavy)).foregroundStyle(.white)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding(.horizontal, 20)
        .padding(.top, 70)
        .padding(.bottom, 22)
        .background(Theme.primary)
        .clipShape(UnevenRoundedCornersShape(radius: 24))
    }
}

private struct TripCard: View {
    let trip: Trip

    var body: some View {
        let status = TripStatus(start: trip.startDate, end: trip.endDate)
        VStack(alignment: .leading, spacing: 4) {
            HStack {
                Text("📍 \(trip.destination)").font(.subheadline.bold()).foregroundStyle(Theme.primary).lineLimit(1)
                Spacer()
                Text(status.label)
                    .font(.caption.bold())
                    .foregroundStyle(status.color)
                    .padding(.horizontal, 10).padding(.vertical, 4)
                    .background(status.color.opacity(0.13))
                    .clipShape(Capsule())
            }
            Text(trip.name).font(.title3.bold()).padding(.top, 2)
            Text("🗓️ \(DateUtil.range(trip.startDate, trip.endDate))").font(.subheadline).foregroundStyle(Theme.muted)
            HStack(spacing: 14) {
                Text("📝 \(trip.activities.count) reja")
                Text("🎒 \(trip.packedCount)/\(trip.packing.count)")
                Text("💰 \(Money.format(trip.spent, trip.currency))")
            }
            .font(.footnote)
            .padding(.top, 8)
            if trip.budget > 0 {
                ProgressLine(value: trip.spent / trip.budget, color: trip.spent > trip.budget ? Theme.danger : Theme.primary)
                    .padding(.top, 8)
            }
        }
        .card()
    }
}

/// Faqat pastki burchaklari yumaloq shakl (iOS 16 bilan mos)
struct UnevenRoundedCornersShape: Shape {
    let radius: CGFloat
    func path(in rect: CGRect) -> Path {
        Path(UIBezierPath(roundedRect: rect, byRoundingCorners: [.bottomLeft, .bottomRight],
                          cornerRadii: CGSize(width: radius, height: radius)).cgPath)
    }
}
