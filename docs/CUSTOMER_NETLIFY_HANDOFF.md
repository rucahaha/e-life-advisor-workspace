# 舊 Netlify 交接說明（已取代）

顧客端已整合進本 repository 的同一個 React／Vite／HashRouter 網站，不再使用 Netlify 作為展示流程的一部分。

- 顧客入口：`/#/customer`
- 問卷：`/#/customer/diagnosis`
- 顧客端建立的案件來源：`customer_demo`
- 同一瀏覽器示範交接：共用 `e-life-advisor:mock-state:v1` localStorage

此機制只用於學生競賽展示，沒有資料庫、身分驗證、真實門市預約或跨裝置同步。若未來要做正式服務，必須重新設計受保護的後端、資料最小化、帳號授權、存取控制與隱私流程；不能直接把本機示範資料升級成正式系統。
