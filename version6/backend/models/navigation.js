const getDatabase = require('../database/db');

class Navigation {
    // 建築別名對應
    static normalizeBuilding(name) {
        const aliases = {
            '工一': '工程一館', '工二': '工程二館', '工三': '工程三館',
            '工四': '工程四館', '工五': '工程五館', '工六': '工程六館',
            '工一館': '工程一館', '工二館': '工程二館', '工三館': '工程三館',
            '工四館': '工程四館', '工五館': '工程五館', '工六館': '工程六館',
            '科一': '科學一館', '科二': '科學二館', '科三': '科學三館',
            '科一館': '科學一館', '科二館': '科學二館', '科三館': '科學三館',
            '綜一': '綜合一館', '綜一館': '綜合一館'
        };
        return aliases[name] || name;
    }

    // 計算兩點間距離（公尺）
    static calculateDistance(lat1, lon1, lat2, lon2) {
        const R = 6371e3;
        const φ1 = lat1 * Math.PI / 180;
        const φ2 = lat2 * Math.PI / 180;
        const Δφ = (lat2 - lat1) * Math.PI / 180;
        const Δλ = (lon2 - lon1) * Math.PI / 180;
        const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) +
                  Math.cos(φ1) * Math.cos(φ2) *
                  Math.sin(Δλ/2) * Math.sin(Δλ/2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
        return R * c;
    }

    // 建立圖結構
    static async buildGraph() {
        const db = getDatabase();
        const roads = await db.all('SELECT * FROM roads');
        const graph = new Map();

        for (const road of roads) {
            const start = `${road.start_lat},${road.start_long}`;
            const end = `${road.end_lat},${road.end_long}`;
            const dist = this.calculateDistance(
                road.start_lat, road.start_long,
                road.end_lat, road.end_long
            );

            if (!graph.has(start)) graph.set(start, []);
            if (!graph.has(end)) graph.set(end, []);
            
            graph.get(start).push({ node: end, distance: dist });
            graph.get(end).push({ node: start, distance: dist });
        }

        return graph;
    }

    // Dijkstra 演算法
    static dijkstra(graph, startNode, endNode) {
        const distances = new Map();
        const previous = new Map();
        const unvisited = new Set(graph.keys());

        for (const node of graph.keys()) {
            distances.set(node, Infinity);
            previous.set(node, null);
        }
        distances.set(startNode, 0);

        while (unvisited.size > 0) {
            let current = null;
            let minDist = Infinity;
            for (const node of unvisited) {
                if (distances.get(node) < minDist) {
                    minDist = distances.get(node);
                    current = node;
                }
            }

            if (current === null || current === endNode) break;

            unvisited.delete(current);

            const neighbors = graph.get(current) || [];
            for (const { node, distance } of neighbors) {
                const alt = distances.get(current) + distance;
                if (alt < distances.get(node)) {
                    distances.set(node, alt);
                    previous.set(node, current);
                }
            }
        }

        const path = [];
        let current = endNode;
        while (current) {
            path.unshift(current);
            current = previous.get(current);
        }

        return {
            path: path,
            distance: distances.get(endNode)
        };
    }

    // 找最近的節點
    static findNearestNode(lat, lon, graph) {
        let nearest = null;
        let minDist = Infinity;

        for (const node of graph.keys()) {
            const [nodeLat, nodeLon] = node.split(',').map(Number);
            const dist = this.calculateDistance(lat, lon, nodeLat, nodeLon);
            if (dist < minDist) {
                minDist = dist;
                nearest = node;
            }
        }

        return nearest;
    }

    // 大樓間導航
    static async navigateBetweenBuildings(startBuildingName, endBuildingName) {
        try {
            const db = getDatabase();

            // 正規化建築名稱
            const normalizedStart = this.normalizeBuilding(startBuildingName);
            const normalizedEnd = this.normalizeBuilding(endBuildingName);

            // 查詢建築座標
            let startBldg = await db.get('SELECT * FROM buildings WHERE name = ? LIMIT 1', [normalizedStart]);
            if (!startBldg) {
                startBldg = await db.get('SELECT * FROM buildings WHERE name LIKE ? LIMIT 1', [`%${normalizedStart}%`]);
            }

            let endBldg = await db.get('SELECT * FROM buildings WHERE name = ? LIMIT 1', [normalizedEnd]);
            if (!endBldg) {
                endBldg = await db.get('SELECT * FROM buildings WHERE name LIKE ? LIMIT 1', [`%${normalizedEnd}%`]);
            }

            if (!startBldg || !endBldg) {
                return { error: '找不到建築資料' };
            }

            // 建立圖
            const graph = await this.buildGraph();

            // 找最近的路網節點
            const startNode = this.findNearestNode(startBldg.lat, startBldg.lon, graph);
            const endNode = this.findNearestNode(endBldg.lat, endBldg.lon, graph);

            // 執行 Dijkstra
            const result = this.dijkstra(graph, startNode, endNode);

            if (result.distance === Infinity) {
                return { error: '找不到路徑' };
            }

            // 轉換路徑為座標陣列
            const pathCoords = result.path.map(node => {
                const [lat, lon] = node.split(',').map(Number);
                return [lat, lon];
            });

            return {
                success: true,
                start: {
                    building: startBldg.name,
                    coordinates: [startBldg.lat, startBldg.lon]
                },
                end: {
                    building: endBldg.name,
                    coordinates: [endBldg.lat, endBldg.lon]
                },
                path: pathCoords,
                distance: Math.round(result.distance),
                duration: Math.ceil(result.distance / 80)
            };
        } catch (error) {
            console.error('導航錯誤:', error);
            return { error: '導航時發生錯誤' };
        }
    }
}

module.exports = Navigation;
