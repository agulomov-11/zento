import SwiftUI

private let uzLocale = Locale(identifier: "uz_Latn_UZ")

// MARK: - Sayohat formasi
struct TripFormView: View {
    @Environment(\.dismiss) private var dismiss
    let initial: Trip?
    let onSave: (Trip) -> Void

    @State private var name = ""
    @State private var destination = ""
    @State private var start = Date()
    @State private var end = Calendar.current.date(byAdding: .day, value: 3, to: Date())!
    @State private var budget = ""
    @State private var currency = "so'm"
    @State private var error: String?

    var body: some View {
        NavigationStack {
            Form {
                Section("Asosiy") {
                    TextField("Sayohat nomi (masalan: Yozgi ta'til)", text: $name)
                    TextField("Manzil (masalan: Samarqand)", text: $destination)
                }
                Section("Sanalar") {
                    DatePicker("Boshlanish", selection: $start, displayedComponents: .date)
                    DatePicker("Tugash", selection: $end, in: start..., displayedComponents: .date)
                }
                Section("Byudjet (ixtiyoriy)") {
                    TextField("5 000 000", text: $budget).keyboardType(.decimalPad)
                    TextField("Valyuta", text: $currency)
                }
                if initial == nil {
                    Section {
                        Text("💡 Jomadon ro'yxati standart buyumlar bilan to'ldiriladi.")
                            .font(.footnote).foregroundStyle(Theme.muted)
                    }
                }
                if let error {
                    Section { Text(error).foregroundStyle(Theme.danger) }
                }
            }
            .environment(\.locale, uzLocale)
            .navigationTitle(initial == nil ? "Yangi sayohat" : "Tahrirlash")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) { Button("Bekor qilish") { dismiss() } }
                ToolbarItem(placement: .confirmationAction) { Button("Saqlash", action: submit).bold() }
            }
            .onAppear(perform: load)
        }
    }

    private func load() {
        guard let t = initial else { return }
        name = t.name
        destination = t.destination
        start = DateUtil.parse(t.startDate) ?? Date()
        end = DateUtil.parse(t.endDate) ?? start
        budget = t.budget > 0 ? Money.plain(t.budget) : ""
        currency = t.currency
    }

    private func submit() {
        let n = name.trimmingCharacters(in: .whitespaces)
        let d = destination.trimmingCharacters(in: .whitespaces)
        guard !n.isEmpty else { error = "Sayohat nomini kiriting"; return }
        guard !d.isEmpty else { error = "Manzilni kiriting"; return }
        let b: Double
        if budget.trimmingCharacters(in: .whitespaces).isEmpty {
            b = 0
        } else if let v = Money.parse(budget), v >= 0 {
            b = v
        } else {
            error = "Byudjet uchun raqam kiriting"; return
        }
        let s = DateUtil.string(start)
        let e = max(DateUtil.string(end), s)
        let c = currency.trimmingCharacters(in: .whitespaces)

        var trip = initial ?? Trip(name: n, destination: d, startDate: s, endDate: e,
                                   packing: defaultPacking.map { PackingItem(name: $0) })
        trip.name = n
        trip.destination = d
        trip.startDate = s
        trip.endDate = e
        trip.budget = b
        trip.currency = c.isEmpty ? "so'm" : c
        onSave(trip)
        dismiss()
    }
}

// MARK: - Reja (tadbir) formasi
struct ActivityFormView: View {
    @Environment(\.dismiss) private var dismiss
    let date: String
    let initial: Activity?
    let onSave: (Activity) -> Void

    @State private var title = ""
    @State private var place = ""
    @State private var note = ""
    @State private var hasTime = false
    @State private var time = Calendar.current.date(bySettingHour: 9, minute: 0, second: 0, of: Date())!
    @State private var error: String?

    private static let timeFormatter: DateFormatter = {
        let f = DateFormatter()
        f.locale = Locale(identifier: "en_US_POSIX")
        f.dateFormat = "HH:mm"
        return f
    }()

    var body: some View {
        NavigationStack {
            Form {
                Section {
                    TextField("Nima qilinadi (masalan: Registonga sayr)", text: $title)
                    TextField("Joy / manzil", text: $place)
                }
                Section {
                    Toggle("Vaqtni belgilash", isOn: $hasTime)
                    if hasTime {
                        DatePicker("Vaqt", selection: $time, displayedComponents: .hourAndMinute)
                    }
                }
                Section("Izoh") {
                    TextField("Chipta oldindan olinsin...", text: $note, axis: .vertical).lineLimit(3...6)
                }
                if let error {
                    Section { Text(error).foregroundStyle(Theme.danger) }
                }
            }
            .environment(\.locale, uzLocale)
            .navigationTitle(DateUtil.format(initial?.date ?? date))
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) { Button("Bekor qilish") { dismiss() } }
                ToolbarItem(placement: .confirmationAction) { Button("Saqlash", action: submit).bold() }
            }
            .onAppear {
                guard let a = initial else { return }
                title = a.title
                place = a.place
                note = a.note
                if !a.time.isEmpty, let t = Self.timeFormatter.date(from: a.time) {
                    hasTime = true
                    let c = Calendar.current.dateComponents([.hour, .minute], from: t)
                    time = Calendar.current.date(bySettingHour: c.hour ?? 9, minute: c.minute ?? 0, second: 0, of: Date()) ?? time
                }
            }
        }
    }

    private func submit() {
        let t = title.trimmingCharacters(in: .whitespaces)
        guard !t.isEmpty else { error = "Nomini kiriting"; return }
        var a = initial ?? Activity(date: date, title: t)
        a.title = t
        a.place = place.trimmingCharacters(in: .whitespaces)
        a.note = note.trimmingCharacters(in: .whitespacesAndNewlines)
        a.time = hasTime ? Self.timeFormatter.string(from: time) : ""
        onSave(a)
        dismiss()
    }
}

// MARK: - Xarajat formasi
struct ExpenseFormView: View {
    @Environment(\.dismiss) private var dismiss
    let currency: String
    let defaultDate: String
    let initial: Expense?
    let onSave: (Expense) -> Void

    @State private var title = ""
    @State private var amount = ""
    @State private var category: ExpenseCategory = .ovqat
    @State private var date = Date()
    @State private var error: String?

    var body: some View {
        NavigationStack {
            Form {
                Section {
                    TextField("Nima uchun (masalan: Tushlik)", text: $title)
                    TextField("Summa (\(currency))", text: $amount).keyboardType(.decimalPad)
                    DatePicker("Sana", selection: $date, displayedComponents: .date)
                }
                Section("Toifa") {
                    Picker("Toifa", selection: $category) {
                        ForEach(ExpenseCategory.allCases) { c in
                            Text("\(c.icon) \(c.label)").tag(c)
                        }
                    }
                    .pickerStyle(.inline)
                    .labelsHidden()
                }
                if let error {
                    Section { Text(error).foregroundStyle(Theme.danger) }
                }
            }
            .environment(\.locale, uzLocale)
            .navigationTitle(initial == nil ? "Yangi xarajat" : "Tahrirlash")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) { Button("Bekor qilish") { dismiss() } }
                ToolbarItem(placement: .confirmationAction) { Button("Saqlash", action: submit).bold() }
            }
            .onAppear {
                if let e = initial {
                    title = e.title
                    amount = Money.plain(e.amount)
                    category = e.category
                    date = DateUtil.parse(e.date) ?? Date()
                } else {
                    date = DateUtil.parse(defaultDate) ?? Date()
                }
            }
        }
    }

    private func submit() {
        let t = title.trimmingCharacters(in: .whitespaces)
        guard !t.isEmpty else { error = "Nomini kiriting"; return }
        guard let a = Money.parse(amount), a > 0 else { error = "Musbat summa kiriting"; return }
        var e = initial ?? Expense(title: t, amount: a, category: category, date: DateUtil.string(date))
        e.title = t
        e.amount = a
        e.category = category
        e.date = DateUtil.string(date)
        onSave(e)
        dismiss()
    }
}
