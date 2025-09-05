// 时钟样式管理器
class ClockStyleManager {
    constructor() {
        this.styles = {
            1: {
                name: '经典数字',
                css: `
                    .digital-clock {
                        background: linear-gradient(45deg, #FF6B6B, #4ECDC4);
                        padding: 15px 25px;
                        border-radius: 15px;
                        box-shadow: 0 8px 25px rgba(0,0,0,0.3);
                    }
                    .time-part {
                        font-family: 'Courier New', monospace;
                        font-size: 2.5rem;
                        color: #fff;
                        font-weight: bold;
                        text-shadow: 2px 2px 4px rgba(0,0,0,0.3);
                    }
                    .time-separator {
                        color: #fff;
                        font-size: 2.5rem;
                        margin: 0 8px;
                    }
                    .date-display {
                        color: rgba(255,255,255,0.9);
                        font-size: 1rem;
                        margin-top: 8px;
                    }
                `
            },
            2: {
                name: '霓虹灯效果',
                css: `
                    .digital-clock {
                        background: rgba(0,0,0,0.9);
                        padding: 20px;
                        border-radius: 15px;
                        border: 2px solid #00ffff;
                        box-shadow: 0 0 30px rgba(0,255,255,0.5);
                    }
                    .time-part {
                        font-family: 'Arial', sans-serif;
                        font-size: 2.5rem;
                        color: #00ffff;
                        text-shadow: 0 0 10px #00ffff, 0 0 20px #00ffff, 0 0 30px #00ffff;
                        animation: neonGlow 2s ease-in-out infinite alternate;
                    }
                    .time-separator {
                        color: #00ffff;
                        font-size: 2.5rem;
                        margin: 0 8px;
                        text-shadow: 0 0 10px #00ffff;
                    }
                    .date-display {
                        color: #00ffff;
                        font-size: 1rem;
                        margin-top: 8px;
                        text-shadow: 0 0 5px #00ffff;
                    }
                    @keyframes neonGlow {
                        0% { text-shadow: 0 0 10px #00ffff, 0 0 20px #00ffff, 0 0 30px #00ffff; }
                        100% { text-shadow: 0 0 20px #00ffff, 0 0 30px #00ffff, 0 0 40px #00ffff; }
                    }
                `
            },
            3: {
                name: '极简风格',
                css: `
                    .digital-clock {
                        background: white;
                        padding: 25px;
                        border-radius: 8px;
                        box-shadow: 0 4px 20px rgba(0,0,0,0.1);
                    }
                    .time-part {
                        font-family: 'Helvetica Neue', sans-serif;
                        font-size: 3rem;
                        color: #333;
                        font-weight: 100;
                    }
                    .time-separator {
                        color: #333;
                        font-size: 3rem;
                        margin: 0 5px;
                        font-weight: 100;
                    }
                    .date-display {
                        color: #666;
                        font-size: 1.1rem;
                        margin-top: 10px;
                        font-weight: 300;
                    }
                `
            },
            4: {
                name: '复古风格',
                css: `
                    .digital-clock {
                        background: linear-gradient(45deg, #DEB887, #F4A460);
                        padding: 20px;
                        border-radius: 20px;
                        border: 4px solid #8B4513;
                        box-shadow: inset 0 4px 8px rgba(0,0,0,0.2), 0 8px 20px rgba(0,0,0,0.3);
                    }
                    .time-part {
                        font-family: 'Times New Roman', serif;
                        font-size: 2.2rem;
                        color: #8B4513;
                        font-weight: bold;
                        text-shadow: 2px 2px 4px rgba(139,69,19,0.3);
                    }
                    .time-separator {
                        color: #8B4513;
                        font-size: 2.2rem;
                        margin: 0 8px;
                    }
                    .date-display {
                        color: #654321;
                        font-size: 1rem;
                        margin-top: 8px;
                        font-style: italic;
                    }
                `
            },
            5: {
                name: '科技风格',
                css: `
                    .digital-clock {
                        background: rgba(0,0,0,0.95);
                        padding: 18px;
                        border-radius: 0;
                        border: 1px solid #00ff00;
                        box-shadow: 0 0 20px rgba(0,255,0,0.3);
                        font-family: 'Courier New', monospace;
                    }
                    .time-part {
                        font-family: 'Courier New', monospace;
                        font-size: 2.3rem;
                        color: #00ff00;
                        text-shadow: 0 0 8px #00ff00;
                        letter-spacing: 2px;
                    }
                    .time-separator {
                        color: #00ff00;
                        font-size: 2.3rem;
                        margin: 0 6px;
                        text-shadow: 0 0 8px #00ff00;
                    }
                    .date-display {
                        color: #00ff00;
                        font-size: 0.9rem;
                        margin-top: 8px;
                        text-shadow: 0 0 5px #00ff00;
                        letter-spacing: 1px;
                    }
                `
            },
            6: {
                name: '彩虹渐变',
                css: `
                    .digital-clock {
                        background: rgba(0,0,0,0.8);
                        padding: 20px;
                        border-radius: 15px;
                        box-shadow: 0 8px 25px rgba(0,0,0,0.3);
                    }
                    .time-part {
                        font-family: 'Arial', sans-serif;
                        font-size: 2.5rem;
                        background: linear-gradient(45deg, #ff0000, #ff7f00, #ffff00, #00ff00, #0000ff, #4b0082, #9400d3);
                        -webkit-background-clip: text;
                        -webkit-text-fill-color: transparent;
                        background-clip: text;
                        font-weight: bold;
                        animation: rainbowShift 3s ease-in-out infinite;
                    }
                    .time-separator {
                        background: linear-gradient(45deg, #ff0000, #ff7f00, #ffff00, #00ff00, #0000ff, #4b0082, #9400d3);
                        -webkit-background-clip: text;
                        -webkit-text-fill-color: transparent;
                        background-clip: text;
                        font-size: 2.5rem;
                        margin: 0 8px;
                        font-weight: bold;
                    }
                    .date-display {
                        color: #fff;
                        font-size: 1rem;
                        margin-top: 8px;
                    }
                    @keyframes rainbowShift {
                        0% { filter: hue-rotate(0deg); }
                        50% { filter: hue-rotate(180deg); }
                        100% { filter: hue-rotate(360deg); }
                    }
                `
            },
            7: {
                name: '玻璃态',
                css: `
                    .digital-clock {
                        background: rgba(255,255,255,0.15);
                        backdrop-filter: blur(25px);
                        padding: 25px;
                        border-radius: 25px;
                        border: 1px solid rgba(255,255,255,0.3);
                        box-shadow: 0 12px 40px rgba(0,0,0,0.15);
                    }
                    .time-part {
                        font-family: 'Arial', sans-serif;
                        font-size: 2.5rem;
                        color: white;
                        font-weight: 300;
                        text-shadow: 0 2px 10px rgba(0,0,0,0.3);
                    }
                    .time-separator {
                        color: white;
                        font-size: 2.5rem;
                        margin: 0 8px;
                        text-shadow: 0 2px 10px rgba(0,0,0,0.3);
                    }
                    .date-display {
                        color: rgba(255,255,255,0.9);
                        font-size: 1rem;
                        margin-top: 8px;
                        text-shadow: 0 1px 5px rgba(0,0,0,0.3);
                    }
                `
            },
            8: {
                name: '液晶显示',
                css: `
                    .digital-clock {
                        background: #b8c5d1;
                        padding: 20px;
                        border-radius: 8px;
                        border: 3px solid #333;
                        box-shadow: inset 0 0 15px rgba(0,0,0,0.4), 0 4px 15px rgba(0,0,0,0.3);
                    }
                    .time-part {
                        font-family: 'Courier New', monospace;
                        font-size: 2.3rem;
                        color: #000;
                        font-weight: bold;
                        text-shadow: 1px 1px 2px rgba(255,255,255,0.5);
                    }
                    .time-separator {
                        color: #000;
                        font-size: 2.3rem;
                        margin: 0 6px;
                        text-shadow: 1px 1px 2px rgba(255,255,255,0.5);
                    }
                    .date-display {
                        color: #333;
                        font-size: 0.9rem;
                        margin-top: 8px;
                        text-shadow: 1px 1px 1px rgba(255,255,255,0.5);
                    }
                `
            },
            9: {
                name: '发光边框',
                css: `
                    .digital-clock {
                        background: #1a1a1a;
                        padding: 25px;
                        border-radius: 15px;
                        border: 2px solid #ff6b6b;
                        box-shadow: 0 0 25px #ff6b6b, inset 0 0 25px rgba(255,107,107,0.1);
                        animation: borderGlow 3s ease-in-out infinite alternate;
                    }
                    .time-part {
                        font-family: 'Arial', sans-serif;
                        font-size: 2.5rem;
                        color: #fff;
                        font-weight: 300;
                        text-shadow: 0 0 10px rgba(255,107,107,0.5);
                    }
                    .time-separator {
                        color: #fff;
                        font-size: 2.5rem;
                        margin: 0 8px;
                        text-shadow: 0 0 10px rgba(255,107,107,0.5);
                    }
                    .date-display {
                        color: #ccc;
                        font-size: 1rem;
                        margin-top: 8px;
                    }
                    @keyframes borderGlow {
                        0% { box-shadow: 0 0 25px #ff6b6b, inset 0 0 25px rgba(255,107,107,0.1); }
                        100% { box-shadow: 0 0 35px #ff6b6b, inset 0 0 35px rgba(255,107,107,0.2); }
                    }
                `
            },
            10: {
                name: '木质纹理',
                css: `
                    .digital-clock {
                        background: linear-gradient(45deg, #8B4513, #A0522D, #CD853F);
                        padding: 25px;
                        border-radius: 20px;
                        border: 4px solid #654321;
                        box-shadow: 0 8px 25px rgba(0,0,0,0.4), inset 0 2px 5px rgba(255,255,255,0.1);
                    }
                    .time-part {
                        font-family: 'Georgia', serif;
                        font-size: 2.3rem;
                        color: #2F1B14;
                        font-weight: bold;
                        text-shadow: 2px 2px 4px rgba(0,0,0,0.5), 0 0 10px rgba(255,255,255,0.2);
                    }
                    .time-separator {
                        color: #2F1B14;
                        font-size: 2.3rem;
                        margin: 0 8px;
                        text-shadow: 2px 2px 4px rgba(0,0,0,0.5);
                    }
                    .date-display {
                        color: #3D2817;
                        font-size: 1rem;
                        margin-top: 8px;
                        text-shadow: 1px 1px 2px rgba(0,0,0,0.5);
                    }
                `
            },
            11: {
                name: '金属质感',
                css: `
                    .digital-clock {
                        background: linear-gradient(145deg, #e6e6e6, #ffffff);
                        padding: 25px;
                        border-radius: 15px;
                        border: 1px solid #ccc;
                        box-shadow: 20px 20px 60px #bebebe, -20px -20px 60px #ffffff;
                    }
                    .time-part {
                        font-family: 'Arial', sans-serif;
                        font-size: 2.5rem;
                        color: #333;
                        font-weight: 600;
                        text-shadow: 1px 1px 2px rgba(255,255,255,0.8), -1px -1px 2px rgba(0,0,0,0.2);
                    }
                    .time-separator {
                        color: #333;
                        font-size: 2.5rem;
                        margin: 0 8px;
                        text-shadow: 1px 1px 2px rgba(255,255,255,0.8);
                    }
                    .date-display {
                        color: #555;
                        font-size: 1rem;
                        margin-top: 8px;
                        text-shadow: 1px 1px 1px rgba(255,255,255,0.8);
                    }
                `
            },
            12: {
                name: '火焰效果',
                css: `
                    .digital-clock {
                        background: radial-gradient(circle, #ff4500, #ff6347, #ff0000);
                        padding: 25px;
                        border-radius: 20px;
                        box-shadow: 0 0 30px rgba(255,69,0,0.6), 0 8px 25px rgba(0,0,0,0.3);
                        animation: flameFlicker 2s ease-in-out infinite alternate;
                    }
                    .time-part {
                        font-family: 'Arial', sans-serif;
                        font-size: 2.5rem;
                        color: #ffff00;
                        font-weight: bold;
                        text-shadow: 0 0 15px #ff4500, 0 0 25px #ff4500, 2px 2px 4px rgba(0,0,0,0.5);
                        animation: flameText 1.5s ease-in-out infinite alternate;
                    }
                    .time-separator {
                        color: #ffff00;
                        font-size: 2.5rem;
                        margin: 0 8px;
                        text-shadow: 0 0 15px #ff4500;
                    }
                    .date-display {
                        color: #ffeeaa;
                        font-size: 1rem;
                        margin-top: 8px;
                        text-shadow: 0 0 10px #ff4500;
                    }
                    @keyframes flameFlicker {
                        0% { box-shadow: 0 0 30px rgba(255,69,0,0.6), 0 8px 25px rgba(0,0,0,0.3); }
                        100% { box-shadow: 0 0 40px rgba(255,69,0,0.8), 0 8px 25px rgba(0,0,0,0.3); }
                    }
                    @keyframes flameText {
                        0% { text-shadow: 0 0 15px #ff4500, 0 0 25px #ff4500, 2px 2px 4px rgba(0,0,0,0.5); }
                        100% { text-shadow: 0 0 25px #ff4500, 0 0 35px #ff4500, 0 0 45px #ff0000, 2px 2px 4px rgba(0,0,0,0.5); }
                    }
                `
            },
            13: {
                name: '水波纹',
                css: `
                    .digital-clock {
                        background: linear-gradient(45deg, #87CEEB, #4682B4, #1E90FF);
                        padding: 25px;
                        border-radius: 50%;
                        box-shadow: 0 8px 25px rgba(30,144,255,0.4);
                        animation: rippleEffect 3s ease-in-out infinite;
                        min-width: 200px;
                        min-height: 200px;
                        display: flex;
                        flex-direction: column;
                        justify-content: center;
                        align-items: center;
                    }
                    .time-part {
                        font-family: 'Arial', sans-serif;
                        font-size: 2rem;
                        color: #006994;
                        font-weight: bold;
                        text-shadow: 2px 2px 4px rgba(255,255,255,0.3);
                    }
                    .time-separator {
                        color: #006994;
                        font-size: 2rem;
                        margin: 0 6px;
                        text-shadow: 2px 2px 4px rgba(255,255,255,0.3);
                    }
                    .date-display {
                        color: #004d6b;
                        font-size: 0.9rem;
                        margin-top: 8px;
                        text-shadow: 1px 1px 2px rgba(255,255,255,0.3);
                    }
                    @keyframes rippleEffect {
                        0% { box-shadow: 0 8px 25px rgba(30,144,255,0.4), 0 0 0 0 rgba(30, 144, 255, 0.7); }
                        70% { box-shadow: 0 8px 25px rgba(30,144,255,0.4), 0 0 0 25px rgba(30, 144, 255, 0); }
                        100% { box-shadow: 0 8px 25px rgba(30,144,255,0.4), 0 0 0 0 rgba(30, 144, 255, 0); }
                    }
                `
            },
            14: {
                name: '星空主题',
                css: `
                    .digital-clock {
                        background: radial-gradient(circle, #191970, #000080, #000000);
                        padding: 25px;
                        border-radius: 20px;
                        box-shadow: 0 8px 25px rgba(0,0,0,0.5);
                        position: relative;
                        overflow: hidden;
                    }
                    .digital-clock::before {
                        content: '✦ ✧ ★ ☆ ✦ ✧ ★ ☆';
                        position: absolute;
                        top: 10px;
                        left: 10px;
                        right: 10px;
                        color: #FFD700;
                        font-size: 1rem;
                        animation: starTwinkle 2s ease-in-out infinite;
                        pointer-events: none;
                    }
                    .time-part {
                        font-family: 'Arial', sans-serif;
                        font-size: 2.5rem;
                        color: #fff;
                        font-weight: 300;
                        text-shadow: 0 0 15px rgba(255,255,255,0.5), 0 0 25px rgba(255,215,0,0.3);
                    }
                    .time-separator {
                        color: #fff;
                        font-size: 2.5rem;
                        margin: 0 8px;
                        text-shadow: 0 0 15px rgba(255,255,255,0.5);
                    }
                    .date-display {
                        color: #ccc;
                        font-size: 1rem;
                        margin-top: 8px;
                        text-shadow: 0 0 10px rgba(255,255,255,0.3);
                    }
                    @keyframes starTwinkle {
                        0%, 100% { opacity: 0.3; transform: scale(1); }
                        50% { opacity: 1; transform: scale(1.1); }
                    }
                `
            },
            15: {
                name: '渐变边框',
                css: `
                    .digital-clock {
                        background: #1a1a1a;
                        padding: 25px;
                        border-radius: 20px;
                        position: relative;
                        box-shadow: 0 8px 25px rgba(0,0,0,0.3);
                    }
                    .digital-clock::before {
                        content: '';
                        position: absolute;
                        top: -3px;
                        left: -3px;
                        right: -3px;
                        bottom: -3px;
                        background: linear-gradient(45deg, #ff0000, #ff7f00, #ffff00, #00ff00, #0000ff, #4b0082, #9400d3);
                        border-radius: 23px;
                        z-index: -1;
                        animation: borderRotate 3s linear infinite;
                    }
                    .time-part {
                        font-family: 'Arial', sans-serif;
                        font-size: 2.5rem;
                        color: #fff;
                        font-weight: 300;
                        text-shadow: 0 2px 10px rgba(255,255,255,0.3);
                    }
                    .time-separator {
                        color: #fff;
                        font-size: 2.5rem;
                        margin: 0 8px;
                        text-shadow: 0 2px 10px rgba(255,255,255,0.3);
                    }
                    .date-display {
                        color: #ccc;
                        font-size: 1rem;
                        margin-top: 8px;
                    }
                    @keyframes borderRotate {
                        0% { transform: rotate(0deg); }
                        100% { transform: rotate(360deg); }
                    }
                `
            },
            16: {
                name: '像素风格',
                css: `
                    .digital-clock {
                        background: #000;
                        padding: 20px;
                        border: 4px solid #00ff00;
                        border-radius: 0;
                        box-shadow: 0 0 20px rgba(0,255,0,0.5), inset 0 0 10px rgba(0,255,0,0.1);
                        image-rendering: pixelated;
                    }
                    .time-part {
                        font-family: 'Courier New', monospace;
                        font-size: 2.3rem;
                        color: #00ff00;
                        font-weight: bold;
                        text-shadow: 3px 3px 0px #008000, -1px -1px 0px #008000;
                        letter-spacing: 3px;
                    }
                    .time-separator {
                        color: #00ff00;
                        font-size: 2.3rem;
                        margin: 0 8px;
                        text-shadow: 3px 3px 0px #008000;
                        font-weight: bold;
                    }
                    .date-display {
                        color: #00ff00;
                        font-size: 0.9rem;
                        margin-top: 8px;
                        text-shadow: 2px 2px 0px #008000;
                        letter-spacing: 2px;
                    }
                `
            },
            17: {
                name: '3D立体',
                css: `
                    .digital-clock {
                        background: linear-gradient(145deg, #667eea, #764ba2);
                        padding: 25px;
                        border-radius: 20px;
                        transform: perspective(1000px) rotateX(15deg) rotateY(-5deg);
                        box-shadow: 0 25px 50px rgba(0,0,0,0.4), 0 0 0 1px rgba(255,255,255,0.1);
                        transition: transform 0.3s ease;
                    }
                    .digital-clock:hover {
                        transform: perspective(1000px) rotateX(10deg) rotateY(-2deg) scale(1.05);
                    }
                    .time-part {
                        font-family: 'Arial', sans-serif;
                        font-size: 2.5rem;
                        color: #fff;
                        font-weight: 600;
                        text-shadow: 0 4px 8px rgba(0,0,0,0.5), 0 0 20px rgba(255,255,255,0.2);
                    }
                    .time-separator {
                        color: #fff;
                        font-size: 2.5rem;
                        margin: 0 8px;
                        text-shadow: 0 4px 8px rgba(0,0,0,0.5);
                    }
                    .date-display {
                        color: rgba(255,255,255,0.9);
                        font-size: 1rem;
                        margin-top: 8px;
                        text-shadow: 0 2px 4px rgba(0,0,0,0.5);
                    }
                `
            },
            18: {
                name: '心跳效果',
                css: `
                    .digital-clock {
                        background: #fff;
                        padding: 25px;
                        border-radius: 20px;
                        border: 3px solid #e74c3c;
                        box-shadow: 0 8px 25px rgba(231,76,60,0.3);
                        animation: heartbeat 1.5s ease-in-out infinite;
                    }
                    .time-part {
                        font-family: 'Arial', sans-serif;
                        font-size: 2.5rem;
                        color: #e74c3c;
                        font-weight: bold;
                        text-shadow: 0 2px 4px rgba(231,76,60,0.3);
                    }
                    .time-separator {
                        color: #e74c3c;
                        font-size: 2.5rem;
                        margin: 0 8px;
                        text-shadow: 0 2px 4px rgba(231,76,60,0.3);
                    }
                    .date-display {
                        color: #c0392b;
                        font-size: 1rem;
                        margin-top: 8px;
                    }
                    @keyframes heartbeat {
                        0% { transform: scale(1); }
                        14% { transform: scale(1.1); }
                        28% { transform: scale(1); }
                        42% { transform: scale(1.1); }
                        70% { transform: scale(1); }
                    }
                `
            },
            19: {
                name: '阴影层叠',
                css: `
                    .digital-clock {
                        background: #ecf0f1;
                        padding: 25px;
                        border-radius: 15px;
                        box-shadow: 
                            0 2px 4px rgba(0,0,0,0.12),
                            0 4px 8px rgba(0,0,0,0.16),
                            0 8px 16px rgba(0,0,0,0.20),
                            0 16px 32px rgba(0,0,0,0.24),
                            0 32px 64px rgba(0,0,0,0.28);
                        transition: all 0.3s ease;
                    }
                    .digital-clock:hover {
                        transform: translateY(-5px);
                        box-shadow: 
                            0 4px 8px rgba(0,0,0,0.12),
                            0 8px 16px rgba(0,0,0,0.16),
                            0 16px 32px rgba(0,0,0,0.20),
                            0 32px 64px rgba(0,0,0,0.24),
                            0 64px 128px rgba(0,0,0,0.28);
                    }
                    .time-part {
                        font-family: 'Arial', sans-serif;
                        font-size: 2.5rem;
                        color: #2c3e50;
                        font-weight: 600;
                        text-shadow: 0 1px 2px rgba(44,62,80,0.1);
                    }
                    .time-separator {
                        color: #2c3e50;
                        font-size: 2.5rem;
                        margin: 0 8px;
                        text-shadow: 0 1px 2px rgba(44,62,80,0.1);
                    }
                    .date-display {
                        color: #34495e;
                        font-size: 1rem;
                        margin-top: 8px;
                    }
                `
            },
            20: {
                name: '全息效果',
                css: `
                    .digital-clock {
                        background: rgba(0,0,0,0.9);
                        padding: 25px;
                        border-radius: 20px;
                        border: 1px solid rgba(255,255,255,0.1);
                        box-shadow: 0 8px 25px rgba(0,0,0,0.3);
                        position: relative;
                        overflow: hidden;
                    }
                    .digital-clock::before {
                        content: '';
                        position: absolute;
                        top: -50%;
                        left: -50%;
                        width: 200%;
                        height: 200%;
                        background: linear-gradient(45deg, transparent, rgba(255,0,255,0.1), transparent, rgba(0,255,255,0.1), transparent);
                        animation: hologramScan 4s linear infinite;
                        pointer-events: none;
                    }
                    .time-part {
                        font-family: 'Arial', sans-serif;
                        font-size: 2.5rem;
                        background: linear-gradient(45deg, #ff00ff, #00ffff, #ffff00, #ff00ff);
                        -webkit-background-clip: text;
                        -webkit-text-fill-color: transparent;
                        background-clip: text;
                        font-weight: 300;
                        animation: hologramShift 3s ease-in-out infinite;
                        position: relative;
                        z-index: 1;
                    }
                    .time-separator {
                        background: linear-gradient(45deg, #ff00ff, #00ffff, #ffff00, #ff00ff);
                        -webkit-background-clip: text;
                        -webkit-text-fill-color: transparent;
                        background-clip: text;
                        font-size: 2.5rem;
                        margin: 0 8px;
                        position: relative;
                        z-index: 1;
                    }
                    .date-display {
                        color: rgba(255,255,255,0.7);
                        font-size: 1rem;
                        margin-top: 8px;
                        position: relative;
                        z-index: 1;
                    }
                    @keyframes hologramShift {
                        0%, 100% { filter: hue-rotate(0deg); }
                        33% { filter: hue-rotate(120deg); }
                        66% { filter: hue-rotate(240deg); }
                    }
                    @keyframes hologramScan {
                        0% { transform: translateX(-100%) translateY(-100%); }
                        100% { transform: translateX(100%) translateY(100%); }
                    }
                `
            }
        };
        
        this.currentStyleId = null;
        this.styleElement = null;
        this.init();
    }

    init() {
        // 检查是否有保存的样式选择
        const savedStyle = localStorage.getItem('selectedClockStyle');
        if (savedStyle && this.styles[savedStyle]) {
            this.applyStyle(parseInt(savedStyle));
        }
        
        // 监听样式选择变化
        this.watchForStyleChanges();
    }

    watchForStyleChanges() {
        // 每秒检查一次是否有新的样式选择
        setInterval(() => {
            const selectedStyle = localStorage.getItem('selectedClockStyle');
            if (selectedStyle && parseInt(selectedStyle) !== this.currentStyleId) {
                this.applyStyle(parseInt(selectedStyle));
            }
        }, 1000);
    }

    applyStyle(styleId) {
        if (!this.styles[styleId]) {
            console.warn(`样式 ${styleId} 不存在`);
            return;
        }

        // 移除之前的样式
        if (this.styleElement) {
            this.styleElement.remove();
        }

        // 创建新的样式元素
        this.styleElement = document.createElement('style');
        this.styleElement.id = 'dynamic-clock-style';
        this.styleElement.textContent = this.styles[styleId].css;
        document.head.appendChild(this.styleElement);

        this.currentStyleId = styleId;
        
        console.log(`已应用时钟样式: ${this.styles[styleId].name}`);
        
        // 触发时钟重新渲染（如果需要）
        this.refreshClock();
    }

    refreshClock() {
        // 触发时钟组件重新渲染
        const clockElement = document.querySelector('.digital-clock');
        if (clockElement) {
            // 强制重新计算样式
            clockElement.style.display = 'none';
            clockElement.offsetHeight; // 触发重排
            clockElement.style.display = '';
        }
    }

    getAvailableStyles() {
        return Object.keys(this.styles).map(id => ({
            id: parseInt(id),
            name: this.styles[id].name
        }));
    }

    getCurrentStyle() {
        return this.currentStyleId ? {
            id: this.currentStyleId,
            name: this.styles[this.currentStyleId].name
        } : null;
    }

    resetToDefault() {
        if (this.styleElement) {
            this.styleElement.remove();
            this.styleElement = null;
        }
        this.currentStyleId = null;
        localStorage.removeItem('selectedClockStyle');
        console.log('已重置为默认时钟样式');
    }
}

// 自动初始化样式管理器
if (typeof window !== 'undefined') {
    window.clockStyleManager = new ClockStyleManager();
}