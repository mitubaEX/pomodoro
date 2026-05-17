# Pomodoro

SwiftUI で書かれたシンプルな Pomodoro タイマー iOS アプリ。

## 機能

- **25 分 / 5 分の自動切り替え** — 作業セッションが終わると休憩、休憩が終わると作業へ自動遷移
- **開始 / 一時停止 / リセット** — リセットは作業セッションの先頭に戻る
- **セッション種別の視覚表示** — テキスト + 色 (🔴 作業 / 🟢 休憩)
- **MM:SS のモノスペース大表示**
- **本日のイテレーション回数** — 作業セッション完了ごとに +1、日付が変わると自動で 0 にリセット (`UserDefaults` に当日分のみ保持)
- **セッション切り替え通知 + 触覚フィードバック** — `UNTimeIntervalNotificationTrigger` でローカル通知をスケジュール、フォアグラウンドでもバナー + サウンド、`.sensoryFeedback(.success, ...)` で触覚

## 動作環境

- iOS 17.0+
- Xcode 15+
- Swift 5

## 使い方

```sh
open Pomodoro.xcodeproj
```

または Finder から `Pomodoro.xcodeproj` をダブルクリックし、Xcode のシミュレータ / 実機で実行。

初回起動時に通知許可ダイアログが表示されるので許可してください (バックグラウンドでもセッション切り替えに気付けます)。

## ビルド確認

```sh
xcodebuild \
  -project Pomodoro.xcodeproj \
  -scheme Pomodoro \
  -destination 'generic/platform=iOS Simulator' \
  build
```

## ファイル構成

```
Pomodoro/
├── PomodoroApp.swift      # @main エントリーポイント
├── ContentView.swift      # タイマー本体 (Timer.publish ベース)
├── Assets.xcassets/       # AppIcon / AccentColor
└── Preview Content/
Pomodoro.xcodeproj/        # Xcode プロジェクト
```

## ライセンス

MIT
