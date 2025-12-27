# Nostr Research Toolkit

Nostrのリレーからデータを取得し、特定のトピックについて調査するためのツールセットです。

## セットアップ

```bash
npm install
```

## 設定 (config.json)

使用するNostrリレーを `config.json` で変更できます。

```json
{
  "relays": [
    "wss://yabu.me",
    "wss://relay-jp.nostr.wirednet.jp"
  ]
}
```

## 推奨ワークフロー

新しいトピックについてまとめを作成する際の標準的な手順です。

1. **データ取得**: `node fetch.js 24`（過去24時間分を取得）
2. **抽出**: `node search.js <キーワード1> <キーワード2> ...`（トピックをスペース区切りで複数指定して絞り込み）
3. **変換**: `node ai_prompt.js`（AI用プロンプト `ai_prompt.txt` を生成）
4. **AI依頼**: `ai_prompt.txt` の内容をAIに貼り付けて要約を依頼
5. **保存**: AIの回答をノートやファイルに保存して完了

## 使い方

### 1. イベントの取得

指定した時間分の投稿を取得します。デフォルトは 24 時間ですが、コマンドライン引数で変更可能です。また、リレーも一時的に指定（インライン）できます。

```bash
# 基本用法（24時間分を取得）
node fetch.js

# 時間を指定（例：12時間）
node fetch.js 12

# 時間とリレーをインラインで指定
node fetch.js 12 wss://yabu.me wss://relay-jp.nostr.wirednet.jp

# リレーのみを指定（時間はデフォルト24時間）
node fetch.js wss://relay.damus.io
```
- 出力: `events.json`
- 補足: リレーを指定しない場合は `config.json`（またはデフォルト）が使用されます。

### 2. キーワード検索

取得済みの `events.json` からキーワードに合致する投稿を抽出します。キーワードはスペース区切りで複数指定でき、いずれかに合致する投稿（OR検索）をすべて抽出します。

```bash
node search.js <keyword1> <keyword2> ...
```
- 出力: `search_results.json`
- 例: `node search.js ビタミン 日光`

### 3. イベントIDの変換 (ユーティリティ)

`lib/utils.js` を使用して、スクリプト内で `nevent` 形式への変換などが可能です。

### 3. AI用プロンプトの作成

抽出した検索結果（`search_results.json` など）を、AI（LLM）に渡しやすいプロンプト形式に変換します。

```bash
node ai_prompt.js [input_file]
```
- `input_file`: 変換元のJSONファイル（省略時は `search_results.json`）
- 出力: `ai_prompt.txt`
- 特徴: 時刻、ユーザーID、イベントID、内容をAIが理解しやすい形式でまとめます。

## ファイル構造

- `fetch.js`: データ取得用メインスクリプト
- `search.js`: 汎用検索スクリプト
- `ai_prompt.js`: AIプロンプト作成ツール
- `lib/utils.js`: 共通ユーティリティ
- `events.json`: 取得データ（生データ）
- `search_results.json`: 検索結果
- `ai_prompt.txt`: AIにペーストするためのテキスト
