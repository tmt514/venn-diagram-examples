# 貢獻一則笑話

[直接填投稿表單](https://github.com/tmt514/venn-diagram-examples/issues/new?template=joke.yml)就能提案。想送 Pull Request 的話，照下面三步就好。

1. 在[全部笑話](https://tmt514.github.io/venn-diagram-examples/)先搜尋關鍵字，看看有沒有人講過。
2. [到 jokes/ 新增檔案](https://github.com/tmt514/venn-diagram-examples/new/main/jokes)，照下方格式寫一則，例如 sleepy-book.json。檔名請用小寫英文字母、數字和連字號。A 到 X 保留給精選範例。
3. 預覽變更，依 GitHub 提示建立你的分支或 fork，再送 Pull Request 到 main。合併後網站會自動更新。

~~~json
{
  "title": "失眠的書",
  "setup": "哪一本書最難入睡？",
  "punchline": "通訊錄，因為一直有人在翻它。",
  "highlight": "翻",
  "tags": ["冷笑話", "dad joke"],
  "explanation": "爸爸講完這句，還翻了個身示範。我只好跟著翻白眼。",
  "author": "匿名"
}
~~~

## 怎麼填？

| 欄位 | 用途 |
| --- | --- |
| title | 列表中的短標題。 |
| setup、punchline | 第一行鋪陳，第二行包袱。兩行都要填。 |
| tags | 選填。省略時自動分類。若自行填寫，從「諧音梗」「冷笑話」「dad joke」「爛梗」「垃圾話」至少選一項，可以複選。「爛梗」只決定開關的初始值，讀者可以自己改。 |
| explanation | 用一兩句解釋笑點、場合和分類理由。 |
| author | 公開署名，可填暱稱、GitHub 帳號或「匿名」。若只註明出處，可以省略。 |
| sources | 出處陣列，每筆包含 label 和 HTTPS 網址 url。改寫時請標出來源，避免整段轉貼他人作品。 |
| highlight | 選填。必須是 punchline 裡出現的字串，會加上黃色底線。 |
| art | 選填。可填 [site/art](site/art/) 中現有的 SVG 檔名，省略副檔名。留空時請直接省略欄位，網頁會用預設插圖。 |
| variantOf | 選填。若台詞相同但場合不同，填原始檔名，省略 .json，並在 explanation 說明情境差異。 |

### 怎樣自動分類？

直接省略 tags，保留 explanation 即可。建置時會讀取情境說明，從「同音」「愣住」「老爸故意」「挑釁」等線索分別推測諧音梗、冷笑話、dad joke 和垃圾話。一則可以同時符合好幾項，結果會列在 GitHub Actions 的建置紀錄裡。例如 [U.json](jokes/U.json) 描述了同音、沉默和球場互嗆。

程式只做文字比對，可能看不懂反話、方言或省略的情境。沒抓到線索時，請補寫說明或直接填 tags。手填的標籤會完整取代自動分類。若要讓「爛梗」預設開啟，請在 tags 中加上這一項。

出處可以參考 [B.json](jokes/B.json)。同一句話換個情境，可以比較 [E.json](jokes/E.json) 和 [F.json](jokes/F.json)。檔名會成為分享網址的一部分，例如 #sleepy-book-1，投稿合併後請保持檔名穩定。

不需要修改笑話清單、HTML 或圖上的座標。GitHub Actions 會自動檢查並打包。若想先在本機試玩，請看 [README](README.md#在本機執行)。
