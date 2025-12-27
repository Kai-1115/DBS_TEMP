# NYCU 校園查詢系統

國立陽明交通大學校園資訊查詢系統，提供活動查詢、課程查詢、建築查詢、大樓導航和活動管理（完整 CRUD）功能。

## ✨ 核心功能

### 1. 📅 活動查詢
- 關鍵字搜尋活動
- 地點搜尋活動
- **🎯 地圖點擊建築直接查詢該建築活動**

### 2. 📚 課程查詢
- 依教授姓名查詢
- 依學期查詢
- 依系所查詢
- **✅ 已修正 bug：所有條件同時滿足（AND 邏輯）**

### 3. 🏛️ 建築查詢
- 查詢建築內的系所
- **🎯 地圖點擊建築直接查詢**
- **支援建築別名**（工一 = 工程一館）

### 4. 🧭 大樓導航
- 輸入起點和終點建築
- **🚀 使用 Dijkstra 演算法計算最短路徑**
- 在地圖上顯示導航路線
- 顯示距離和預計時間
- **支援建築別名**

### 5. 🔧 活動管理（完整 CRUD）
**✅ 所有操作都會實際修改 SQLite 資料庫的 events 表**

- **Create（新增）**: 新增活動資料到資料庫
  - SQL: `INSERT INTO events (標題, 時間, 地點, 連結) VALUES (?, ?, ?, ?)`
  
- **Read（查看）**: 從資料庫讀取所有活動
  - SQL: `SELECT * FROM events ORDER BY id DESC`
  
- **Update（更新）**: 更新資料庫中的活動
  - SQL: `UPDATE events SET 標題=?, 時間=?, 地點=?, 連結=? WHERE id=?`
  
- **Delete（刪除）**: 從資料庫刪除活動
  - SQL: `DELETE FROM events WHERE id=?`

## 🏢 建築別名支援

系統支援以下建築簡稱：

| 簡稱 | 完整名稱 |
|-----|---------|
| 工一、工一館 | 工程一館 |
| 工二、工二館 | 工程二館 |
| 工三、工三館 | 工程三館 |
| 工四、工四館 | 工程四館 |
| 工五、工五館 | 工程五館 |
| 工六、工六館 | 工程六館 |
| 科一、科一館 | 科學一館 |
| 科二、科二館 | 科學二館 |
| 科三、科三館 | 科學三館 |
| 綜一、綜一館 | 綜合一館 |

**使用範例**：
- 建築查詢輸入「工一」→ 自動查詢「工程一館」
- 大樓導航輸入「工四」到「科二」→ 規劃「工程四館」到「科學二館」的路徑

## 🚀 快速開始

### 安裝依賴

```bash
cd backend
npm install
```

### 初始化資料庫

```bash
npm run init-db
```

### 測試 CRUD 功能（選用）

```bash
node test-crud.js
```

輸出範例：
```
========== 測試 CRUD 功能 ==========

1️⃣ 測試 CREATE（新增）
💾 新增活動到資料庫: { 標題: '測試活動', ... }
✅ 資料庫新增成功，ID: 101

2️⃣ 測試 READ（查詢）
查詢結果: { id: 101, 標題: '測試活動', ... }

3️⃣ 測試 UPDATE（更新）
💾 更新資料庫活動 ID: 101
✅ 資料庫更新成功，影響行數: 1

4️⃣ 測試 DELETE（刪除）
💾 從資料庫刪除活動 ID: 101
✅ 資料庫刪除成功，影響行數: 1

✅ CRUD 測試完成！
```

### 啟動伺服器

```bash
npm start
```

### 開啟瀏覽器

訪問 http://localhost:3000

## 📊 CRUD 操作說明

### 新增活動（Create）
1. 點擊「活動管理」→「新增活動」
2. 填寫資料
3. 點擊「💾 儲存活動」
4. **✅ 資料庫會執行 INSERT 語句**
5. 後端 console 會顯示：`💾 新增活動到資料庫` 和 `✅ 資料庫新增成功`

### 查看活動（Read）
1. 點擊「活動管理」→「查看所有活動」
2. **✅ 資料庫會執行 SELECT 語句**
3. 顯示所有活動列表

### 編輯活動（Update）
1. 在活動列表中點擊「✏️ 編輯」
2. 修改資料
3. 點擊「💾 儲存活動」
4. **✅ 資料庫會執行 UPDATE 語句**
5. 後端 console 會顯示：`💾 更新資料庫活動` 和 `✅ 資料庫更新成功`

### 刪除活動（Delete）
1. 在活動列表中點擊「🗑️ 刪除」
2. 確認刪除
3. **✅ 資料庫會執行 DELETE 語句**
4. 後端 console 會顯示：`💾 從資料庫刪除活動` 和 `✅ 資料庫刪除成功`

## 🔍 驗證 CRUD 是否生效

### 方法 1：查看後端日誌
啟動伺服器後，每次 CRUD 操作都會在 console 顯示：
```
💾 新增活動到資料庫: {...}
✅ 資料庫新增成功，ID: 101
```

### 方法 2：直接查詢資料庫
```bash
cd backend/database
sqlite3 campus.db

# 查看所有活動
SELECT * FROM events;

# 查看活動數量
SELECT COUNT(*) FROM events;

# 退出
.quit
```

### 方法 3：重新整理頁面
- 新增活動後，點擊「🔄 重新載入」，新活動會出現
- 刪除活動後，重新載入，該活動會消失
- 編輯活動後，重新載入，顯示更新後的內容

## 📡 API 端點

### 活動 API（完整 CRUD）
```bash
# Create - 新增活動
POST /api/events
Body: { "標題": "...", "時間": "...", "地點": "...", "連結": "..." }

# Read - 讀取所有活動
GET /api/events/all

# Read - 讀取單一活動
GET /api/events/:id

# Update - 更新活動
PUT /api/events/:id
Body: { "標題": "...", "時間": "...", "地點": "...", "連結": "..." }

# Delete - 刪除活動
DELETE /api/events/:id
```

### 課程 API
```bash
GET /api/courses/search?professor=王&semester=114下&department=資訊
```

### 建築 API（支援別名）
```bash
GET /api/buildings
GET /api/buildings/:building/departments
# 例如：GET /api/buildings/工一/departments
```

### 導航 API（支援別名）
```bash
POST /api/navigation/navigate
Body: { "startBuilding": "工四", "endBuilding": "科二" }
```

## 💾 資料庫結構

```sql
CREATE TABLE events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    標題 TEXT,
    時間 TEXT,
    地點 TEXT,
    連結 TEXT
);
```

## 🎯 重要說明

### CRUD 確實會修改資料庫

1. **新增（CREATE）**
   - 執行 `INSERT INTO events` 
   - 資料庫新增一筆記錄
   - 返回新記錄的 ID

2. **更新（UPDATE）**
   - 執行 `UPDATE events SET ... WHERE id=?`
   - 資料庫修改該筆記錄
   - 返回影響的行數

3. **刪除（DELETE）**
   - 執行 `DELETE FROM events WHERE id=?`
   - 資料庫刪除該筆記錄
   - 返回影響的行數

### 資料持久化

- 所有變更會立即寫入 `backend/database/campus.db`
- 重新啟動伺服器，資料仍然存在
- 可用 SQLite 工具直接查看資料庫內容

## 💡 特色亮點

- ✅ 真實 NYCU 資料（1000+ 課程、活動、教師）
- ✅ 互動式地圖（可點擊建築）
- ✅ Dijkstra 最短路徑演算法
- ✅ 大樓間導航
- ✅ **完整 CRUD 功能（直接操作資料庫）**
- ✅ **建築別名支援**
- ✅ 即時資料庫更新
- ✅ 響應式設計（防止跑版）
- ✅ 精確的 SQL 查詢

## 📝 授權

MIT License

---

**版本**: 5.0.0  
**日期**: 2025-12-28  
**功能**: 活動查詢、課程查詢、建築查詢、大樓導航、活動管理（完整 CRUD + 資料庫操作）
