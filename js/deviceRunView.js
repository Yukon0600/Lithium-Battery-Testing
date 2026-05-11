(function($) {
    const defaultDeviceConfig = {
        containerId: 'deviceRunContainer',
        imagePath: 'images/device-main.jpg', // 这里更换您的图片路径
        deviceName: "智能储能单元 A1"
    };

    class DeviceRunView {
        constructor(config = {}) {
            this.config = Object.assign({}, defaultDeviceConfig, config);
            this.init();
        }

        init() {
            const container = $(`#${this.config.containerId}`);
            if (!container.length) return;

            const html = `
                <div class="device-monitor-layout">
                    <!-- 顶部标题装饰 -->
                    <div class="device-header">
                        <div class="title-line"></div>
                        <h2>${this.config.deviceName} - 设备运行状态</h2>
                        <div class="title-line"></div>
                    </div>

                    <div class="main-content-grid">
                        <!-- 左侧卡片组 -->
                        <div class="side-panel left-panel">
                            ${this.createCard('电池包内压', '101.3', 'kPa', 'p-press')}
                            ${this.createCard('绝缘电阻', '512', 'MΩ', 'p-insulation')}
                            ${this.createCard('单体最高温', '32.5', '℃', 'p-temp-max')}
                        </div>

                        <!-- 中间核心图片区 -->
                        <div class="center-panel">
                            <div class="tech-bg-rings">
                                <div class="ring-o"></div>
                                <div class="ring-m"></div>
                            </div>
                            <div class="image-display-box">
                                <img src="${this.config.imagePath}" class="main-device-img">
                                <!-- HUD 装饰角 -->
                                <div class="box-corner t-l"></div>
                                <div class="box-corner t-r"></div>
                                <div class="box-corner b-l"></div>
                                <div class="box-corner b-r"></div>
                                <div class="scan-bar"></div>
                            </div>
                        </div>

                        <!-- 右侧卡片组 -->
                        <div class="side-panel right-panel">
                            ${this.createCard('液冷流量', '4.2', 'L/min', 'p-flow')}
                            ${this.createCard('输出电压', '380.5', 'V', 'p-volt')}
                            ${this.createCard('运行系数', '0.98', 'cosφ', 'p-factor')}
                        </div>
                    </div>

                    <!-- 底部 SOC 进度条 -->
                    <div class="bottom-status-bar">
                        <div class="soc-info">
                            <span>系统核心电量 (SOC)</span>
                            <span class="soc-val" id="device-soc">85%</span>
                        </div>
                        <div class="soc-track">
                            <div class="soc-fill" style="width: 85%"></div>
                        </div>
                    </div>
                </div>
            `;
            
            this.injectStyles();
            container.empty().append(html);
        }

        createCard(title, val, unit, id) {
            return `
                <div class="data-card">
                    <div class="card-label">${title}</div>
                    <div class="card-value-row">
                        <span class="card-num" id="${id}">${val}</span>
                        <span class="card-unit">${unit}</span>
                    </div>
                    <div class="card-status-dot"></div>
                </div>
            `;
        }

        injectStyles() {
            if ($('#deviceRunStyles').length) return;
            $('head').append(`
                <style id="deviceRunStyles">
                    .device-monitor-layout { 
                        position: relative; width: 100%; height: 100%; 
                        background: radial-gradient(circle at center, #001a3d 0%, #000814 100%);
                        color: #fff; font-family: "Microsoft Yahei"; overflow: hidden;
                        padding: 20px; box-sizing: border-box;
                    }
                    
                    .device-header { display: flex; align-items: center; justify-content: center; margin-bottom: 30px; }
                    .device-header h2 { margin: 0 20px; font-weight: 300; letter-spacing: 2px; color: #00f6ff; }
                    .title-line { width: 100px; height: 1px; background: linear-gradient(90deg, transparent, #00f6ff, transparent); }

                    .main-content-grid { 
                        display: flex; justify-content: space-between; align-items: center; 
                        height: calc(100% - 150px); gap: 20px;
                    }

                    /* 侧边卡片 */
                    .side-panel { width: 250px; display: flex; flex-direction: column; gap: 20px; z-index: 10; }
                    .data-card { 
                        background: rgba(0, 80, 150, 0.2); border: 1px solid rgba(0, 246, 255, 0.2);
                        padding: 20px; border-radius: 4px; position: relative;
                        transition: all 0.3s;
                    }
                    .data-card:hover { background: rgba(0, 80, 150, 0.4); border-color: #00f6ff; transform: scale(1.05); }
                    .card-label { color: #a4c2ff; font-size: 14px; margin-bottom: 10px; }
                    .card-num { font-size: 28px; font-weight: bold; color: #fff; }
                    .card-unit { color: #00f6ff; font-size: 12px; margin-left: 5px; }
                    .card-status-dot { position: absolute; right: 15px; top: 15px; width: 8px; height: 8px; background: #3BF88F; border-radius: 50%; box-shadow: 0 0 10px #3BF88F; }

                    /* 中间图片区 */
                    .center-panel { flex: 1; position: relative; height: 100%; display: flex; justify-content: center; align-items: center; }
                    .image-display-box { 
                        position: relative; width: 90%; height: 70%; 
                        border: 1px solid rgba(0, 246, 255, 0.1); padding: 10px;
                        background: rgba(0,0,0,0.3);
                    }
                    .main-device-img { width: 100%; height: 100%; object-fit: cover; opacity: 0.8; }
                    
                    /* 背景光环 */
                    .tech-bg-rings { position: absolute; width: 500px; height: 500px; z-index: 1; pointer-events: none; }
                    .ring-o, .ring-m { 
                        position: absolute; width: 100%; height: 100%; border: 1px dashed rgba(0, 246, 255, 0.2); 
                        border-radius: 50%; animation: dr-rotate 20s infinite linear; 
                    }
                    .ring-m { width: 80%; height: 80%; left: 10%; top: 10%; animation-direction: reverse; }

                    /* 装饰角 */
                    .box-corner { position: absolute; width: 20px; height: 20px; border: 2px solid #00f6ff; }
                    .t-l { top: -2px; left: -2px; border-right: 0; border-bottom: 0; }
                    .t-r { top: -2px; right: -2px; border-left: 0; border-bottom: 0; }
                    .b-l { bottom: -2px; left: -2px; border-right: 0; border-top: 0; }
                    .b-r { bottom: -2px; right: -2px; border-left: 0; border-top: 0; }

                    /* 扫描线效果 */
                    .scan-bar { 
                        position: absolute; top: 0; left: 0; width: 100%; height: 2px; 
                        background: linear-gradient(to right, transparent, #00f6ff, transparent);
                        box-shadow: 0 0 8px #00f6ff; animation: dr-scan 4s infinite ease-in-out;
                    }

                    /* 底部 SOC */
                    .bottom-status-bar { height: 100px; padding: 0 50px; }
                    .soc-info { display: flex; justify-content: space-between; margin-bottom: 10px; font-size: 14px; }
                    .soc-val { color: #00f6ff; font-weight: bold; }
                    .soc-track { width: 100%; height: 8px; background: rgba(255,255,255,0.1); border-radius: 4px; overflow: hidden; }
                    .soc-fill { height: 100%; background: linear-gradient(90deg, #1D53C0, #00f6ff); box-shadow: 0 0 10px #00f6ff; transition: width 0.5s; }

                    @keyframes dr-rotate { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
                    @keyframes dr-scan { 0% { top: 0%; } 100% { top: 100%; } }
                </style>
            `);
        }
    }
    window.DeviceRunView = DeviceRunView;
})(jQuery);