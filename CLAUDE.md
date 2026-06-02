# Customer Account UI Extensions Review Guidelines

## 必ず見ること(linter で取れない部分)

### API 使用

- `shopify.query` / `shopify.mutation` で返り値の `errors` を必ずハンドリングしているか
- Customer Account API の認可スコープが extension の target に対して妥当か
- `shopify.i18n.translate` のキーが locales/\*.json と一致しているか(typo, 未定義)
- API version (shopify.extension.toml の `api_version`) が固定されているか
- network_access 権限が必要最小限か(過剰な権限を要求していないか)

### Extension target / 設定

- `shopify.extension.toml` の target と実装ファイルが一致しているか
- target を変更/追加した場合、関連する設定(metafields, settings)が同期されているか
- 複数 target を扱う場合、共通ロジックが正しく抽出されているか

### React/Preact 実装

- `shopify` グローバルから取得した API クライアントを useEffect の外でキャッシュしているか
- Web components(s-button, s-stack 等)の props 名が camelCase でなく kebab-case の罠
  に陥っていないか
- 非同期処理中の unmount で setState が走らないか(AbortController または isMounted)
- フォーム送信の二重クリック防止(loading 状態管理)

### セキュリティ・PII

- customer.email, customer.phone などを console.log していないか
- 顧客データを extension 外部の自前 API に送る場合、明確な理由があるか
- メタフィールドの読み書きで private/public namespace を取り違えていないか

### パフォーマンス

- 初期描画前に必須でない fetch を await していないか(LCP に影響)
- 大きな依存を import していないか(bundle size, 拡張は軽量であるべき)
- ループ内で query を発行していないか(GraphQL の力で一括取得できないか)

## 見なくてよいこと(機械チェックに任せる)

- TypeScript の型エラー → tsc が検出
- ESLint ルール違反、未使用 import → eslint が検出
- フォーマット → prettier が検出
- 命名規約の好み
- コミットメッセージ
