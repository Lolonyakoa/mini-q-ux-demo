# MiniQ Ops Knowledge Vol.0 Deploy Notes

## 公開先

- 想定URL: `https://www.miniqops.com/knowledge_vol0/`
- 配置先: `public_html/knowledge_vol0/`

## フォルダ構成

- `index.html`: 公開トップ
- `app.jsx`: カラーシステム本体
- `files/`: チーム共有ファイル置き場
- `files/index.html`: 資料一覧ページ
- `.htaccess`: ディレクトリ既定設定

## hosting.com へのアップ方法

1. cPanel にログインする
2. `File Manager` を開く
3. `public_html` の下に `knowledge_vol0` フォルダを作る
4. このフォルダの中身をすべて `public_html/knowledge_vol0/` にアップロードする
5. `https://www.miniqops.com/knowledge_vol0/` へアクセスして表示確認する

## 今後ファイルを増やすとき

1. 新しい資料を `files/` にアップロードする
2. `files/index.html` にリンクを1行追加する
3. 必要なら `app.jsx` 側にも導線を追加する

## 注意

- 親サイトが WordPress の場合でも、通常は既存ディレクトリとしてそのまま配信されます
- もし `knowledge_vol0` で 404 になる場合は、親の `.htaccess` やキャッシュ設定を確認してください
- この構成はビルド不要の静的サイトです
