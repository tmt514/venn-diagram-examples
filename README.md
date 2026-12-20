# 笑話複雜度類別圖 · Joke Complexity Classes

「我贏靠棋力，你贏靠棋蹟。」棋友在開局前嗆你，和爸爸每次下棋都拿這句逗你，算同一種梗嗎？

**[打開互動文氏圖](https://tmt514.github.io/venn-diagram-examples/)**　·　[填表投稿](https://github.com/tmt514/venn-diagram-examples/issues/new?template=joke.yml)　·　[用 Pull Request 投稿](CONTRIBUTING.md)　·　[原版網站](https://joke-complexity.tmt514.chatgpt.site/)

[![一頭不歸鹿和五類笑話的交集](site/preview.png)](https://tmt514.github.io/venn-diagram-examples/)

試試 [E 棋友互嗆](https://tmt514.github.io/venn-diagram-examples/#E-0) 和 [F 老爸下棋](https://tmt514.github.io/venn-diagram-examples/#F-1)，再切換「我覺得這是爛梗」。分享連結會保留這一則和你的判讀。

## 五類怎麼分？

| 類別 | 先問自己 |
| --- | --- |
| 諧音梗 | 這句話用了同音或近音嗎？ |
| 冷笑話 | 答案讓人愣了一下，現場瞬間安靜嗎？ |
| dad joke | 說的人是不是故意用溫和、老套的笑點逗你翻白眼？ |
| 爛梗 | 你自己覺得牽強、聽膩了嗎？ |
| 垃圾話 | 在這個場合，說的人有意挑釁對手嗎？ |

每一則都把台詞、場合和聽眾反應一起看。五類共有 31 種非空組合，圖上的面積沒有統計意義。尚未收錄例子的區域也歡迎投稿。各例的出處、辭典和研究連結都在網頁的「分類與出處」。

## 怎麼投稿？

- 只想講笑話，可以[填 GitHub Issue](https://github.com/tmt514/venn-diagram-examples/issues/new?template=joke.yml)，讓維護者整理。
- 想自己送 PR，照[投稿指南](CONTRIBUTING.md)在 [jokes/](jokes/) 加一個 JSON 檔案就好。
- 要討論既有判讀，可以[開 Issue](https://github.com/tmt514/venn-diagram-examples/issues/new)，貼上笑話的分享連結和你的解讀。

## 在本機執行

使用 Node.js 24 或更新版本，無須安裝套件。在 repo 根目錄執行下列指令。

~~~sh
node --check site/jokes.js
node --test
node scripts/build.mjs
python3 -m http.server 8000 --bind 127.0.0.1 --directory _site
~~~

打開 [本機預覽](http://127.0.0.1:8000/)。修改檔案後再跑一次建置，重新整理即可。也可以直接開啟產生的 _site/downloads/joke-intersections.html 離線試玩。

## 發布流程

- 每次 PR 都會檢查格式、重複台詞、分類和圖上落點。主分支 main 通過檢查後，GitHub Actions 會將 _site/ 發布到 GitHub Pages。
- [建置程式](scripts/build.mjs)把各則投稿合併成一份嵌入首頁的 JSON。瀏覽器一次載入，搜尋與抽選都在本機完成。抽選等機率選出目前這則以外的任一則。
- 網頁和離線 HTML 包含全部投稿。[PNG、PDF 和 SVG 圖表](site/downloads/)保留 A 到 F 六則原始範例。原版網站獨立運作，不會隨本 repo 自動更新。
