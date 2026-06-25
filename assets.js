/* =============================================================================
 * ShotLingua LP — アセット一括管理 (assets.js)
 * =============================================================================
 *
 * ■ この仕組みの目的
 *   LP内の画像・動画を「直接ベタ書きしない」で、ここ(ASSETS)に一括管理する。
 *   URLの差し替え・素材追加・差し替えをここ1か所でできるようにするための運用基盤。
 *
 * ■ 重要ルール(必読)
 *   - CodePen無料版ではローカルファイル(./img.png 等)を参照できない。
 *     → 画像/動画は GitHub の **public repository** に置き、その RAW URL を使う。
 *   - private repository は使わない(RAW URL が認証必須になり Web から開けない)。
 *   - GitHub の通常URL(blob)は使わない:
 *       NG: https://github.com/USER/REPO/blob/main/assets/images/x.jpg   ← HTMLページが返る
 *       OK: https://raw.githubusercontent.com/USER/REPO/main/assets/images/x.jpg ← ファイル本体
 *     ?raw=true 形式 (https://github.com/USER/REPO/blob/main/path?raw=true) も可。
 *   - 動画には必ず poster 画像を設定する(読み込み前/失敗時に黒画面にしない)。
 *   - 素材URLは下の ASSETS にまとめる(他の場所にURLをベタ書きしない)。
 *
 * ■ blob → raw 変換ルール
 *     https://github.com/<USER>/<REPO>/blob/<BRANCH>/<PATH>
 *   を
 *     https://raw.githubusercontent.com/<USER>/<REPO>/<BRANCH>/<PATH>
 *   に変える(`github.com`→`raw.githubusercontent.com`、`/blob/` を削除)。
 *   下の RAW() ヘルパーが <PATH> から自動でこの形を組み立てる。
 * ========================================================================== */

/* 1) GitHub の置き場所。**ここの user だけ自分のアカウントに変えれば全URLが通る。**
 *    リポジトリを push したら user を実際の GitHub ユーザー名にするだけ。 */
const GH = {
  user:   "waytogo-ta",           // GitHub ユーザー名(SSH認証で確認済み)
  repo:   "shotlingua-lp-assets",  // public リポジトリ名(変更したらここも)
  branch: "main",                  // 既定ブランチ
};

/* RAW URL ビルダー: リポジトリ内パス → 直接開ける raw URL。 */
const RAW = (path) => `https://raw.githubusercontent.com/${GH.user}/${GH.repo}/${GH.branch}/${path}`;

/* 2) 全アセット定義。値が "" / null のスロットは「未設定」として扱われ、
 *    フォールバック(後述)でレイアウトが壊れないようにする。
 *    後から素材を増やすときは、ここに1行足すだけ。 */
const ASSETS = {
  // --- 動画(LPロール別)。mp4。autoplay は muted + playsinline 前提。 ---
  heroVideo:        RAW("assets/videos/hero-loop.mp4"),     // ヒーロー背景/主役のループ
  feedDemoVideo:    RAW("assets/videos/feed-demo.mp4"),     // 動画シェア/フィードのデモ
  connectDemoVideo: RAW("assets/videos/connect-demo.mp4"),  // つながる/会話のデモ

  // --- 動画ポスター(黒画面防止。今はブランドSVG、実フレームjpgに差し替え推奨) ---
  heroPoster:        RAW("assets/images/video-poster.svg"),
  feedDemoPoster:    RAW("assets/images/video-poster.svg"),
  connectDemoPoster: RAW("assets/images/video-poster.svg"),

  // --- 人物ポートレート(主役は人。プロフィール/スワイプ/お客様の声などに) ---
  personEnWoman:   RAW("assets/images/person-en-woman.jpg"),   // 英語話者の女性
  personKoMan:     RAW("assets/images/person-ko-man.jpg"),     // 韓国系の男性
  personJpWoman:   RAW("assets/images/person-jp-woman.jpg"),   // 日本人女性
  personAsiaWoman: RAW("assets/images/person-asia-woman.jpg"), // 黒髪の東アジア女性

  // --- これから追加するスクショ等(GitHubに置いたらコメントを外してパスを入れる) ---
  // heroFeedScreen:        RAW("assets/images/hero-feed-screen.png"),
  // chatLanguageSelect:    RAW("assets/images/chat-demo-language-select.png"),
  // meetupThreadScreen:    RAW("assets/images/meetup-thread-screen.png"),
  // timelineFriendsDinner: RAW("assets/images/timeline-friends-dinner.jpg"),
};

/* 値が実URLとして使えるか(未設定/プレースホルダを弾く)。 */
function assetReady(url) {
  return typeof url === "string"
      && url.length > 0
      && !url.includes("YOUR_GITHUB_USERNAME"); // user 未設定なら未準備扱い
}

/* 3) DOM 適用 + フォールバック。
 *    HTML側で次の data 属性を付けるだけで、ここがURLを流し込む:
 *      <img            data-img="personEnWoman" alt="...">
 *      <video          data-video="heroVideo" data-poster="heroPoster" autoplay muted loop playsinline></video>
 *      <div            data-bg="feedDemoPoster"></div>            // background-image
 *      <section        data-requires="meetupThreadScreen"> ...   // 未設定ならセクション非表示
 *    未設定スロットは: img/動画/背景は要素を隠す、data-requires のセクションは丸ごと隠す。 */
function initAssets(root = document) {
  // 画像
  root.querySelectorAll("[data-img]").forEach((el) => {
    const url = ASSETS[el.dataset.img];
    if (assetReady(url)) { el.src = url; el.classList.remove("asset-missing"); }
    else { el.classList.add("asset-missing"); }       // CSSで非表示/代替表示
  });

  // 背景画像 (background-image)
  root.querySelectorAll("[data-bg]").forEach((el) => {
    const url = ASSETS[el.dataset.bg];
    if (assetReady(url)) el.style.backgroundImage = `url("${url}")`;
    else el.classList.add("asset-missing");
  });

  // 動画(poster 必須 / autoplay は muted+playsinline / 失敗時は poster を画像表示)
  root.querySelectorAll("[data-video]").forEach((el) => {
    const url    = ASSETS[el.dataset.video];
    const poster = ASSETS[el.dataset.poster] || ASSETS.heroPoster;
    if (assetReady(poster)) el.setAttribute("poster", poster); // 黒画面防止
    el.muted = true; el.setAttribute("playsinline", "");        // autoplay 条件

    if (!assetReady(url)) {                                     // 動画未設定 → poster静止画で代替
      replaceVideoWithPoster(el, poster);
      return;
    }
    // 既存 <source> を作り直し
    el.querySelectorAll("source").forEach((s) => s.remove());
    const src = document.createElement("source");
    src.src = url; src.type = "video/mp4";
    el.appendChild(src);
    el.load();
    // 読み込み失敗時(RAW URLが重い/落ちた等)も黒画面にせず poster へ
    el.addEventListener("error", () => replaceVideoWithPoster(el, poster), { once: true });
    el.querySelectorAll("source").forEach((s) =>
      s.addEventListener("error", () => replaceVideoWithPoster(el, poster), { once: true }));
  });

  // 必須素材が無いセクションは丸ごと非表示(レイアウト破綻を防ぐ)
  root.querySelectorAll("[data-requires]").forEach((el) => {
    const keys = el.dataset.requires.split(",").map((s) => s.trim());
    const ok = keys.every((k) => assetReady(ASSETS[k]));
    el.style.display = ok ? "" : "none";
  });
}

/* 動画を poster 画像(<img>)に差し替える。動画が無い/失敗でも黒画面を出さない。 */
function replaceVideoWithPoster(videoEl, poster) {
  if (!assetReady(poster)) { videoEl.style.display = "none"; return; }
  const img = document.createElement("img");
  img.src = poster;
  img.alt = videoEl.getAttribute("aria-label") || "";
  img.className = videoEl.className + " asset-video-fallback";
  videoEl.replaceWith(img);
}

/* DOM 準備後に自動適用。 */
if (document.readyState !== "loading") initAssets();
else document.addEventListener("DOMContentLoaded", () => initAssets());
