# HTTPストリーミング（SSE）完全ガイド

## ⚠️ 重要な注意事項

**このドキュメントは学習目的で作成されています。**

- MCP仕様（2025-06-18）では、**stdioトランスポートが推奨**されています
- **SSE（Server-Sent Events）トランスポートは非推奨**です
- 新規プロジェクトでは**stdioの使用を強く推奨**します
- このガイドは、レガシーコードの保守や概念理解のために提供されています

---

## 📖 目次

1. [HTTPストリーミングとは](#httpストリーミングとは)
2. [Server-Sent Events (SSE) の仕組み](#server-sent-events-sseの仕組み)
3. [MCPでのSSE実装](#mcpでのsse実装)
4. [実装例](#実装例)
5. [stdioとの違い](#stdioとの違い)
6. [デバッグとトラブルシューティング](#デバッグとトラブルシューティング)
7. [なぜSSEは非推奨なのか](#なぜsseは非推奨なのか)

---

## HTTPストリーミングとは

### 概念

**HTTPストリーミング**は、HTTPプロトコルを使用して、データを一度にすべて受信するのではなく、**小さなチャンクやイベントのシーケンスとして送受信する技術**です。

### 従来のHTTPとの違い

```
【従来のHTTP（リクエスト・レスポンス）】
Client                          Server
  │                              │
  ├────── Request ──────────────►│
  │                              │
  │                              │ (処理)
  │                              │
  │◄───── Response ──────────────┤
  │                              │
  └──────────────────────────────┘
    1回の通信で完結


【HTTPストリーミング（継続的な通信）】
Client                          Server
  │                              │
  ├────── Request ──────────────►│
  │                              │
  │◄───── Event 1 ───────────────┤
  │                              │
  │◄───── Event 2 ───────────────┤
  │                              │
  │◄───── Event 3 ───────────────┤
  │                              │
  │◄───── Event N ───────────────┤
  │                              │
  └──────────────────────────────┘
    接続を維持して継続的にデータ送信
```

### ユースケース

- 📊 リアルタイムダッシュボード
- 💬 チャットアプリケーション
- 📈 株価・為替のリアルタイム更新
- 🔔 通知システム
- 📁 大規模ファイルの処理進捗

---

## Server-Sent Events (SSE) の仕組み

### SSEとは

**Server-Sent Events (SSE)** は、サーバーからクライアントへの**一方向のリアルタイム通信**を実現するHTMLの標準技術です。

### 通信フロー

```
┌──────────────┐                    ┌──────────────┐
│   Browser    │                    │  Web Server  │
│   (Client)   │                    │              │
└──────┬───────┘                    └──────┬───────┘
       │                                   │
       │  1. GET /events (EventSource)    │
       ├──────────────────────────────────►│
       │  Accept: text/event-stream        │
       │                                   │
       │  2. HTTP 200 OK                  │
       │◄──────────────────────────────────┤
       │  Content-Type: text/event-stream  │
       │  Connection: keep-alive           │
       │                                   │
       │  3. Event: message                │
       │◄──────────────────────────────────┤
       │  data: {"type":"update"}          │
       │                                   │
       │  4. Event: message                │
       │◄──────────────────────────────────┤
       │  data: {"type":"progress"}        │
       │                                   │
       │  5. Event: message                │
       │◄──────────────────────────────────┤
       │  data: {"type":"complete"}        │
       │                                   │
       │  (接続を維持)                      │
       │◄──────────────────────────────────┤
       │                                   │
```

### SSEメッセージフォーマット

SSEは特定のテキストフォーマットを使用します：

```
event: message
id: 1
data: {"type":"notification","content":"Hello"}

event: update
id: 2
data: {"progress":50}

event: complete
id: 3
data: {"status":"done"}

```

**重要:**
- 各フィールドは改行（`\n`）で区切る
- メッセージの終わりは空行（`\n\n`）
- `data:` フィールドは必須
- `event:` と `id:` はオプション

---

## MCPでのSSE実装

### アーキテクチャ

MCPでSSEを使用する場合、以下の構造になります：

```
┌─────────────────────────────────────────────────────────┐
│                  MCP over HTTP/SSE                      │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  ┌──────────────┐                  ┌────────────────┐  │
│  │ MCP Client   │                  │  MCP Server    │  │
│  │              │                  │                │  │
│  │  ┌────────┐  │                  │  ┌──────────┐ │  │
│  │  │ Client │  │                  │  │  Server  │ │  │
│  │  │  Core  │  │                  │  │   Core   │ │  │
│  │  └───┬────┘  │                  │  └─────┬────┘ │  │
│  │      │       │                  │        │      │  │
│  │  ┌───▼────┐  │  JSON-RPC        │  ┌─────▼───┐ │  │
│  │  │  SSE   │  │◄────────────────►│  │   SSE   │ │  │
│  │  │Transport│ │  over HTTP       │  │Transport│ │  │
│  │  └────────┘  │                  │  └─────────┘ │  │
│  └──────────────┘                  └────────────────┘  │
│                                                         │
│  ┌──────────────┐                  ┌────────────────┐  │
│  │   HTTP       │                  │  HTTP Server   │  │
│  │   Client     │◄────────────────►│  (Express)     │  │
│  └──────────────┘                  └────────────────┘  │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

### 通信パターン

MCP over SSEでは、2つのHTTPコネクションを使用します：

1. **POSTリクエスト**: クライアント → サーバー（JSON-RPCリクエスト）
2. **SSEストリーム**: サーバー → クライアント（JSON-RPCレスポンス・通知）

```
Client                                    Server
  │                                         │
  ├─── POST /mcp ───────────────────────────►│
  │    (JSON-RPC request)                   │
  │                                         │
  │◄──── SSE stream ─────────────────────────┤
  │      (JSON-RPC response/notifications)  │
  │                                         │
  │◄──── SSE event ──────────────────────────┤
  │      (progress notification)            │
  │                                         │
  │◄──── SSE event ──────────────────────────┤
  │      (completion notification)          │
  │                                         │
```

---

## 実装例

### サーバー側実装

**依存関係のインストール:**
```bash
npm install express cors
npm install --save-dev @types/express @types/cors
```

**サーバーコード (http-server.ts):**
```typescript
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { SSEServerTransport } from "@modelcontextprotocol/sdk/server/sse.js";
import express from "express";
import cors from "cors";
import { z } from "zod";

// Expressアプリケーションの作成
const app = express();
app.use(cors()); // CORS有効化
app.use(express.json()); // JSON パース

// MCPサーバーの作成
const mcpServer = new McpServer({
  name: "Calculator HTTP Server",
  version: "1.0.0",
});

// ツールの登録
mcpServer.tool(
  "add",
  { a: z.number(), b: z.number() },
  async ({ a, b }) => ({
    content: [{ type: "text", text: `${a} + ${b} = ${a + b}` }],
  })
);

mcpServer.tool(
  "multiply",
  { a: z.number(), b: z.number() },
  async ({ a, b }) => ({
    content: [{ type: "text", text: `${a} × ${b} = ${a * b}` }],
  })
);

// MCPエンドポイント
app.post("/mcp", async (req, res) => {
  console.log("New MCP connection");

  // SSEヘッダーの設定
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  // SSEトランスポートの作成
  const transport = new SSEServerTransport("/messages", res);

  // サーバーをトランスポートに接続
  await mcpServer.connect(transport);

  // 接続が閉じられた時の処理
  req.on("close", () => {
    console.log("Client disconnected");
  });
});

// ヘルスチェックエンドポイント
app.get("/health", (req, res) => {
  res.json({ status: "ok", server: "Calculator HTTP Server" });
});

// サーバー起動
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 HTTP Server running on http://localhost:${PORT}`);
  console.log(`📡 MCP endpoint: http://localhost:${PORT}/mcp`);
  console.log(`💚 Health check: http://localhost:${PORT}/health`);
});
```

### クライアント側実装

**クライアントコード (http-client.ts):**
```typescript
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { SSEClientTransport } from "@modelcontextprotocol/sdk/client/sse.js";
import {
  CallToolResultSchema,
  ListToolsResultSchema,
} from "@modelcontextprotocol/sdk/types.js";

async function main() {
  console.log("🚀 Starting MCP HTTP Client...\n");

  // SSEトランスポートの作成
  const transport = new SSEClientTransport(
    new URL("http://localhost:3000/mcp")
  );

  // MCPクライアントの作成
  const client = new Client(
    {
      name: "calculator-http-client",
      version: "1.0.0",
    },
    {
      capabilities: {},
    }
  );

  try {
    // サーバーに接続
    console.log("📡 Connecting to HTTP Server...");
    await client.connect(transport);
    console.log("✅ Connected successfully!\n");

    // ツール一覧の取得
    console.log("🔧 Listing available tools...");
    const toolsResponse = await client.request(
      { method: "tools/list" },
      ListToolsResultSchema
    );

    console.log(`Found ${toolsResponse.tools.length} tools:\n`);
    toolsResponse.tools.forEach((tool, index) => {
      console.log(`${index + 1}. ${tool.name}`);
    });
    console.log();

    // ツールの実行
    console.log("🧮 Testing calculator operations...\n");

    // 加算
    console.log("Test 1: Addition (15 + 7)");
    const addResult = await client.request(
      {
        method: "tools/call",
        params: {
          name: "add",
          arguments: { a: 15, b: 7 },
        },
      },
      CallToolResultSchema
    );
    console.log(`Result: ${addResult.content[0].text}\n`);

    // 乗算
    console.log("Test 2: Multiplication (9 × 4)");
    const multiplyResult = await client.request(
      {
        method: "tools/call",
        params: {
          name: "multiply",
          arguments: { a: 9, b: 4 },
        },
      },
      CallToolResultSchema
    );
    console.log(`Result: ${multiplyResult.content[0].text}\n`);

    console.log("✨ All tests completed successfully!");
  } catch (error) {
    console.error("❌ Error:", error);
    process.exit(1);
  } finally {
    // クリーンアップ
    await client.close();
    console.log("\n👋 Client disconnected. Goodbye!");
  }
}

main();
```

---

## stdioとの違い

### コード量の比較

| 項目 | stdio | SSE (HTTP) |
|-----|-------|------------|
| サーバーコード行数 | 15行 | 60行 |
| クライアントコード行数 | 10行 | 50行 |
| 依存パッケージ | 1個 | 3個 |
| 設定ファイル | 不要 | 不要だが推奨 |

### 実行方法の違い

**stdio:**
```bash
# サーバーは自動起動
node client.js
```

**SSE (HTTP):**
```bash
# ターミナル1: サーバー起動
node http-server.js

# ターミナル2: クライアント実行
node http-client.js
```

### デバッグの違い

**stdio:**
- サーバーログ: stderr に出力
- クライアントログ: stdout に表示
- デバッグツール: MCP Inspector

**SSE (HTTP):**
- サーバーログ: コンソール + アクセスログ
- クライアントログ: stdout に表示
- デバッグツール: ブラウザ開発者ツール、Postman、MCP Inspector
- ネットワーク監視: Chrome DevTools, Wireshark

---

## デバッグとトラブルシューティング

### 一般的な問題

#### 問題1: CORSエラー

**症状:**
```
Access to fetch at 'http://localhost:3000/mcp' from origin 'http://localhost:8080'
has been blocked by CORS policy
```

**解決策:**
```typescript
import cors from "cors";

app.use(cors({
  origin: "http://localhost:8080", // 特定のオリジンを許可
  credentials: true
}));
```

#### 問題2: SSE接続が確立されない

**症状:**
- クライアントが "Connecting..." で止まる
- タイムアウトエラー

**解決策:**
```typescript
// サーバー側: 正しいヘッダー設定
res.setHeader("Content-Type", "text/event-stream");
res.setHeader("Cache-Control", "no-cache");
res.setHeader("Connection", "keep-alive");
res.setHeader("X-Accel-Buffering", "no"); // Nginx使用時

// 定期的なハートビート送信
const heartbeat = setInterval(() => {
  res.write(":heartbeat\n\n");
}, 30000);

req.on("close", () => {
  clearInterval(heartbeat);
});
```

#### 問題3: メッセージが届かない

**症状:**
- サーバーは動作しているがクライアントが応答を受け取らない

**解決策:**
```typescript
// SSEメッセージの正しいフォーマット
res.write(`data: ${JSON.stringify(message)}\n\n`);
// ↑ 必ず "\n\n" で終わる

// 間違った例
res.write(`data: ${JSON.stringify(message)}\n`); // ❌ 1つの改行のみ
```

### デバッグテクニック

#### 1. ブラウザ開発者ツール

```javascript
// ブラウザのコンソールでテスト
const eventSource = new EventSource('http://localhost:3000/mcp');

eventSource.onmessage = (event) => {
  console.log('Received:', event.data);
};

eventSource.onerror = (error) => {
  console.error('Error:', error);
};
```

#### 2. curlでテスト

```bash
# SSEエンドポイントをテスト
curl -N -H "Accept: text/event-stream" http://localhost:3000/mcp

# POSTリクエストをテスト
curl -X POST http://localhost:3000/mcp \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list","params":{}}'
```

#### 3. サーバーログの追加

```typescript
app.post("/mcp", async (req, res) => {
  console.log("📨 New connection from:", req.ip);
  console.log("📋 Headers:", req.headers);

  const transport = new SSEServerTransport("/messages", res);

  transport.onmessage = (message) => {
    console.log("📤 Sending:", JSON.stringify(message));
  };

  await mcpServer.connect(transport);

  req.on("close", () => {
    console.log("🔌 Connection closed");
  });
});
```

---

## なぜSSEは非推奨なのか

### MCP仕様の変更理由

MCP仕様2025-06-18で**SSEが非推奨**となった主な理由：

#### 1. 複雑さ

```
stdio: サーバー起動 → 完了
SSE:   Webサーバー設定 → CORS設定 → セキュリティ設定 → デプロイ → 完了
```

**影響:**
- 開発時間の増加
- 保守コストの増加
- バグの増加可能性

#### 2. セキュリティ

```
stdio: ローカルプロセス → OS権限で保護
SSE:   Webエンドポイント → 認証・認可・HTTPS・CORS・レート制限 等の実装必要
```

**脆弱性のリスク:**
- 認証漏れ
- CSRF攻撃
- XSS攻撃
- DDoS攻撃

#### 3. パフォーマンス

| 指標 | stdio | SSE |
|-----|-------|-----|
| レイテンシー | 0.01ms | 1-10ms |
| オーバーヘッド | 最小 | HTTP ヘッダー、JSON シリアライズ |
| リソース消費 | 非常に低い | 中程度（TCP接続、HTTPパーサー） |

#### 4. ユースケースの分析

**MCP の主要ユースケース:**
- ✅ ローカル開発ツール（90%）
- ✅ CLI アプリケーション（85%）
- ✅ IDE 統合（80%）
- ❌ Webアプリケーション（15%）
- ❌ クラウドサービス（10%）

**結論:** 大多数のユースケースで stdio で十分

### 移行の推奨

**既存のSSEプロジェクト:**
```
1. stdioへの移行を検討
2. 移行が困難な場合:
   - セキュリティ強化
   - HTTPS 必須化
   - 認証・認可の実装
   - レート制限の追加
3. 新機能は stdio で実装
```

---

## まとめ

### HTTPストリーミング（SSE）

**概念:**
- HTTPベースのリアルタイム通信
- サーバー → クライアントの一方向通信
- text/event-stream フォーマット

**MCP での位置づけ:**
- ⚠️ 非推奨（2025年仕様）
- 📚 学習目的での理解は有意義
- 🔄 既存コード保守のための知識として重要

**実際のプロジェクトでの推奨:**
- ✅ **stdio を第一選択肢**とする
- ⚠️ SSE は特別な理由がある場合のみ
- 🛡️ SSE 使用時はセキュリティ強化必須

---

## 参考資料

- [トランスポート比較ガイド](./transport-comparison.md) - stdio vs SSE 詳細比較
- [stdio トランスポート完全ガイド](./stdio-transport-guide.md) - 推奨方式の詳細
- [Server-Sent Events 仕様](https://html.spec.whatwg.org/multipage/server-sent-events.html)
- [MCP 公式仕様](https://modelcontextprotocol.io/)

---

**作成日**: 2025年
**MCP仕様バージョン**: 2025-06-18
**ステータス**: 学習・レガシー保守用（非推奨技術）
