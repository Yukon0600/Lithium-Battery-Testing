(function($) {
    const defaultConfig = {
        containerId: 'batteryDynamicContainer',
        initialLevel: 85, 
        imagePath: 'images/car.png'
    };

    class DynamicBattery {
        constructor(config = {}) {
            this.config = Object.assign({}, defaultConfig, config);
            this.currentLevel = this.config.initialLevel;
            this.init();
        }

        init() {
            const container = $(`#${this.config.containerId}`);
            if (!container.length) return;

            const html = `
                <div class="car-tech-view">
                    <!-- HUD 四角装饰 -->
                    <div class="hud-corner tl"></div>
                    <div class="hud-corner tr"></div>
                    <div class="hud-corner bl"></div>
                    <div class="hud-corner br"></div>

                    <!-- 背景：旋转科技环组 -->
                    <div class="tech-rings">
                        <div class="ring-inner"></div>
                        <div class="ring-middle"></div>
                        <div class="ring-outer"></div>
                    </div>
                    
                    <!-- 侧边动态日志流：模拟系统指令 -->
                    <div class="side-stream left-stream">
                        <div class="stream-item">CHECKING MODULES...</div>
                        <div class="stream-item">VAL: 0x4F2A9B</div>
                        <div class="stream-item">TEMP_SENSE: OK</div>
                        <div class="stream-item">ULTRASONIC_LINK: ACTIVE</div>
                    </div>

                    <div class="side-stream right-stream">
                        <div class="stream-item">> SYS_FREQ: 5.0MHz</div>
                        <div class="stream-item">> NOISE_RATIO: 0.02%</div>
                        <div class="stream-item">> SIGNAL_BUF: 1024KB</div>
                    </div>

                    <!-- 核心展示区 -->
                    <div class="car-display-area">
                        <img src="${this.config.imagePath}" class="car-main-img">
                        <div class="scan-line-v"></div>
                    </div>

                    <!-- 悬浮传感器点位 -->
                    <div class="hotspot" style="left: 35%; top: 45%;"><div class="dot pulse"></div><span class="tip">探测点 A</span></div>
                    <div class="hotspot" style="left: 65%; top: 50%;"><div class="dot pulse"></div><span class="tip">探测点 B</span></div>

                    <!-- 详细参数卡片 -->
                    <div class="info-grid">
                        <div class="info-box">
                            <span class="tit">电池包内压</span>
                            <span class="num" id="p-press">101.3</span><small>kPa</small>
                        </div>
                        <div class="info-box">
                            <span class="tit">液冷流量</span>
                            <span class="num" id="p-flow">4.2</span><small>L/min</small>
                        </div>
                        <div class="info-box">
                            <span class="tit">绝缘电阻</span>
                            <span class="num">>500</span><small>MΩ</small>
                        </div>
                    </div>

                    <!-- 底部 SOC 主槽 -->
                    <div class="soc-footer">
                        <div class="soc-label-group">
                            <span>当前剩余电量 (SOC)</span>
                            <span class="soc-percent" id="main-soc">${this.currentLevel}%</span>
                        </div>
                        <div class="soc-bar-outer">
                            <div class="soc-bar-inner" style="width:${this.currentLevel}%">
                                <div class="soc-glare"></div>
                            </div>
                        </div>
                    </div>
                </div>
            `;
            
            if (!$('#proLevelStyles').length) {
                $('head').append(`
                    <style id="proLevelStyles">
                        .car-tech-view { position: relative; width: 100%; height: 100%; background: rgba(0,20,50,0.2); overflow: hidden; }
                        
                        /* 四角装饰 */
                        .hud-corner { position: absolute; width: 30px; height: 30px; border: 2px solid #00f6ff; z-index: 10; opacity: 0.6; }
                        .tl { top: 10px; left: 10px; border-right: none; border-bottom: none; }
                        .tr { top: 10px; right: 10px; border-left: none; border-bottom: none; }
                        .bl { bottom: 10px; left: 10px; border-right: none; border-top: none; }
                        .br { bottom: 10px; right: 10px; border-left: none; border-top: none; }

                        /* 侧边流 */
                        .side-stream { position: absolute; top: 100px; width: 150px; font-family: monospace; font-size: 12px; color: rgba(0,246,255,0.5); z-index: 11; }
                        .left-stream { left: 20px; text-align: left; }
                        .right-stream { right: 20px; text-align: right; }
                        .stream-item { margin-bottom: 8px; animation: textOpacity 3s infinite; }

                        /* 旋转科技环 */
                        .tech-rings { position: absolute; width: 600px; height: 600px; left: 50%; top: 45%; transform: translate(-50%, -50%); opacity: 0.2; pointer-events: none;}
                        .ring-inner, .ring-middle, .ring-outer { position: absolute; border: 2px dashed #00f6ff; border-radius: 50%; left: 50%; top: 50%; transform: translate(-50%, -50%); }
                        .ring-inner { width: 300px; height: 300px; border-style: dotted; animation: rotate 20s infinite linear; }
                        .ring-middle { width: 450px; height: 450px; animation: rotate 30s infinite linear reverse; }
                        .ring-outer { width: 580px; height: 580px; animation: rotate 40s infinite linear; }

                        /* 核心车图 */
                        .car-display-area { position: relative; width: 100%; height: 65%; top: 300px; z-index: 10; display: flex; justify-content: center; align-items: center; }
                        .car-main-img { height: 80%; filter: drop-shadow(0 0 20px rgba(0, 137, 255, 0.8)); z-index: 12; transform: translateX(50px);}
                        
                        /* 垂直扫描线 */
                        .scan-line-v { position: absolute; left: 0; top: 0; width: 2px; height: 100%; background: #00f6ff; box-shadow: 0 0 15px #00f6ff; z-index: 15; animation: scanH 6s infinite ease-in-out; }

                        /* 指标列表 */
                        .info-grid { position: absolute; top: 200px; left: 50%; transform: translateX(-50%); display: flex; gap: 40px; z-index: 20; }
                        .info-box { background: rgba(0,40,80,0.6); padding: 10px 20px; border-bottom: 2px solid #00f6ff; min-width: 120px; text-align: center; }
                        .info-box .tit { display: block; font-size: 14px; color: #a4c2ff; margin-bottom: 5px; }
                        .info-box .num { font-size: 24px; color: #fff; font-weight: bold; }
                        .info-box small { color: #00f6ff; margin-left: 5px; }

                        /* 底部 SOC 区 */
                        .soc-footer { position: absolute; bottom: 30px; left: 50%; transform: translateX(-50%); width: 80%; z-index: 21; }
                        .soc-label-group { display: flex; justify-content: space-between; color: #fff; font-size: 18px; margin-bottom: 10px; }
                        .soc-percent { color: #00f6ff; font-weight: bold; font-size: 24px; }
                        .soc-bar-outer { width: 100%; height: 16px; background: rgba(255,255,255,0.1); border-radius: 8px; overflow: hidden; padding: 2px; border: 1px solid rgba(0,246,255,0.3); }
                        .soc-bar-inner { height: 100%; background: linear-gradient(90deg, #1D53C0, #00f6ff, #3BF88F); border-radius: 6px; position: relative; transition: width 0.5s; }
                        .soc-glare { position: absolute; top:0; left:0; width: 100%; height: 100%; background: linear-gradient(90deg, transparent, rgba(255,255,255,0.4), transparent); animation: glare 2s infinite; }

                        /* 关键帧 */
                        @keyframes rotate { from { transform: translate(-50%, -50%) rotate(0deg); } to { transform: translate(-50%, -50%) rotate(360deg); } }
                        @keyframes scanH { 0% { left: 20%; opacity: 0; } 10% { opacity: 1; } 90% { opacity: 1; } 100% { left: 80%; opacity: 0; } }
                        @keyframes glare { 0% { transform: translateX(-100%); } 100% { transform: translateX(100%); } }
                        @keyframes textOpacity { 0%, 100% { opacity: 0.3; } 50% { opacity: 1; } }
                        .hotspot { position: absolute; z-index: 30; }
                        .dot { width: 12px; height: 12px; background: #fb1414; border-radius: 50%; box-shadow: 0 0 10px #fb1414; }
                        .pulse { animation: pulse 2s infinite; }
                        @keyframes pulse { 0% { transform: scale(1); opacity: 1; } 100% { transform: scale(3); opacity: 0; } }
                        .hotspot .tip { position: absolute; white-space: nowrap; left: 20px; top: -5px; color: #fff; font-size: 12px; background: rgba(0,0,0,0.5); padding: 2px 6px; border: 1px solid #00f6ff; }
                    </style>
                `);
            }

            container.empty().append(html);
            this.startSimulation();
        }

        startSimulation() {
            setInterval(() => {
                $("#p-press").text((101 + Math.random() * 0.5).toFixed(1));
                $("#p-flow").text((4 + Math.random() * 0.4).toFixed(1));
                // SOC 随机微调
                if(Math.random() > 0.7) {
                    this.currentLevel = Math.max(0, this.currentLevel - 0.01);
                    $("#main-soc").text(Math.floor(this.currentLevel) + "%");
                    $(".soc-bar-inner").css("width", this.currentLevel + "%");
                }
            }, 3000);
        }
    }
    window.DynamicBattery = DynamicBattery;
})(jQuery);