import SwiftUI

enum Theme {
    static let primary = Color(red: 14 / 255, green: 124 / 255, blue: 123 / 255)
    static let primaryDark = Color(red: 10 / 255, green: 94 / 255, blue: 93 / 255)
    static let primaryLight = Color(red: 227 / 255, green: 242 / 255, blue: 241 / 255)
    static let accent = Color(red: 244 / 255, green: 162 / 255, blue: 89 / 255)
    static let danger = Color(red: 214 / 255, green: 69 / 255, blue: 69 / 255)
    static let success = Color(red: 46 / 255, green: 158 / 255, blue: 91 / 255)
    static let bg = Color(red: 244 / 255, green: 246 / 255, blue: 247 / 255)
    static let muted = Color(red: 107 / 255, green: 124 / 255, blue: 133 / 255)
    static let onPrimarySoft = Color(red: 205 / 255, green: 232 / 255, blue: 231 / 255)
}

enum DateUtil {
    private static let months = ["yanvar", "fevral", "mart", "aprel", "may", "iyun",
                                 "iyul", "avgust", "sentabr", "oktabr", "noyabr", "dekabr"]
    // Calendar.weekday: 1 = Yakshanba
    private static let weekdays = ["Yakshanba", "Dushanba", "Seshanba", "Chorshanba", "Payshanba", "Juma", "Shanba"]

    static var calendar: Calendar {
        var c = Calendar(identifier: .gregorian)
        c.timeZone = .current
        return c
    }

    private static let iso: DateFormatter = {
        let f = DateFormatter()
        f.calendar = Calendar(identifier: .gregorian)
        f.locale = Locale(identifier: "en_US_POSIX")
        f.timeZone = .current
        f.dateFormat = "yyyy-MM-dd"
        return f
    }()

    static func parse(_ s: String) -> Date? { iso.date(from: s) }
    static func string(_ d: Date) -> String { iso.string(from: d) }
    static var today: String { string(Date()) }

    static func format(_ s: String, weekday: Bool = false) -> String {
        guard let d = parse(s) else { return s }
        let c = calendar.dateComponents([.day, .month, .weekday], from: d)
        let base = "\(c.day!)-\(months[c.month! - 1])"
        return weekday ? "\(base), \(weekdays[c.weekday! - 1])" : base
    }

    static func range(_ start: String, _ end: String) -> String {
        guard let e = parse(end) else { return "\(start) – \(end)" }
        return "\(format(start)) – \(format(end)) \(calendar.component(.year, from: e))"
    }

    static func daysBetween(_ start: String, _ end: String) -> Int {
        guard let a = parse(start), let b = parse(end) else { return 0 }
        return calendar.dateComponents([.day], from: a, to: b).day ?? 0
    }

    static func tripDays(_ start: String, _ end: String) -> [String] {
        guard let a = parse(start) else { return [] }
        let n = daysBetween(start, end)
        guard n >= 0 else { return [] }
        return (0...min(n, 365)).compactMap { calendar.date(byAdding: .day, value: $0, to: a) }.map(string)
    }
}

enum StatusKind { case upcoming, active, past }

struct TripStatus {
    let label: String
    let kind: StatusKind

    var color: Color {
        switch kind {
        case .upcoming: return Theme.accent
        case .active: return Theme.success
        case .past: return Theme.muted
        }
    }

    init(start: String, end: String) {
        let t = DateUtil.today
        if t < start {
            let n = DateUtil.daysBetween(t, start)
            label = n == 1 ? "Ertaga boshlanadi" : "\(n) kundan keyin"
            kind = .upcoming
        } else if t > end {
            label = "Yakunlangan"
            kind = .past
        } else {
            label = "Davom etmoqda · \(DateUtil.daysBetween(start, t) + 1)/\(DateUtil.daysBetween(start, end) + 1)-kun"
            kind = .active
        }
    }
}

enum Money {
    private static let formatter: NumberFormatter = {
        let f = NumberFormatter()
        f.numberStyle = .decimal
        f.groupingSeparator = " "
        f.decimalSeparator = ","
        f.maximumFractionDigits = 2
        return f
    }()

    static func format(_ n: Double, _ currency: String = "") -> String {
        let s = formatter.string(from: NSNumber(value: n)) ?? "\(n)"
        return currency.isEmpty ? s : "\(s) \(currency)"
    }

    static func parse(_ s: String) -> Double? {
        Double(s.replacingOccurrences(of: " ", with: "").replacingOccurrences(of: ",", with: "."))
    }

    static func plain(_ d: Double) -> String {
        d.truncatingRemainder(dividingBy: 1) == 0 ? String(Int64(d)) : String(d)
    }
}

func isValidTime(_ s: String) -> Bool {
    s.range(of: #"^([01]?\d|2[0-3]):[0-5]\d$"#, options: .regularExpression) != nil
}

func normalizeTime(_ s: String) -> String {
    s.count == 4 ? "0" + s : s
}

// MARK: - Umumiy UI elementlari

struct CardStyle: ViewModifier {
    func body(content: Content) -> some View {
        content
            .padding(16)
            .frame(maxWidth: .infinity, alignment: .leading)
            .background(Color.white)
            .clipShape(RoundedRectangle(cornerRadius: 14))
            .shadow(color: .black.opacity(0.06), radius: 8, y: 2)
    }
}

extension View {
    func card() -> some View { modifier(CardStyle()) }
}

struct ProgressLine: View {
    let value: Double
    var color: Color = Theme.primary

    var body: some View {
        GeometryReader { geo in
            ZStack(alignment: .leading) {
                Capsule().fill(Color.gray.opacity(0.18))
                Capsule().fill(color).frame(width: geo.size.width * min(max(value, 0), 1))
            }
        }
        .frame(height: 8)
    }
}

struct EmptyStateView: View {
    let icon: String
    let title: String
    var hint: String? = nil

    var body: some View {
        VStack(spacing: 6) {
            Text(icon).font(.system(size: 44))
            Text(title).font(.headline)
            if let hint { Text(hint).font(.subheadline).foregroundStyle(Theme.muted) }
        }
        .multilineTextAlignment(.center)
        .frame(maxWidth: .infinity)
        .padding(.vertical, 48)
        .padding(.horizontal, 24)
    }
}

struct FabButton: View {
    let action: () -> Void
    var body: some View {
        Button(action: action) {
            Image(systemName: "plus")
                .font(.system(size: 26, weight: .semibold))
                .foregroundStyle(.white)
                .frame(width: 60, height: 60)
                .background(Theme.accent)
                .clipShape(Circle())
                .shadow(color: .black.opacity(0.2), radius: 8, y: 4)
        }
        .padding(20)
    }
}

struct CheckBox: View {
    let checked: Bool
    var body: some View {
        RoundedRectangle(cornerRadius: 7)
            .strokeBorder(Theme.primary, lineWidth: 2)
            .background(RoundedRectangle(cornerRadius: 7).fill(checked ? Theme.primary : .clear))
            .overlay {
                if checked { Image(systemName: "checkmark").font(.system(size: 13, weight: .heavy)).foregroundStyle(.white) }
            }
            .frame(width: 24, height: 24)
    }
}
