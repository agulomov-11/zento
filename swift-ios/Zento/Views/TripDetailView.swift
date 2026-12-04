import SwiftUI

private struct ActivityEdit: Identifiable {
    let id = UUID()
    let date: String
    let activity: Activity?
}

private struct ExpenseEdit: Identifiable {
    let id = UUID()
    let expense: Expense?
}

private struct PendingDelete {
    let title: String
    let message: String
    let action: () -> Void
}

struct TripDetailView: View {
    @EnvironmentObject private var store: TripStore
    @Environment(\.dismiss) private var dismiss
    let tripID: String

    @State private var tab = 0
    @State private var selectedDay: String?
    @State private var showEdit = false
    @State private var activityEdit: ActivityEdit?
    @State private var expenseEdit: ExpenseEdit?
    @State private var pendingDelete: PendingDelete?
    @State private var newItem = ""

    var body: some View {
        if let trip = store.trip(id: tripID) {
            content(trip)
        } else {
            Color.clear.onAppear { dismiss() }
        }
    }

    // MARK: Asosiy tuzilma
    private func content(_ trip: Trip) -> some View {
        let days = DateUtil.tripDays(trip.startDate, trip.endDate)
        let today = DateUtil.today
        let day: String = {
            if let s = selectedDay, days.contains(s) { return s }
            return days.contains(today) ? today : (days.first ?? trip.startDate)
        }()
        let status = TripStatus(start: trip.startDate, end: trip.endDate)

        return ZStack(alignment: .bottomTrailing) {
            Theme.bg.ignoresSafeArea()
            VStack(spacing: 0) {
                VStack(alignment: .leading, spacing: 2) {
                    Text("📍 \(trip.destination)").font(.subheadline.bold()).foregroundStyle(Theme.onPrimarySoft)
                    Text(trip.name).font(.system(size: 24, weight: .heavy)).foregroundStyle(.white)
                    Text("\(DateUtil.range(trip.startDate, trip.endDate)) · \(days.count) kun · \(status.label)")
                        .font(.footnote).foregroundStyle(Theme.onPrimarySoft)
                }
                .frame(maxWidth: .infinity, alignment: .leading)
                .padding(.horizontal, 20)
                .padding(.bottom, 16)
                .background(Theme.primary)

                Picker("Bo'lim", selection: $tab) {
                    Text("🗺️ Reja").tag(0)
                    Text("💰 Byudjet").tag(1)
                    Text("🎒 Jomadon").tag(2)
                }
                .pickerStyle(.segmented)
                .padding(12)
                .background(Color.white)

                switch tab {
                case 0: planTab(trip, days: days, day: day)
                case 1: budgetTab(trip, dayCount: days.count)
                default: packingTab(trip)
                }
            }
            if tab != 2 {
                FabButton {
                    if tab == 0 { activityEdit = ActivityEdit(date: day, activity: nil) }
                    else { expenseEdit = ExpenseEdit(expense: nil) }
                }
            }
        }
        .navigationBarTitleDisplayMode(.inline)
        .toolbarBackground(Theme.primary, for: .navigationBar)
        .toolbarBackground(.visible, for: .navigationBar)
        .toolbarColorScheme(.dark, for: .navigationBar)
        .toolbar {
            ToolbarItemGroup(placement: .navigationBarTrailing) {
                Button { showEdit = true } label: { Image(systemName: "pencil") }
                Button {
                    pendingDelete = PendingDelete(title: "Sayohatni o'chirish",
                                                  message: "“\(trip.name)” va undagi barcha ma'lumotlar o'chiriladi.") {
                        store.delete(trip.id)
                        dismiss()
                    }
                } label: { Image(systemName: "trash") }
            }
        }
        .sheet(isPresented: $showEdit) {
            TripFormView(initial: trip) { store.upsert($0) }
        }
        .sheet(item: $activityEdit) { edit in
            ActivityFormView(date: edit.date, initial: edit.activity) { a in
                store.update(trip.id) { t in
                    if let i = t.activities.firstIndex(where: { $0.id == a.id }) { t.activities[i] = a } else { t.activities.append(a) }
                }
            }
        }
        .sheet(item: $expenseEdit) { edit in
            ExpenseFormView(currency: trip.currency,
                            defaultDate: (today >= trip.startDate && today <= trip.endDate) ? today : trip.startDate,
                            initial: edit.expense) { e in
                store.update(trip.id) { t in
                    if let i = t.expenses.firstIndex(where: { $0.id == e.id }) { t.expenses[i] = e } else { t.expenses.append(e) }
                }
            }
        }
        .alert(pendingDelete?.title ?? "",
               isPresented: Binding(get: { pendingDelete != nil }, set: { if !$0 { pendingDelete = nil } }),
               presenting: pendingDelete) { p in
            Button("O'chirish", role: .destructive) { p.action() }
            Button("Bekor qilish", role: .cancel) {}
        } message: { p in
            Text(p.message)
        }
    }

    // MARK: Reja
    private func planTab(_ trip: Trip, days: [String], day: String) -> some View {
        let items = trip.activities.filter { $0.date == day }
            .sorted { ($0.time.isEmpty ? "99:99" : $0.time) < ($1.time.isEmpty ? "99:99" : $1.time) }

        return VStack(spacing: 0) {
            ScrollViewReader { proxy in
                ScrollView(.horizontal, showsIndicators: false) {
                    HStack(spacing: 8) {
                        ForEach(Array(days.enumerated()), id: \.element) { i, d in
                            let active = d == day
                            let count = trip.activities.filter { $0.date == d }.count
                            Button { selectedDay = d } label: {
                                VStack(spacing: 2) {
                                    Text("\(i + 1)-kun").font(.subheadline.bold())
                                        .foregroundStyle(active ? .white : .primary)
                                    Text(DateUtil.format(d)).font(.caption)
                                        .foregroundStyle(active ? Theme.primaryLight : Theme.muted)
                                    Circle().fill(count > 0 ? (active ? Theme.accent : Theme.primary) : .clear)
                                        .frame(width: 6, height: 6).padding(.top, 2)
                                }
                                .frame(minWidth: 76)
                                .padding(.vertical, 8).padding(.horizontal, 10)
                                .background(active ? Theme.primary : Color.white)
                                .clipShape(RoundedRectangle(cornerRadius: 14))
                            }
                            .id(d)
                        }
                    }
                    .padding(12)
                }
                .onAppear { proxy.scrollTo(day, anchor: .center) }
            }

            ScrollView {
                LazyVStack(alignment: .leading, spacing: 10) {
                    Text(DateUtil.format(day, weekday: true)).font(.headline).padding(.vertical, 4)
                    if items.isEmpty {
                        EmptyStateView(icon: "🗺️", title: "Bu kun uchun reja yo'q",
                                       hint: "“+” tugmasi orqali joy, tadbir yoki ish qo'shing.")
                    }
                    ForEach(items) { a in
                        HStack(alignment: .top, spacing: 12) {
                            Button {
                                store.update(trip.id) { t in
                                    if let i = t.activities.firstIndex(where: { $0.id == a.id }) { t.activities[i].done.toggle() }
                                }
                            } label: { CheckBox(checked: a.done) }
                            .buttonStyle(.plain)

                            VStack(alignment: .leading, spacing: 4) {
                                HStack(spacing: 8) {
                                    if !a.time.isEmpty {
                                        Text(a.time).font(.footnote.bold()).foregroundStyle(Theme.primaryDark)
                                            .padding(.horizontal, 8).padding(.vertical, 2)
                                            .background(Theme.primaryLight).clipShape(RoundedRectangle(cornerRadius: 6))
                                    }
                                    Text(a.title).font(.body.weight(.semibold))
                                        .strikethrough(a.done).foregroundStyle(a.done ? Theme.muted : .primary)
                                }
                                if !a.place.isEmpty { Text("📍 \(a.place)").font(.footnote).foregroundStyle(Theme.muted) }
                                if !a.note.isEmpty { Text("📝 \(a.note)").font(.footnote).foregroundStyle(Theme.muted) }
                            }
                            .frame(maxWidth: .infinity, alignment: .leading)
                            .contentShape(Rectangle())
                            .onTapGesture { activityEdit = ActivityEdit(date: a.date, activity: a) }

                            Button {
                                pendingDelete = PendingDelete(title: "Rejani o'chirish", message: "“\(a.title)” o'chirilsinmi?") {
                                    store.update(trip.id) { $0.activities.removeAll { $0.id == a.id } }
                                }
                            } label: { Image(systemName: "xmark").foregroundStyle(Theme.muted) }
                            .buttonStyle(.plain)
                        }
                        .card()
                    }
                }
                .padding(.horizontal, 16)
                .padding(.bottom, 100)
            }
        }
    }

    // MARK: Byudjet
    private func budgetTab(_ trip: Trip, dayCount: Int) -> some View {
        let spent = trip.spent
        let byCategory = ExpenseCategory.allCases
            .map { c in (c, trip.expenses.filter { $0.category == c }.reduce(0) { $0 + $1.amount }) }
            .filter { $0.1 > 0 }
            .sorted { $0.1 > $1.1 }
        let sorted = trip.expenses.sorted { $0.date > $1.date }
        let over = trip.budget > 0 && spent > trip.budget

        return ScrollView {
            LazyVStack(alignment: .leading, spacing: 12) {
                VStack(alignment: .leading, spacing: 4) {
                    Text("Sarflangan").font(.footnote).foregroundStyle(Theme.muted)
                    Text(Money.format(spent, trip.currency)).font(.system(size: 28, weight: .heavy))
                    if trip.budget > 0 {
                        ProgressLine(value: spent / trip.budget, color: over ? Theme.danger : Theme.primary).padding(.top, 8)
                        HStack {
                            Text("Byudjet: \(Money.format(trip.budget, trip.currency))").foregroundStyle(Theme.muted)
                            Spacer()
                            Text(over ? "Oshib ketdi: \(Money.format(spent - trip.budget))" : "Qoldi: \(Money.format(trip.budget - spent))")
                                .bold().foregroundStyle(over ? Theme.danger : Theme.success)
                        }
                        .font(.footnote).padding(.top, 6)
                        if dayCount > 0 {
                            Text("Kunlik o'rtacha limit: \(Money.format((trip.budget / Double(dayCount)).rounded(), trip.currency))")
                                .font(.footnote).foregroundStyle(Theme.muted).padding(.top, 2)
                        }
                    } else {
                        Text("Byudjet belgilanmagan. ✏️ tugmasi orqali qo'shishingiz mumkin.")
                            .font(.footnote).foregroundStyle(Theme.muted).padding(.top, 4)
                    }
                }
                .card()

                if !byCategory.isEmpty {
                    VStack(alignment: .leading, spacing: 4) {
                        Text("Toifalar bo'yicha").font(.headline)
                        ForEach(byCategory, id: \.0) { c, total in
                            HStack {
                                Text("\(c.icon) \(c.label)")
                                Spacer()
                                Text(Money.format(total))
                            }
                            .font(.subheadline)
                            .padding(.top, 8)
                            ProgressLine(value: total / spent, color: Theme.accent)
                        }
                    }
                    .card()
                }

                Text("Xarajatlar").font(.headline)
                if sorted.isEmpty {
                    EmptyStateView(icon: "💸", title: "Hali xarajat yo'q", hint: "“+” tugmasi orqali xarajat qo'shing.")
                }
                ForEach(sorted) { e in
                    HStack(spacing: 12) {
                        Text(e.category.icon).font(.system(size: 26))
                        VStack(alignment: .leading, spacing: 2) {
                            Text(e.title).font(.body.weight(.semibold))
                            Text("\(e.category.label) · \(DateUtil.format(e.date))").font(.footnote).foregroundStyle(Theme.muted)
                        }
                        Spacer()
                        Text(Money.format(e.amount)).bold()
                        Button {
                            pendingDelete = PendingDelete(title: "Xarajatni o'chirish", message: "“\(e.title)” o'chirilsinmi?") {
                                store.update(trip.id) { $0.expenses.removeAll { $0.id == e.id } }
                            }
                        } label: { Image(systemName: "xmark").foregroundStyle(Theme.muted) }
                        .buttonStyle(.plain)
                    }
                    .card()
                    .contentShape(Rectangle())
                    .onTapGesture { expenseEdit = ExpenseEdit(expense: e) }
                }
            }
            .padding(16)
            .padding(.bottom, 90)
        }
    }

    // MARK: Jomadon
    private func packingTab(_ trip: Trip) -> some View {
        let total = trip.packing.count
        let packed = trip.packedCount
        let list = trip.packing.sorted { !$0.packed && $1.packed }

        func add() {
            let name = newItem.trimmingCharacters(in: .whitespaces)
            guard !name.isEmpty else { return }
            store.update(trip.id) { $0.packing.append(PackingItem(name: name)) }
            newItem = ""
        }

        return ScrollView {
            VStack(alignment: .leading, spacing: 12) {
                VStack(alignment: .leading, spacing: 10) {
                    HStack {
                        Text("Tayyorgarlik").font(.headline)
                        Spacer()
                        Text("\(packed)/\(total)").font(.footnote).foregroundStyle(Theme.muted)
                    }
                    ProgressLine(value: total > 0 ? Double(packed) / Double(total) : 0, color: Theme.success)
                    if total > 0 && packed == total {
                        Text("🎉 Hammasi tayyor! Yaxshi yo'l!").bold().foregroundStyle(Theme.success)
                    }
                }
                .card()

                HStack(spacing: 8) {
                    TextField("Yangi buyum qo'shish...", text: $newItem)
                        .onSubmit(add)
                        .padding(12)
                        .background(Color.white)
                        .clipShape(RoundedRectangle(cornerRadius: 12))
                    Button("Qo'shish", action: add)
                        .bold()
                        .foregroundStyle(.white)
                        .padding(.vertical, 12).padding(.horizontal, 16)
                        .background(Theme.primary)
                        .clipShape(RoundedRectangle(cornerRadius: 12))
                }

                VStack(spacing: 0) {
                    if list.isEmpty { EmptyStateView(icon: "🎒", title: "Ro'yxat bo'sh") }
                    ForEach(Array(list.enumerated()), id: \.element.id) { i, p in
                        HStack(spacing: 12) {
                            Button {
                                store.update(trip.id) { t in
                                    if let idx = t.packing.firstIndex(where: { $0.id == p.id }) { t.packing[idx].packed.toggle() }
                                }
                            } label: {
                                HStack(spacing: 12) {
                                    CheckBox(checked: p.packed)
                                    Text(p.name).strikethrough(p.packed).foregroundStyle(p.packed ? Theme.muted : .primary)
                                    Spacer()
                                }
                                .contentShape(Rectangle())
                            }
                            .buttonStyle(.plain)
                            Button {
                                store.update(trip.id) { $0.packing.removeAll { $0.id == p.id } }
                            } label: { Image(systemName: "xmark").foregroundStyle(Theme.muted) }
                            .buttonStyle(.plain)
                        }
                        .padding(.vertical, 12)
                        if i < list.count - 1 { Divider() }
                    }
                }
                .card()
            }
            .padding(16)
        }
    }
}
