# MCP サーバーの完全な実装例

## 3つの機能すべてを持つサーバー

```typescript
import { McpServer, ResourceTemplate } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

const server = new McpServer({
  name: "Complete MCP Server",
  version: "1.0.0",
});

// ===================================
// 1. TOOLS（ツール）- 実行可能な機能
// ===================================

// 計算ツール
server.tool(
  "add",
  { a: z.number(), b: z.number() },
  async ({ a, b }) => ({
    content: [{ type: "text", text: `${a} + ${b} = ${a + b}` }]
  })
);

// Web検索ツール（例）
server.tool(
  "search_web",
  { query: z.string() },
  async ({ query }) => ({
    content: [{
      type: "text",
      text: `Searching for: ${query}...`
    }]
  })
);

// ===================================
// 2. RESOURCES（リソース）- データ提供
// ===================================

// 静的リソース：システム情報
server.resource(
  "system-info",
  new ResourceTemplate("system://info", { list: undefined }),
  async (uri) => ({
    contents: [{
      uri: uri.href,
      mimeType: "application/json",
      text: JSON.stringify({
        os: process.platform,
        node: process.version,
        memory: process.memoryUsage()
      })
    }]
  })
);

// 動的リソース：ユーザー別データ
server.resource(
  "user-data",
  new ResourceTemplate("user://{userId}/profile", {
    list: "user://*/profile"
  }),
  async (uri, { userId }) => ({
    contents: [{
      uri: uri.href,
      mimeType: "application/json",
      text: JSON.stringify({
        userId,
        name: `User ${userId}`,
        createdAt: new Date().toISOString()
      })
    }]
  })
);

// ===================================
// 3. PROMPTS（プロンプト）- テンプレート
// ===================================

// コードレビュー用プロンプト
server.prompt(
  "code-review",
  { language: z.string(), code: z.string() },
  ({ language, code }) => ({
    messages: [
      {
        role: "user",
        content: {
          type: "text",
          text: `Please review this ${language} code:\n\n${code}\n\nProvide feedback on:`
        }
      }
    ]
  })
);

// 要約用プロンプト
server.prompt(
  "summarize",
  { text: z.string(), maxLength: z.number().optional() },
  ({ text, maxLength }) => ({
    messages: [
      {
        role: "user",
        content: {
          type: "text",
          text: `Summarize the following text${maxLength ? ` in ${maxLength} words or less` : ''}:\n\n${text}`
        }
      }
    ]
  })
);

// サーバー起動
const transport = new StdioServerTransport();
await server.connect(transport);
console.error("Complete MCP Server running on stdio");
```

## クライアント側での利用

### Tools の利用
```typescript
// ツール実行
const result = await client.request({
  method: "tools/call",
  params: {
    name: "add",
    arguments: { a: 10, b: 5 }
  }
}, CallToolResultSchema);
```

### Resources の利用
```typescript
// リソース一覧取得
const resources = await client.request({
  method: "resources/list"
}, ListResourcesResultSchema);

// 特定リソースの読み取り
const data = await client.request({
  method: "resources/read",
  params: { uri: "user://123/profile" }
}, ReadResourceResultSchema);
```

### Prompts の利用
```typescript
// プロンプト一覧取得
const prompts = await client.request({
  method: "prompts/list"
}, ListPromptsResultSchema);

// プロンプト取得
const prompt = await client.request({
  method: "prompts/get",
  params: {
    name: "code-review",
    arguments: {
      language: "typescript",
      code: "function hello() { ... }"
    }
  }
}, GetPromptResultSchema);
```
