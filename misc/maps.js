// Maps module - Leaflet map initialization
// 添加具体建筑物和名称

let map;
let markers = {};

// 五道口理工学院（主校区）中心坐标
var campusCenter = [40.0000, 116.3264];

// 具体建筑物位置（更精确的坐标）
var locations = {
    '图书馆': [39.9996, 116.3260],
    '第一教学楼': [40.0003, 116.3275],
    '第二教学楼': [39.9991, 116.3270],
    '学生食堂': [39.9989, 116.3253],
    '学生公寓1栋': [40.0011, 116.3270],
    '学生公寓2栋': [40.0016, 116.3265],
    '行政楼': [40.0006, 116.3258],
    '体育馆': [39.9981, 116.3280],
    '校医院': [40.0009, 116.3248],
    '超市': [40.0004, 116.3282]
};

// 每个位置的失物数量
var lostItemsCount = {
    '图书馆': 2,
    '第一教学楼': 3,
    '第二教学楼': 1,
    '学生食堂': 1,
    '学生公寓1栋': 2,
    '学生公寓2栋': 1,
    '行政楼': 0,
    '体育馆': 1,
    '校医院': 0,
    '超市': 2
};

// 高德导航：优先唤起高德 App（移动端 callnative=1，未装 App 自动回退 H5），
// 桌面端新窗口打开高德网页版路线规划。
// 注意：marker 坐标来自 OpenStreetMap（WGS-84），高德使用 GCJ-02，
// 故通过 uri.amap.com 的 coordinate=wgs84 参数由高德自动纠偏，避免定位偏移约 500 米。
window.navigateToMarker = function(name, lng, lat) {
    var isMobile = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
    var url = 'https://uri.amap.com/navigation?to=' + lng + ',' + lat + ',' + encodeURIComponent(name) +
              '&mode=car&policy=1&src=' + encodeURIComponent('合浦珠还·校园失物招领') +
              '&coordinate=wgs84&callnative=' + (isMobile ? '1' : '0');
    window.open(url, '_blank');
};

// 初始化地图（当Maps模块可见时）
function initMap() {
    if (map) return; // 避免重复初始化
    
    map = L.map('realMap').setView(campusCenter, 17);
    
    // 添加更详细的地图瓦片（使用OpenStreetMap，更适合中国地区）
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 19
    }).addTo(map);
    
    // 添加标记
    Object.keys(locations).forEach(function(name) {
        var coord = locations[name];
        var count = lostItemsCount[name];
        
        // 创建自定义图标（失物数量 > 0 显示红色，否则显示灰色）
        var bgColor = count > 0 ? '#e74c3c' : '#95a5a6';
        var icon = L.divIcon({
            className: 'custom-marker',
            html: '<div style="background-color: ' + bgColor + '; color: white; border-radius: 50%; width: 35px; height: 35px; display: flex; align-items: center; justify-content: center; font-weight: bold; border: 2px solid white; box-shadow: 0 2px 4px rgba(0,0,0,0.3); font-size: 14px;">' + (count > 0 ? count : '') + '</div>',
            iconSize: [35, 35],
            iconAnchor: [17, 17]
        });
        
        var marker = L.marker(coord, { icon: icon })
            .addTo(map);
        
        // 添加永久标签
        marker.bindTooltip(name, {
            permanent: true,
            direction: 'top',
            className: 'map-label',
            offset: [0, -20]
        });
        
        // 如果有失物，添加弹出窗口
        if (count > 0) {
            marker.bindPopup(
                '<div style="text-align: center;">' +
                '<strong>' + name + '</strong><br>' +
                '📍 ' + count + '个失物待领<br>' +
                '<button onclick="navigateToMarker(\'' + name + '\',' + coord[1] + ',' + coord[0] + ')" style="margin-top: 5px; padding: 3px 10px; background: #3498db; color: white; border: none; border-radius: 3px; cursor: pointer;">导航到这里</button>' +
                '</div>'
            );
        } else {
            marker.bindPopup(
                '<div style="text-align: center;">' +
                '<strong>' + name + '</strong><br>' +
                '✅ 暂无失物</div>'
            );
        }
        
        markers[name] = marker;
    });
    
    // 添加校园边界（可选）
    var campusBounds = [
        [39.9971, 116.3230],
        [39.9971, 116.3300],
        [40.0031, 116.3300],
        [40.0031, 116.3230]
    ];
    L.polygon(campusBounds, {
        color: '#3498db',
        fillColor: '#3498db',
        fillOpacity: 0.05,
        weight: 2
    }).addTo(map).bindPopup('五道口理工学院（主校区）');
}

// 聚焦到指定标记点
window.focusMapMarker = function(locationName) {
    if (!map) initMap();
    
    var coord = locations[locationName];
    if (coord) {
        map.setView(coord, 18);
        markers[locationName].openPopup();
    }
};

// 监听Maps模块显示（当导航到Maps时初始化地图）
document.addEventListener('DOMContentLoaded', function() {
    var navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(function(item) {
        item.addEventListener('click', function() {
            var targetSection = this.getAttribute('data-section');
            if (targetSection === 'maps') {
                setTimeout(initMap, 100); // 延迟初始化，确保DOM已显示
            }
        });
    });
});
