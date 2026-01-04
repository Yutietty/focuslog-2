# LifeDraft v1 Brief (SSOT) 

このドキュメントは **LifeDraft v1 のスコープと制約の単一の真実（SSOT）**です。 

実装が前提・仕様・スコープに影響する場合は、**同じPRでこのBRIEFを最小差分で更新**すること。 

--- 

## v1 方針（最重要） 

* **ローカル完結 / ログインなし / 同期なし** 

* **外部サーバー不要（v1ではネットワーク必須の機能を持たない）** 

* **ユーザーの入力はPIIを含み得る前提**で扱う（ログ・分析に本文を出さない） 

--- 

## Definition of Done (v1) 

* [ ] v1のHappy pathがエンドツーエンドで動く（作成→保存→生成→再訪で復元） 

* [ ] Minimal failure paths（F1〜F3）が仕様通りに動く 

* [ ] データはローカル永続で保持され、アプリ再起動後も復元できる 

* [ ] CI / ローカルゲートが常に通る（lint / typecheck / test） 

* [ ] **No secrets committed / No PII in logs** が守られている 

--- 

## What it is（何を作るか） 

* 「頭の中の断片」を **Inboxに投げる** → 数十秒で **“今日の一手パック”**（優先順位＋最初の一手）を返す、**ローカル完結の思考整理アプリ**。 

--- 

## Target users（対象ユーザー） 

* Primary user: **高意思決定負荷の大学生（2〜4年 / 院生）** 

* 例：ゼミ・バイト・サークル・インターン・就活準備が並行で、頭が常に散らかっている人 

* Situation: **夜（帰宅後）or 朝（登校前）**に「今週／今日を回すために頭の中を一旦外に出したい」状態 

* 日中は“思いついた瞬間”にメモを投げ込む 

--- 

## Core user flow (v1) 

### User goal 

* 頭の中の断片をInboxに投げ、今日/今週の“作戦”と次の一手を得て、安心して動ける状態になる。 

### Success definition 

* **「投げる→数十秒で“今日の一手パック”が返り、今すぐ動ける」** 

--- 

## Happy path (P0) 

### 0. Entry 

* User lands on: **/today（Today画面）** 

* System shows: 

* ①「1行で投げ込む」入力欄（Inbox quick add） 

* ②「今日の一手パックを生成」ボタン 

* ③（初回のみ）ミニオンボーディング：*“とりあえず3つ投げてください”* 

### 1. Create (input) 

* User action: 

* Inbox入力欄に断片を箇条書きで投げる 

例：「ゼミ発表の準備」「金欠」「明日9時からバイト」「体調微妙」 

* 重要なら末尾に軽い記法（任意）：`#期限 明日` / `#重要` / `#15分` 

* System validation: 

* **空文字不可** 

* **最大文字数（例：1000文字）** 

* それ以外は基本通す（v1は摩擦を極小） 

### 2. Save (persist) 

* User action: 

* **Enterで自動保存**（＋手動「保存」も可） 

* System behavior: 

* **ブラウザのローカル永続ストレージ**に即時保存（例：IndexedDB等） 

* v1は **ローカルのみ**（クラウド同期・別端末共有はしない） 

* Data created/updated: 

* **InboxItem**（新規） 

### 3. Generate & View result 

* User action: 

* 「今日の一手パックを生成」を押す 

* System behavior: 

* v1の生成は **ローカルで完結**（ネットワーク必須の生成はしない） 

* System shows（生成結果）: 

* **Top 3 priorities（今日やること上位3つ）** 

* **Next action（最初の1手）×3** 

* **Timebox提案（15/30/60分）** 

* **Risk/Blockers（詰まりそうな要因）＋質問（不足情報）** 

* （任意）**Copy用の要約テキスト**（リンク共有はしない） 

* User can confirm: 

* 「**今日やるべきことが3つに絞られている**」 

* 「**今から始める行動が1つ提示されている**」 

* 「**不安が“TODO/質問”に変換されている**」 

### 4. Repeat / Exit 

* User can: 

* 追加で投げ込む（Inbox追記） 

* 生成を再実行（入力が増えたら更新） 

* 1手を完了扱いにする（チェック） 

* Exit condition: 

* **“今日の一手パック”が表示され、ローカルに保存されている**（閉じても復帰できる） 

--- 

## Minimal failure paths (Top 3) 

### F1. Validation error 

* Trigger: 

* 入力が空 / 上限超過 / 禁止文字列（例：バイナリ貼り付け）など 

* System response: 

* 入力欄直下に **1行で原因**（例：「空欄は保存できません」「1000文字を超えています」） 

* Recovery: 

* その場で編集→Enterで再保存（状態は維持） 

### F2. Local save failure 

* Trigger: 

* ローカル永続ストレージ書き込み失敗（容量/権限/破損 等） 

* System response: 

* **「保存できていません」**が明確に分かる表示 

* 入力は**画面上の下書きとして保持** 

* 可能なら**フォールバック保存**（例：メモリ保持→ユーザーにエクスポート提示） 

* Recovery: 

* エクスポート（JSON/テキスト）提示、または復旧手順を案内 

### F3. Generate failure 

* Trigger: 

* 生成処理が例外で落ちる（ローカル処理の想定外入力など） 

* System response: 

* 「生成に失敗。保存済みのInboxは消えません」 

* 「再試行」ボタン 

* 可能なら「軽量生成（短い）」オプション 

* Recovery: 

* リトライ／軽量生成／入力を分割して再生成 

--- 

## Data & boundaries (v1) 

### Entities 

* **InboxItem** 

* `id` (uuid) 

* `content` (string) 

* `createdAt` (datetime) 

* `updatedAt` (datetime) 

* `tags` (string[]) ※任意（v1では保存のみでも可） 

* `dueAt` (datetime|null) ※任意（v1では保存のみでも可） 

* `effortMin` (int|null) ※任意（v1では保存のみでも可） 

* `status` ("open"|"done"|"archived") 

* **ActionPack**（= 今日の一手パック / 生成結果） 

* `id` (uuid) 

* `createdAt` 

* `sourceInboxItemIds` (uuid[]) 

* `priorities` (array of {title, rationale, timeboxMin}) 

* `nextActions` (array of {title, steps[]}) 

* `blockers` (array of {issue, question}) 

* `summaryText` (string|null) ※任意（コピー用。リンク共有はしない） 

### Storage boundary 

* v1は **ブラウザのローカル永続**のみ（例：IndexedDB等） 

* v1は **クラウド保存・同期なし** 

* v1は **ログインなし** 

### PII handling / Logging 

* Inbox本文はPIIを含み得るため： 

* **ログ/分析にInbox本文を絶対に入れない** 

* エラー送信・テレメトリを入れるなら **PIIなしのメタ情報のみ**（例：件数、文字数、失敗種別） 

* v1は基本ローカル完結のため、外部送信は前提にしない 

--- 

## Non-goals (v1)（明示的にやらない） 

* **アカウント作成 / ログイン** 

* **マルチデバイス同期 / クラウド保存** 

* **リンク共有（Share link）** 

* **外部サービス連携（カレンダー/LINE/Notion等）** 

* **自動投稿・自動実行（外部への勝手な送信）** 