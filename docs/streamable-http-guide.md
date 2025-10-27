# Streamable HTTP 完全ガイド

## 📖 目次

1. [Streamable HTTPとは](#streamable-httpとは)
2. [SSEとの違い](#sseとの違い)
3. [主要機能](#主要機能)
4. [実装例](#実装例)
5. [使用すべき場面](#使用すべき場面)
6. [セキュリティ機能](#セキュリティ機能)
7. [トラブルシューティング](#トラブルシューティング)

---

## Streamable HTTPとは

### 概要

**Streamable HTTP**は、MCP SDK v1.20.1+で提供される**現代的なHTTPベースのストリーミングトランスポート**です。

SSE（Server-Sent Events）をベースとしながら、以下の高度な機能を追加しています：
- セッション管理
- 自動再接続とレジューム
- OAuth認証
- DNS Rebinding保護
- イベントストア（永続化）

### 位置づけ

MCPトランスポートの中での位置づけ：

```
ローカル実行向け:
  ✅ stdio（最推奨）

クラウド・Web・本番環境向け:
  ✅ Streamable HTTP（推奨）
  ⚠️ SSE（非推奨・レガシー）
```

---

## SSEとの違い

### 機能比較

| 機能 | SSE (レガシー) | Streamable HTTP |
|-----|---------------|----------------|
| **基本ストリーミング** | ✅ | ✅ |
| **セッション管理** | ❌ | ✅ Session ID |
| **再接続** | 限定的 | ✅ resumptionToken |
| **認証** | ❌ | ✅ OAuth 2.0 |
| **ステートフル/レス** | ステートレスのみ | ✅ 両対応 |
| **セキュリティ** | 基本的 | ✅ DNS Rebinding保護 |
| **イベント永続化** | ❌ | ✅ EventStore |
| **MCP推奨度** | ⚠️ 非推奨 | ✅ HTTP環境で推奨 |

### アーキテクチャの違い

#### SSE (レガシー)
```
Client                    Server
  │                        │
  ├─ POST /mcp ──────────►│ (シンプルなSSE)
  │                        │
  │◄─ SSE stream ──────────┤
  │                        │
  (接続切れたら最初から)
```

#### Streamable HTTP
```
Client                    Server
  │                        │
  ├─ POST /mcp ──────────►│ (セッションID生成)
  │  Mcp-Session-Id: xxx   │
  │                        │
  │◄─ SSE stream ──────────┤
  │  resumptionToken: yyy  │
  │                        │
  (接続切れても)
  │                        │
  ├─ GET /mcp ───────────►│ (レジューム)
  │  Last-Event-Id: yyy    │
  │                        │
  │◄─ SSE stream ──────────┤
  │  (続きから再開)         │
```

---

## 主要機能

### 1. セッション管理

Streamable HTTPは、セッションIDを使用して接続を管理します。

**ステートフルモード（推奨）:**
```typescript
// サーバー側
const transport = new StreamableHTTPServerTransport({
  sessionIdGenerator: () => randomUUID(), // セッションID自動生成
  onsessioninitialized: (sessionId) => {
    console.log(`New session: ${sessionId}`);
  },
  onsessionclosed: (sessionId) => {
    console.log(`Session closed: ${sessionId}`);
  }
});
```

**ステートレスモード:**
```typescript
// サーバー側
const transport = new StreamableHTTPServerTransport({
  sessionIdGenerator: undefined, // セッション管理無効
});
```

### 2. 再接続とレジューム

接続が切れても、resumptionTokenを使って続きから再開できます。

**クライアント側:**
```typescript
const transport = new StreamableHTTPClientTransport(
  new URL("http://localhost:3000/mcp"),
  {
    reconnectionOptions: {
      maxRetries: 5,                      // 最大再試行回数
      initialReconnectionDelay: 1000,     // 初回待機時間 (1秒)
      maxReconnectionDelay: 30000,        // 最大待機時間 (30秒)
      reconnectionDelayGrowFactor: 1.5,   // バックオフ係数
    }
  }
);
```

**再接続の流れ:**
```
1. 接続断
2. 1秒待機 → 再接続試行
3. 失敗 → 1.5秒待機 → 再接続試行
4. 失敗 → 2.25秒待機 → 再接続試行
5. ...（maxRetriesまで繰り返し）
```

### 3. OAuth認証

OAuth 2.0を使用した認証をサポート。

**クライアント側:**
```typescript
const authProvider = new MyOAuthProvider({
  clientId: "your-client-id",
  authorizationEndpoint: "https://auth.example.com/authorize",
  tokenEndpoint: "https://auth.example.com/token",
});

const transport = new StreamableHTTPClientTransport(
  new URL("http://localhost:3000/mcp"),
  {
    authProvider: authProvider,
  }
);

// 認証フロー
try {
  await client.connect(transport);
} catch (error) {
  if (error instanceof UnauthorizedError) {
    // ユーザーを認証ページにリダイレクト
    await authProvider.redirectToAuthorization();

    // 認証後、コールバックURLから認証コードを取得
    const authCode = getAuthCodeFromCallback();

    // 認証完了
    await transport.finishAuth(authCode);

    // 再接続
    await client.connect(transport);
  }
}
```

### 4. イベントストア（永続化）

イベントを永続化して、サーバー再起動後もレジューム可能。

**サーバー側:**
```typescript
// カスタムEventStoreの実装
class RedisEventStore implements EventStore {
  async storeEvent(streamId: string, message: JSONRPCMessage): Promise<EventId> {
    const eventId = generateEventId();
    await redis.lpush(`stream:${streamId}`, JSON.stringify({
      eventId,
      message,
      timestamp: Date.now()
    }));
    return eventId;
  }

  async replayEventsAfter(
    lastEventId: EventId,
    { send }: { send: (eventId: EventId, message: JSONRPCMessage) => Promise<void> }
  ): Promise<StreamId> {
    // lastEventId以降のイベントを取得して再送
    const events = await redis.lrange(`stream:${streamId}`, 0, -1);

    let foundLastEvent = false;
    for (const eventData of events) {
      const event = JSON.parse(eventData);
      if (foundLastEvent) {
        await send(event.eventId, event.message);
      }
      if (event.eventId === lastEventId) {
        foundLastEvent = true;
      }
    }

    return streamId;
  }
}

// トランスポート設定
const transport = new StreamableHTTPServerTransport({
  sessionIdGenerator: () => randomUUID(),
  eventStore: new RedisEventStore(), // イベント永続化有効
});
```

### 5. DNS Rebinding保護

DNSリバインディング攻撃から保護。

**サーバー側:**
```typescript
const transport = new StreamableHTTPServerTransport({
  sessionIdGenerator: () => randomUUID(),
  enableDnsRebindingProtection: true,
  allowedHosts: ["localhost:3000", "myapp.example.com"],
  allowedOrigins: ["http://localhost:8080", "https://myapp.example.com"],
});
```

---

## 実装例

### サーバー側実装

```typescript
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import express from "express";
import cors from "cors";
import { randomUUID } from "crypto";
import { z } from "zod";

const app = express();
app.use(cors());
app.use(express.json());

// MCPサーバーの作成
const mcpServer = new McpServer({
  name: "Calculator Streamable HTTP Server",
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

// セッション管理（メモリ内）
const sessions = new Map<string, any>();

// MCPエンドポイント
app.all("/mcp", async (req, res) => {
  // Streamable HTTPトランスポートの作成
  const transport = new StreamableHTTPServerTransport({
    sessionIdGenerator: () => randomUUID(),

    onsessioninitialized: (sessionId) => {
      console.log(`📝 Session initialized: ${sessionId}`);
      sessions.set(sessionId, {
        createdAt: new Date(),
        lastActivity: new Date(),
      });
    },

    onsessionclosed: (sessionId) => {
      console.log(`🔌 Session closed: ${sessionId}`);
      sessions.delete(sessionId);
    },

    enableDnsRebindingProtection: true,
    allowedHosts: ["localhost:3000"],
    allowedOrigins: ["http://localhost:8080"],
  });

  // リクエストハンドリング
  await transport.handleRequest(req, res, req.body);

  // サーバーをトランスポートに接続（初回のみ）
  if (!transport._initialized) {
    await mcpServer.connect(transport);
  }
});

// ヘルスチェック
app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    sessions: sessions.size,
    timestamp: new Date().toISOString(),
  });
});

// サーバー起動
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`🚀 Streamable HTTP Server running on http://localhost:${PORT}`);
  console.log(`📡 MCP endpoint: http://localhost:${PORT}/mcp`);
  console.log(`💚 Health check: http://localhost:${PORT}/health`);
});
```

### クライアント側実装

```typescript
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import {
  CallToolResultSchema,
  ListToolsResultSchema,
} from "@modelcontextprotocol/sdk/types.js";

async function main() {
  console.log("🚀 Starting Streamable HTTP Client...\n");

  // Streamable HTTPトランスポートの作成
  const transport = new StreamableHTTPClientTransport(
    new URL("http://localhost:3000/mcp"),
    {
      // 再接続設定
      reconnectionOptions: {
        maxRetries: 5,
        initialReconnectionDelay: 1000,
        maxReconnectionDelay: 30000,
        reconnectionDelayGrowFactor: 1.5,
      },

      // カスタムヘッダー
      requestInit: {
        headers: {
          "User-Agent": "MCP Calculator Client/1.0",
        },
      },
    }
  );

  // MCPクライアントの作成
  const client = new Client(
    {
      name: "calculator-streamable-http-client",
      version: "1.0.0",
    },
    {
      capabilities: {},
    }
  );

  try {
    // サーバーに接続
    console.log("📡 Connecting to server...");
    await client.connect(transport);
    console.log("✅ Connected successfully!");
    console.log(`   Session ID: ${transport.sessionId}\n`);

    // ツール一覧の取得
    const toolsResponse = await client.request(
      { method: "tools/list" },
      ListToolsResultSchema
    );

    console.log(`🔧 Found ${toolsResponse.tools.length} tools\n`);

    // ツールの実行
    console.log("🧮 Testing calculator...\n");

    const addResult = await client.request(
      {
        method: "tools/call",
        params: {
          name: "add",
          arguments: { a: 25, b: 17 },
        },
      },
      CallToolResultSchema
    );

    console.log(`Result: ${addResult.content[0].text}`);
    console.log("✨ Test completed successfully!");

  } catch (error) {
    console.error("❌ Error:", error);
    process.exit(1);
  } finally {
    // セッション終了
    if (transport.sessionId) {
      console.log("\n🔚 Terminating session...");
      await transport.terminateSession();
    }

    await client.close();
    console.log("👋 Client disconnected. Goodbye!");
  }
}

main();
```

---

## 使用すべき場面

### ✅ Streamable HTTP を選ぶべき場合

```
以下の要件がある場合に推奨:

1. ✅ Webブラウザからのアクセス
2. ✅ クラウド環境でのデプロイ
3. ✅ 複数クライアントの同時接続
4. ✅ セッション管理が必要
5. ✅ 認証・認可が必要
6. ✅ 接続の安定性（再接続・レジューム）
7. ✅ 本番環境での運用
8. ✅ スケーラブルなアーキテクチャ
```

**具体的なユースケース:**
- Webダッシュボード
- マルチテナントSaaS
- クラウドベースのAIアシスタント
- エンタープライズアプリケーション
- モバイルアプリケーション（HTTP API経由）

### ❌ stdio を選ぶべき場合

```
以下の場合は stdio の方が適切:

1. ✅ ローカル実行のみ
2. ✅ CLI ツール
3. ✅ デスクトップアプリケーション
4. ✅ VS Code 拡張機能
5. ✅ 開発・テスト環境
6. ✅ シンプルさを重視
```

### 選択フローチャート

```
質問: 実行環境は?
├─ ローカルのみ → stdio を推奨 ✅
└─ クラウド/Web → 次の質問へ

質問: セッション管理は必要?
├─ はい → Streamable HTTP を推奨 ✅
└─ いいえ → 次の質問へ

質問: 認証は必要?
├─ はい → Streamable HTTP を推奨 ✅
└─ いいえ → 次の質問へ

質問: 本番環境で使用?
├─ はい → Streamable HTTP を推奨 ✅
└─ いいえ → SSE でも可（学習目的）
```

---

## セキュリティ機能

### 1. セッション管理

セッションIDを使用して、不正なアクセスを防止。

```typescript
// 無効なセッションIDでのリクエストは拒否
// HTTP 404 Not Found
```

### 2. DNS Rebinding保護

DNS攻撃から保護。

```typescript
const transport = new StreamableHTTPServerTransport({
  enableDnsRebindingProtection: true,
  allowedHosts: ["myapp.example.com"],
  allowedOrigins: ["https://myapp.example.com"],
});

// 許可されていないホスト/オリジンからのリクエストは拒否
// HTTP 403 Forbidden
```

### 3. HTTPS推奨

本番環境では必ずHTTPSを使用：

```typescript
const transport = new StreamableHTTPClientTransport(
  new URL("https://myapp.example.com/mcp"), // HTTPS!
  // ...
);
```

### 4. OAuth認証

標準的な認証フローをサポート：

```
1. クライアント → 認証エンドポイント
2. ユーザー認証
3. 認証コード → クライアント
4. アクセストークン取得
5. トークンを使用してMCP接続
```

---

## トラブルシューティング

### 問題1: セッションIDエラー

**症状:**
```
HTTP 404 Not Found
Session not found
```

**原因:**
- セッションIDが無効
- セッションが期限切れ
- サーバー再起動でセッション消失

**解決策:**
```typescript
// 新しいセッションで再接続
const transport = new StreamableHTTPClientTransport(url);
await client.connect(transport);
console.log(`New session: ${transport.sessionId}`);
```

### 問題2: 再接続ループ

**症状:**
```
Reconnecting... (attempt 1/5)
Reconnecting... (attempt 2/5)
...
Max retries reached
```

**原因:**
- サーバーがダウン
- ネットワーク問題
- resumptionTokenが無効

**解決策:**
```typescript
// 再接続オプションの調整
reconnectionOptions: {
  maxRetries: 3,          // リトライ回数を減らす
  maxReconnectionDelay: 10000, // 最大待機時間を短く
}

// または完全に新しい接続
await client.close();
const newTransport = new StreamableHTTPClientTransport(url);
await client.connect(newTransport);
```

### 問題3: CORS エラー

**症状:**
```
Access to fetch ... has been blocked by CORS policy
```

**解決策:**
```typescript
// サーバー側でCORS設定
app.use(cors({
  origin: ["http://localhost:8080", "https://myapp.example.com"],
  credentials: true,
  allowedHeaders: ["Content-Type", "Mcp-Session-Id"],
}));
```

### 問題4: DNS Rebinding エラー

**症状:**
```
HTTP 403 Forbidden
DNS rebinding protection: invalid host
```

**解決策:**
```typescript
// サーバー側で正しいホストを許可
const transport = new StreamableHTTPServerTransport({
  enableDnsRebindingProtection: true,
  allowedHosts: [
    "localhost:3000",
    "127.0.0.1:3000",
    "myapp.example.com"
  ],
});
```

---

## まとめ

### Streamable HTTPの位置づけ

```
MCPトランスポートの推奨順序:

1. stdio
   - ローカル実行に最適
   - MCP全体での最推奨

2. Streamable HTTP
   - クラウド/Web環境に最適
   - HTTP環境での推奨トランスポート

3. SSE (非推奨)
   - レガシー互換性のみ
   - 新規プロジェクトでは使用しない
```

### 主要な利点

- ✅ セッション管理
- ✅ 自動再接続・レジューム
- ✅ OAuth認証
- ✅ DNS Rebinding保護
- ✅ イベント永続化
- ✅ ステートフル/ステートレス対応

### ユースケース

**推奨:**
- Webアプリケーション
- クラウドサービス
- エンタープライズシステム
- マルチテナントSaaS

**非推奨:**
- ローカルCLIツール → stdio を使用
- シンプルな開発環境 → stdio を使用

---

## 参考資料

- [トランスポート比較ガイド](./transport-comparison.md)
- [stdio トランスポート完全ガイド](./stdio-transport-guide.md)
- [HTTPストリーミング（SSE）ガイド](./http-streaming-guide.md)
- [MCP 公式仕様](https://modelcontextprotocol.io/)

---

**作成日**: 2025年
**MCP SDK バージョン**: v1.20.1+
**対象**: クラウド・Web環境でのMCP実装
