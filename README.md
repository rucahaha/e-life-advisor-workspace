# E-Life Advisor Workspace

「E-Life｜智慧生活顧問服務平台」的單站顧客端、店員端與展示入口。這是學生競賽的**概念原型**：顧客能在同一網站填寫毛孩家庭生活診斷，店員可在同一瀏覽器查看示範需求並完成準備流程。

> 非全國電子官方服務。所有顧客、店員、門市、商品、價格、庫存與服務紀錄都是虛構示範資料；沒有真實 AI、資料庫、門市預約或內部系統連線。

## 路由與功能

- `/#/`：整合展示入口；可進入同站顧客端、店員端，或快速體驗 `EL-001`。
- `/#/customer`：紅／蜜桃粉／白色系的顧客端首頁。
- `/#/customer/diagnosis`：五步驟毛孩家庭生活診斷，含寵物數量、其他欄位、空間估算、預算與逐步驗證。
- `/#/customer/result`：明確標示「AI 情境分析（規則式模擬）」的動態需求摘要、推薦理由與資訊缺口。
- `/#/customer/appointment`：不收集個資的門市諮詢**示範**申請；只有這一步會新增店員端預約。
- `/#/customer/my-needs`：查看、複製、刪除或重設目前瀏覽器中的顧客端示範需求，並回顧店員端示範狀態。
- `/#/customer/support`：操作、售後與資料限制說明。
- `/#/advisor/dashboard`、`/#/advisor/appointments`：保留原有工作總覽與預約管理流程，不額外加入快捷工具。
- `/#/advisor/customers?case=EL-001`：以頁面內 Tabs 整合基本資料、需求摘要／三個建議追問、待確認事項、可自行調整的三種顧問方案，以及準備與歷程。
- `/#/advisor/products?case=EL-001`：以頁面內 Tabs 整合商品查詢、最多三項的需求導向比較、30 秒商品重點與常見問題。
- `/#/advisor/records`：保留服務紀錄，並在頁面內新增可新增、修改、完成或取消的本機追蹤提醒。

## 本機啟動與檢查

建議 Node.js 22 或更新版本。

```bash
pnpm install --frozen-lockfile
pnpm run dev
```

完整檢查：

```bash
pnpm run lint
pnpm run typecheck
pnpm run test
pnpm run build
```

## 同瀏覽器示範交接與資料限制

店員端與顧客端共用 `e-life-advisor:mock-state:v1` 的 localStorage state（schema v3，會讀取既有 v1／v2 資料）。顧客問卷草稿另存於 `e-life-advisor:customer-draft:v1`。顧問方案與追蹤提醒也存放於同一份本機 state。這使下列展示可以在**同一個瀏覽器、同一個網站 origin**完成：

1. 顧客完成診斷並「只保存需求」：新增 `customer_demo` 來源案件，但不新增預約。
2. 顧客建立示範諮詢申請：新增一筆 `requested` 預約，店員端預約管理即可查看。
3. 店員確認、準備或完成示範服務：顧客端「我的需求」會反映案件狀態。

這不是雲端同步：換瀏覽器、裝置或匿名視窗不會帶入資料；重新整理會保留，清除瀏覽資料後可能遺失。所有頁面都提醒使用者不要輸入姓名、電話、Email、地址、訂單／序號或健康資料。顧客端「重設顧客端示範」只會清除新建立的 `customer_demo` 案件；店員端「重設全部示範資料」會重建包含 `EL-001` 的完整預載資料，會先要求確認。

## GitHub Pages

`.github/workflows/deploy.yml` 在推送 `main` 時依序執行 install、lint、typecheck、test、build 並部署 `dist`。Vite 依 GitHub Actions 的 repository 資訊處理 project Pages 的 base path，前端用 `HashRouter`，所以 `/#/customer/diagnosis` 和 `/#/advisor/appointments` 都可直接重新整理而不要求伺服器 SPA rewrite。

在 GitHub Desktop 先確認變更，執行 **Commit to main** 後再 **Push origin**；GitHub Actions 成功才會更新 Pages。尚未推送且驗證前，不能宣稱已發布。詳細設定見 [docs/DEPLOY_GITHUB_PAGES.md](docs/DEPLOY_GITHUB_PAGES.md)，完整展示腳本見 [docs/DEMO_SCENARIOS.md](docs/DEMO_SCENARIOS.md)。
