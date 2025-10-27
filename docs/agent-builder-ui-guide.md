# Agent Builder UI ガイド - 画面の見方

## 📍 Agent Builder タブの構造

Agent Builderタブは通常、以下のような構造になっています：

```
┌─────────────────────────────────────────────────┐
│ Agent (Prompt) Builder                          │
├─────────────────────────────────────────────────┤
│                                                 │
│ 📝 Agent Configuration                          │
│ ┌─────────────────────────────────────────┐    │
│ │ Name: [Calculator Agent          ]      │    │
│ │ Model: [OpenAI GPT-4o (via GitHub) ▼]   │    │
│ └─────────────────────────────────────────┘    │
│                                                 │
│ 💬 System Prompt                                │
│ ┌─────────────────────────────────────────┐    │
│ │ (テキストエリア)                          │    │
│ │                                          │    │
│ │ You are a helpful assistant...          │    │
│ │                                          │    │
│ └─────────────────────────────────────────┘    │
│ [🔄 Generate] ← これが Generate ボタン          │
│                                                 │
│ 👤 User Prompt                                  │
│ ┌─────────────────────────────────────────┐    │
│ │ 質問をここに入力...                       │    │
│ └─────────────────────────────────────────┘    │
│ [▶ Run]                                        │
│                                                 │
│ 🔧 MCP Servers                                  │
│ ┌─────────────────────────────────────────┐    │
│ │ [+ MCP Server]                           │    │
│ │                                          │    │
│ │ calculator-mcp [Start] [Stop]            │    │
│ │   ├─ add                                 │    │
│ │   ├─ subtract                            │    │
│ │   ├─ multiply                            │    │
│ │   ├─ divide                              │    │
│ │   └─ power                               │    │
│ └─────────────────────────────────────────┘    │
│                                                 │
│ 📊 Response                                     │
│ ┌─────────────────────────────────────────┐    │
│ │ (エージェントの応答が表示される)           │    │
│ └─────────────────────────────────────────┘    │
└─────────────────────────────────────────────────┘
```

---

## 🔍 "Generate System Prompt" ボタンの場所

### パターン1: System Promptフィールドの下

最も一般的な場所：

```
System Prompt
┌────────────────────────────────────┐
│ (テキストエリア)                    │
│                                    │
└────────────────────────────────────┘
[🔄 Generate] または [Generate System Prompt]
```

### パターン2: System Promptフィールドの右上

一部のバージョンでは：

```
System Prompt                [🔄 Generate]
┌────────────────────────────────────┐
│ (テキストエリア)                    │
│                                    │
└────────────────────────────────────┘
```

### パターン3: "..." メニュー内

新しいバージョンでは：

```
System Prompt                     [⋮]
┌────────────────────────────────────┐
│ (テキストエリア)                    │
│                                    │
└────────────────────────────────────┘

[⋮] をクリックすると:
  - Generate System Prompt
  - Clear
  - Copy
```

---

## ❓ ボタンが見つからない場合の対処法

### 方法1: 手動でSystem Promptを入力（推奨）

ボタンが見つからなくても、System Promptフィールドに直接入力できます：

**System Prompt フィールドに以下をコピー＆ペースト:**

```
You are a helpful and efficient math assistant.

When given a problem involving basic arithmetic operations, you use the available calculation tools to provide accurate results.

Available tools:
- add: Add two numbers
- subtract: Subtract one number from another
- multiply: Multiply two numbers
- divide: Divide one number by another (handles division by zero)
- power: Calculate exponentiation

Always:
1. Analyze the user's question
2. Use the appropriate tool(s)
3. Show your work step by step
4. Provide a clear final answer

Example:
User: "Calculate 3 × 5 + 10"
You should:
- Call multiply(3, 5) → 15
- Call add(15, 10) → 25
- Respond: "First, 3 × 5 = 15. Then, 15 + 10 = 25. The answer is 25."
```

### 方法2: AI Toolkit拡張機能を更新

```
1. VS Code 拡張機能パネルを開く
2. "AI Toolkit" を検索
3. 更新があれば "Update" をクリック
4. VS Codeをリロード
```

### 方法3: 新しいエージェントを作成し直す

```
1. 現在のエージェントを削除（Delete Agent）
2. "+ New Agent" で新規作成
3. UIが更新される可能性があります
```

---

## 🎯 実際の操作手順（ボタンなしバージョン）

Generate ボタンが見つからない場合、以下の手順で進めてください：

### ステップ1: 新しいエージェントを作成

```
1. Agent Builderタブ上部の "+ New Agent" をクリック
2. Name: "Calculator Agent"
3. Model: "OpenAI GPT-4o (via GitHub)" を選択
```

### ステップ2: System Promptを手動入力

**System Prompt フィールド** に以下を入力：

```
You are a helpful math assistant. Use the available calculation tools (add, subtract, multiply, divide, power) to provide accurate results. Always use the tools for calculations, never calculate directly.
```

### ステップ3: MCPサーバーを追加

```
1. 下にスクロールして "MCP Servers" セクションを探す
2. "+ MCP Server" ボタンをクリック
3. ドロップダウンから "calculator-mcp" を選択
   （または "+ Add Server" → "Select from existing .vscode/mcp.json servers"）
4. "Start" ボタンでサーバーを起動
```

### ステップ4: テスト

**User Prompt フィールド** に入力：

```
15 + 27 はいくつですか？
```

**"Run" ボタン** をクリック

---

## 📸 スクリーンショットで確認する場所

Agent Builderタブで以下を確認してください：

### 確認1: タブが正しく開いているか

```
タブバー:
[Explorer] [Search] [Source Control] [Agent (Prompt) Builder] ← このタブ
```

### 確認2: 主要セクションの存在

以下のセクションが表示されているはずです：
- ✅ Agent Configuration（名前とモデル）
- ✅ System Prompt（大きなテキストエリア）
- ✅ User Prompt（質問入力欄）
- ✅ MCP Servers（サーバー一覧）
- ✅ Run ボタン

### 確認3: System Promptフィールドの周辺

System Promptのテキストエリアの：
- 上部
- 下部
- 右上の "..." メニュー

これらの場所に Generate 関連のボタンがないか確認してください。

---

## 🔧 代替手段

### AI Toolkit の別の機能を使う

AI Toolkitには他にも機能があります：

```
1. サイドバーの AI Toolkit アイコンをクリック
2. Tools セクションを展開
3. 以下のいずれかを選択:
   - Agent Builder (これが現在のツール)
   - Prompt Library (プロンプトテンプレート集)
   - Model Playground (モデルをテストする場所)
```

### システムプロンプトテンプレート

以下のテンプレートをそのまま使用できます：

**シンプル版:**
```
You are a math assistant. Use the calculation tools to solve problems.
```

**詳細版:**
```
You are a professional mathematics assistant.

Your role:
- Solve arithmetic problems using available tools
- Show your work step by step
- Explain your reasoning clearly

Available tools:
- add(a, b): Addition
- subtract(a, b): Subtraction
- multiply(a, b): Multiplication
- divide(a, b): Division
- power(base, exponent): Exponentiation

Always use tools for calculations. Never calculate directly.
```

**多言語対応版:**
```
あなたは数学アシスタントです。

役割:
- 利用可能なツールを使って算術問題を解決
- 計算過程を段階的に示す
- 明確に説明する

利用可能なツール:
- add(a, b): 足し算
- subtract(a, b): 引き算
- multiply(a, b): 掛け算
- divide(a, b): 割り算
- power(base, exponent): べき乗

必ずツールを使って計算してください。直接計算しないでください。
```

---

## 💡 次のステップ

Generate ボタンの有無に関わらず、以下ができていればOKです：

- ✅ System Prompt が設定されている
- ✅ MCP Server (calculator-mcp) が接続されている
- ✅ User Prompt で質問できる
- ✅ Run ボタンで実行できる

これらが揃っていれば、エージェントは正常に動作します！

---

## ❓ まだ見つからない場合

以下の情報を教えてください：

1. **AI Toolkit のバージョン**
   - 拡張機能パネルで確認できます

2. **Agent Builderタブに表示されているもの**
   - どのようなフィールドやボタンが見えますか？

3. **VS Code のバージョン**
   - Help → About

これらの情報があれば、より正確なガイダンスを提供できます！
