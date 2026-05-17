import SwiftUI
import UserNotifications

struct ContentView: View {
    private static let workDuration: Int = 25 * 60
    private static let breakDuration: Int = 5 * 60
    private static let countKey: String = "todayIterationCount"
    private static let dateKey: String = "todayIterationDate"
    private static let notificationId: String = "pomodoro-next"

    @State private var timeRemaining: Int = ContentView.workDuration
    @State private var isRunning: Bool = false
    @State private var isWorkSession: Bool = true
    @State private var todayCount: Int = 0

    private let timer = Timer.publish(every: 1, on: .main, in: .common).autoconnect()

    var body: some View {
        VStack(spacing: 40) {
            Text(isWorkSession ? "作業中" : "休憩中")
                .font(.title)
                .foregroundColor(isWorkSession ? .red : .green)

            Text(timeString(from: timeRemaining))
                .font(.system(size: 80, weight: .bold, design: .monospaced))
                .foregroundColor(.primary)

            Text("本日のイテレーション: \(todayCount) 回")
                .font(.headline)
                .foregroundColor(.secondary)

            HStack(spacing: 30) {
                Button(action: toggleTimer) {
                    Text(isRunning ? "一時停止" : "開始")
                        .font(.title2)
                        .frame(width: 120, height: 50)
                        .background(isRunning ? Color.orange : Color.blue)
                        .foregroundColor(.white)
                        .cornerRadius(10)
                }

                Button(action: resetTimer) {
                    Text("リセット")
                        .font(.title2)
                        .frame(width: 120, height: 50)
                        .background(Color.gray)
                        .foregroundColor(.white)
                        .cornerRadius(10)
                }
            }
        }
        .padding()
        .sensoryFeedback(.success, trigger: isWorkSession)
        .onAppear {
            todayCount = loadTodayCount()
        }
        .onReceive(timer) { _ in
            guard isRunning else { return }
            if timeRemaining > 0 {
                timeRemaining -= 1
            } else {
                switchSession()
            }
        }
    }

    private func timeString(from seconds: Int) -> String {
        let minutes = seconds / 60
        let remainingSeconds = seconds % 60
        return String(format: "%02d:%02d", minutes, remainingSeconds)
    }

    private func toggleTimer() {
        isRunning.toggle()
        scheduleNextNotification()
    }

    private func resetTimer() {
        isRunning = false
        isWorkSession = true
        timeRemaining = ContentView.workDuration
        scheduleNextNotification()
    }

    private func switchSession() {
        if isWorkSession {
            incrementTodayCount()
        }
        isWorkSession.toggle()
        timeRemaining = isWorkSession ? ContentView.workDuration : ContentView.breakDuration
        scheduleNextNotification()
    }

    private func scheduleNextNotification() {
        let center = UNUserNotificationCenter.current()
        center.removePendingNotificationRequests(withIdentifiers: [ContentView.notificationId])

        guard isRunning, timeRemaining > 0 else { return }

        let content = UNMutableNotificationContent()
        if isWorkSession {
            content.title = "休憩時間です"
            content.body = "5 分間の休憩を取りましょう"
        } else {
            content.title = "作業を再開しましょう"
            content.body = "次のセッションを始めます"
        }
        content.sound = .default

        let trigger = UNTimeIntervalNotificationTrigger(
            timeInterval: TimeInterval(timeRemaining),
            repeats: false
        )
        let request = UNNotificationRequest(
            identifier: ContentView.notificationId,
            content: content,
            trigger: trigger
        )
        center.add(request)
    }

    private func todayString() -> String {
        let formatter = DateFormatter()
        formatter.calendar = Calendar(identifier: .gregorian)
        formatter.locale = Locale(identifier: "en_US_POSIX")
        formatter.dateFormat = "yyyy-MM-dd"
        return formatter.string(from: Date())
    }

    private func loadTodayCount() -> Int {
        let defaults = UserDefaults.standard
        let savedDate = defaults.string(forKey: ContentView.dateKey)
        guard savedDate == todayString() else {
            defaults.removeObject(forKey: ContentView.countKey)
            defaults.removeObject(forKey: ContentView.dateKey)
            return 0
        }
        return defaults.integer(forKey: ContentView.countKey)
    }

    private func incrementTodayCount() {
        let defaults = UserDefaults.standard
        let today = todayString()
        let current = defaults.string(forKey: ContentView.dateKey) == today
            ? defaults.integer(forKey: ContentView.countKey)
            : 0
        let next = current + 1
        defaults.set(next, forKey: ContentView.countKey)
        defaults.set(today, forKey: ContentView.dateKey)
        todayCount = next
    }
}

#Preview {
    ContentView()
}
