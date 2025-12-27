// 建築別名對應表
const BUILDING_ALIASES = {
    '工程一館': ['工一館', '工一', '工程一館'],
    '工程二館': ['工二館', '工二', '工程二館'],
    '工程三館': ['工三館', '工三', '工程三館'],
    '工程四館': ['工四館', '工四', '工程四館'],
    '工程五館': ['工五館', '工五', '工程五館'],
    '工程六館': ['工六館', '工六', '工程六館'],
    '科學一館': ['科一館', '科一', '科學一館'],
    '科學二館': ['科二館', '科二', '科學二館'],
    '科學三館': ['科三館', '科三', '科學三館'],
    '綜合一館': ['綜一館', '綜一', '綜合一館']
};

// 將簡稱轉換為正式名稱
function normalizeBuilding Name(input) {
    if (!input) return input;
    
    const normalized = input.trim();
    
    // 檢查是否已經是正式名稱
    if (BUILDING_ALIASES[normalized]) {
        return normalized;
    }
    
    // 尋找對應的正式名稱
    for (const [officialName, aliases] of Object.entries(BUILDING_ALIASES)) {
        if (aliases.some(alias => alias === normalized || normalized.includes(alias))) {
            return officialName;
        }
    }
    
    // 找不到對應，返回原始輸入
    return normalized;
}

// 取得建築的所有別名
function getBuildingAliases(buildingName) {
    return BUILDING_ALIASES[buildingName] || [buildingName];
}

module.exports = {
    BUILDING_ALIASES,
    normalizeBuildingName,
    getBuildingAliases
};
