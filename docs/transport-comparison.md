# MCPトランスポート比較ガイド

## 📖 目次

1. [トランスポートとは](#トランスポートとは)
2. [stdioトランスポート](#stdioトランスポート)
3. [Streamable HTTP（推奨）](#streamable-http推奨)
4. [SSE（レガシー・非推奨）](#sseレガシー非推奨)
5. [詳細比較](#詳細比較)
6. [選択基準](#選択基準)
7. [重要な注意事項](#重要な注意事項)

---

## トランスポートとは

**トランスポート**は、MCPクライアントとサーバー間でメッセージを交換する**通信メカニズム**です。

```
┌──────────────┐                      ┌──────────────┐
│   Client     │                      │   Server     │
│              │                      │              │
│              │   トランスポート層    │              │
│              │◄────────────────────►│              │
│              │   (通信メカニズム)    │              │
└──────────────┘                      └──────────────┘
```

MCPでは主に以下のトランスポートが使用されます：
- **stdio**: 標準入出力（ローカル環境推奨）
- **Streamable HTTP**: 現代的なHTTPストリーミング（クラウド環境推奨）
- **SSE (Server-Sent Events)**: レガシーHTTPストリーミング（非推奨）
- **WebSocket**: 双方向通信（カスタム実装用）

---

## stdioトランスポート

### 概要

**標準入出力（stdin/stdout）**を使用したプロセス間通信方式。

### 仕組み

```
┌─────────────────────────────────────────────────┐
│               同一マシン内                        │
│                                                 │
│  ┌────────────┐         ┌──────────────┐       │
│  │  Client    │         │   Server     │       │
│  │  (親)      │         │   (子)       │       │
│  │            │         │              │       │
│  │            ├─stdin──►│              │       │
│  │            │         │              │       │
│  │            │◄stdout──┤              │       │
│  │            │         │              │       │
│  │            │◄stderr──┤   (ログ)     │       │
│  └────────────┘         └──────────────┘       │
│                                                 │
└─────────────────────────────────────────────────┘
        プロセス間通信（IPC）
```

### 特徴

**✅ メリット**
- シンプルで理解しやすい
- 設定が簡単（Webサーバー不要）
- セキュア（ローカル通信のみ）
- デバッグが容易
- オーバーヘッドが少ない

**❌ デメリット**
- ローカル実行のみ（リモート不可）
- リアルタイム通知機能なし
- 1対1通信のみ
- ネットワーク越しの通信不可

### 適用例

```typescript
// サーバー側（stdio）
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";

const transport = new StdioServerTransport();
await server.connect(transport);
```

```typescript
// クライアント側（stdio）
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

const transport = new StdioClientTransport({
  command: "node",
  args: ["server.js"]
});
await client.connect(transport);
```

### ユースケース

- ✅ ローカル開発ツール
- ✅ CLI アプリケーション
- ✅ VS Code 拡張機能
- ✅ デスクトップアプリケーション
- ❌ Webアプリケーション
- ❌ クラウドサービス

---

## Streamable HTTP（推奨）

### 概要

**Streamable HTTP**は、MCP SDK v1.20.1+で提供される**現代的なHTTPベースのストリーミングトランスポート**です。

SSEをベースとしながら、以下の高度な機能を持ちます：
- ✅ セッション管理（sessionId）
- ✅ 自動再接続とレジューム（resumptionToken）
- ✅ OAuth 2.0認証
- ✅ DNS Rebinding保護
- ✅ イベント永続化（EventStore）
- ✅ ステートフル/ステートレスモード対応

詳細は [Streamable HTTP完全ガイド](./streamable-http-guide.md) を参照してください。

---

## SSE（レガシー・非推奨）

### 概要

⚠️ **非推奨**: SSE（Server-Sent Events）は、MCPの旧バージョンで使用されていたレガシートランスポートです。

**新規プロジェクトでは使用しないでください。** 代わりに以下を使用してください：
- ローカル環境: **stdio**
- クラウド/Web環境: **Streamable HTTP**

### レガシーSSEの説明

**HTTP**を使用し、**Server-Sent Events (SSE)** でサーバーからクライアントへのリアルタイム通知を実現する、シンプルなストリーミング方式。

### 仕組み

```
┌──────────────────────────────────────────────────────────┐
│                  ネットワーク越し可能                       │
│                                                          │
│  ┌────────────┐        HTTP/HTTPS         ┌───────────┐ │
│  │  Client    │                           │  Server   │ │
│  │            │                           │           │ │
│  │            ├────POST (JSON-RPC)───────►│           │ │
│  │            │                           │           │ │
│  │            │◄────Response───────────────┤           │ │
│  │            │                           │           │ │
│  │            │◄────SSE (通知)─────────────┤           │ │
│  │            │   (リアルタイム)           │           │ │
│  └────────────┘                           └───────────┘ │
│                                                          │
└──────────────────────────────────────────────────────────┘
           HTTPベース通信
```

### 特徴

**✅ メリット**
- リモート通信が可能
- リアルタイム通知機能
- 複数クライアント対応
- ファイアウォールフレンドリー
- ブラウザからアクセス可能

**❌ デメリット**
- Webサーバー設定が必要
- セキュリティ設定が複雑
- オーバーヘッドが大きい
- デバッグが複雑
- **MCP仕様で非推奨化**

### 適用例

```typescript
// サーバー側（SSE）
import { SSEServerTransport } from "@modelcontextprotocol/sdk/server/sse.js";
import express from "express";

const app = express();

app.post("/mcp", async (req, res) => {
  const transport = new SSEServerTransport("/messages", res);
  await server.connect(transport);
});

app.listen(3000);
```

```typescript
// クライアント側（SSE）
import { SSEClientTransport } from "@modelcontextprotocol/sdk/client/sse.js";

const transport = new SSEClientTransport(
  new URL("http://localhost:3000/mcp")
);
await client.connect(transport);
```

### ユースケース

- ✅ Webアプリケーション
- ✅ クラウドサービス
- ✅ マルチクライアント環境
- ✅ リアルタイム通知が必要な場合
- ❌ シンプルなローカルツール
- ❌ 低オーバーヘッド重視

---

## 詳細比較

### 機能比較表

| 項目 | stdio | Streamable HTTP | SSE (レガシー) |
|-----|-------|----------------|---------------|
| **通信方式** | プロセス間通信（IPC） | HTTPストリーミング | HTTPストリーミング |
| **実行環境** | ローカルのみ | ローカル・リモート両対応 | ローカル・リモート両対応 |
| **リアルタイム通知** | ❌ なし | ✅ あり | ✅ あり |
| **セッション管理** | N/A | ✅ あり | ❌ なし |
| **再接続・レジューム** | N/A | ✅ あり | ❌ 限定的 |
| **認証** | OS権限 | ✅ OAuth対応 | ❌ なし |
| **複数クライアント** | ❌ 1対1のみ | ✅ 複数対応 | ✅ 複数対応 |
| **セットアップ** | ✅ 簡単 | ⚠️ 中程度 | ❌ 複雑 |
| **セキュリティ** | ✅ シンプル | ✅ 高度（DNS保護等） | ❌ 基本的 |
| **オーバーヘッド** | ✅ 低 | ⚠️ 中 | ❌ 高 |
| **デバッグ** | ✅ 容易 | ⚠️ 中程度 | ❌ やや困難 |
| **MCP推奨度** | ✅ 推奨（ローカル） | ✅ 推奨（HTTP環境） | ⚠️ 非推奨 |
| **ブラウザ対応** | ❌ 不可 | ✅ 可能 | ✅ 可能 |
| **スケーラビリティ** | 低 | ✅ 高 | 中 |
| **本番環境適合** | ローカルのみ | ✅ 最適 | ❌ 非推奨 |

### パフォーマンス比較

| 指標 | stdio | Streamable HTTP | SSE |
|-----|-------|----------------|-----|
| **レイテンシー** | 非常に低い（μs） | 低〜中（ms） | 低〜中（ms） |
| **スループット** | 非常に高い | 高 | 中〜高 |
| **リソース消費** | 非常に低い | 中程度 | 中程度 |
| **スケーラビリティ** | 低（1対1） | 高（1対多） | 中（1対多） |
| **再接続コスト** | N/A | 低（レジューム） | 高（最初から） |

### セキュリティ比較

| 観点 | stdio | SSE |
|-----|-------|-----|
| **攻撃面** | 非常に小さい | 大きい |
| **認証** | OS権限で制御 | 実装が必要 |
| **暗号化** | 不要（ローカル） | HTTPS推奨 |
| **脆弱性** | プロセス分離で保護 | Webアプリの一般的脆弱性 |

---

## 選択基準

### stdio を選ぶべき場合

```
✅ 以下の条件に当てはまる場合は stdio を推奨:

1. ローカル実行のみ
2. シンプルさを重視
3. 低レイテンシーが重要
4. セキュリティを簡単に保ちたい
5. CLI ツールやデスクトップアプリ
6. VS Code 拡張機能
7. MCP仕様に準拠したい（2025年推奨）
```

**具体例:**
- ローカル開発ツール（linter、formatter）
- ファイル処理ツール
- データベースクライアント
- コード生成ツール
- VS Code MCP拡張機能

### Streamable HTTP を選ぶべき場合

```
✅ 以下の条件に当てはまる場合は Streamable HTTP を推奨:

1. リモートアクセスが必要
2. Webブラウザからアクセス
3. 複数クライアントの同時接続
4. リアルタイム通知が必須
5. クラウド環境でのデプロイ
6. セッション管理が必要
7. 認証・認可が必要
8. 接続の安定性（再接続・レジューム）
9. 本番環境での運用

⚠️ ただし、ローカル実行のみの場合は stdio の方がシンプルです。
```

**具体例:**
- Webダッシュボード
- マルチユーザーアプリケーション
- クラウドベースのサービス
- ブラウザ拡張機能
- リアルタイム監視システム

### 決定フローチャート

```
質問: アプリケーションはどこで実行される？
  ├─ ローカルのみ → stdio を推奨 ✅
  └─ リモート/Web/クラウド → 次の質問へ

質問: セッション管理や認証が必要？
  ├─ はい → Streamable HTTP を推奨 ✅
  └─ いいえ → 次の質問へ

質問: 接続の安定性（再接続・レジューム）が重要？
  ├─ はい → Streamable HTTP を推奨 ✅
  └─ いいえ → 次の質問へ

質問: 本番環境での運用？
  ├─ はい → Streamable HTTP を推奨 ✅
  └─ いいえ（学習目的） → どちらでも可

⚠️ 注意: SSE（レガシー）は非推奨です。
   新規プロジェクトでは stdio または Streamable HTTP を使用してください。
```

---

## 重要な注意事項

### ⚠️ MCP仕様の変更（2025年）

**重要:** MCP仕様2025-06-18では、**stdioトランスポートが推奨**され、**SSEトランスポートは非推奨**となりました。

**理由:**
1. **複雑さの削減**: Webサーバー設定が不要
2. **セキュリティ**: 攻撃面の縮小
3. **シンプルさ**: 実装とデバッグが容易
4. **パフォーマンス**: オーバーヘッドが少ない

### 推奨事項

**新規プロジェクト:**
- ✅ **stdio を第一選択肢**とする
- ⚠️ SSE は特別な理由がある場合のみ使用
- 📝 SSE 使用時は移行計画を検討

**既存プロジェクト:**
- 🔄 可能であれば stdio への移行を検討
- 📊 SSE のメリットとデメリットを再評価
- 🛡️ セキュリティ設定を強化

### 学習の観点

このチュートリアルでは、**学習目的**として両方のトランスポートを実装します：

1. **stdio**: 推奨方式として深く理解
2. **SSE**: 概念理解とレガシーコード保守のため

**実際のプロジェクトでは、stdioを優先的に検討してください。**

---

## 実装例の対比

### 同じ機能を実装した場合の比較

#### stdio 実装

**サーバー (15行):**
```typescript
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";

const server = new McpServer({ name: "example", version: "1.0.0" });

server.tool("greet", { name: z.string() }, async ({ name }) => ({
  content: [{ type: "text", text: `Hello, ${name}!` }]
}));

const transport = new StdioServerTransport();
await server.connect(transport);
```

**クライアント (10行):**
```typescript
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

const client = new Client({ name: "client", version: "1.0.0" }, {});
const transport = new StdioClientTransport({ command: "node", args: ["server.js"] });

await client.connect(transport);
const result = await client.request({ method: "tools/call", params: { name: "greet", arguments: { name: "World" } } });
```

**合計: 25行、依存: 1つ（MCP SDK）**

#### SSE 実装

**サーバー (40行):**
```typescript
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { SSEServerTransport } from "@modelcontextprotocol/sdk/server/sse.js";
import express from "express";
import cors from "cors";

const app = express();
app.use(cors());
app.use(express.json());

const server = new McpServer({ name: "example", version: "1.0.0" });

server.tool("greet", { name: z.string() }, async ({ name }) => ({
  content: [{ type: "text", text: `Hello, ${name}!` }]
}));

app.post("/mcp", async (req, res) => {
  const transport = new SSEServerTransport("/messages", res);
  await server.connect(transport);
});

app.listen(3000, () => console.log("Server running on port 3000"));
```

**クライアント (15行):**
```typescript
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { SSEClientTransport } from "@modelcontextprotocol/sdk/client/sse.js";

const client = new Client({ name: "client", version: "1.0.0" }, {});
const transport = new SSEClientTransport(new URL("http://localhost:3000/mcp"));

await client.connect(transport);
const result = await client.request({
  method: "tools/call",
  params: { name: "greet", arguments: { name: "World" } }
});
```

**合計: 55行、依存: 3つ（MCP SDK、Express、CORS）**

### コード量とメンテナンス性

| 項目 | stdio | SSE |
|-----|-------|-----|
| コード量 | 少ない（25行） | 多い（55行） |
| 依存関係 | 少ない（1個） | 多い（3個） |
| 設定ファイル | 不要 | 必要 |
| セキュリティ設定 | 不要 | 必要 |
| デプロイ | シンプル | 複雑 |

---

## まとめ

### stdio トランスポート（ローカル環境推奨）

```
✅ 使うべき場合:
- ローカル実行
- CLI ツール
- デスクトップアプリ
- VS Code 拡張
- シンプルさ重視

📝 特徴:
- 標準入出力を使用
- プロセス間通信
- 最低オーバーヘッド
- 最も簡単なセットアップ
```

### Streamable HTTP（HTTP環境推奨）

```
✅ 使うべき場合:
- Web/クラウド環境
- リモートアクセス
- 複数クライアント
- セッション管理必要
- 認証・認可必要
- 本番環境運用

📝 特徴:
- HTTPベース通信
- セッション管理
- 自動再接続・レジューム
- OAuth認証対応
- 高度なセキュリティ
```

### SSE（レガシー・非推奨）

```
⚠️ 非推奨: 新規プロジェクトでは使用しないでください

代替:
- ローカル実行 → stdio
- クラウド/Web → Streamable HTTP

📝 理由:
- セッション管理なし
- 再接続機能が限定的
- セキュリティ機能が基本的
```

### 最終推奨

**ローカル環境: stdio を選択**
- MCP仕様のローカル環境推奨トランスポート
- シンプルで保守しやすい
- セキュアでパフォーマンスが最高

**HTTP環境: Streamable HTTP を選択**
- MCP仕様のHTTP環境推奨トランスポート
- 本番環境に最適
- セッション管理と再接続機能
- 高度なセキュリティ機能

**既存SSEプロジェクト: 移行を検討**
- ローカル → stdio へ移行
- クラウド/Web → Streamable HTTP へ移行
- 移行できない場合はセキュリティ強化

---

## 参考資料

- [stdio トランスポート完全ガイド](./stdio-transport-guide.md)
- [stdio トランスポート実践例](./stdio-examples.md)
- [MCP 公式仕様](https://modelcontextprotocol.io/)
- [MCP TypeScript SDK](https://github.com/modelcontextprotocol/typescript-sdk)

---

**作成日**: 2025年
**MCP仕様バージョン**: 2025-06-18
**対象**: stdio/SSE トランスポート選択に悩む開発者
