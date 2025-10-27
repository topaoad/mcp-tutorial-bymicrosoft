#!/usr/bin/env node

/**
 * HTTPストリーミング（SSE）クライアントの概念実装
 *
 * ⚠️ 重要な注意事項:
 * - これは学習目的の参考コードです
 * - MCP SDK v1.20.1+ では SSEClientTransport が存在しない可能性があります
 * - 実際に動作しない可能性があります
 * - 本番環境では stdio トランスポートを使用してください
 *
 * このコードの目的:
 * - HTTPストリーミングの概念を理解する
 * - stdioとの違いを学ぶ
 * - レガシーコード保守の参考にする
 */

// ⚠️ 注意: 以下のインポートは MCP SDK に存在しない可能性があります
// import { Client } from "@modelcontextprotocol/sdk/client/index.js";
// import { SSEClientTransport } from "@modelcontextprotocol/sdk/client/sse.js";
// import {
//   CallToolResultSchema,
//   ListToolsResultSchema,
// } from "@modelcontextprotocol/sdk/types.js";

/**
 * 概念的な実装例
 *
 * もしSSEClientTransportが存在する場合、以下のように実装します：
 */

/*
async function main() {
  console.log("🚀 Starting MCP HTTP Client...\n");

  try {
    // SSEトランスポートの作成
    // サーバーのURLを指定
    const serverUrl = process.env.MCP_SERVER_URL || "http://localhost:3000/mcp";
    console.log(`📡 Connecting to: ${serverUrl}`);

    // ⚠️ このクラスは最新のMCP SDKに存在しない可能性があります
    const transport = new SSEClientTransport(new URL(serverUrl));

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

    // 通知ハンドラーの設定（SSEの利点）
    client.setNotificationHandler((notification) => {
      console.log("📬 Received notification:", notification);
    });

    // サーバーに接続
    console.log("Connecting to server...");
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
      console.log(`   Description: ${tool.description || "No description"}`);
    });
    console.log();

    // 計算テスト
    console.log("🧮 Testing calculator operations...\n");

    // Test 1: Addition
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

    // Test 2: Subtraction
    console.log("Test 2: Subtraction (30 - 12)");
    const subtractResult = await client.request(
      {
        method: "tools/call",
        params: {
          name: "subtract",
          arguments: { a: 30, b: 12 },
        },
      },
      CallToolResultSchema
    );
    console.log(`Result: ${subtractResult.content[0].text}\n`);

    // Test 3: Multiplication
    console.log("Test 3: Multiplication (9 × 4)");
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

    // Test 4: Division
    console.log("Test 4: Division (100 ÷ 4)");
    const divideResult = await client.request(
      {
        method: "tools/call",
        params: {
          name: "divide",
          arguments: { a: 100, b: 4 },
        },
      },
      CallToolResultSchema
    );
    console.log(`Result: ${divideResult.content[0].text}\n`);

    // Test 5: Power
    console.log("Test 5: Power (3^4)");
    const powerResult = await client.request(
      {
        method: "tools/call",
        params: {
          name: "power",
          arguments: { base: 3, exponent: 4 },
        },
      },
      CallToolResultSchema
    );
    console.log(`Result: ${powerResult.content[0].text}\n`);

    // Test 6: Error handling
    console.log("Test 6: Division by zero (error handling)");
    try {
      await client.request(
        {
          method: "tools/call",
          params: {
            name: "divide",
            arguments: { a: 10, b: 0 },
          },
        },
        CallToolResultSchema
      );
    } catch (error) {
      console.log(`✅ Error caught as expected: ${(error as Error).message}\n`);
    }

    console.log("✨ All tests completed successfully!");

  } catch (error) {
    console.error("❌ Error:", error);
    if (error instanceof Error) {
      console.error("Stack:", error.stack);
    }
    process.exit(1);
  } finally {
    // クリーンアップ
    if (client) {
      await client.close();
      console.log("\n👋 Client disconnected. Goodbye!");
    }
  }
}

// エラーハンドリング
process.on("unhandledRejection", (reason, promise) => {
  console.error("Unhandled Rejection at:", promise, "reason:", reason);
  process.exit(1);
});

process.on("uncaughtException", (error) => {
  console.error("Uncaught Exception:", error);
  process.exit(1);
});

main();
*/

/**
 * stdioクライアントとの比較
 *
 * stdio版（推奨）:
 * - サーバーを自動起動
 * - シンプルな設定
 * - 低レイテンシー
 *
 * SSE版（非推奨）:
 * - サーバーを別途起動
 * - URL設定が必要
 * - HTTPオーバーヘッド
 * - リアルタイム通知が可能（ただし大半のユースケースで不要）
 */

console.log("⚠️  HTTPストリーミング（SSE）クライアントの参考実装");
console.log("");
console.log("このファイルは概念理解のための参考コードです。");
console.log("実際に動作させるには、以下の対応が必要です：");
console.log("");
console.log("1. MCP SDK に SSEClientTransport が存在するか確認");
console.log("2. HTTPサーバー（src-http/http-server-example.ts）を起動");
console.log("3. 上記のコメントアウトされた実装を有効化");
console.log("");
console.log("⚠️  重要: MCP仕様ではstdioトランスポートが推奨されています");
console.log("✅  新規プロジェクトでは client/src/index.ts（stdio版）を使用してください");
console.log("");
console.log("stdio版との比較:");
console.log("");
console.log("  stdio版:");
console.log("  - サーバー自動起動");
console.log("  - シンプルな設定");
console.log("  - 低レイテンシー");
console.log("  - MCP推奨");
console.log("");
console.log("  SSE版:");
console.log("  - サーバー別途起動");
console.log("  - URL設定必要");
console.log("  - HTTPオーバーヘッド");
console.log("  - 非推奨");
console.log("");
console.log("詳細は以下を参照:");
console.log("- docs/http-streaming-guide.md");
console.log("- docs/transport-comparison.md");
console.log("- client/src/index.ts（推奨実装）");
