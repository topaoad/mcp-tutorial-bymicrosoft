# AI Toolkit Agent Builder 完全ガイド

## 📖 目次

1. [Agent Builderとは](#agent-builderとは)
2. [前提条件と準備](#前提条件と準備)
3. [エージェントの作成手順](#エージェントの作成手順)
4. [MCPサーバーの接続](#mcpサーバーの接続)
5. [エージェントのテスト](#エージェントのテスト)
6. [トラブルシューティング](#トラブルシューティング)

---

## Agent Builderとは

**Agent Builder**は、VS CodeのAI Toolkit拡張機能に含まれる、AIエージェントを簡単に作成・テストできるツールです。

### 主な機能

- ✅ ノーコードでAIエージェントを作成
- ✅ MCPサーバーのツールをエージェントに統合
- ✅ GPT-4oなどの最新AIモデルを使用
- ✅ システムプロンプトの自動生成
- ✅ リアルタイムテストとデバッグ

### エージェントの仕組み

```
┌──────────────────────────────────────────────────┐
│             Agent Builder                        │
│                                                  │
│  ┌─────────────┐        ┌──────────────────┐   │
│  │ User Prompt │───────►│  AI Model        │   │
│  │             │        │  (GPT-4o)        │   │
│  └─────────────┘        └────────┬─────────┘   │
│                                  │             │
│  ┌─────────────┐                ▼             │
│  │   System    │        ┌──────────────────┐   │
│  │   Prompt    │───────►│ Tool Selection   │   │
│  └─────────────┘        └────────┬─────────┘   │
│                                  │             │
│  ┌─────────────┐                ▼             │
│  │ MCP Server  │        ┌──────────────────┐   │
│  │  (Tools)    │◄───────│  Execute Tool    │   │
│  └─────────────┘        └────────┬─────────┘   │
│                                  │             │
│                                  ▼             │
│                          ┌──────────────────┐   │
│                          │  Final Response  │   │
│                          └──────────────────┘   │
└──────────────────────────────────────────────────┘
```

---

## 前提条件と準備

### 1. 必要なもの

- ✅ Visual Studio Code
- ✅ AI Toolkit拡張機能（VS Code Extensions）
- ✅ GitHub アカウント（GitHub Models経由でGPT-4oを使用）
- ✅ 動作するMCPサーバー（このプロジェクトのCalculator MCP）

### 2. AI Toolkit拡張機能のインストール

```
1. VS Codeを開く
2. 拡張機能パネル (Cmd+Shift+X / Ctrl+Shift+X)
3. "AI Toolkit" を検索
4. "AI Toolkit for Visual Studio Code" をインストール
```

### 3. GPT-4oモデルの追加

```
1. アクティビティバーから AI Toolkit アイコンをクリック
2. Model Catalog セクションで "Models" を選択
3. 検索バーに "OpenAI GPT-4o" を入力
4. "OpenAI GPT-4o (via GitHub)" を見つける
5. "+ Add" をクリックして My Models に追加
```

### 4. Calculator MCPサーバーの確認

既に実装済みのCalculator MCPサーバーが使用できます：

```bash
# サーバーがビルドされているか確認
ls build/index.js

# なければビルド
npm run build
```

---

## エージェントの作成手順

### ステップ1: Agent Builderを開く

```
1. VS Codeのアクティビティバーから AI Toolkit アイコンをクリック
2. Tools セクションで "Agent (Prompt) Builder" を選択
3. Agent Builder タブが開く
```

### ステップ2: 新しいエージェントを作成

Agent Builderタブで：

```
1. "+ New Agent" ボタンをクリック
2. Agent Name: "Calculator Agent" と入力
3. Model フィールドで "OpenAI GPT-4o (via GitHub)" を選択
4. エージェントが作成される
```

### ステップ3: システムプロンプトを設定

**方法1: 自動生成（推奨）**

```
1. Prompts セクションで "Generate system prompt" ボタンをクリック
2. プロンプト説明を入力:

   "あなたは役立つ効率的な数学アシスタントです。
    ユーザーから基本的な算術の問題が与えられた場合、
    利用可能な計算ツール（加算、減算、乗算、除算、べき乗）を使用して
    正しい結果を返答します。"

3. "Generate" ボタンをクリック
4. 生成されたシステムプロンプトが表示される
```

**方法2: 手動入力**

System Prompt フィールドに直接入力：

```
You are a helpful and efficient math assistant.
When given a problem involving basic arithmetic operations,
you use the available calculation tools (add, subtract, multiply, divide, power)
to provide accurate results.

Always:
- Use the appropriate tool for each operation
- Show your work step by step
- Provide clear explanations
- Handle edge cases (like division by zero) gracefully
```

---

## MCPサーバーの接続

### ステップ4: 既存のMCPサーバーを接続

Agent Builderタブで：

```
1. MCP Servers セクションで "+ MCP Server" ボタンをクリック
2. "+ Add Server" を選択
3. "Select from existing .vscode/mcp.json servers" を選択
4. リストから "calculator-mcp" を選択
5. サーバーが追加される
```

**mcp.jsonの内容（自動的に読み込まれる）:**
```json
{
  "servers": {
    "calculator-mcp": {
      "type": "stdio",
      "command": "node",
      "args": ["build/index.js"]
    }
  }
}
```

### ステップ5: サーバーを起動

```
1. MCP Servers セクションで "calculator-mcp" の横にある "Start" ボタンをクリック
2. サーバーのステータスが "Running" になる
3. 利用可能なツール一覧が表示される:
   - add
   - subtract
   - multiply
   - divide
   - power
```

---

## エージェントのテスト

### ステップ6: エージェントを実行

Agent Builderタブで：

#### テスト1: 基本的な計算

**User Prompt:**
```
15 + 27 はいくつですか？
```

**実行:**
```
1. User prompt フィールドに入力
2. "Run" ボタンをクリック
3. エージェントの応答を確認
```

**期待される動作:**
```
1. エージェントが "add" ツールを選択
2. パラメータ: a=15, b=27
3. ツールを実行
4. 結果: "15 + 27 = 42"
5. エージェントが結果を説明
```

#### テスト2: 複雑な計算

**User Prompt:**
```
3つの商品をそれぞれ25ドルで購入し、20ドルの割引を使用しました。
いくら支払いましたか？
```

**期待される動作:**
```
1. エージェントが計算手順を理解
2. "multiply" ツールを呼び出し: 3 × 25 = 75
3. "subtract" ツールを呼び出し: 75 - 20 = 55
4. 最終回答: "55ドルを支払います"
```

#### テスト3: べき乗計算

**User Prompt:**
```
2の8乗を計算してください
```

**期待される動作:**
```
1. "power" ツールを選択
2. パラメータ: base=2, exponent=8
3. 結果: "2^8 = 256"
```

#### テスト4: エラーハンドリング

**User Prompt:**
```
10を0で割るとどうなりますか？
```

**期待される動作:**
```
1. "divide" ツールを呼び出し
2. ツールがエラーを返す: "Division by zero is not allowed"
3. エージェントがエラーを説明
4. ユーザーに適切なフィードバック
```

### ステップ7: デバッグモード

より詳細な情報を確認するには：

```
1. Agent Builder タブの右上にある "..." (More Actions) をクリック
2. "Show Debug Info" を選択
3. 以下の情報が表示される:
   - ツール呼び出しの詳細
   - パラメータの値
   - ツールの実行結果
   - エージェントの思考プロセス
```

---

## トラブルシューティング

### 問題1: MCPサーバーが起動しない

**症状:**
```
Error: Cannot find module 'build/index.js'
```

**解決策:**
```bash
# サーバーをビルド
npm run build

# ビルドファイルが存在するか確認
ls build/index.js
```

### 問題2: ツールが表示されない

**症状:**
```
MCP Server is running but no tools are shown
```

**解決策:**
```
1. サーバーを停止: "Stop" ボタンをクリック
2. VS Codeをリロード: Cmd+R / Ctrl+R
3. Agent Builderを再度開く
4. サーバーを再起動: "Start" ボタンをクリック
```

### 問題3: エージェントがツールを使用しない

**症状:**
```
エージェントが直接計算して、ツールを呼び出さない
```

**解決策:**
```
システムプロンプトを更新:

"You MUST use the available calculation tools for ALL math operations.
Never perform calculations directly.
Always call the appropriate tool (add, subtract, multiply, divide, power)."
```

### 問題4: GitHub Models認証エラー

**症状:**
```
Error: Authentication required for GitHub Models
```

**解決策:**
```
1. GitHub にログイン
2. AI Toolkit で GitHub アカウントを接続
3. Settings → AI Toolkit → GitHub Models
4. "Sign in with GitHub" をクリック
```

### 問題5: macOSでの依存関係エラー

**症状:**
```
Python環境でエラーが発生（Pythonサーバーを使用する場合）
```

**解決策:**
```
# TypeScriptサーバーを使用（既に実装済み）
このプロジェクトではTypeScript版を使用しているため、
Pythonの問題は発生しません。
```

---

## 高度な使い方

### カスタムシステムプロンプト

より詳細な動作を定義：

```
You are a professional mathematics assistant with expertise in arithmetic operations.

**Your Capabilities:**
- Addition (add tool)
- Subtraction (subtract tool)
- Multiplication (multiply tool)
- Division (divide tool, with zero-check)
- Exponentiation (power tool)

**Your Behavior:**
1. Always analyze the user's question first
2. Identify the required operations
3. Call the appropriate tools in the correct sequence
4. Show your work step by step
5. Provide a clear final answer
6. Handle errors gracefully and explain them to the user

**Example:**
User: "Calculate 3 × 5 + 10"
You should:
1. Call multiply(3, 5) → 15
2. Call add(15, 10) → 25
3. Respond: "First, 3 × 5 = 15. Then, 15 + 10 = 25. The answer is 25."
```

### 複数のMCPサーバーを使用

異なる機能を持つ複数のサーバーを接続：

```json
{
  "servers": {
    "calculator-mcp": {
      "type": "stdio",
      "command": "node",
      "args": ["build/index.js"]
    },
    "weather-mcp": {
      "type": "stdio",
      "command": "python",
      "args": ["weather_server.py"]
    }
  }
}
```

エージェントは両方のサーバーのツールを使用できます。

---

## まとめ

### Agent Builderの利点

- ✅ ノーコードでAIエージェント作成
- ✅ MCPツールの簡単な統合
- ✅ リアルタイムテストとデバッグ
- ✅ GPT-4oなど最新モデルの活用
- ✅ 視覚的なインターフェース

### 推奨ワークフロー

```
1. MCPサーバーを実装・テスト
2. Agent Builderで新しいエージェントを作成
3. システムプロンプトを生成・調整
4. MCPサーバーを接続
5. エージェントをテストして動作確認
6. システムプロンプトを最適化
7. 本番環境でデプロイ
```

### 次のステップ

1. **より複雑なツールを追加**: ファイル操作、API呼び出し等
2. **マルチステップタスク**: 複数のツールを組み合わせた複雑な操作
3. **エージェントの共有**: チームメンバーとエージェント設定を共有
4. **本番デプロイ**: Azure AI Agentサービスなどへのデプロイ

---

## 参考資料

- [AI Toolkit ドキュメント](https://aka.ms/aitoolkit)
- [GitHub Models](https://github.com/marketplace/models)
- [MCP 公式仕様](https://modelcontextprotocol.io/)
- このプロジェクトの他のドキュメント:
  - [README.md](../README.md)
  - [stdio トランスポート完全ガイド](./stdio-transport-guide.md)

---

**作成日**: 2025年
**対象**: AI Toolkit Agent Builder ユーザー
**プロジェクト**: Calculator MCP Server
