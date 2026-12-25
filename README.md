# NOVA Proxy v2.0.3（難読化解除版 / Deobfuscated Fork）

> このリポジトリは [mangandade-hub/Nova-Proxy](https://github.com/mangandade-hub/Nova-Proxy) の fork で、難読化されていた JavaScript（文字列配列＋XOR デコード、制御フロー平坦化、演算子ヘルパー、短縮識別子）を解読・整形し、トップレベル識別子を意味の分かる名前にリネームした版です。挙動は元の v2.0.3 と同一であることを意図しています（`npm run check` 通過、文字列リテラル集合の比較、Worker ハンドラの応答比較で検証）。
>
> upstream の更新は GitHub Actions（`.github/workflows/sync-upstream.yml`）が毎日確認し、更新があれば自動で解読してこの fork に反映します。
>
> **元の著作権者: 満俺電池**（Original copyright holder: 満俺電池）
> **元リポジトリ: https://github.com/mangandade-hub/Nova-Proxy**
>
> ライセンスは元の Custom Non-Commercial Copyleft License のままです（`LICENSE` 参照）: 非商用利用・改変OK、**商用利用禁止**、改変版を再配布・公開する場合は同一ライセンスで完全なソースコードを公開し、元の著作権者のクレジットと元リポジトリへのリンクを明記すること。

Cloudflare Workers 上で動作するブラウザ型 Web プロキシ **NOVA Proxy**（`v2.0.3`）です。

## 主な機能

- URL 入力・Web 検索に対応したブラウザ型 UI（HTTPS 対応）
- 広告ブロック機能（強度切替・サイト別一時停止対応）
- タブ管理（ドラッグ並べ替え）・ブックマークバー・閲覧履歴・全画面表示
- User-Agent 切替・幅ドラッグ調整対応の設定パネル（`⚙`）

## デプロイ手順

```bash
npm run check
npm run deploy
```

デプロイ後、ブラウザで **Ctrl+F5**（スーパーリロード）を実行し、`/api/health` で `"version": "2.0.3"` が返ることを確認してください。

---
**License:** 非商用・個人利用・改変OK / **商用利用禁止** / 改変して公開する場合は**ソースコード開示必須**（詳細は `LICENSE` を参照）
