# sugarbit official website

**近未来を描く、宇宙を浮かぶAIデジタルアーティスト「sugarbit（シュガービット）」の公式サイトです。**

🌐 https://sugarbit.enoki.xyz/

---

## 概要

- HTML / CSS / JavaScript だけで作った静的サイト（ビルド不要・外部ライブラリなし）
- `index.html` 1ファイルで動作
- シングル・アルバムのディスコグラフィー表示と、ページ内の音楽プレイヤーを搭載
- スマートフォン対応（レスポンシブ）
- ロック画面・通知からの再生操作に対応（Media Session API）
- PWA対応（ホーム画面・デスクトップにアプリとして追加可能、オフラインでもページを表示）

## ページ構成

| セクション  | 内容                                                       |
| ----------- | ---------------------------------------------------------- |
| トップ      | ロゴ、キャッチフレーズ、角砂糖キューブのビジュアル         |
| ABOUT       | プロフィール、スペック表                                   |
| DISCOGRAPHY | 作品一覧（すべて／シングル／アルバムで絞り込み）、曲の再生 |
| LINKS       | 配信サービス・SNSへのリンク                                |

## ディレクトリ構成

```
sugarbit-homepage/
├── index.html            # サイト本体
├── ogp.png               # SNSでシェアされたときのサムネイル（1200×630）
├── favicon.ico           # ファビコン（16/32/48/64px入り）
├── favicon.svg           # ファビコン（対応ブラウザ用のベクター版）
├── apple-touch-icon.png  # iPhoneのホーム画面アイコン（180×180）
├── manifest.webmanifest  # PWAの設定（アプリ名・色・アイコン）
├── sw.js                 # Service Worker（キャッシュ・オフライン対応）
├── icons/
│   ├── icon-192.png      # PWAアイコン（192×192）
│   ├── icon-512.png      # PWAアイコン（512×512）
│   └── maskable-512.png  # Android用のマスカブルアイコン（512×512）
├── img/
│   ├── jacket.png        # アーティストジャケ写（3000×3000・配信サービス提出用）
│   ├── jacket-1000.jpg   # アーティストジャケ写（1000×1000・Web掲載用）
│   └── icon-512.png      # SNSプロフィールなどに使える正方形アイコン（512×512）
├── music/                # 音源（mp3）※必要になったら作成
├── Dockerfile            # Apache（httpd）イメージの定義
├── compose.yml           # Docker Compose 設定
├── .dockerignore         # イメージに含めないファイル
├── docker/
│   └── sugarbit.conf     # Apache の追加設定（MIME・圧縮・キャッシュ・ヘッダー）
└── README.md
```

作品ごとのジャケ画像は `img/` に置き、`RELEASES` の `cover` にパスを指定してください。

## 曲・作品の追加方法

`index.html` 内の `<script>` の先頭にある `RELEASES` 配列を編集します。
**配列の上にあるものほど新しい作品** として表示され、トップの「最新曲を聴く」ボタンは、先頭から最初に見つかった再生できる曲を再生します。

```js
const RELEASES = [
  {
    type: 'single', // 'single' または 'album'
    title: 'シングルタイトル',
    date: '2026.12.24', // 表示用の文字列
    color: '#FF7EB6', // ジャケを自動生成するときのアクセントカラー
    cover: 'img/single01.jpg', // 空 '' ならキューブ柄のジャケを自動生成
    links: {
      // 空のURLは表示されない
      Spotify: 'https://...',
      'Apple Music': '',
      'YouTube Music': '',
    },
    tracks: [
      { title: '曲名', src: 'music/single01.mp3' }, // src が空なら「準備中」表示
    ],
  },
]
```

### 配信・SNSリンク

同じく `<script>` 内の `LINKS` 配列を編集します。`url` が空のものは「準備中」と表示されます。

```js
const LINKS = [
  { label: 'Spotify', url: 'https://...' },
  { label: 'X', url: 'https://...' },
]
```

### プロフィール

`ABOUT` セクションの `[ここにプロフィール文を入れてください…]`、`[ジャンル]`、`[デビュー年月]` を直接書き換えてください。

## 公開前チェックリスト

- [ ] `RELEASES` に実際の作品・曲名・音源パスを入れる
- [ ] `LINKS` に配信サービス・SNSのURLを入れる
- [ ] ABOUT のプレースホルダー（`[ ]` で囲まれた部分）を書き換える
- [ ] スマートフォン実機で表示・再生を確認する

## PWA について

- 対応ブラウザ（Chrome / Edge など）では、ヘッダーに **「アプリを追加」** ボタンが表示されます
- iPhone / iPad は Safari の共有メニュー →「ホーム画面に追加」
- 一度開いたページはオフラインでも表示できます（音源はキャッシュせず、常にネットワークから再生）
- Service Worker は **HTTPS** または `localhost` でのみ動作します（`index.html` を直接開いた場合は無効）

### 更新時の注意

- `index.html` の変更（曲の追加など）は、次にページを開いたときに自動で反映されます
- 画像・アイコン・`sw.js` 内の `PRECACHE` に入っているファイルを差し替えたときは、`sw.js` 冒頭の `VERSION`（例：`'v1'` → `'v2'`）を上げてください

## ローカルでの確認

`index.html` をブラウザで直接開いても表示できますが、PWA・音源の再生まで確認する場合は簡易サーバーを立ててください。

```bash
# Python がある場合
python -m http.server 8000
# → http://localhost:8000 を開く
```

## デプロイ

静的ファイルを置けるサーバーならどこでも動きます。

### Docker（Apache）で動かす

```bash
# ビルドして起動（http://localhost:7895 で公開）
docker compose up -d --build

# 停止
docker compose down
```

- ポートは `compose.yml` の `"7895:80"` で変更できます
- `index.html` や画像を更新したら `docker compose up -d --build` で再ビルドしてください
- 音源だけ頻繁に入れ替える場合は、`compose.yml` の `volumes` のコメントを外すと `./music` を直接マウントできます（再ビルド不要）
- Apache の設定（`docker/sugarbit.conf`）で以下を行っています
  - `.webmanifest` などの MIME タイプ設定
  - HTML / CSS / JS / SVG の gzip 圧縮
  - 画像・音源のブラウザキャッシュ、`index.html`・`sw.js`・`manifest.webmanifest` は常に最新を確認（PWAの更新対策）
  - セキュリティヘッダー付与、ディレクトリ一覧の無効化、`README.md` などへのアクセス拒否
- **PWA は HTTPS 必須** です。コンテナ自体は HTTP（80番）なので、前段のリバースプロキシ（nginx / Caddy / Cloudflare Tunnel など）で `sugarbit.enoki.xyz` の HTTPS を終端し、このコンテナへ転送してください

### GitHub Pages を使う場合（例）

1. このリポジトリを GitHub に push
2. **Settings → Pages** で公開ブランチ（例：`main` / root）を選択
3. **Custom domain** に `sugarbit.enoki.xyz` を設定（リポジトリ直下に `CNAME` ファイルが作られます）
4. DNS で `sugarbit` の CNAME レコードを `<GitHubユーザー名>.github.io` に向ける
5. **Enforce HTTPS** にチェック

## 使用フォント

[Google Fonts](https://fonts.google.com/) から読み込んでいます。

- Unbounded（英字ロゴ・見出し）
- M PLUS Rounded 1c（日本語本文）
- JetBrains Mono（数字・ラベル）

## クレジット

- Artist: **sugarbit**
- Produced by **[エノキ電気 ENOKI ELECTRONICS](https://enoki.xyz)**
