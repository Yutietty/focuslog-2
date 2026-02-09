# docs/BRIEF.md
# LifeDraft v1 Brief (SSOT)

このドキュメントは **LifeDraft v1 のスコープと制約の単一の真実（SSOT）**です。  
実装が前提・仕様・スコープに影響する場合は、**同じPRでこのBRIEFを最小差分で更新**すること。

---

## v1 方針（最重要）

* **ログインあり / サーバー保存あり**
* **ネットワーク利用OK**（ただし安全第一：アクセス制御・PIIログ禁止）
* **ユーザーの入力はPIIを含み得る前提**で扱う（ログ・分析に本文を出さない）
* **AI機能は v1では導入しない**
  * LLM/APIによる生成、要約、提案生成、音声文字起こし等はやらない
  * ただし、後でAIを入れられるように **UI/データ構造（Draft/承認/スコア）** は先に作る

---

## Definition of Done (v1)

* [ ] v1のHappy pathがエンドツーエンドで動く（サインアップ→作成→保存→承認→Next/Decisions反映→再訪で復元）
* [ ] Minimal failure paths（F1〜F4）が仕様通りに動く
* [ ] データは **サーバーに永続**され、ログインすれば復元できる
* [ ] 4タブ（INBOX / Decisions / Next / Me）の基本導線が成立している
* [ ] CI / ローカルゲートが常に通る（lint / typecheck / test）
* [ ] **No secrets committed / No PII in logs** が守られている
* [ ] 認可が正しい（他ユーザーのデータへアクセス不可）

---

## What it is（何を作るか）

音声・写真・PDF・テキスト等を **INBOXに投げ込み**、  
（v1ではAI生成は行わず）ユーザーが **Draft（下書き）→承認** の流れで  
**Next（今日やること）** と **Decisions（案件）** に整理していける、  
**ログイン型の自己管理・意思決定支援アプリ**。

---

## Target users（対象ユーザー）

* Primary user: **意思決定が苦手な大学生（2〜4年 / 院生）**
* 例：ゼミ・バイト・サークル・インターン・就活準備が並行で、頭が散らかっている人
* Usage:
  * 日中：思いついた瞬間に投げる
  * 夜/朝：NextとDecisionsを見て「今日どう動くか」を固める

---

## IA / Navigation（アプリ構造：4タブ）

* **INBOX**：投げる／未処理の山
* **Decisions**：Decision Card一覧（案件管理）
* **Next**：今日やること（1分・15分・集中 の3レーン）
* **Me**：診断・設定・データ・連携（v1は連携は最小/プレースホルダ可）

---

## Core user flows (v1)

### User goal
* 断片を投げ、Draftを整え、承認して、今日やることが明確になって動ける状態になる。

### Success definition
* **「投げる→Draft化→承認→Nextに載る」** がストレスなく成立し、ログイン後に復元できる。

---

## Happy path (P0)

### 0. Auth & Entry
* User lands on:
  * 未ログイン：/login（または /signup）
  * ログイン済み：**/next（Next画面）**
* System shows (Next):
  * ① Quick add（1行で投げる）
  * ② 今日の3レーン（1分 / 15分 / 集中）
  * ③（初回のみ）ミニオンボーディング：*“とりあえず3つ投げてください”*（INBOXへ誘導）

### 1. Capture（投げる）
* User action:
  * Quick add で断片を入力し Enter で保存
  * または INBOXで「＋」から追加（テキスト／ファイル添付）
* Optional記法（任意・v1は最小解釈でも可）：
  * `#重要` `#期限 明日` `#案件` `#今日` `#1分` `#15分` `#集中` `#60分`
* Validation:
  * 空文字不可
  * 最大文字数（例：1000文字）
  * 添付は最大サイズ（例：10MB/アイテム）

### 2. Save（サーバー永続）
* System behavior:
  * DBに保存（ユーザー単位で分離）
  * 添付はストレージに保存し、DBにメタ情報を保持
* Data created:
  * InboxItem

### 3. Draft（下書き）を作る（v1は手動）
* v1ではAI生成はしないため、Draftは以下のいずれかで作る：
  1) ユーザーがINBOX詳細で「タスク下書きを作成」「Decision下書きを作成」
  2) ルールベースの軽い補助（例：期限タグがあればdueAt候補を入れる）※“AI”と呼ばない
* Draftにはスコアを持てる：
  * Confidence / Impact / Effort（ユーザー編集可）
  * 総合点は任意（数式でも良いが、理由が表示できること）

### 4. Approve（承認して反映）
* User action:
  * Draftの横で **[採用] / [編集して採用] / [却下] / [保留]**
* System behavior:
  * 採用されたDraftのみが
    * Next（3レーン）に TaskItem として追加
    * または Decisions に DecisionCard として追加/紐付け

### 5. Do（実行）
* User action:
  * Nextでタスクを完了
  * 必要なら分割/延期（最小実装でOK）
* Exit condition:
  * Nextに「今日やること」が並び、ログイン後に復元できる

---

## Minimal failure paths (Top 4)

### F1. Validation error
* Trigger: 空 / 上限超過 / 添付上限超過
* Response: 入力欄直下に1行で原因
* Recovery: 修正して再保存

### F2. Auth error
* Trigger: ログイン失敗 / セッション期限切れ
* Response: 明確なエラー表示、再ログイン導線
* Recovery: 再ログイン後に元画面へ戻す

### F3. Save/Upload failure
* Trigger: DB保存失敗 / 添付アップロード失敗
* Response:
  * 「保存できていません」が明確に分かる
  * 入力は画面上の下書きとして保持
  * リトライ導線
* Recovery: 再試行／添付なしで保存

### F4. Draft/Approve failure
* Trigger: 競合更新 / 権限不整合 / 予期せぬ例外
* Response: 「反映に失敗。データは消えていません」＋再試行
* Recovery: リトライ／最新状態の再取得

---

## Data & boundaries (v1)

### Entities（概略）

* **User**
  * `id`, `email`, `createdAt` ...

* **InboxItem**
  * `id` (uuid)
  * `userId`
  * `content` (string)
  * `attachments` (array of { id, type, name, size, storageKey, url })
  * `tags` (string[])
  * `dueAt` (datetime|null)
  * `effortMin` (int|null)
  * `status` ("open"|"done"|"archived")
  * `createdAt` / `updatedAt`

* **DecisionCard**
  * `id` (uuid)
  * `userId`
  * `title`
  * `status` ("open"|"in_progress"|"decided"|"archived")
  * `goal` (string|null)
  * `constraints` (string[]|null)
  * `options` (array of { title, notes|null })
  * `criteria` (string[])
  * `linkedInboxItemIds` (uuid[])
  * `createdAt` / `updatedAt`

* **TaskItem**（承認済みタスク）
  * `id` (uuid)
  * `userId`
  * `title`
  * `lane` ("1min"|"15min"|"focus")
  * `dueAt` (datetime|null)
  * `effortMin` (int|null)
  * `source` ({ type: "inbox"|"decision", id: uuid }|null)
  * `status` ("open"|"done"|"archived")
  * `createdAt` / `updatedAt`

* **DraftSuggestion**（承認前の下書き）
  * `id` (uuid)
  * `userId`
  * `sourceInboxItemIds` (uuid[])
  * `kind` ("task"|"decision")
  * `payload` (json)  ※taskなら {title,lane,...} decisionなら {title,...}
  * `scores` ({ confidence:int, impact:int, effort:int, total?:int })
  * `reasons` (string[]) ※v1ではユーザー入力 or 簡易テンプレ
  * `status` ("draft"|"approved"|"rejected"|"archived")
  * `createdAt` / `updatedAt`

* **MeProfile**
  * `userId`
  * `decisionStyleType` (string|null) ※v1は簡易でOK
  * `preferences` (json)

### PII handling / Logging
* ユーザー本文・添付はPIIを含み得るため：
  * **ログに本文・添付内容を絶対に入れない**
  * エラー/監視が必要なら **PIIなしメタ情報のみ**
* 秘密情報は環境変数で管理し、コミットしない

---

## Non-goals (v1)（明示的にやらない）

* **AI生成（LLM呼び出し）**
* 音声文字起こし
* 自動提案の自動適用（必ず承認）
* 外部サービス連携（カレンダー/LINE/Notion等）は基本やらない（Meにプレースホルダは可）
* 公開リンク共有（Share link）
