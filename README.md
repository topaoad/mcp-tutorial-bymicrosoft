# Calculator MCP Server with LLM Integration 🤖

MCP (Model Context Protocol) の学習プロジェクト - 電卓機能を提供するサーバーと、LLM統合クライアントの実装例です。

## 概要

このプロジェクトは、Microsoft の MCP チュートリアルに基づいて作成され、以下を含みます：

### MCPサーバー（Calculator Server）
以下の計算機能をツールとして提供します：

- **add**: 2つの数を足す
- **subtract**: 第1の数から第2の数を引く
- **multiply**: 2つの数を掛ける
- **divide**: 第1の数を第2の数で割る
- **power**: べき乗を計算する

### クライアント実装
1. **基本MCPクライアント** - プログラマティックなツール呼び出し
2. **インタラクティブCLI** - 対話的な計算実行
3. **🌟 LLM統合クライアント** - 自然言語で計算を依頼

## 🚀 クイックスタート（LLM統合クライアント）

自然言語で計算できるLLMクライアントをすぐに試す:

```bash
# 1. 依存関係をインストール
npm install
cd client && npm install && cd ..

# 2. ビルド
npm run build
cd client && npm run build && cd ..

# 3. 環境変数を設定
cd client
cp .env.example .env
# .envファイルを編集してGITHUB_TOKENまたはOPENAI_API_KEYを設定

# 4. LLMクライアントを起動
npm run llm
```

詳しくは [QUICKSTART.md](./QUICKSTART.md) を参照してください。

## セットアップ

### 1. 依存関係のインストール

```bash
# サーバー
npm install

# クライアント
cd client
npm install
```

### 2. ビルド

```bash
# サーバー
npm run build

# クライアント
cd client
npm run build
```

### 3. 実行

#### MCPサーバー単体
```bash
npm start
```

#### クライアント
```bash
cd client

# 基本テストクライアント
npm start

# インタラクティブCLI
npm run interactive

# LLM統合クライアント（推奨）
npm run llm
```

## テストとデバッグ

### MCP Inspector を使用したテスト

MCP Inspector は、MCP サーバーをビジュアルにテストするためのツールです。

```bash
npm run inspector
```

このコマンドを実行すると、ブラウザで Inspector が起動し、以下のことができます：

- サーバーが提供するツールの一覧を確認
- 各ツールに異なるパラメータを渡してテスト
- レスポンスをリアルタイムで確認
- サーバーのメタデータとスキーマを確認

## ツールの使用例

### add (足し算)
```json
{
  "a": 10,
  "b": 5
}
```
結果: `10 + 5 = 15`

### subtract (引き算)
```json
{
  "a": 10,
  "b": 5
}
```
結果: `10 - 5 = 5`

### multiply (掛け算)
```json
{
  "a": 10,
  "b": 5
}
```
結果: `10 × 5 = 50`

### divide (割り算)
```json
{
  "a": 10,
  "b": 5
}
```
結果: `10 ÷ 5 = 2`

### power (べき乗)
```json
{
  "base": 2,
  "exponent": 3
}
```
結果: `2^3 = 8`

## 🔒 セキュリティ注意事項

⚠️ **重要**: このリポジトリをクローンして使用する場合:

1. **`.env`ファイルは含まれていません** - 自分で作成する必要があります
2. **APIキー/トークンを絶対にコミットしないでください**
3. `.env.example`をコピーして`.env`を作成し、自分のAPIキーを設定してください
4. `.gitignore`により`.env`ファイルは自動的に除外されます

```bash
# 正しい手順
cd client
cp .env.example .env
# エディタで.envを開いて、APIキーを設定
```

## 📁 ドキュメント

- **[QUICKSTART.md](./QUICKSTART.md)** - 3ステップで始めるガイド
- **[GITHUB_TOKEN_SETUP.md](./GITHUB_TOKEN_SETUP.md)** - GitHub Token設定の詳細
- **[LLM_CLIENT_GUIDE.md](./LLM_CLIENT_GUIDE.md)** - LLMクライアントの完全ガイド

## プロジェクト構造

```
mcp-tutorial-bymicrosoft/
├── src/
│   └── index.ts              # MCPサーバーコード
├── client/                   # クライアント実装
│   ├── src/
│   │   ├── index.ts          # 基本テストクライアント
│   │   ├── interactive.ts    # インタラクティブCLI
│   │   └── llm-client.ts     # 🌟 LLM統合クライアント
│   ├── .env.example          # 環境変数テンプレート
│   ├── .env                  # 🔒 APIキー（gitignore済み）
│   └── package.json
├── docs/                     # 詳細ドキュメント
│   ├── README.md
│   ├── mcp-complete-example.md
│   ├── client-patterns.md
│   └── communication-mechanism.md
├── QUICKSTART.md             # クイックスタートガイド
├── GITHUB_TOKEN_SETUP.md     # GitHub Token設定
├── LLM_CLIENT_GUIDE.md       # LLMクライアント完全ガイド
├── .gitignore                # Git除外設定
└── README.md                 # このファイル
```

## 技術スタック

### サーバー
- **TypeScript**: 型安全な開発
- **@modelcontextprotocol/sdk**: MCP の公式 SDK
- **Zod**: スキーマバリデーション
- **stdio トランスポート**: 標準入出力を使用した通信（MCP推奨方式）

### LLM統合クライアント
- **OpenAI SDK**: LLM統合とFunction Calling
- **dotenv**: 環境変数管理
- **GitHub Models** または **OpenAI API**: LLMバックエンド

## 🔌 stdio トランスポートについて

このプロジェクトは、MCP仕様で推奨される**stdioトランスポート**を使用しています。

### stdioトランスポートとは？

標準入力(stdin)と標準出力(stdout)を使用してクライアント・サーバー間で通信する方式です。

**通信の流れ:**
```
クライアント  ←──stdin──→  MCPサーバー
             ←─stdout─→
             ←─stderr─→  (ログのみ)
```

### メリット

- ✅ シンプルで軽量
- ✅ Webサーバー設定が不要
- ✅ セキュアなローカル通信
- ✅ デバッグが容易
- ✅ 2025年のMCP仕様で推奨

詳しくは [stdio トランスポート完全ガイド](./docs/stdio-transport-guide.md) をご覧ください。

### 📚 HTTPトランスポートについて

MCPでは、HTTP環境用に以下のトランスポートが利用可能です：

#### ✅ Streamable HTTP（推奨）
MCP SDK v1.20.1+で提供される現代的なHTTPストリーミングトランスポート。

**主な機能:**
- セッション管理
- 自動再接続・レジューム
- OAuth認証
- DNS Rebinding保護
- 本番環境に最適

詳細: [Streamable HTTP完全ガイド](./docs/streamable-http-guide.md)

#### ⚠️ SSE（レガシー・非推奨）
従来のServer-Sent Eventsベースのトランスポート。

このプロジェクトには、**学習目的**でSSEの参考実装が含まれています：
- `src-http/` - SSEサーバー側の参考実装
- `client/src-http/` - SSEクライアント側の参考実装

**これらは概念理解のためのコードです。新規プロジェクトでは使用しないでください。**

詳細は以下を参照：
- [Streamable HTTP完全ガイド](./docs/streamable-http-guide.md)
- [HTTPストリーミング（SSE）ガイド](./docs/http-streaming-guide.md)
- [トランスポート比較](./docs/transport-comparison.md)

**推奨トランスポート:**
- ローカル実行: **stdio**
- クラウド/Web環境: **Streamable HTTP**

## エラーハンドリング

- ゼロ除算は適切にエラーを返します
- 不正なパラメータは Zod によって検証されます
- 未知のツール名に対してもエラーを返します

## 📚 詳細ドキュメント

より深い理解のために、[docs/](./docs/) ディレクトリに詳細ドキュメントを用意しています：

- **[完全な実装例](./docs/mcp-complete-example.md)** - Tools、Resources、Prompts すべてを含む実装
- **[クライアント実装パターン](./docs/client-patterns.md)** - 4つのクライアントパターンと選択基準
- **[通信メカニズム](./docs/communication-mechanism.md)** - プロトコルレベルの通信詳細

詳しくは [docs/README.md](./docs/README.md) をご覧ください。

## 参考資料

- [MCP for Beginners](https://github.com/microsoft/mcp-for-beginners)
- [Model Context Protocol Documentation](https://modelcontextprotocol.io/)
- [MCP TypeScript SDK](https://github.com/modelcontextprotocol/typescript-sdk)
