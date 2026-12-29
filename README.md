# 時墨 · 考試倒數計時器

[開啟時墨](https://exam.sectools.tw/) · [考試投影指南](https://exam.sectools.tw/exam-timer/) · [課堂工具](https://exam.sectools.tw/classroom/) · [讀書番茄鐘](https://exam.sectools.tw/pomodoro/)

![時墨湖畔倒數投影畫面](public/previews/exam-timer.jpg)

點科目編輯投影公告，點大數字安排時長、指定結束、預約開始或多組交卷。按空白鍵開始或暫停，F 全螢幕，M 靜音，L 鎖定，R 重設，? 看使用指南。投影閒置時隱藏操作列和裝飾動畫。鎖定後長按右上角一秒解鎖。

## 文字放映與場景

[文字放映](https://exam.sectools.tw/display/) 有單獨的網址。點「編輯文字」製作最多 12 張公告，可加入補充文字和回場時間。方向鍵左右切換，或自動換頁。放映文字只保存在本機，分享連結不包含公告。

點右上角的圖片圖示，從晨光鴨鴨湖、山城天燈、兔兔風車花園、暖陽草地、森林小火車、鯨魚泡泡、晚安星球、奶油白、黑底白字中選一個，或啟用自動輪播勾選多個。背景每 10 秒到 30 分鐘切換，與公告換頁獨立運作。插畫動畫可關閉。

## 整日考程和休息倒數

- [整日考程表](https://exam.sectools.tw/exam-schedule/) 可從首頁「考程表」或「自訂」進入。選一天，依時間填入最多 12 場。啟用會儲存一份本機範本並按裝置時間投影，中間空檔自動倒數。固定考程不接受暫停和加減時間，修改後可再啟用。
- [回場倒數](https://exam.sectools.tw/break-timer/) 可在「文字放映」選 5、10、15、20 或 30 分鐘，按「儲存並放映」才開始。指定時間須另開「顯示回場倒數」，到時靜音顯示「請回座」。每張公告有自己的回場期限。
- [時鐘](https://exam.sectools.tw/clock/)和[碼錶](https://exam.sectools.tw/stopwatch/)有各自的網址，分享連結會保留當前的工具與場景。

## 報告、出席與排座

- [報告計時器](https://exam.sectools.tw/presentation-timer/) 預設 8 分鐘報告、2 分鐘提問、1 分鐘換場。點「自訂」再選「分段計時」即可修改。「常用計時範本」可在本機保存 12 份倒數、分段或多組設定，載入後再套用。預約時刻與公告不寫進範本。
- [課堂點名表](https://exam.sectools.tw/attendance/) 預設全員到齊，點選缺席者，按「只投影人數」隱藏名單。從「返回」切換工具可共用同一份名單。更新出席會清除分組，保留抽籤紀錄和座位。抽籤、分組會略過缺席者。
- [座位表](https://exam.sectools.tw/seating-chart/) 支援 120 人，點兩格交換，固定學生或空位後可隨機重排其他座位。「老師視角」會把講台轉到下方。按「座位圖 PNG」下載圖片，或使用 CSV。
- 出席、抽籤、分組、座位、計分和碼錶分圈皆可下載 CSV。換頁或重新整理會清掉課堂名單，共用電腦下課前請移除下載的個資檔案。

## 教室使用

- 當前裝置依時間戳計算進度，鎖定只是防誤觸。多組模式可同時顯示主組和三組額外倒數。暫停套用全部組別，臨時加減時間只變更主組。分段和多組是不同模式。
- 共用電腦下課前清除公告。瀏覽器本機保存計時狀態與偏好，不會跨裝置同步。名單、分組與白板只留在記憶體。音量計須允許麥克風，只提供相對值。QR Code 在本機產生。
- 首次載入請先連網並等待離線快取完成。背景或休眠中無法保證鈴聲會準點播放。請使用正確的系統時間並保持網頁在前景，重新整理後先點一下畫面允許音效。

## 競品比較與取捨

|產品|參考功能|時墨的做法|
|---|---|---|
|[ExamClock](https://examclock.com/exam-timer)|多張試卷、額外時間、獨立計時和跨裝置同步|單機投影、主組與三組不同時長、延長百分比。無遠端管理與個別暫停。|
|[Stopwatch.com](https://www.stopwatch.com/)|讀題與作答時間、區間計時、碼錶|自行命名最多十二段，支援自動切換、臨時換段和分圈紀錄。|
|[Classroomscreen](https://classroomscreen.com/helpcenter/what-is-classroomscreen/)|課堂小工具、視覺計時、點名分組、音量提示|倒數居中。點開課堂工具一次操作一項，關閉即可回到倒數。|

## 開發與發布

使用 Node.js 24，執行 `npm ci`、`npm run dev`。另開終端執行 `npm test` 和 `npm run check:ui`，後者使用已安裝的 Chrome。執行 `npm run build` 建立靜態 dist、網站地圖、指南、授權檔、圖示與離線快取清單。可執行 `npm run preview` 並設 `EXAM_URL=http://127.0.0.1:4173/` 測試正式建置。使用 `CAPTURE_OG=1 npm run check:ui` 更新舊版封面。

在本機啟動 `npm run preview` 後，執行 `node tools/check-day.js` 測試整日考程、休息倒數與離線載入。`node tools/check-classroom.js` 測試出席、排座、報告、範本和匯出。`node tools/previews.js` 會擷取示範畫面到 public/previews，更新後需重新建置。建置時 `tools/check-seo.js` 會驗證十二個網址、結構化資料及預覽圖。

main 透過 GitHub Actions 建置與部署 GitHub Pages。Cloudflare DNS 的 exam CNAME 指向 stwater20.github.io。Search Console 使用 sectools.tw 網域資源。[網站地圖](https://exam.sectools.tw/sitemap.xml)

字體採用 Nunito 和 Chiron GoRound TC，依 SIL OFL 授權。介面圖示使用 Lucide。

由 [SecTools.tw](https://sectools.tw/tools/?utm_source=exam&utm_medium=github) 製作 · [小額贊助](https://sectools.tw/support)
