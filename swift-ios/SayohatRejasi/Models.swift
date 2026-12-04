import Foundation

struct Activity: Identifiable, Codable, Equatable {
    var id = UUID().uuidString
    var date: String          // yyyy-MM-dd
    var time: String = ""     // HH:mm yoki bo'sh
    var title: String
    var place: String = ""
    var note: String = ""
    var done = false
}

enum ExpenseCategory: String, Codable, CaseIterable, Identifiable {
    case transport, turar, ovqat, kongilochar, xarid, boshqa
    var id: String { rawValue }

    var label: String {
        switch self {
        case .transport: return "Transport"
        case .turar: return "Turar joy"
        case .ovqat: return "Ovqat"
        case .kongilochar: return "Ko'ngilochar"
        case .xarid: return "Xaridlar"
        case .boshqa: return "Boshqa"
        }
    }

    var icon: String {
        switch self {
        case .transport: return "✈️"
        case .turar: return "🏨"
        case .ovqat: return "🍽️"
        case .kongilochar: return "🎡"
        case .xarid: return "🛍️"
        case .boshqa: return "📦"
        }
    }
}

struct Expense: Identifiable, Codable, Equatable {
    var id = UUID().uuidString
    var title: String
    var amount: Double
    var category: ExpenseCategory
    var date: String
}

struct PackingItem: Identifiable, Codable, Equatable {
    var id = UUID().uuidString
    var name: String
    var packed = false
}

struct Trip: Identifiable, Codable, Equatable {
    var id = UUID().uuidString
    var name: String
    var destination: String
    var startDate: String
    var endDate: String
    var budget: Double = 0
    var currency = "so'm"
    var activities: [Activity] = []
    var expenses: [Expense] = []
    var packing: [PackingItem] = []
    var createdAt = Date().timeIntervalSince1970

    var spent: Double { expenses.reduce(0) { $0 + $1.amount } }
    var packedCount: Int { packing.filter(\.packed).count }
}

let defaultPacking = [
    "Pasport / ID karta",
    "Chiptalar",
    "Telefon quvvatlagichi",
    "Powerbank",
    "Kiyimlar",
    "Gigiyena vositalari",
    "Dori-darmonlar",
    "Naqd pul va karta",
]
