import React, { useEffect, useRef, useState } from 'react';
import { useCyberSnake, GRID_SIZE, MAX_ENERGY } from '../hooks/useCyberSnake';
import { Trophy, Activity, Zap, Shield, Flame, Compass, RefreshCw, Volume2, VolumeX } from 'lucide-react';

// Web Audio API 声音生成器
const synth = {
  muted: false,
  play(type) {
    if (this.muted) return;
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);

      if (type === 'food') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(440, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.12);
        gain.gain.setValueAtTime(0.08, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12);
        osc.start();
        osc.stop(ctx.currentTime + 0.12);
      } else if (type === 'shield') {
        // 合弦
        [523.25, 659.25, 783.99].forEach((freq, idx) => {
          const o = ctx.createOscillator();
          const g = ctx.createGain();
          o.connect(g);
          g.connect(ctx.destination);
          o.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.04);
          g.gain.setValueAtTime(0.06, ctx.currentTime + idx * 0.04);
          g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.04 + 0.25);
          o.start(ctx.currentTime + idx * 0.04);
          o.stop(ctx.currentTime + idx * 0.04 + 0.25);
        });
      } else if (type === 'hurt') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(220, ctx.currentTime);
        osc.frequency.linearRampToValueAtTime(60, ctx.currentTime + 0.25);
        gain.gain.setValueAtTime(0.15, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
        osc.start();
        osc.stop(ctx.currentTime + 0.25);
      } else if (type === 'bullet_on') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(180, ctx.currentTime);
        osc.frequency.linearRampToValueAtTime(90, ctx.currentTime + 0.15);
        gain.gain.setValueAtTime(0.12, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);
        osc.start();
        osc.stop(ctx.currentTime + 0.15);
      }
    } catch (e) {
      console.warn("Audio context not allowed yet:", e);
    }
  }
};

export default function CyberSnake() {
  const {
    snake,
    dir,
    food,
    shield,
    firewalls,
    lives,
    energy,
    score,
    combo,
    comboTimer,
    bulletTime,
    hasShield,
    invincible,
    playing,
    gameOver,
    startGame,
    setBulletTime,
  } = useCyberSnake();

  const canvasRef = useRef(null);
  const particlesRef = useRef([]);
  const [muted, setMuted] = useState(false);

  // 同步静音状态到声音生成器
  useEffect(() => {
    synth.muted = muted;
  }, [muted]);

  // 监听触发音效
  const prevScore = useRef(score);
  const prevLives = useRef(lives);
  const prevHasShield = useRef(hasShield);
  const prevBulletTime = useRef(bulletTime);

  useEffect(() => {
    if (!playing) return;
    if (score > prevScore.current) {
      synth.play('food');
      // 触发得分粒子
      if (snake[0]) {
        createExplosion(snake[0].x, snake[0].y, '#ffdd00', 12);
      }
    }
    prevScore.current = score;
  }, [score, playing]);

  useEffect(() => {
    if (!playing) return;
    if (lives < prevLives.current) {
      synth.play('hurt');
      if (snake[0]) {
        createExplosion(snake[0].x, snake[0].y, '#ff0044', 25);
      }
    }
    prevLives.current = lives;
  }, [lives, playing]);

  useEffect(() => {
    if (!playing) return;
    if (hasShield && !prevHasShield.current) {
      synth.play('shield');
      if (snake[0]) {
        createExplosion(snake[0].x, snake[0].y, '#00ffaa', 15);
      }
    }
    prevHasShield.current = hasShield;
  }, [hasShield, playing]);

  useEffect(() => {
    if (!playing) return;
    if (bulletTime && !prevBulletTime.current) {
      synth.play('bullet_on');
    }
    prevBulletTime.current = bulletTime;
  }, [bulletTime, playing]);

  // 粒子生成器
  const createExplosion = (gridX, gridY, color, count) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const cellSize = canvas.width / GRID_SIZE;
    const px = gridX * cellSize + cellSize / 2;
    const py = gridY * cellSize + cellSize / 2;

    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 3 + 1.5;
      particlesRef.current.push({
        x: px,
        y: py,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        color,
        alpha: 1,
        size: Math.random() * 3.5 + 2,
      });
    }
  };

  // 绘制与更新主 Canvas 动画
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let animationId;
    let scanlineOffset = 0;

    const render = () => {
      const cellSize = canvas.width / GRID_SIZE;

      // 1. 清屏并填充暗夜赛博底色
      ctx.fillStyle = '#060614';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // 2. 绘制深层霓虹背景网格
      ctx.strokeStyle = 'rgba(0, 240, 255, 0.05)';
      ctx.lineWidth = 1;
      for (let i = 0; i <= GRID_SIZE; i++) {
        const offset = i * cellSize;
        ctx.beginPath();
        ctx.moveTo(offset, 0);
        ctx.lineTo(offset, canvas.height);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(0, offset);
        ctx.lineTo(canvas.width, offset);
        ctx.stroke();
      }

      if (playing) {
        // 3. 绘制道具护盾 Shield (炫彩旋转轨道)
        if (shield) {
          ctx.save();
          const shieldX = shield.x * cellSize + cellSize / 2;
          const shieldY = shield.y * cellSize + cellSize / 2;
          const time = Date.now() / 200;

          // 外光环
          ctx.strokeStyle = '#00ffaa';
          ctx.lineWidth = 2;
          ctx.shadowBlur = 10;
          ctx.shadowColor = '#00ffaa';
          ctx.beginPath();
          ctx.arc(shieldX, shieldY, cellSize * 0.4, time, time + Math.PI * 1.5);
          ctx.stroke();

          // 核心
          ctx.fillStyle = '#00e5ff';
          ctx.beginPath();
          ctx.arc(shieldX, shieldY, cellSize * 0.15, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // 4. 绘制数据节点 Food (激光黄发光正方形)
        ctx.save();
        const foodX = food.x * cellSize + cellSize / 2;
        const foodY = food.y * cellSize + cellSize / 2;
        const size = cellSize * 0.5 * (1 + Math.sin(Date.now() / 150) * 0.15); // 呼吸动效
        
        ctx.fillStyle = '#ffdd00';
        ctx.shadowBlur = 15;
        ctx.shadowColor = '#ffdd00';
        
        ctx.translate(foodX, foodY);
        ctx.rotate(Date.now() / 350);
        ctx.fillRect(-size / 2, -size / 2, size, size);
        ctx.restore();

        // 5. 绘制防火墙 Obstacles (红色脉冲墙壁)
        firewalls.forEach(fw => {
          ctx.save();
          const fx = fw.x * cellSize;
          const fy = fw.y * cellSize;

          ctx.fillStyle = 'rgba(255, 0, 68, 0.85)';
          ctx.shadowBlur = 12;
          ctx.shadowColor = '#ff0044';
          ctx.fillRect(fx + 2, fy + 2, cellSize - 4, cellSize - 4);

          // 绘制警告核心
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(fx + cellSize * 0.35, fy + cellSize * 0.35, cellSize * 0.3, cellSize * 0.3);

          // 移动方向指示器
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          const cx = fx + cellSize / 2;
          const cy = fy + cellSize / 2;
          ctx.moveTo(cx, cy);
          ctx.lineTo(cx + fw.dx * (cellSize * 0.3), cy + fw.dy * (cellSize * 0.3));
          ctx.stroke();

          ctx.restore();
        });

        // 6. 绘制蛇身 (带渐变和阴影)
        snake.forEach((seg, idx) => {
          const isHead = idx === 0;
          const sx = seg.x * cellSize;
          const sy = seg.y * cellSize;

          ctx.save();
          if (invincible > 0 && Math.floor(Date.now() / 80) % 2 === 0) {
            // 无敌状态下闪烁
            ctx.globalAlpha = 0.3;
          }

          if (isHead) {
            // 蛇头：霓虹粉，并画上“电子眼”指示方向
            ctx.fillStyle = '#ff00ff';
            ctx.shadowBlur = 18;
            ctx.shadowColor = '#ff00ff';
            ctx.fillRect(sx + 1, sy + 1, cellSize - 2, cellSize - 2);

            // 护盾环绕效果
            if (hasShield) {
              ctx.strokeStyle = '#00ffaa';
              ctx.lineWidth = 2.5;
              ctx.shadowBlur = 8;
              ctx.shadowColor = '#00ffaa';
              ctx.strokeRect(sx - 2, sy - 2, cellSize + 4, cellSize + 4);
            }

            // 绘制小眼睛
            ctx.fillStyle = '#00ffff';
            ctx.shadowBlur = 0;
            const eyeSize = cellSize * 0.15;
            if (dir.x !== 0) {
              // 往横向走，画纵向双眼
              ctx.fillRect(sx + (dir.x > 0 ? cellSize * 0.7 : cellSize * 0.15), sy + cellSize * 0.25, eyeSize, eyeSize);
              ctx.fillRect(sx + (dir.x > 0 ? cellSize * 0.7 : cellSize * 0.15), sy + cellSize * 0.6, eyeSize, eyeSize);
            } else {
              // 往纵向走，画横向双眼
              ctx.fillRect(sx + cellSize * 0.25, sy + (dir.y > 0 ? cellSize * 0.7 : cellSize * 0.15), eyeSize, eyeSize);
              ctx.fillRect(sx + cellSize * 0.6, sy + (dir.y > 0 ? cellSize * 0.7 : cellSize * 0.15), eyeSize, eyeSize);
            }
          } else {
            // 蛇身：霓虹青，并根据到蛇尾的距离逐渐变透明
            const alpha = Math.max(0.4, 1 - idx / snake.length);
            ctx.fillStyle = `rgba(0, 255, 240, ${alpha})`;
            ctx.shadowBlur = 10;
            ctx.shadowColor = '#00f0ff';
            ctx.fillRect(sx + 2, sy + 2, cellSize - 4, cellSize - 4);
          }
          ctx.restore();
        });

        // 7. 更新并渲染粒子
        particlesRef.current.forEach((p, idx) => {
          p.x += p.vx;
          p.y += p.vy;
          p.alpha -= 0.035;
          if (p.alpha <= 0) {
            particlesRef.current.splice(idx, 1);
          } else {
            ctx.save();
            ctx.globalAlpha = p.alpha;
            ctx.fillStyle = p.color;
            ctx.shadowBlur = 8;
            ctx.shadowColor = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
        });

        // 8. 子弹时间全屏扫描与慢动作特效
        if (bulletTime && energy > 0) {
          // 屏幕周围环绕暗蓝青色晕影
          const grad = ctx.createRadialGradient(
            canvas.width / 2, canvas.height / 2, canvas.width * 0.3,
            canvas.width / 2, canvas.height / 2, canvas.width * 0.7
          );
          grad.addColorStop(0, 'rgba(0, 240, 255, 0)');
          grad.addColorStop(1, 'rgba(0, 240, 255, 0.12)');
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, canvas.width, canvas.height);

          // 绘制横向扫描线
          scanlineOffset = (scanlineOffset + 1.5) % canvas.height;
          ctx.fillStyle = 'rgba(0, 255, 240, 0.05)';
          ctx.fillRect(0, scanlineOffset, canvas.width, 2);
        }
      }

      animationId = requestAnimationFrame(render);
    };

    render();
    return () => {
      cancelAnimationFrame(animationId);
    };
  }, [playing, snake, food, shield, firewalls, bulletTime, energy, hasShield, invincible]);

  return (
    <div style={{
      width: '100%',
      height: '100%',
      minHeight: '100vh',
      background: 'radial-gradient(circle at center, #0c0b24 0%, #03030b 100%)',
      color: '#fff',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px',
      position: 'relative',
      overflow: 'hidden'
    }}>
      
      {/* 科技背景光效 */}
      <div style={{
        position: 'absolute',
        top: '-10%',
        left: '-10%',
        width: '120%',
        height: '120%',
        background: 'radial-gradient(circle at 30% 20%, rgba(255, 0, 128, 0.05) 0%, transparent 40%), radial-gradient(circle at 70% 80%, rgba(0, 255, 240, 0.05) 0%, transparent 40%)',
        pointerEvents: 'none',
        zIndex: 0
      }} />

      {/* 主游戏框架 */}
      <div className="glass-panel" style={{
        width: '100%',
        maxWidth: '850px',
        padding: '24px',
        display: 'flex',
        flexDirection: 'column',
        gap: '20px',
        zIndex: 1,
        position: 'relative'
      }}>
        
        {/* Top HUD (头部栏) */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <h2 className="title-font glitch-text" style={{ fontSize: '1.8rem', letterSpacing: '2px', color: '#0ff', display: 'flex', alignItems: 'center', gap: '8px', margin: 0 }}>
              <Activity size={28} /> 时空特工 SNAKE
            </h2>
            <p style={{ fontSize: '0.85rem', color: '#8b8ba9', marginTop: '4px' }}>CODE: NETWORK_INTRUSION_V2.0</p>
          </div>

          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            {/* 静音控制 */}
            <button 
              onClick={() => setMuted(!muted)}
              style={{
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '8px',
                padding: '8px',
                cursor: 'pointer',
                color: '#8b8ba9',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: '0.3s'
              }}
              title={muted ? '开启声音' : '静音'}
            >
              {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
            </button>

            {/* 得分板 */}
            <div style={{
              background: 'rgba(255, 221, 0, 0.08)',
              border: '1px solid rgba(255, 221, 0, 0.3)',
              borderRadius: '8px',
              padding: '6px 16px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}>
              <Trophy size={18} color="#ffdd00" />
              <span className="title-font" style={{ color: '#ffdd00', fontSize: '1.2rem', fontWeight: 'bold' }}>{score}</span>
            </div>

            {/* 连击数 */}
            {combo > 0 && (
              <div style={{
                background: 'rgba(255, 0, 255, 0.1)',
                border: '1px solid rgba(255, 0, 255, 0.4)',
                borderRadius: '8px',
                padding: '6px 12px',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                animation: 'pulse 1s infinite'
              }}>
                <Flame size={16} color="#ff00ff" />
                <span className="title-font" style={{ color: '#ff00ff', fontSize: '1rem', fontWeight: 'bold' }}>x{combo} Combo</span>
              </div>
            )}
          </div>
        </div>

        {/* HUD 属性条 */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', background: 'rgba(255,255,255,0.02)', padding: '12px 16px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
          {/* 生命核心 */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', fontSize: '0.8rem', color: '#8b8ba9' }}>
              <span>安全核心生命值 (CORES)</span>
              <span>{lives} / 3</span>
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              {[0, 1, 2].map(idx => (
                <div key={idx} style={{
                  flex: 1,
                  height: '8px',
                  borderRadius: '4px',
                  background: idx < lives ? 'linear-gradient(90deg, #ff0055, #ff00a0)' : 'rgba(255,255,255,0.05)',
                  boxShadow: idx < lives ? '0 0 10px rgba(255, 0, 85, 0.5)' : 'none',
                  transition: '0.4s ease'
                }} />
              ))}
            </div>
          </div>

          {/* 时空能量条 */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', fontSize: '0.8rem', color: '#8b8ba9' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Zap size={12} color="#0ff" /> 时空缓行能量 (TIME ENERGY)
              </span>
              <span style={{ color: bulletTime ? '#0ff' : '#8b8ba9' }}>{Math.round(energy)}%</span>
            </div>
            <div style={{ width: '100%', height: '8px', background: 'rgba(255,255,255,0.05)', borderRadius: '4px', overflow: 'hidden' }}>
              <div style={{
                width: `${energy}%`,
                height: '100%',
                background: bulletTime ? 'linear-gradient(90deg, #00f0ff, #0077ff)' : 'linear-gradient(90deg, #00aaff, #00ffaa)',
                boxShadow: bulletTime ? '0 0 10px rgba(0, 240, 255, 0.6)' : 'none',
                transition: bulletTime ? 'none' : 'width 0.1s ease-out'
              }} />
            </div>
          </div>
        </div>

        {/* 游戏主体区域 (Canvas + Overlay) */}
        <div style={{ position: 'relative', width: '100%', display: 'flex', justifyContent: 'center' }}>
          <canvas
            ref={canvasRef}
            width={500}
            height={500}
            style={{
              background: '#04040e',
              border: '2px solid rgba(0, 255, 240, 0.25)',
              borderRadius: '12px',
              maxWidth: '100%',
              aspectRatio: '1/1',
              boxShadow: '0 0 30px rgba(0, 240, 255, 0.05)',
            }}
          />

          {/* 开机/游戏结束覆盖层 */}
          {(!playing || gameOver) && (
            <div style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
              background: 'rgba(5, 5, 18, 0.85)',
              backdropFilter: 'blur(6px)',
              WebkitBackdropFilter: 'blur(6px)',
              borderRadius: '12px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center',
              padding: '24px',
              textAlign: 'center',
              border: '2px solid rgba(0, 255, 240, 0.1)',
            }}>
              <div className="glass-panel" style={{ padding: '32px', maxWidth: '400px', width: '90%' }}>
                <h3 className="title-font" style={{
                  fontSize: '2rem',
                  color: gameOver ? '#ff0055' : '#00ffff',
                  textShadow: gameOver ? '0 0 20px rgba(255,0,85,0.6)' : '0 0 20px rgba(0,255,255,0.6)',
                  marginBottom: '16px',
                  fontWeight: 'bold'
                }}>
                  {gameOver ? '连接已断开' : '等待接入...'}
                </h3>

                {gameOver ? (
                  <div style={{ marginBottom: '24px' }}>
                    <p style={{ color: '#8b8ba9', fontSize: '0.9rem' }}>已下载核心数据</p>
                    <p className="title-font" style={{ fontSize: '3rem', color: '#ffdd00', textShadow: '0 0 15px rgba(255,221,0,0.4)', margin: '8px 0' }}>{score}</p>
                    <p style={{ color: '#ff0055', fontSize: '0.85rem', fontWeight: 'bold' }}>检测到防火墙致命追踪，被迫终止。</p>
                  </div>
                ) : (
                  <div style={{ marginBottom: '24px', color: '#8b8ba9', fontSize: '0.85rem', lineHeight: '1.6', textAlign: 'left' }}>
                    <p style={{ color: '#0ff', fontWeight: 'bold', marginBottom: '8px' }}>[控制台指令手册]</p>
                    <p>• <b>移动</b>: W, A, S, D 或 方向键</p>
                    <p>• <b>时空变缓</b>: 按住 <span style={{ color: '#0ff' }}>空格键 (SPACE)</span> 可使时间膨胀（消耗能量）</p>
                    <p>• <b>网络护盾</b>: 收集 <span style={{ color: '#00ffaa' }}>绿色护盾</span> 可免疫一次伤害</p>
                    <p>• <b>防火墙</b>: 远离 <span style={{ color: '#ff0044' }}>红色动态核心</span></p>
                  </div>
                )}

                <button className="neon-btn" onClick={startGame} style={{ width: '100%' }}>
                  {gameOver ? '重新连线' : '接入网络'}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* 底部按键指引 */}
        <div style={{ display: 'flex', justifyContent: 'space-between', color: '#8b8ba9', fontSize: '0.8rem', padding: '0 8px' }}>
          <span>键盘 [W/A/S/D] 改变方向</span>
          <span style={{ color: bulletTime ? '#0ff' : '#8b8ba9', fontWeight: bulletTime ? 'bold' : 'normal', transition: '0.2s' }}>
            按住 [空格键] 启动时空缓行器 (SLO-MO)
          </span>
        </div>

      </div>
    </div>
  );
}
