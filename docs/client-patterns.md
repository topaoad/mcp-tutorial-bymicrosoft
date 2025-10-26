# MCPクライアントの実装パターン

## クライアントの種類と使用目的

```
┌─────────────────────────────────────────────────────────────┐
│                    クライアント実装パターン                   │
└─────────────────────────────────────────────────────────────┘

1. 🤖 LLM統合クライアント（AI Assistant）
   ├─ Claude Desktop
   ├─ ChatGPT with plugins
   └─ カスタムAIアプリケーション

2. 🖥️  シンプルCLIクライアント
   ├─ テストツール（今回実装）
   ├─ デバッグツール
   └─ 自動化スクリプト

3. 🌐 Webアプリケーションクライアント
   ├─ ダッシュボード
   ├─ 管理パネル
   └─ API Gateway

4. 🔌 マルチサーバークライアント
   ├─ オーケストレーター
   ├─ ルーター
   └─ 統合プラットフォーム
```

---

## パターン1: LLM統合クライアント

### 🎯 目的
AI（LLM）にツールを使わせる

### 🏗️ アーキテクチャ

```
┌─────────────────────────────────────────────────────┐
│                 Claude Desktop                      │
├─────────────────────────────────────────────────────┤
│                                                     │
│  ┌──────────────┐      ┌──────────────────────┐   │
│  │     LLM      │◄────►│   MCP Client         │   │
│  │   (Claude)   │      │   (内部実装)          │   │
│  └──────────────┘      └──────────┬───────────┘   │
│                                   │               │
└───────────────────────────────────┼───────────────┘
                                    │
                          ┌─────────▼──────────┐
                          │   MCP Server       │
                          │  (Calculator等)    │
                          └────────────────────┘
```

### 💻 実装例（疑似コード）

```typescript
class LLMIntegratedClient {
  private client: Client;
  private llm: LLM;

  async chat(userMessage: string) {
    // 1. ユーザーメッセージをLLMに送信
    let conversation = [{ role: "user", content: userMessage }];

    while (true) {
      // 2. LLMが応答を生成
      const response = await this.llm.chat(conversation);

      // 3. LLMがツール使用を要求した場合
      if (response.toolUse) {
        // 4. MCPサーバーのツールを実行
        const toolResult = await this.client.request({
          method: "tools/call",
          params: {
            name: response.toolUse.name,
            arguments: response.toolUse.arguments
          }
        });

        // 5. ツール結果をLLMにフィードバック
        conversation.push({
          role: "assistant",
          content: response.content,
          toolUse: response.toolUse
        });
        conversation.push({
          role: "user",
          content: toolResult
        });

        // 6. ループして次の応答を待つ
        continue;
      }

      // 7. 最終応答を返す
      return response.content;
    }
  }
}
```

### 📝 使用例

```
User: "10と5を足してください"

Claude: [内部でtools/callを実行]
        → add(a: 10, b: 5)
        → 結果: "10 + 5 = 15"

        "計算しました。10 + 5 = 15 です。"
```

---

## パターン2: シンプルCLIクライアント（今回実装）

### 🎯 目的
- テスト
- デバッグ
- 自動化

### 🏗️ アーキテクチャ

```
┌─────────────────────────────────────┐
│       CLI Client                    │
│                                     │
│  while (true) {                     │
│    operation = getUserInput()       │
│    result = callTool(operation)     │
│    display(result)                  │
│  }                                  │
└──────────────┬──────────────────────┘
               │
     ┌─────────▼──────────┐
     │   MCP Server       │
     │  (Calculator)      │
     └────────────────────┘
```

### 💻 実装（実際のコード）

```typescript
// 直接的なツール呼び出し
const result = await client.request({
  method: "tools/call",
  params: {
    name: "add",
    arguments: { a: 10, b: 5 }
  }
});

console.log(result.content[0].text); // "10 + 5 = 15"
```

---

## パターン3: Webアプリケーションクライアント

### 🎯 目的
ブラウザからMCPサーバーを利用

### 🏗️ アーキテクチャ

```
┌──────────────┐      ┌──────────────────┐      ┌─────────────┐
│   Browser    │      │   Web Server     │      │ MCP Server  │
│              │      │  (Node.js/Go)    │      │             │
│  ┌────────┐  │      │                  │      │             │
│  │React UI│  │─────►│  ┌────────────┐  │─────►│   Tools     │
│  └────────┘  │      │  │MCP Client  │  │      │             │
│              │◄─────┤  └────────────┘  │◄─────┤  Resources  │
└──────────────┘      │                  │      │             │
                      │  REST/WebSocket  │      │  Prompts    │
                      └──────────────────┘      └─────────────┘
```

### 💻 実装例

```typescript
// サーバー側（Express + MCP Client）
app.post('/api/calculate', async (req, res) => {
  const { operation, a, b } = req.body;

  const result = await mcpClient.request({
    method: "tools/call",
    params: {
      name: operation,
      arguments: { a, b }
    }
  });

  res.json({ result: result.content[0].text });
});

// クライアント側（React）
const calculate = async (operation, a, b) => {
  const response = await fetch('/api/calculate', {
    method: 'POST',
    body: JSON.stringify({ operation, a, b })
  });
  return await response.json();
};
```

---

## パターン4: マルチサーバークライアント

### 🎯 目的
複数のMCPサーバーを統合

### 🏗️ アーキテクチャ

```
┌────────────────────────────────────────────────┐
│          Orchestrator Client                   │
├────────────────────────────────────────────────┤
│                                                │
│  ┌──────────────────────────────────────┐     │
│  │  ルーティングロジック                  │     │
│  │  - calculator → Calculator Server     │     │
│  │  - weather → Weather Server           │     │
│  │  - email → Email Server               │     │
│  └──────────────┬───────────────────────┘     │
│                 │                              │
└─────────────────┼──────────────────────────────┘
                  │
      ┌───────────┼───────────┐
      │           │           │
┌─────▼─────┐ ┌──▼────────┐ ┌▼───────────┐
│Calculator │ │  Weather  │ │   Email    │
│  Server   │ │  Server   │ │  Server    │
└───────────┘ └───────────┘ └────────────┘
```

### 💻 実装例

```typescript
class MultiServerClient {
  private servers: Map<string, Client> = new Map();

  async connectServer(name: string, command: string, args: string[]) {
    const client = new Client({ name, version: "1.0.0" }, {});
    const transport = new StdioClientTransport({ command, args });
    await client.connect(transport);
    this.servers.set(name, client);
  }

  async callTool(serverName: string, toolName: string, args: any) {
    const client = this.servers.get(serverName);
    if (!client) throw new Error(`Server ${serverName} not connected`);

    return await client.request({
      method: "tools/call",
      params: { name: toolName, arguments: args }
    });
  }
}

// 使用例
const orchestrator = new MultiServerClient();

// 複数サーバーに接続
await orchestrator.connectServer("calculator", "node", ["./calc-server.js"]);
await orchestrator.connectServer("weather", "node", ["./weather-server.js"]);
await orchestrator.connectServer("email", "node", ["./email-server.js"]);

// 各サーバーのツールを呼び出し
const calcResult = await orchestrator.callTool("calculator", "add", { a: 10, b: 5 });
const weatherResult = await orchestrator.callTool("weather", "forecast", { city: "Tokyo" });
const emailResult = await orchestrator.callTool("email", "send", { to: "user@example.com" });
```

---

## クライアント実装の選択基準

| パターン | 用途 | 複雑度 | LLM統合 | 推奨シーン |
|---------|------|--------|---------|-----------|
| LLM統合 | AIアシスタント | 高 | ✅ | Claude Desktop等 |
| CLI | テスト・自動化 | 低 | ❌ | 開発・デバッグ |
| Webアプリ | エンドユーザー向け | 中 | ❌ | ダッシュボード |
| マルチサーバー | 統合プラットフォーム | 高 | △ | エンタープライズ |

---

## サービス内容の違いを生む要素

### 1. **接続するサーバーの種類**
```typescript
// 計算専用クライアント
const calcClient = new Client(...);
await calcClient.connect(calculatorTransport);

// vs

// 統合クライアント（複数サーバー）
const integratedClient = new MultiServerClient();
await integratedClient.connectServer("calc", ...);
await integratedClient.connectServer("weather", ...);
await integratedClient.connectServer("db", ...);
```

### 2. **ユーザーインターフェース**
- CLI: ターミナル入力
- Web: ブラウザUI
- LLM: 自然言語対話
- API: プログラマティック

### 3. **処理ロジック**
```typescript
// シンプル：直接実行
const result = await client.callTool("add", { a, b });

// vs

// 複雑：条件分岐・ループ・エラーハンドリング
if (operation === "complex_calc") {
  const step1 = await client.callTool("multiply", { a, b });
  const step2 = await client.callTool("add", { a: step1, b: c });
  return step2;
}
```

### 4. **認証・セキュリティ**
```typescript
// 開発用：認証なし
const client = new Client({ name: "dev-client" }, {});

// vs

// 本番用：認証あり
const client = new Client({
  name: "prod-client",
  auth: { token: process.env.API_TOKEN }
}, {});
```
