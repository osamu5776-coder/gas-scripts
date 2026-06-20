# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

Google Apps Script (GAS) プロジェクト。[clasp](https://github.com/google/clasp) を使ってローカル開発し、Google Drive 上のスクリプトへデプロイする。

## 開発コマンド

```bash
# Google アカウントにログイン（初回のみ）
npx clasp login

# スクリプトをローカルに取得
npx clasp pull

# ローカルの変更を Google Apps Script にプッシュ
npx clasp push

# ウェブアプリ・API としてデプロイ
npx clasp deploy

# スクリプトエディタをブラウザで開く
npx clasp open
```

## Git 運用ルール

**コードを変更するたびに必ず GitHub へプッシュすること。**

```bash
git add .
git commit -m "<変更内容の要約>"
git push
```

- コミットメッセージは日本語でも英語でもよい
- `clasp push`（GAS へのデプロイ）と `git push`（GitHub へのバックアップ）は別々の操作であり、両方を実施すること
- GAS 側の変更（`clasp push`）を行った後、必ず `git push` も実行する

## プロジェクト構成

`.clasp.json` にスクリプト ID とルートディレクトリが定義される。`appsscript.json` にランタイムバージョン・スコープ（OAuth 権限）が定義される。

TypeScript を使う場合は `tsconfig.json` を配置し、clasp が自動的にトランスパイルする。

## clasp 設定例

```json
// .clasp.json
{
  "scriptId": "<YOUR_SCRIPT_ID>",
  "rootDir": "./src"
}
```

```json
// appsscript.json
{
  "timeZone": "Asia/Tokyo",
  "dependencies": {},
  "exceptionLogging": "STACKDRIVER",
  "runtimeVersion": "V8"
}
```
