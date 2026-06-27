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
web/                       # Web (PWA) 版
```

## Web (PWA) 版

iOS 版と機能等価な PWA 実装が `web/` 配下にあります。Vanilla JS + Vite + Vitest。

### 開発

```sh
cd web
npm install
npm run dev      # Vite dev サーバ
npm test         # Vitest (red/green)
npm run build    # dist/ に静的アセット出力
```

ビルド成果物 `web/dist/` を任意の HTTPS 静的ホスティング (GitHub Pages 等) に配信すれば、iOS / Android の「ホーム画面に追加」でインストール可能です。

### iOS ホーム画面 PWA の動作確認

- Safari でホーム画面に追加 → アプリを一度完全に閉じてから再起動しても起動できること
- DevTools / Web Inspector で `start_url` のレスポンスが 200 (リダイレクトなし) で返ること
- Application パネルで Service Worker の Cache 名 (`pomodoro-vN`) が更新されていること
- サブパス配信 (例: `https://example.com/pomodoro/`) する場合は `web/public/manifest.webmanifest` の `start_url` / `scope` をその実 URL に揃える

### Web 版の構成

```
web/
├── index.html
├── src/
│   ├── main.js        # DOM 連結 / 通知 / SW 登録
│   ├── timer.js       # PomodoroTimer (純粋ロジック)
│   ├── storage.js     # localStorage で当日カウント保持
│   └── style.css
├── public/
│   ├── manifest.webmanifest
│   ├── sw.js
│   └── icons/         # 192 / 512 SVG
└── tests/             # Vitest テスト
```

## ライセンス

MIT
