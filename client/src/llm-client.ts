#!/usr/bin/env node

import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import {
  CallToolResultSchema,
  ListToolsResultSchema,
} from "@modelcontextprotocol/sdk/types.js";
import type { Tool } from "@modelcontextprotocol/sdk/types.js";
import OpenAI from "openai";
import * as dotenv from "dotenv";
import * as readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";

// 環境変数を読み込み
dotenv.config();

/**
 * MCPツールをOpenAI Function Calling形式に変換
 */
function convertMCPToolToOpenAIFunction(tool: Tool): OpenAI.Chat.ChatCompletionTool {
  return {
    type: "function",
    function: {
      name: tool.name,
      description: tool.description || `Tool: ${tool.name}`,
      parameters: tool.inputSchema,
    },
  };
}

/**
 * LLM統合MCPクライアント
 */
class LLMCalculatorClient {
  private client: Client;
  private openai: OpenAI;
  private tools: Tool[] = [];
  private conversationHistory: OpenAI.Chat.ChatCompletionMessageParam[] = [];

  constructor() {
    // MCPクライアントの初期化
    this.client = new Client(
      {
        name: "llm-calculator-client",
        version: "1.0.0",
      },
      {
        capabilities: {},
      }
    );

    // OpenAIクライアントの初期化
    // GitHub Token または OpenAI API Key を使用
    const githubToken = process.env.GITHUB_TOKEN;
    const openaiApiKey = process.env.OPENAI_API_KEY;

    if (githubToken) {
      // GitHub Models を使用
      console.log("🔧 GitHub Models を使用します");
      this.openai = new OpenAI({
        baseURL: "https://models.inference.ai.azure.com",
        apiKey: githubToken,
      });
    } else if (openaiApiKey) {
      // OpenAI API を直接使用
      console.log("🔧 OpenAI API を使用します");
      this.openai = new OpenAI({
        apiKey: openaiApiKey,
      });
    } else {
      throw new Error(
        "GITHUB_TOKEN または OPENAI_API_KEY 環境変数が設定されていません。\n" +
        ".envファイルを作成し、どちらかを設定してください。\n" +
        "詳しくは .env.example を参照してください。"
      );
    }
  }

  /**
   * MCPサーバーに接続
   */
  async connectToServer(): Promise<void> {
    console.log("📡 Calculator MCP Serverに接続中...");

    const transport = new StdioClientTransport({
      command: "node",
      args: ["../build/index.js"],
    });

    await this.client.connect(transport);
    console.log("✅ サーバーに接続しました!\n");

    // 利用可能なツールを取得
    const toolsResponse = await this.client.request(
      { method: "tools/list" },
      ListToolsResultSchema
    );

    this.tools = toolsResponse.tools;
    console.log(`🔧 ${this.tools.length}個のツールが利用可能です:`);
    this.tools.forEach((tool, index) => {
      console.log(`   ${index + 1}. ${tool.name} - ${tool.description || "説明なし"}`);
    });
    console.log();
  }

  /**
   * ツールを呼び出す
   */
  async callTool(toolName: string, args: Record<string, unknown>): Promise<string> {
    console.log(`🔨 ツール実行: ${toolName}(${JSON.stringify(args)})`);

    const result = await this.client.request(
      {
        method: "tools/call",
        params: {
          name: toolName,
          arguments: args,
        },
      },
      CallToolResultSchema
    );

    const content = result.content[0];
    if (content.type === "text") {
      return content.text;
    }
    return JSON.stringify(content);
  }

  /**
   * LLMと対話してツール呼び出しを処理
   */
  async processUserMessage(userMessage: string): Promise<string> {
    // ユーザーメッセージを会話履歴に追加
    this.conversationHistory.push({
      role: "user",
      content: userMessage,
    });

    // OpenAI Function Calling形式にツールを変換
    const openaiTools = this.tools.map(convertMCPToolToOpenAIFunction);

    let response = await this.openai.chat.completions.create({
      model: process.env.MODEL_NAME || "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content:
            "あなたは親切な計算アシスタントです。ユーザーの計算要求を理解し、適切な計算ツールを使用して回答してください。",
        },
        ...this.conversationHistory,
      ],
      tools: openaiTools,
      tool_choice: "auto",
    });

    let assistantMessage = response.choices[0].message;

    // ツール呼び出しが必要な場合
    while (assistantMessage.tool_calls && assistantMessage.tool_calls.length > 0) {
      // アシスタントのメッセージを履歴に追加
      this.conversationHistory.push(assistantMessage);

      // 各ツール呼び出しを処理
      for (const toolCall of assistantMessage.tool_calls) {
        if (toolCall.type === "function") {
          const toolName = toolCall.function.name;
          const toolArgs = JSON.parse(toolCall.function.arguments);

          // MCPサーバーのツールを呼び出し
          const toolResult = await this.callTool(toolName, toolArgs);

          // ツールの結果を会話履歴に追加
          this.conversationHistory.push({
            role: "tool",
            tool_call_id: toolCall.id,
            content: toolResult,
          });
        }
      }

      // ツール結果を含めて再度LLMに問い合わせ
      response = await this.openai.chat.completions.create({
        model: process.env.MODEL_NAME || "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content:
              "あなたは親切な計算アシスタントです。ユーザーの計算要求を理解し、適切な計算ツールを使用して回答してください。",
          },
          ...this.conversationHistory,
        ],
        tools: openaiTools,
        tool_choice: "auto",
      });

      assistantMessage = response.choices[0].message;
    }

    // 最終的なアシスタントの応答を履歴に追加
    this.conversationHistory.push(assistantMessage);

    return assistantMessage.content || "応答がありませんでした。";
  }

  /**
   * インタラクティブモードで実行
   */
  async runInteractive(): Promise<void> {
    const rl = readline.createInterface({ input, output });

    console.log("🤖 LLM統合計算機クライアント");
    console.log("自然言語で計算を依頼できます!");
    console.log("例: '10と5を足して', '2の8乗は?', '100を4で割って'\n");
    console.log("終了するには 'quit', 'exit', 'q' を入力してください。\n");

    let running = true;

    while (running) {
      try {
        const userInput = await rl.question("あなた: ");

        if (
          userInput.toLowerCase() === "quit" ||
          userInput.toLowerCase() === "exit" ||
          userInput.toLowerCase() === "q"
        ) {
          running = false;
          console.log("\n👋 終了します...");
          continue;
        }

        if (!userInput.trim()) {
          continue;
        }

        // LLMで処理
        const response = await this.processUserMessage(userInput);
        console.log(`\n🤖 アシスタント: ${response}\n`);
      } catch (error) {
        console.error(`❌ エラー: ${(error as Error).message}\n`);
      }
    }

    rl.close();
  }

  /**
   * クリーンアップ
   */
  async cleanup(): Promise<void> {
    await this.client.close();
    console.log("接続を終了しました。\n");
  }
}

/**
 * メイン関数
 */
async function main() {
  const client = new LLMCalculatorClient();

  try {
    await client.connectToServer();
    await client.runInteractive();
  } catch (error) {
    console.error("❌ エラーが発生しました:", error);
    process.exit(1);
  } finally {
    await client.cleanup();
  }
}

main();
