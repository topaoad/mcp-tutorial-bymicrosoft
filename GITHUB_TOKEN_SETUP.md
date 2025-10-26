# GitHub Token を使った LLM統合クライアントのセットアップ

## 手順

### 1. GitHub Personal Access Token を取得

1. GitHubにログイン
2. https://github.com/settings/tokens にアクセス
3. **"Generate new token"** → **"Generate new token (classic)"** をクリック
4. 設定:
   - **Note**: `MCP Tutorial` (任意の名前)
   - **Expiration**: `90 days` (お好みで)
   - **Select scopes**: チェック不要（GitHub Modelsの利用には特別なスコープは不要）
5. **"Generate token"** をクリック
6. 表示されたトークンをコピー（⚠️ 一度しか表示されません！）

### 2. .env ファイルを作成

```bash
cd client
cp .env.example .env
```

### 3. .env ファイルを編集

`.env` ファイルを開いて、GitHubトークンを貼り付けます:

```env
# GitHub Models を使用
GITHUB_TOKEN=ghp_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx

# 使用するモデル
MODEL_NAME=gpt-4o-mini
```

### 4. 実行

```bash
# clientディレクトリにいることを確認
cd client

# LLMクライアントを実行
npm run llm
```

## 実行例

```
🔧 GitHub Models を使用します
📡 Calculator MCP Serverに接続中...
✅ サーバーに接続しました!

🔧 5個のツールが利用可能です:
   1. add - undefined
   2. subtract - undefined
   3. multiply - undefined
   4. divide - undefined
   5. power - undefined

🤖 LLM統合計算機クライアント
自然言語で計算を依頼できます!
例: '10と5を足して', '2の8乗は?', '100を4で割って'

終了するには 'quit', 'exit', 'q' を入力してください。

あなた:
```

## プロンプトの例

自然言語で計算を依頼してください:

```
あなた: 10と5を足して
🔨 ツール実行: add({"a":10,"b":5})
🤖 アシスタント: 10と5を足した結果は15です。

あなた: 2の8乗を計算して
🔨 ツール実行: power({"base":2,"exponent":8})
🤖 アシスタント: 2の8乗は256です。

あなた: 100を4で割ると?
🔨 ツール実行: divide({"a":100,"b":4})
🤖 アシスタント: 100を4で割ると25です。

あなた: 15かける7は?
🔨 ツール実行: multiply({"a":15,"b":7})
🤖 アシスタント: 15かける7は105です。

あなた: quit
👋 終了します...
```

## 様々なプロンプトパターン

以下のような自然な日本語で計算を依頼できます:

### 足し算
- 「10と5を足して」
- 「100に50を加えて」
- 「23プラス77は?」

### 引き算
- 「100から25を引いて」
- 「200マイナス150」
- 「50から12を引くと?」

### 掛け算
- 「12かける8」
- 「7×9は?」
- 「15と4を掛けて」

### 割り算
- 「100を5で割って」
- 「200÷4は?」
- 「81を9で割ると?」

### べき乗
- 「2の10乗」
- 「3の4乗を計算して」
- 「5を2乗して」

### 複雑な質問
- 「2の8乗から100を引いて、それを4で割った結果は?」
  - LLMが複数のツールを順番に呼び出して計算します

## トラブルシューティング

### トークンが無効

```
Error: Invalid token
```

→ GitHub Tokenを確認してください。`ghp_` で始まる正しいトークンですか?

### モデルが見つからない

```
Error: Model not found
```

→ `.env`の`MODEL_NAME`を確認してください。利用可能なモデル:
- `gpt-4o-mini` (推奨・高速)
- `gpt-4o`
- `gpt-4`

### サーバーに接続できない

```
Error: サーバーに接続できませんでした
```

→ 親ディレクトリのサーバーがビルドされているか確認:

```bash
cd ..
npm run build
cd client
npm run llm
```

## GitHub Models の利点

✅ **無料枠あり**: 一定量まで無料で使用可能
✅ **簡単**: GitHubアカウントがあればすぐ使える
✅ **高速**: Azure基盤で高速レスポンス
✅ **開発向け**: プロトタイプや学習に最適

## 次のステップ

- 異なるモデルを試す (`gpt-4o`, `gpt-4o-mini`)
- 会話履歴を活用した複雑な計算
- カスタムツールの追加
- エラーハンドリングの改善

## 参考資料

- [GitHub Models](https://github.com/marketplace/models)
- [Model Context Protocol](https://modelcontextprotocol.io/)
- [OpenAI Function Calling](https://platform.openai.com/docs/guides/function-calling)
