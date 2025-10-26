# LLM統合MCPクライアント - 使い方ガイド

## 概要

このガイドでは、OpenAI APIを統合したMCPクライアントの使い方を説明します。
このクライアントを使用すると、自然言語で計算機能を利用できます。

## 前提条件

- Node.js (v18以上)
- OpenAI API キー

## セットアップ

### 1. 環境変数の設定

`client/.env.example`をコピーして`client/.env`を作成します:

```bash
cd client
cp .env.example .env
```

`.env`ファイルを編集して、OpenAI APIキーを設定してください:

```env
OPENAI_API_KEY=your_openai_api_key_here
```

OpenAI APIキーは以下から取得できます:
- https://platform.openai.com/api-keys

### 2. 依存関係のインストール

```bash
# ルートディレクトリ (サーバー)
npm install

# クライアントディレクトリ
cd client
npm install
```

### 3. ビルド

```bash
# サーバーのビルド (ルートディレクトリで実行)
npm run build

# クライアントのビルド (clientディレクトリで実行)
cd client
npm run build
```

## 使い方

### LLM統合クライアントの実行

```bash
cd client
npm run llm
```

### 使用例

LLMクライアントを起動すると、自然言語で計算を依頼できます:

```
🤖 LLM統合計算機クライアント
自然言語で計算を依頼できます!
例: '10と5を足して', '2の8乗は?', '100を4で割って'

終了するには 'quit', 'exit', 'q' を入力してください。

あなた: 10と5を足して

🔨 ツール実行: add({"a":10,"b":5})

🤖 アシスタント: 10と5を足した結果は15です。

あなた: 2の8乗を計算して

🔨 ツール実行: power({"base":2,"exponent":8})

🤖 アシスタント: 2の8乗は256です。

あなた: 100を4で割ると?

🔨 ツール実行: divide({"a":100,"b":4})

🤖 アシスタント: 100を4で割ると25です。
```

## 他のクライアント

### 基本MCPクライアント (テストクライアント)

プログラマティックにツールを呼び出すシンプルなクライアント:

```bash
cd client
npm start
```

### インタラクティブクライアント

数値を直接入力して計算を実行するCLI:

```bash
cd client
npm run interactive
```

## 仕組み

LLM統合クライアントは以下のフローで動作します:

1. **サーバー接続**: MCPサーバーに接続し、利用可能なツール一覧を取得
2. **ツール変換**: MCPツールをOpenAI Function Calling形式に変換
3. **ユーザー入力**: 自然言語での計算依頼を受け付け
4. **LLM処理**: OpenAI APIがユーザーの意図を理解し、適切なツールを選択
5. **ツール実行**: MCPサーバーのツールを呼び出して計算を実行
6. **結果返却**: 計算結果を自然な日本語で返答

## 利用可能なツール

Calculator MCPサーバーは以下のツールを提供しています:

- **add**: 足し算 (a + b)
- **subtract**: 引き算 (a - b)
- **multiply**: 掛け算 (a × b)
- **divide**: 割り算 (a ÷ b)
- **power**: べき乗 (base^exponent)

## トラブルシューティング

### OpenAI APIキーが設定されていない

```
Error: OPENAI_API_KEY環境変数が設定されていません。
```

→ `client/.env`ファイルを作成し、有効なAPIキーを設定してください。

### サーバーに接続できない

```
Error: サーバーに接続できませんでした
```

→ サーバーがビルドされているか確認してください:
```bash
npm run build
```

### TypeScriptのビルドエラー

```bash
# 依存関係を再インストール
npm install
cd client && npm install

# 再ビルド
npm run build
cd client && npm run build
```

## 次のステップ

- カスタムツールの追加
- 他のLLMプロバイダーとの統合
- 会話履歴の永続化
- エラーハンドリングの強化

## 参考資料

- [Model Context Protocol (MCP)](https://modelcontextprotocol.io/)
- [OpenAI Function Calling](https://platform.openai.com/docs/guides/function-calling)
- [Microsoft MCP Beginners Tutorial](https://github.com/microsoft/mcp-for-beginners)
