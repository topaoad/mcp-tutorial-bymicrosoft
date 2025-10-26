# クイックスタートガイド 🚀

LLM統合MCPクライアントをすぐに試す方法です!

## たった3ステップで開始

### 1️⃣ GitHub Tokenを取得

1. https://github.com/settings/tokens にアクセス
2. **"Generate new token (classic)"** をクリック
3. 適当な名前を付けて、**"Generate token"** をクリック
4. 表示されたトークンをコピー（`ghp_`で始まるやつ）

### 2️⃣ .envファイルを設定

```bash
cd client
cp .env.example .env
```

`.env`ファイルを開いて、GitHubトークンを貼り付け:

```env
GITHUB_TOKEN=ghp_あなたのトークンをここに貼り付け
MODEL_NAME=gpt-4o-mini
```

### 3️⃣ 実行!

```bash
npm run llm
```

## 使ってみよう 💬

プロンプトが表示されたら、自然言語で計算を依頼:

```
あなた: 10と5を足して

🔨 ツール実行: add({"a":10,"b":5})
🤖 アシスタント: 10と5を足した結果は15です。
```

## 試してみるプロンプト例

```
あなた: 2の8乗を計算して
あなた: 100を4で割って
あなた: 15かける7は?
あなた: 200から75を引いて
```

## 終了方法

```
あなた: quit
```

## トラブルシューティング

### サーバーに接続できない?

親ディレクトリでサーバーをビルドしてください:

```bash
cd ..
npm run build
cd client
npm run llm
```

### トークンエラー?

`.env`ファイルのトークンが正しいか確認してください。
`ghp_`で始まる正しい形式のトークンですか?

---

詳しい説明は以下を参照:
- **GitHub Tokenの設定**: `GITHUB_TOKEN_SETUP.md`
- **詳細ガイド**: `LLM_CLIENT_GUIDE.md`
- **READMEファイル**: `client/README.md`
