// 図に用いた座標の数値検証。
//   node verify.js        … 結果を表示（不一致があれば終了コード 1）
//   node verify.js --md   … VERIFICATION.md を作り直す
// index.html の <script id="geom"> を取り出して、その中の verify() を実行する。
const fs = require("fs");
const path = require("path");
const html = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const m = /<script id="geom">([\s\S]*?)<\/script>/.exec(html);
if (!m) { console.error("index.html に <script id=\"geom\"> が見つかりません"); process.exit(2); }
const mod = { exports: {} };
new Function("module", m[1])(mod);
const rows = mod.exports.verify();
const fmt = (r, v) => (Math.abs(r.exp - Math.round(r.exp)) < 1e-12 ? String(Math.round(v * 1e6) / 1e6) : v.toFixed(6));
const bad = rows.filter((r) => !r.ok).length;
if (process.argv.includes("--md")) {
  const lines = [
    "# 座標の数値検証メモ",
    "",
    "`index.html` の図は、球の半径を R = 1 とした座標（`<script id=\"geom\">`）から描いている。",
    "この表は、その座標から実際に計算した値と理論値を照合した結果である。",
    "",
    "- 作り直し：`node verify.js --md`（座標や図を変更したら実行する）",
    "- 確認のみ：`node verify.js`",
    "",
    `結果：${rows.length} 項目中 ${rows.length - bad} 項目が一致${bad ? `、**${bad} 項目が不一致**` : ""}。`,
    "",
    "| 項目 | 座標からの計算値 | 理論値 | 一致 |",
    "|---|---|---|---|",
    ...rows.map((r) => `| ${r.name} | ${fmt(r, r.val)} | ${fmt(r, r.exp)} | ${r.ok ? "一致" : "**不一致**"} |`),
    "",
  ];
  fs.writeFileSync(path.join(__dirname, "VERIFICATION.md"), lines.join("\n"));
  console.log(`VERIFICATION.md を更新（${rows.length} 項目、不一致 ${bad}）`);
} else {
  for (const r of rows) console.log(`${r.ok ? "OK" : "NG"}  ${r.name} = ${fmt(r, r.val)}（理論値 ${fmt(r, r.exp)}）`);
  console.log(`${rows.length} 項目、不一致 ${bad}`);
}
process.exit(bad ? 1 : 0);
