const API_BASE_URL = 'http://localhost:3000/api';

// 初始化地圖
const map = L.map('map').setView([24.7871, 120.9971], 16);

L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap contributors'
}).addTo(map);

let currentTab = null;
let buildingMarkers = [];
let navigationLine = null;

// 載入學期列表
async function loadSemesters() {
    try {
        const response = await fetch(`${API_BASE_URL}/courses/semesters`);
        const data = await response.json();
        if (data.success) {
            const select = document.getElementById('semester');
            data.data.forEach(semester => {
                const option = document.createElement('option');
                option.value = semester.value;
                option.textContent = semester.label;
                select.appendChild(option);
            });
        }
    } catch (error) {
        console.error('載入學期失敗:', error);
    }
}

// 載入建築並在地圖上標記
async function loadBuildings() {
    try {
        const response = await fetch(`${API_BASE_URL}/buildings`);
        const data = await response.json();
        
        if (data.success) {
            data.data.forEach(building => {
                const marker = L.marker([building.lat, building.lon], {
                    icon: L.divIcon({
                        className: 'building-marker',
                        html: `<div>${building.name}</div>`,
                        iconSize: [80, 30]
                    })
                }).addTo(map);

                marker.on('click', () => {
                    handleBuildingClick(building.name);
                });

                buildingMarkers.push(marker);
            });
        }
    } catch (error) {
        console.error('載入建築失敗:', error);
    }
}

// 處理建築點擊
function handleBuildingClick(buildingName) {
    // 根據當前 tab 執行不同操作
    if (currentTab === 'event') {
        // 活動查詢
        document.getElementById('event-location').value = buildingName;
        searchEventByBuilding(buildingName);
    } else if (currentTab === 'building') {
        // 建築查詢
        document.getElementById('building-name').value = buildingName;
        searchBuilding();
    } else {
        // 預設：切換到建築查詢
        switchTab('building');
        document.getElementById('building-name').value = buildingName;
        searchBuilding();
    }
}

// 頁面載入時執行
document.addEventListener('DOMContentLoaded', () => {
    loadSemesters();
    loadBuildings();
});

function switchTab(tabName) {
    const contentArea = document.getElementById('content-area');
    const allPanels = document.querySelectorAll('.panel-content');
    const allButtons = document.querySelectorAll('.tab-btn');
    const allResults = document.querySelectorAll('#result-display');

    if (currentTab === tabName) {
        contentArea.classList.remove('show');
        allButtons.forEach(btn => btn.classList.remove('active'));
        currentTab = null;
        return;
    }

    currentTab = tabName;
    contentArea.classList.add('show');

    allButtons.forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');

    allResults.forEach(result => {
        result.classList.remove('show');
        result.innerHTML = '';
    });

    allPanels.forEach(panel => panel.classList.remove('active'));
    document.getElementById(`${tabName}-panel`).classList.add('active');
}

// 活動查詢
async function searchEvent() {
    const keyword = document.getElementById('event-keyword').value;
    const location = document.getElementById('event-location').value;
    const result = document.querySelector('#event-panel #result-display');
    
    if (!keyword && !location) {
        result.textContent = '請填寫關鍵字或地點';
        result.classList.add('show');
        return;
    }

    result.textContent = '搜尋中...';
    result.classList.add('show');

    try {
        const params = new URLSearchParams();
        if (keyword) params.append('keyword', keyword);
        if (location) params.append('location', location);
        
        const response = await fetch(`${API_BASE_URL}/events/search?${params}`);
        const data = await response.json();

        if (data.success && data.count > 0) {
            const events = data.data.map(event => `
                <div class="result-item">
                    <strong>${event.標題}</strong><br>
                    📅 時間: ${event.時間 || '未提供'}<br>
                    📍 地點: ${event.地點 || '未提供'}<br>
                    ${event.連結 ? `<a href="${event.連結}" target="_blank" class="result-link">查看詳情 →</a>` : ''}
                </div>
            `).join('');
            result.innerHTML = `<strong>找到 ${data.count} 個活動：</strong>${events}`;
        } else {
            result.textContent = '沒有找到符合的活動';
        }
    } catch (error) {
        console.error('搜尋錯誤:', error);
        result.textContent = '搜尋時發生錯誤';
    }
}

// 依建築查詢活動（地圖點擊觸發）
async function searchEventByBuilding(buildingName) {
    const result = document.querySelector('#event-panel #result-display');
    result.textContent = `正在查詢 ${buildingName} 的活動...`;
    result.classList.add('show');

    try {
        const response = await fetch(`${API_BASE_URL}/events/building/${encodeURIComponent(buildingName)}`);
        const data = await response.json();

        if (data.success && data.count > 0) {
            const events = data.data.map(event => `
                <div class="result-item">
                    <strong>${event.標題}</strong><br>
                    📅 時間: ${event.時間}<br>
                    📍 地點: ${event.地點}<br>
                    ${event.連結 ? `<a href="${event.連結}" target="_blank" class="result-link">詳情 →</a>` : ''}
                </div>
            `).join('');
            result.innerHTML = `<strong>${buildingName} - 找到 ${data.count} 個活動：</strong>${events}`;
        } else {
            result.textContent = `${buildingName} 目前沒有活動`;
        }
    } catch (error) {
        result.textContent = '查詢時發生錯誤';
    }
}

// 課程查詢（已修正bug）
async function searchCourse() {
    const profName = document.getElementById('prof-name').value;
    const semester = document.getElementById('semester').value;
    const department = document.getElementById('department').value;
    const result = document.querySelector('#course-panel #result-display');
    
    if (!profName && !semester && !department) {
        result.textContent = '請至少填寫一個搜尋條件';
        result.classList.add('show');
        return;
    }

    result.textContent = '查詢中...';
    result.classList.add('show');

    try {
        const params = new URLSearchParams();
        if (profName) params.append('professor', profName);
        if (semester) params.append('semester', semester);
        if (department) params.append('department', department);
        
        const response = await fetch(`${API_BASE_URL}/courses/search?${params}`);
        const data = await response.json();

        if (data.success && data.count > 0) {
            const courses = data.data.map(course => `
                <div class="result-item">
                    <strong>${course.課程名稱}</strong> (${course.課號})<br>
                    👨‍🏫 教授: ${course.開課教師}<br>
                    🏫 系所: ${course.系所}<br>
                    📚 學分: ${course.學分} | 學期: ${course.學期別}<br>
                    ⏰ ${course.上課時間及教室 || '時間未定'}<br>
                    👥 人數: ${course.修課人數}/${course.人數上限}
                </div>
            `).join('');
            result.innerHTML = `<strong>找到 ${data.count} 門課程：</strong>${courses}`;
        } else {
            result.textContent = '沒有找到符合的課程';
        }
    } catch (error) {
        console.error('查詢錯誤:', error);
        result.textContent = '查詢時發生錯誤';
    }
}

// 建築查詢
async function searchBuilding() {
    const buildingName = document.getElementById('building-name').value;
    const result = document.querySelector('#building-panel #result-display');
    
    if (!buildingName) {
        result.textContent = '請填寫建築名稱或在地圖上點擊建築';
        result.classList.add('show');
        return;
    }

    result.textContent = '查詢中...';
    result.classList.add('show');

    try {
        const response = await fetch(`${API_BASE_URL}/buildings/${encodeURIComponent(buildingName)}/departments`);
        const data = await response.json();

        if (data.success && data.count > 0) {
            const departments = data.data.map(dept => `
                <div class="result-item">
                    🏛️ <strong>${dept.系所名稱}</strong><br>
                    🏢 建築: ${dept.系館建築}
                </div>
            `).join('');
            result.innerHTML = `<strong>${buildingName} - 找到 ${data.count} 個系所：</strong>${departments}`;
        } else {
            result.textContent = `${buildingName} 沒有找到系所資料`;
        }
    } catch (error) {
        console.error('查詢錯誤:', error);
        result.textContent = '查詢時發生錯誤';
    }
}

// 大樓導航（使用 Dijkstra）
async function navigateBuildings() {
    const startBuilding = document.getElementById('start-building').value;
    const endBuilding = document.getElementById('end-building').value;
    const result = document.querySelector('#navigation-panel #result-display');
    
    if (!startBuilding || !endBuilding) {
        result.textContent = '請填寫起點和終點建築';
        result.classList.add('show');
        return;
    }

    result.textContent = '🧭 計算路徑中（使用 Dijkstra 演算法）...';
    result.classList.add('show');

    try {
        const response = await fetch(`${API_BASE_URL}/navigation/navigate`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ startBuilding, endBuilding })
        });
        const data = await response.json();

        if (data.success) {
            // 清除舊路線
            if (navigationLine) {
                map.removeLayer(navigationLine);
            }

            // 繪製新路線
            navigationLine = L.polyline(data.path, {
                color: '#ff4444',
                weight: 5,
                className: 'navigation-path'
            }).addTo(map);

            // 調整地圖視角
            map.fitBounds(navigationLine.getBounds(), { padding: [50, 50] });

            // 顯示導航資訊
            result.innerHTML = `
                <div class="result-item" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white;">
                    <strong>🎯 大樓導航路徑已規劃</strong><br><br>
                    🏫 起點: ${data.start.building}<br>
                    🏁 終點: ${data.end.building}<br><br>
                    📏 距離: ${data.distance} 公尺<br>
                    ⏱️ 預計時間: ${data.duration} 分鐘<br>
                    🛤️ 路徑節點: ${data.path.length} 個<br><br>
                    <small>✨ 使用 Dijkstra 演算法計算最短路徑</small>
                </div>
            `;
        } else {
            result.textContent = data.error || '找不到路徑';
        }
    } catch (error) {
        console.error('導航錯誤:', error);
        result.textContent = '導航時發生錯誤';
    }
}

// ===== CRUD 功能 =====

// 切換 CRUD 標籤
function switchCrudTab(tabName) {
    const allTabs = document.querySelectorAll('.crud-tab');
    const allContents = document.querySelectorAll('.crud-content');
    
    allTabs.forEach(tab => tab.classList.remove('active'));
    allContents.forEach(content => content.classList.remove('active'));
    
    event.target.classList.add('active');
    document.getElementById(`crud-${tabName}`).classList.add('active');
    
    if (tabName === 'view') {
        loadAllEvents();
    } else {
        clearForm();
    }
}

// 載入所有活動
async function loadAllEvents() {
    const listDiv = document.getElementById('crud-list');
    listDiv.innerHTML = '<p>載入中...</p>';
    
    try {
        const response = await fetch(`${API_BASE_URL}/events/all`);
        const data = await response.json();
        
        if (data.success && data.count > 0) {
            const html = data.data.map(event => `
                <div class="crud-item">
                    <div class="crud-item-header">
                        <span class="crud-item-title">${event.標題}</span>
                        <div class="crud-item-actions">
                            <button class="crud-btn edit" onclick="editEvent(${event.id})">✏️ 編輯</button>
                            <button class="crud-btn delete" onclick="deleteEvent(${event.id})">🗑️ 刪除</button>
                        </div>
                    </div>
                    <div>📅 ${event.時間}</div>
                    <div>📍 ${event.地點}</div>
                    ${event.連結 ? `<div><a href="${event.連結}" target="_blank">🔗 查看詳情</a></div>` : ''}
                </div>
            `).join('');
            listDiv.innerHTML = html;
        } else {
            listDiv.innerHTML = '<p>目前沒有活動</p>';
        }
    } catch (error) {
        console.error('載入活動錯誤:', error);
        listDiv.innerHTML = '<p style="color: red;">載入失敗</p>';
    }
}

// 儲存活動（新增或更新）
async function saveEvent() {
    const id = document.getElementById('edit-event-id').value;
    const title = document.getElementById('crud-title').value;
    const time = document.getElementById('crud-time').value;
    const location = document.getElementById('crud-location').value;
    const link = document.getElementById('crud-link').value;
    const messageDiv = document.getElementById('crud-message');
    
    if (!title || !time || !location) {
        showMessage('請填寫所有必填欄位', 'error');
        return;
    }
    
    const eventData = {
        標題: title,
        時間: time,
        地點: location,
        連結: link
    };
    
    try {
        let response;
        if (id) {
            // 更新
            response = await fetch(`${API_BASE_URL}/events/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(eventData)
            });
        } else {
            // 新增
            response = await fetch(`${API_BASE_URL}/events`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(eventData)
            });
        }
        
        const data = await response.json();
        
        if (data.success) {
            showMessage(id ? '✅ 活動已更新' : '✅ 活動已新增', 'success');
            clearForm();
            setTimeout(() => {
                switchCrudTab('view');
                document.querySelector('.crud-tab').click(); // 觸發切換
            }, 1000);
        } else {
            showMessage('❌ 操作失敗', 'error');
        }
    } catch (error) {
        console.error('儲存活動錯誤:', error);
        showMessage('❌ 儲存失敗', 'error');
    }
}

// 編輯活動
async function editEvent(id) {
    try {
        const response = await fetch(`${API_BASE_URL}/events/${id}`);
        const data = await response.json();
        
        if (data.success) {
            const event = data.data;
            document.getElementById('edit-event-id').value = event.id;
            document.getElementById('crud-title').value = event.標題;
            document.getElementById('crud-time').value = event.時間;
            document.getElementById('crud-location').value = event.地點;
            document.getElementById('crud-link').value = event.連結 || '';
            
            // 切換到編輯頁面
            document.querySelectorAll('.crud-tab')[1].click();
        }
    } catch (error) {
        console.error('載入活動錯誤:', error);
        alert('載入活動失敗');
    }
}

// 刪除活動
async function deleteEvent(id) {
    if (!confirm('確定要刪除這個活動嗎？')) {
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}/events/${id}`, {
            method: 'DELETE'
        });
        const data = await response.json();
        
        if (data.success) {
            loadAllEvents();
        } else {
            alert('刪除失敗');
        }
    } catch (error) {
        console.error('刪除活動錯誤:', error);
        alert('刪除失敗');
    }
}

// 取消編輯
function cancelEdit() {
    clearForm();
    document.querySelectorAll('.crud-tab')[0].click();
}

// 清空表單
function clearForm() {
    document.getElementById('edit-event-id').value = '';
    document.getElementById('crud-title').value = '';
    document.getElementById('crud-time').value = '';
    document.getElementById('crud-location').value = '';
    document.getElementById('crud-link').value = '';
    document.getElementById('crud-message').className = '';
    document.getElementById('crud-message').textContent = '';
}

// 顯示訊息
function showMessage(message, type) {
    const messageDiv = document.getElementById('crud-message');
    messageDiv.textContent = message;
    messageDiv.className = type;
    setTimeout(() => {
        messageDiv.className = '';
        messageDiv.textContent = '';
    }, 3000);
}
