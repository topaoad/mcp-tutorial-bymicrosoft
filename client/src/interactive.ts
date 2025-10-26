#!/usr/bin/env node

import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import {
  CallToolResultSchema,
  ListToolsResultSchema,
} from "@modelcontextprotocol/sdk/types.js";
import * as readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";

async function main() {
  console.log("🧮 Calculator MCP Client - Interactive Mode\n");

  // Create stdio transport to connect to the calculator server
  const transport = new StdioClientTransport({
    command: "node",
    args: ["../build/index.js"],
  });

  // Create MCP client
  const client = new Client(
    {
      name: "calculator-client-interactive",
      version: "1.0.0",
    },
    {
      capabilities: {},
    }
  );

  const rl = readline.createInterface({ input, output });

  try {
    // Connect to the server
    console.log("📡 Connecting to Calculator MCP Server...");
    await client.connect(transport);
    console.log("✅ Connected successfully!\n");

    // List available tools
    await client.request(
      { method: "tools/list" },
      ListToolsResultSchema
    );

    console.log("利用可能な計算ツール:");
    console.log("1. add      - 足し算");
    console.log("2. subtract - 引き算");
    console.log("3. multiply - 掛け算");
    console.log("4. divide   - 割り算");
    console.log("5. power    - べき乗");
    console.log("6. quit     - 終了\n");

    let running = true;

    while (running) {
      console.log("---");
      const input = await rl.question(
        "計算を選択してください (1-5の数字 または add/subtract/multiply/divide/power, quit で終了): "
      );

      if (input === "quit" || input === "q" || input === "exit" || input === "6") {
        running = false;
        console.log("\n👋 終了します...");
        continue;
      }

      // 数字入力を操作名に変換
      let operation: string;
      switch (input) {
        case "1":
          operation = "add";
          break;
        case "2":
          operation = "subtract";
          break;
        case "3":
          operation = "multiply";
          break;
        case "4":
          operation = "divide";
          break;
        case "5":
          operation = "power";
          break;
        default:
          operation = input;
      }

      if (!["add", "subtract", "multiply", "divide", "power"].includes(operation)) {
        console.log("❌ 無効な操作です。1-5の数字、または操作名を入力してください。\n");
        continue;
      }

      try {
        let args: Record<string, number>;

        if (operation === "power") {
          const baseStr = await rl.question("基数を入力: ");
          const exponentStr = await rl.question("指数を入力: ");
          const base = Number.parseFloat(baseStr);
          const exponent = Number.parseFloat(exponentStr);

          if (Number.isNaN(base) || Number.isNaN(exponent)) {
            console.log("❌ 無効な数値です。\n");
            continue;
          }

          args = { base, exponent };
        } else {
          const aStr = await rl.question("1つ目の数値を入力: ");
          const bStr = await rl.question("2つ目の数値を入力: ");
          const a = Number.parseFloat(aStr);
          const b = Number.parseFloat(bStr);

          if (Number.isNaN(a) || Number.isNaN(b)) {
            console.log("❌ 無効な数値です。\n");
            continue;
          }

          args = { a, b };
        }

        // Call the tool
        const result = await client.request(
          {
            method: "tools/call",
            params: {
              name: operation,
              arguments: args,
            },
          },
          CallToolResultSchema
        );

        console.log(`\n✨ 結果: ${result.content[0].text}\n`);
      } catch (error) {
        console.log(`❌ エラー: ${(error as Error).message}\n`);
      }
    }
  } catch (error) {
    console.error("❌ Error:", error);
    process.exit(1);
  } finally {
    rl.close();
    await client.close();
    console.log("接続を終了しました。\n");
  }
}

main();
