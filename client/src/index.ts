#!/usr/bin/env node

import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import {
  CallToolResultSchema,
  ListToolsResultSchema,
} from "@modelcontextprotocol/sdk/types.js";
import type { Tool } from "@modelcontextprotocol/sdk/types.js";

async function main() {
  console.log("🚀 Starting MCP Calculator Client...\n");

  // Create stdio transport to connect to the calculator server
  const transport = new StdioClientTransport({
    command: "node",
    args: ["../build/index.js"], // Path to the calculator server
  });

  // Create MCP client
  const client = new Client(
    {
      name: "calculator-client",
      version: "1.0.0",
    },
    {
      capabilities: {},
    }
  );

  try {
    // Connect to the server
    console.log("📡 Connecting to Calculator MCP Server...");
    await client.connect(transport);
    console.log("✅ Connected successfully!\n");

    // List available tools
    console.log("🔧 Listing available tools...");
    const toolsResponse = await client.request(
      { method: "tools/list" },
      ListToolsResultSchema
    );

    console.log(
      `Found ${toolsResponse.tools.length} tools:\n`
    );
    toolsResponse.tools.forEach((tool: Tool, index: number) => {
      console.log(`${index + 1}. ${tool.name}`);
      console.log(`   Description: ${tool.description || "No description"}`);
    });
    console.log();

    // Test various calculator operations
    console.log("🧮 Testing calculator operations...\n");

    // Test 1: Addition
    console.log("Test 1: Addition (10 + 5)");
    const addResult = await client.request(
      {
        method: "tools/call",
        params: {
          name: "add",
          arguments: { a: 10, b: 5 },
        },
      },
      CallToolResultSchema
    );
    console.log(`Result: ${addResult.content[0].text}\n`);

    // Test 2: Subtraction
    console.log("Test 2: Subtraction (20 - 8)");
    const subtractResult = await client.request(
      {
        method: "tools/call",
        params: {
          name: "subtract",
          arguments: { a: 20, b: 8 },
        },
      },
      CallToolResultSchema
    );
    console.log(`Result: ${subtractResult.content[0].text}\n`);

    // Test 3: Multiplication
    console.log("Test 3: Multiplication (7 × 6)");
    const multiplyResult = await client.request(
      {
        method: "tools/call",
        params: {
          name: "multiply",
          arguments: { a: 7, b: 6 },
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
    console.log("Test 5: Power (2^8)");
    const powerResult = await client.request(
      {
        method: "tools/call",
        params: {
          name: "power",
          arguments: { base: 2, exponent: 8 },
        },
      },
      CallToolResultSchema
    );
    console.log(`Result: ${powerResult.content[0].text}\n`);

    // Test 6: Division by zero error handling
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
    process.exit(1);
  } finally {
    // Clean up
    await client.close();
    console.log("\n👋 Client disconnected. Goodbye!");
  }
}

main();
