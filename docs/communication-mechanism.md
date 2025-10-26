# MCPクライアント⇔サーバー通信の仕組み

## レイヤー構造

```
┌─────────────────────────────────────────────────────────────┐
│                 アプリケーション層                            │
│  クライアント: ユーザー入力処理、結果表示                      │
│  サーバー: ビジネスロジック（計算、検索、DB操作など）          │
└────────────────────┬────────────────────────────────────────┘
                     │
┌────────────────────▼────────────────────────────────────────┐
│                    MCP層                                     │
│  クライアント: request()メソッドでメッセージ送信              │
│  サーバー: tool(), resource(), prompt()でハンドラー登録       │
└────────────────────┬────────────────────────────────────────┘
                     │
┌────────────────────▼────────────────────────────────────────┐
│                JSON-RPC 2.0層                                │
│  メッセージのシリアライズ/デシリアライズ                      │
│  ID管理、エラーハンドリング                                  │
└────────────────────┬────────────────────────────────────────┘
                     │
┌────────────────────▼────────────────────────────────────────┐
│                トランスポート層                               │
│  Stdio: stdin/stdout でバイト列送受信                        │
│  SSE: Server-Sent Events over HTTP                          │
│  HTTP: HTTP POST リクエスト/レスポンス                       │
└─────────────────────────────────────────────────────────────┘
```

## OSI参照モデルとの対応関係

MCPの各層がOSI参照モデルのどの階層に対応するかを示します：

```
OSI参照モデル (7層)               MCP層の対応
═══════════════════════════════════════════════════════════

┌─────────────────────────┐
│ 7. アプリケーション層    │     ┌─ アプリケーション層
│    (Application)        │ ←──┤   (ビジネスロジック)
│                         │     │
│                         │     ├─ MCP層
│                         │     │  (MCPプロトコル規約)
│                         │     │
└─────────────────────────┘     └─ JSON-RPC 2.0層
┌─────────────────────────┐        (メッセージ形式)
│ 6. プレゼンテーション層  │
│    (Presentation)       │     ※HTTP/Stdio自体は
└─────────────────────────┘     　アプリケーション層
┌─────────────────────────┐     　プロトコル
│ 5. セッション層          │
│    (Session)            │
└─────────────────────────┘
┌─────────────────────────┐
│ 4. トランスポート層      │     実際のTCP/UDP層
│    (Transport)          │ ←── (HTTPの場合はTCP上)
└─────────────────────────┘
┌─────────────────────────┐
│ 3. ネットワーク層        │     実際のIP層
│    (Network)            │ ←── (ネットワーク通信)
└─────────────────────────┘
┌─────────────────────────┐
│ 2. データリンク層        │     実際の物理接続
│    (Data Link)          │ ←── (Ethernet等)
└─────────────────────────┘
┌─────────────────────────┐
│ 1. 物理層                │     実際のハードウェア
│    (Physical)           │ ←── (ケーブル、NIC等)
└─────────────────────────┘
```

### 重要なポイント

**1. MCPは全体的にOSI第7層（アプリケーション層）**

MCPの「アプリケーション層」「MCP層」「JSON-RPC層」「トランスポート層」は、
すべてOSI参照モデルの**第7層（アプリケーション層）内の階層構造**です。

**2. 「トランスポート層」という名前の誤解**

MCPの「トランスポート層」は、OSIの第4層トランスポート層（TCP/UDP）ではありません。
- **Stdio**: プロセス間通信（IPC）のアプリケーション層プロトコル
- **HTTP**: アプリケーション層プロトコル（その下でTCP使用）
- **SSE**: HTTPベースのアプリケーション層プロトコル

**3. JSON-RPC 2.0層の役割**

JSON-RPC 2.0は**アプリケーション層プロトコル**であり、OSI的には：
- **プレゼンテーション層的側面**: JSONシリアライズ（データ表現形式）
- **アプリケーション層的側面**: RPCプロトコル（通信規約）

実際にはアプリケーション層プロトコルとして分類されます。

**4. 実際のネットワークスタック**

```
【HTTPトランスポートの場合の実際のスタック】

MCP Application Logic        ← OSI Layer 7 (アプリケーション層)
    ↓
MCP Protocol                  ← OSI Layer 7 (アプリケーション層)
    ↓
JSON-RPC 2.0                  ← OSI Layer 7 (アプリケーション層)
    ↓
HTTP/HTTPS                    ← OSI Layer 7 (アプリケーション層)
    ↓
TCP                           ← OSI Layer 4 (トランスポート層)
    ↓
IP                            ← OSI Layer 3 (ネットワーク層)
    ↓
Ethernet                      ← OSI Layer 2 (データリンク層)
    ↓
Physical Network              ← OSI Layer 1 (物理層)
```

```
【Stdioトランスポートの場合】

MCP Application Logic         ← OSI Layer 7 (アプリケーション層)
    ↓
MCP Protocol                  ← OSI Layer 7 (アプリケーション層)
    ↓
JSON-RPC 2.0                  ← OSI Layer 7 (アプリケーション層)
    ↓
Stdio (stdin/stdout)          ← OSI Layer 7 (プロセス間通信)
    ↓
OS Kernel IPC                 ← OS内部のカーネル通信
    ↓
(ネットワーク層なし)          ← ローカルプロセス通信のみ
```

### まとめ

| MCP層 | OSI層 | 役割 |
|-------|-------|------|
| アプリケーション層 | 第7層 | ビジネスロジック・ユーザー入力処理 |
| MCP層 | 第7層 | MCPプロトコル規約・tools/resources/prompts |
| JSON-RPC 2.0層 | 第7層 | メッセージ形式・RPC通信規約 |
| トランスポート層 | 第7層 | HTTP/Stdio/SSE（アプリケーション層プロトコル） |
| （実際のTCP/UDP） | 第4層 | 信頼性のあるデータ転送（HTTPの場合のみ） |
| （実際のIP） | 第3層 | ルーティング（ネットワーク通信の場合のみ） |

**結論**: MCPの全層はOSI参照モデルの**第7層（アプリケーション層）**に属し、
その中で論理的な階層構造を持っています。MCPの「トランスポート層」という名前は、
OSIモデルの第4層トランスポート層とは異なる概念です。

---

## ステップバイステップ通信フロー

### フェーズ1: サーバー起動と初期化

```
TIME   CLIENT                        SERVER
─────  ──────                        ──────
t0     ┌─────────────────┐
       │クライアント起動  │
       └────────┬────────┘
                │
t1              │ StdioClientTransport({
                │   command: "node",
                │   args: ["server.js"]
                │ })
                │
                ▼
       ┌────────────────────────────┐
       │子プロセス起動               │
       │ $ node server.js           │
       └────────┬───────────────────┘
                │                          ┌──────────────────┐
                │                          │サーバー起動       │
                │                          │await server.     │
                │                          │  connect(        │
                │                          │    transport     │
                │                          │  )               │
                │                          └────────┬─────────┘
                │                                   │
t2              │ stdin/stdout パイプ確立 ◄────────┤
                │                                   │
                │                                   ▼
                │                          ┌──────────────────┐
                │                          │待機状態           │
                │                          │process.stdin.    │
                │                          │  on('data')      │
                │                          └──────────────────┘
```

**実際のコード**

クライアント側：
```typescript
// 1. トランスポート作成
const transport = new StdioClientTransport({
  command: "node",
  args: ["../build/index.js"]
});

// 2. クライアント作成
const client = new Client(
  { name: "calculator-client", version: "1.0.0" },
  { capabilities: {} }
);

// 3. 接続（プロセス起動）
await client.connect(transport);
// ← この時点でサーバープロセスが起動
```

サーバー側：
```typescript
// 1. サーバー作成
const server = new McpServer({
  name: "Calculator MCP Server",
  version: "1.0.0"
});

// 2. ツール登録
server.tool("add", schema, handler);

// 3. トランスポート接続
const transport = new StdioServerTransport();
await server.connect(transport);
// ← この時点で stdin からの入力を待機
```

---

### フェーズ2: プロトコル初期化（Initialization）

```
CLIENT                                SERVER
  │                                     │
  │ ①initialize リクエスト              │
  ├────────────────────────────────────►│
  │ {                                   │
  │   jsonrpc: "2.0",                   │
  │   id: 1,                            │
  │   method: "initialize",             │
  │   params: {                         │
  │     protocolVersion: "2024-11-05",  │
  │     capabilities: {},               │
  │     clientInfo: {                   │
  │       name: "calculator-client",    │
  │       version: "1.0.0"              │
  │     }                               │
  │   }                                 │
  │ }                                   │
  │                                     │
  │                                     │ ②サーバー情報を返却
  │◄────────────────────────────────────┤
  │ {                                   │
  │   jsonrpc: "2.0",                   │
  │   id: 1,                            │
  │   result: {                         │
  │     protocolVersion: "2024-11-05",  │
  │     capabilities: {                 │
  │       tools: {},                    │
  │       resources: {},                │
  │       prompts: {}                   │
  │     },                              │
  │     serverInfo: {                   │
  │       name: "Calculator Server",    │
  │       version: "1.0.0"              │
  │     }                               │
  │   }                                 │
  │ }                                   │
  │                                     │
  │ ③initialized 通知                   │
  ├────────────────────────────────────►│
  │ {                                   │
  │   jsonrpc: "2.0",                   │
  │   method: "notifications/          │
  │            initialized"             │
  │ }                                   │
  │                                     │
```

---

### フェーズ3: ツール一覧の取得（List Tools）

```
CLIENT                                SERVER
  │                                     │
  │ ①tools/list リクエスト              │
  ├────────────────────────────────────►│
  │ {                                   │
  │   jsonrpc: "2.0",                   │
  │   id: 2,                            │
  │   method: "tools/list",             │
  │   params: {}                        │
  │ }                                   │
  │                                     │
  │                                     │ ②登録されたツールリストを生成
  │                                     │   server.tool() で登録した
  │                                     │   ツールの情報を集約
  │                                     │
  │◄────────────────────────────────────┤
  │ {                                   │
  │   jsonrpc: "2.0",                   │
  │   id: 2,                            │
  │   result: {                         │
  │     tools: [                        │
  │       {                             │
  │         name: "add",                │
  │         description: "",            │
  │         inputSchema: {              │
  │           type: "object",           │
  │           properties: {             │
  │             a: {type: "number"},    │
  │             b: {type: "number"}     │
  │           },                        │
  │           required: ["a", "b"]      │
  │         }                           │
  │       },                            │
  │       {                             │
  │         name: "subtract",           │
  │         ...                         │
  │       },                            │
  │       ...                           │
  │     ]                               │
  │   }                                 │
  │ }                                   │
  │                                     │
```

**実際のコード**

クライアント側：
```typescript
const toolsResponse = await client.request(
  { method: "tools/list" },
  ListToolsResultSchema
);

console.log(`Found ${toolsResponse.tools.length} tools`);
toolsResponse.tools.forEach((tool: Tool) => {
  console.log(`- ${tool.name}: ${tool.description}`);
});
```

サーバー側（内部処理）：
```typescript
// server.tool() で登録されたすべてのツールを
// 自動的に収集してリストとして返却
// 開発者は特別なコードを書く必要なし
```

---

### フェーズ4: ツール実行（Call Tool）

```
CLIENT                                SERVER
  │                                     │
  │ ①tools/call リクエスト              │
  ├────────────────────────────────────►│
  │ {                                   │
  │   jsonrpc: "2.0",                   │
  │   id: 3,                            │
  │   method: "tools/call",             │
  │   params: {                         │
  │     name: "add",                    │
  │     arguments: {                    │
  │       a: 10,                        │
  │       b: 5                          │
  │     }                               │
  │   }                                 │
  │ }                                   │
  │                                     │
  │                                     │ ②入力バリデーション（Zod）
  │                                     │   schema: {
  │                                     │     a: z.number(),
  │                                     │     b: z.number()
  │                                     │   }
  │                                     │   ✓ a: 10 (number)
  │                                     │   ✓ b: 5 (number)
  │                                     │
  │                                     │ ③ハンドラー実行
  │                                     │   async ({ a, b }) => {
  │                                     │     const result = a + b;
  │                                     │     return {
  │                                     │       content: [{
  │                                     │         type: "text",
  │                                     │         text: `${a}+${b}=${result}`
  │                                     │       }]
  │                                     │     };
  │                                     │   }
  │                                     │
  │                                     │   計算: 10 + 5 = 15
  │                                     │
  │◄────────────────────────────────────┤ ④結果を返却
  │ {                                   │
  │   jsonrpc: "2.0",                   │
  │   id: 3,                            │
  │   result: {                         │
  │     content: [                      │
  │       {                             │
  │         type: "text",               │
  │         text: "10 + 5 = 15"         │
  │       }                             │
  │     ]                               │
  │   }                                 │
  │ }                                   │
  │                                     │
```

**実際のコード**

クライアント側：
```typescript
const result = await client.request(
  {
    method: "tools/call",
    params: {
      name: "add",
      arguments: { a: 10, b: 5 }
    }
  },
  CallToolResultSchema
);

console.log(result.content[0].text); // "10 + 5 = 15"
```

サーバー側：
```typescript
server.tool(
  "add",
  { a: z.number(), b: z.number() },
  async ({ a, b }) => ({
    content: [{
      type: "text",
      text: `${a} + ${b} = ${a + b}`
    }]
  })
);
```

---

### フェーズ5: エラーハンドリング

```
CLIENT                                SERVER
  │                                     │
  │ ①不正なリクエスト                   │
  ├────────────────────────────────────►│
  │ {                                   │
  │   method: "tools/call",             │
  │   params: {                         │
  │     name: "add",                    │
  │     arguments: {                    │
  │       a: "abc",  // 文字列！        │
  │       b: 5                          │
  │     }                               │
  │   }                                 │
  │ }                                   │
  │                                     │
  │                                     │ ②Zodバリデーションエラー
  │                                     │   Expected: number
  │                                     │   Received: string
  │                                     │
  │◄────────────────────────────────────┤ ③エラーレスポンス
  │ {                                   │
  │   jsonrpc: "2.0",                   │
  │   id: 4,                            │
  │   error: {                          │
  │     code: -32602,                   │
  │     message: "Invalid params",      │
  │     data: {                         │
  │       zodError: {                   │
  │         issues: [{                  │
  │           path: ["a"],              │
  │           message: "Expected        │
  │                     number,         │
  │                     received string"│
  │         }]                          │
  │       }                             │
  │     }                               │
  │   }                                 │
  │ }                                   │
  │                                     │
```

---

## バイナリレベルの通信

### Stdio Transport の実際

```
┌─────────────────────────────────────────────────────────┐
│                    Process 1: Client                     │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  const message = {                                       │
│    jsonrpc: "2.0",                                       │
│    id: 3,                                                │
│    method: "tools/call",                                 │
│    params: { name: "add", arguments: {a: 10, b: 5} }    │
│  };                                                      │
│                                                          │
│  // JSON文字列に変換                                     │
│  const json = JSON.stringify(message);                   │
│  // → '{"jsonrpc":"2.0","id":3,...}'                    │
│                                                          │
│  // 改行を追加してstdinに書き込み                        │
│  serverProcess.stdin.write(json + '\n');                 │
│                                                          │
└──────────────────┬──────────────────────────────────────┘
                   │
                   │ Pipe (stdin/stdout)
                   │
┌──────────────────▼──────────────────────────────────────┐
│                    Process 2: Server                     │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  // stdinからデータを受信                                │
│  process.stdin.on('data', (buffer) => {                  │
│    const json = buffer.toString();                       │
│    // → '{"jsonrpc":"2.0","id":3,...}\n'                │
│                                                          │
│    // JSONをパース                                       │
│    const message = JSON.parse(json);                     │
│                                                          │
│    // メッセージを処理                                   │
│    const result = handleMessage(message);                │
│                                                          │
│    // レスポンスをJSON化                                 │
│    const response = JSON.stringify(result);              │
│                                                          │
│    // stdoutに書き込み                                   │
│    process.stdout.write(response + '\n');                │
│  });                                                     │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

---

## まとめ：通信プロトコルの全体像

```
┌─────────────────────────────────────────────────────────┐
│                   通信の5つの段階                         │
└─────────────────────────────────────────────────────────┘

1. 🚀 接続確立
   - クライアントがサーバープロセスを起動
   - stdin/stdout パイプを確立

2. 🤝 初期化
   - プロトコルバージョン確認
   - 機能（capabilities）の交換

3. 📋 機能発見
   - tools/list: 利用可能なツール一覧
   - resources/list: 利用可能なリソース一覧
   - prompts/list: 利用可能なプロンプト一覧

4. ⚡ 機能実行
   - tools/call: ツール実行
   - resources/read: リソース読み取り
   - prompts/get: プロンプト取得

5. 👋 切断
   - クライアントが接続を閉じる
   - サーバープロセスが終了
```

---

## 重要な特徴

### 1. **リクエスト/レスポンス型通信**
- すべての操作はリクエスト→レスポンスのペア
- ID で対応関係を管理

### 2. **型安全性**
- Zod スキーマによる実行時バリデーション
- TypeScript による静的型チェック

### 3. **プロセス分離**
- クライアントとサーバーは別プロセス
- クラッシュしても相互に影響しない

### 4. **拡張性**
- 新しいツールは server.tool() で簡単に追加
- クライアントコードの変更不要

### 5. **標準化**
- JSON-RPC 2.0 に準拠
- 言語に依存しない通信プロトコル
