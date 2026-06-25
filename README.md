# shotlingua-lp-assets

ShotLingua の LP(ホームページ)で使う画像・動画の **public** アセット置き場。
CodePen 無料版はローカルファイルを読めないため、ここに置いて **RAW URL** で参照する。

## フォルダ構成
```
assets/
  images/   … 画像(人物ポートレート・スクショ・動画ポスター)
  videos/   … 動画(mp4)
assets.js   … LP側で読み込むアセット一括管理(ASSETS定数 + 自動適用 + フォールバック)
demo.html   … 使い方の実演ページ
```

## 命名ルール
- 英数字小文字 + ハイフン区切り(kebab-case)。用途が分かる名前にする。
- 例: `person-en-woman.jpg` / `hero-loop.mp4` / `chat-demo-language-select.png`

## いま入っている素材
| ファイル | 種類 | 内容 |
|---|---|---|
| `assets/images/person-en-woman.jpg` | 画像 | 巻き毛・白T・英語話者風の女性 |
| `assets/images/person-ko-man.jpg` | 画像 | 水色シャツ・韓国系の男性 |
| `assets/images/person-jp-woman.jpg` | 画像 | 黄色トップス・日本人女性風 |
| `assets/images/person-asia-woman.jpg` | 画像 | 黒髪ロング・東アジア女性 |
| `assets/images/video-poster.svg` | 画像 | 動画ポスター(黒画面防止のブランド背景・暫定) |
| `assets/videos/hero-loop.mp4` | 動画 | ヒーロー用ループ(AI生成) |
| `assets/videos/feed-demo.mp4` | 動画 | 動画シェア/フィードのデモ(AI生成) |
| `assets/videos/connect-demo.mp4` | 動画 | つながる/会話のデモ(AI生成) |

> 動画名は「LPでの役割」で付けてある。実際の中身に合わせて変えたい場合はリネームして、
> `assets.js` の `ASSETS` のパスも合わせる。

## RAW URL の形式(重要)
- 通常URL(blob)は**使わない**:
  `https://github.com/<USER>/shotlingua-lp-assets/blob/main/assets/images/x.jpg` ← HTMLが返る
- 使うのは **RAW URL**:
  `https://raw.githubusercontent.com/<USER>/shotlingua-lp-assets/main/assets/images/x.jpg`
- blob→raw 変換: `github.com`→`raw.githubusercontent.com`、`/blob/` を消す。
- `assets.js` の `RAW()` がパスから自動で raw URL を組み立てる。**`GH.user` を自分のユーザー名に変えるだけ。**

## GitHub に上げる手順(public 必須)
```bash
cd ~/Developer/shotlingua-lp-assets
# 既に git init / commit 済み。リモートを作って push するだけ:

# (A) GitHub CLI がある場合
gh repo create shotlingua-lp-assets --public --source=. --remote=origin --push

# (B) 手動の場合: github.com で "shotlingua-lp-assets"(Public)を作成 → 
git remote add origin https://github.com/<USER>/shotlingua-lp-assets.git
git branch -M main
git push -u origin main
```
push 後、`assets.js` の `GH.user` を `<USER>` に変更すれば全 RAW URL が有効になる。

## 素材を追加する手順
1. `assets/images/` か `assets/videos/` に kebab-case 名で置く。
2. `git add . && git commit -m "add asset" && git push`。
3. `assets.js` の `ASSETS` に1行追加: `キー名: RAW("assets/images/ファイル名"),`。
4. HTML側で `data-img="キー名"` / `data-video="キー名" data-poster="ポスターキー"` で参照。

## 動画のルール
- mp4 を使う。autoplay する動画は `muted` + `playsinline`(`assets.js` が自動付与)。
- 必ず poster を設定(黒画面防止)。今は `video-poster.svg`。実フレームの jpg を作ったら
  `assets/images/` に置いて `ASSETS.*Poster` を差し替える(例: `ffmpeg -i x.mp4 -vframes 1 x-poster.jpg`)。
- 動画が重い場合は別途圧縮した mp4 に差し替える(同じファイル名で置き換えれば URL 変更不要)。
