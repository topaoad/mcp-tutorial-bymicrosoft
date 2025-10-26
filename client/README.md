# MCP Calculator Client

Calculator MCP Server に接続してツールを呼び出すシンプルなクライアントアプリケーションです。

## 概要

このクライアントは以下の機能を提供します：

- Calculator MCP Server への接続
- 利用可能なツールの一覧表示
- 各計算ツールのテスト実行
- エラーハンドリングのデモ

## セットアップ

### 1. 依存関係のインストール

```bash
npm install
```

### 2. ビルド

```bash
npm run build
```

### 3. 実行

**重要**: クライアントを実行する前に、親ディレクトリの Calculator Server がビルドされている必要があります。

```bash
# 親ディレクトリでサーバーをビルド（まだの場合）
cd ..
npm run build

# クライアントディレクトリに戻って実行
cd client
```

#### 方法1: 自動テストモード

すべての計算機能を自動的にテストします：

```bash
npm start
```

#### 方法2: インタラクティブモード（推奨）

対話的に計算を実行できます：

```bash
npm run interactive
```

使い方：
1. 計算の種類を選択（add/subtract/multiply/divide/power）
2. 数値を入力
3. 結果が表示されます
4. 'quit' で終了

## 実装された機能

### MCP クライアントの基本

1. **トランスポート設定**
   - `StdioClientTransport` を使用してサーバープロセスを起動
   - コマンドとパラメータでサーバーを指定

2. **サーバー接続**
   - MCP プロトコルでサーバーと通信
   - 接続の確立と終了

3. **ツールの検出**
   - `tools/list` リクエストで利用可能なツールを取得
   - ツール名と説明を表示

4. **ツールの呼び出し**
   - `tools/call` リクエストでツールを実行
   - パラメータを渡して結果を取得

## テスト内容

クライアントは以下の計算をテストします：

1. **足し算**: `10 + 5 = 15`
2. **引き算**: `20 - 8 = 12`
3. **掛け算**: `7 × 6 = 42`
4. **割り算**: `100 ÷ 4 = 25`
5. **べき乗**: `2^8 = 256`
6. **エラーハンドリング**: ゼロ除算のエラー処理

## コード構造

```typescript
// トランスポートの作成
const transport = new StdioClientTransport({
  command: "node",
  args: ["../build/index.js"],
});

// クライアントの作成
const client = new Client({
  name: "calculator-client",
  version: "1.0.0",
}, {
  capabilities: {},
});

// 接続
await client.connect(transport);

// ツール一覧の取得
const tools = await client.request(
  { method: "tools/list" },
  ListToolsResultSchema
);

// ツールの呼び出し
const result = await client.request(
  {
    method: "tools/call",
    params: {
      name: "add",
      arguments: { a: 10, b: 5 },
    },
  },
  CallToolResultSchema
);
```

## 出力例

```
🚀 Starting MCP Calculator Client...

📡 Connecting to Calculator MCP Server...
✅ Connected successfully!

🔧 Listing available tools...
Found 5 tools:

1. add
   Description: No description
2. subtract
   Description: No description
3. multiply
   Description: No description
4. divide
   Description: No description
5. power
   Description: No description

🧮 Testing calculator operations...

Test 1: Addition (10 + 5)
Result: 10 + 5 = 15

Test 2: Subtraction (20 - 8)
Result: 20 - 8 = 12

...

✨ All tests completed successfully!

👋 Client disconnected. Goodbye!
```

## トラブルシューティング

### サーバーが見つからない

```
Error: spawn node ENOENT
```

**解決方法**: 親ディレクトリの Calculator Server が正しくビルドされているか確認してください。

```bash
cd ..
npm run build
```

### 接続エラー

**解決方法**: サーバーのパスが正しいか確認してください。`src/index.ts` の `args` パラメータを確認。

## 次のステップ

- カスタムツールの追加
- インタラクティブなREPLの実装
- 複数サーバーへの接続
- LLMとの統合

## 参考資料

- [MCP for Beginners](https://github.com/microsoft/mcp-for-beginners)
- [Model Context Protocol Documentation](https://modelcontextprotocol.io/)
- [MCP TypeScript SDK](https://github.com/modelcontextprotocol/typescript-sdk)
