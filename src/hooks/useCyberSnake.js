import { useState, useEffect, useCallback, useRef } from 'react';

export const GRID_SIZE = 22;
export const MAX_ENERGY = 100;
const INITIAL_LIVES = 3;
const TICK_RATE_NORMAL = 120;
const TICK_RATE_BULLET = 360;

function getRandomPos(exclude = []) {
  let pos;
  let attempts = 0;
  do {
    pos = {
      x: Math.floor(Math.random() * GRID_SIZE),
      y: Math.floor(Math.random() * GRID_SIZE),
    };
    attempts++;
  } while (
    attempts < 100 &&
    exclude.some(p => p && p.x === pos.x && p.y === pos.y)
  );
  return pos;
}

export function useCyberSnake() {
  const [gameState, setGameState] = useState({
    snake: [],
    dir: { x: 1, y: 0 },
    food: { x: 5, y: 5 },
    shield: null,
    firewalls: [],
    lives: INITIAL_LIVES,
    energy: MAX_ENERGY,
    score: 0,
    combo: 0,
    comboTimer: 0,
    bulletTime: false,
    hasShield: false,
    invincible: 0,
    playing: false,
    gameOver: false,
  });

  // Use refs for values needed in the tick loop to avoid stale closure issues
  const stateRef = useRef(gameState);
  stateRef.current = gameState;

  const nextDirRef = useRef({ x: 1, y: 0 });

  const startGame = useCallback(() => {
    const center = Math.floor(GRID_SIZE / 2);
    const initialSnake = [
      { x: center, y: center },
      { x: center - 1, y: center },
      { x: center - 2, y: center },
    ];
    const initialFood = getRandomPos(initialSnake);
    
    nextDirRef.current = { x: 1, y: 0 };
    
    setGameState({
      snake: initialSnake,
      dir: { x: 1, y: 0 },
      food: initialFood,
      shield: null,
      firewalls: [],
      lives: INITIAL_LIVES,
      energy: MAX_ENERGY,
      score: 0,
      combo: 0,
      comboTimer: 0,
      bulletTime: false,
      hasShield: false,
      invincible: 10, // 给点初始无敌时间
      playing: true,
      gameOver: false,
    });
  }, []);

  const changeDirection = useCallback((newDir) => {
    const currentDir = stateRef.current.dir;
    // 防止 180 度回头
    if (newDir.x === -currentDir.x && newDir.x !== 0) return;
    if (newDir.y === -currentDir.y && newDir.y !== 0) return;
    nextDirRef.current = newDir;
  }, []);

  const setBulletTime = useCallback((active) => {
    setGameState(prev => {
      if (!prev.playing || prev.gameOver) return prev;
      if (active && prev.energy <= 0) return prev; // 没能量了不能开启
      return { ...prev, bulletTime: active };
    });
  }, []);

  // 键盘事件监听
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!stateRef.current.playing) {
        if (e.code === 'Enter' || e.code === 'Space') {
          startGame();
        }
        return;
      }

      switch (e.code) {
        case 'ArrowUp':
        case 'KeyW':
          e.preventDefault();
          changeDirection({ x: 0, y: -1 });
          break;
        case 'ArrowDown':
        case 'KeyS':
          e.preventDefault();
          changeDirection({ x: 0, y: 1 });
          break;
        case 'ArrowLeft':
        case 'KeyA':
          e.preventDefault();
          changeDirection({ x: -1, y: 0 });
          break;
        case 'ArrowRight':
        case 'KeyD':
          e.preventDefault();
          changeDirection({ x: 1, y: 0 });
          break;
        case 'Space':
          e.preventDefault();
          setBulletTime(true);
          break;
        default:
          break;
      }
    };

    const handleKeyUp = (e) => {
      if (e.code === 'Space') {
        setBulletTime(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [startGame, changeDirection, setBulletTime]);

  // 主循环
  useEffect(() => {
    if (!gameState.playing || gameState.gameOver) return;

    const gameTick = () => {
      setGameState(prev => {
        if (!prev.playing || prev.gameOver) return prev;

        // 1. 处理时空慢动作及能量扣减/回复
        let isBullet = prev.bulletTime;
        let newEnergy = prev.energy;
        if (isBullet) {
          newEnergy -= 4.5;
          if (newEnergy <= 0) {
            newEnergy = 0;
            isBullet = false; // 能量耗尽，关闭子弹时间
          }
        } else {
          newEnergy = Math.min(MAX_ENERGY, newEnergy + 0.6); // 非子弹时间微量回复
        }

        // 2. 更新无敌时间、Combo时间
        const newInvincible = prev.invincible > 0 ? prev.invincible - 1 : 0;
        const newComboTimer = prev.comboTimer > 0 ? prev.comboTimer - 1 : 0;
        const newCombo = newComboTimer === 0 ? 0 : prev.combo;

        // 3. 更新移动防火墙 (移动并反弹)
        const updatedFirewalls = prev.firewalls.map(fw => {
          let nx = fw.x + fw.dx;
          let ny = fw.y + fw.dy;
          let ndx = fw.dx;
          let ndy = fw.dy;

          if (nx < 0 || nx >= GRID_SIZE) {
            ndx = -ndx;
            nx = fw.x + ndx;
          }
          if (ny < 0 || ny >= GRID_SIZE) {
            ndy = -ndy;
            ny = fw.y + ndy;
          }
          return { x: nx, y: ny, dx: ndx, dy: ndy };
        });

        // 4. 计算蛇的新头部位置
        const head = prev.snake[0];
        const nextDir = nextDirRef.current;
        const newHead = {
          x: head.x + nextDir.x,
          y: head.y + nextDir.y,
        };

        // 5. 碰撞检测 (撞墙或撞自己)
        const hitWall = newHead.x < 0 || newHead.x >= GRID_SIZE || newHead.y < 0 || newHead.y >= GRID_SIZE;
        const hitSelf = prev.snake.some((seg, idx) => idx > 0 && seg.x === newHead.x && seg.y === newHead.y);
        
        // 检查撞击防火墙
        const hitFirewall = updatedFirewalls.some(fw => fw.x === newHead.x && fw.y === newHead.y);

        if ((hitWall || hitSelf || hitFirewall) && newInvincible === 0) {
          // 如果有护盾，消耗护盾，并给予短时间无敌
          if (prev.hasShield) {
            // 对撞墙做处理：将头部限制在边界内或穿墙，防止卡墙
            const safeHead = {
              x: Math.max(0, Math.min(GRID_SIZE - 1, newHead.x)),
              y: Math.max(0, Math.min(GRID_SIZE - 1, newHead.y)),
            };
            const newSnake = [safeHead, ...prev.snake.slice(0, -1)];
            return {
              ...prev,
              snake: newSnake,
              dir: nextDir,
              hasShield: false,
              invincible: 6, // 6 ticks 无敌
              energy: newEnergy,
              firewalls: updatedFirewalls,
            };
          } else {
            // 扣减生命值
            const nextLives = prev.lives - 1;
            if (nextLives <= 0) {
              return {
                ...prev,
                lives: 0,
                gameOver: true,
                playing: false,
                bulletTime: false,
              };
            } else {
              // 扣血但不结束：重置蛇的位置到中央，并给无敌时间
              const center = Math.floor(GRID_SIZE / 2);
              const resetSnake = [
                { x: center, y: center },
                { x: center - 1, y: center },
                { x: center - 2, y: center },
              ];
              nextDirRef.current = { x: 1, y: 0 };
              return {
                ...prev,
                snake: resetSnake,
                dir: { x: 1, y: 0 },
                lives: nextLives,
                invincible: 15, // 15 ticks 无敌
                energy: newEnergy,
                bulletTime: false,
                firewalls: updatedFirewalls,
              };
            }
          }
        }

        // 如果撞墙/自己但处于无敌时间：强制穿墙/穿身以维持流畅度
        const finalHead = {
          x: (newHead.x + GRID_SIZE) % GRID_SIZE,
          y: (newHead.y + GRID_SIZE) % GRID_SIZE,
        };

        const newSnake = [finalHead, ...prev.snake];

        // 6. 检查是否吃掉数据节点 (Food)
        let newScore = prev.score;
        let newFood = prev.food;
        let currentCombo = newCombo;
        let currentComboTimer = newComboTimer;
        let foodEaten = false;

        if (finalHead.x === prev.food.x && finalHead.y === prev.food.y) {
          foodEaten = true;
          // 计算 Combo 和加分
          currentCombo = Math.min(5, prev.combo + 1);
          currentComboTimer = 25; // 25 ticks Combo窗口
          const comboBonus = currentCombo * 5;
          newScore += 10 + comboBonus;
          
          newEnergy = Math.min(MAX_ENERGY, newEnergy + 18); // 吃节点补充时空能量
          newFood = getRandomPos(newSnake); // 生成新数据节点
        } else {
          newSnake.pop(); // 没吃到，去掉蛇尾
        }

        // 7. 检查吃护盾
        let newShield = prev.shield;
        let newHasShield = prev.hasShield;
        if (prev.shield && finalHead.x === prev.shield.x && finalHead.y === prev.shield.y) {
          newHasShield = true;
          newShield = null;
          newScore += 5;
        }

        // 8. 随机生成护盾 (如果当前没有护盾、且没吃到护盾，概率生成)
        if (!newHasShield && !newShield && Math.random() < 0.015 && foodEaten) {
          newShield = getRandomPos([...newSnake, newFood]);
        }

        // 9. 动态生成防火墙 (随着分数上升，防火墙增多)
        // 比如每吃 3 个节点，或者每过 30 分，新增一个防火墙 (上限 4 个)
        let currentFirewalls = updatedFirewalls;
        const targetFwCount = Math.min(4, Math.floor(newScore / 40));
        if (currentFirewalls.length < targetFwCount) {
          // 随机生成一个方向的防火墙
          const fwPos = getRandomPos([...newSnake, newFood, newShield]);
          const dirs = [{ x: 1, y: 0 }, { x: -1, y: 0 }, { x: 0, y: 1 }, { x: 0, y: -1 }];
          const randomDir = dirs[Math.floor(Math.random() * dirs.length)];
          currentFirewalls.push({
            x: fwPos.x,
            y: fwPos.y,
            dx: randomDir.x,
            dy: randomDir.y,
          });
        }

        return {
          ...prev,
          snake: newSnake,
          dir: nextDir,
          food: newFood,
          shield: newShield,
          hasShield: newHasShield,
          firewalls: currentFirewalls,
          lives: prev.lives,
          energy: newEnergy,
          score: newScore,
          combo: currentCombo,
          comboTimer: currentComboTimer,
          bulletTime: isBullet,
          invincible: newInvincible,
        };
      });
    };

    const currentSpeed = gameState.bulletTime ? TICK_RATE_BULLET : TICK_RATE_NORMAL;
    const intervalId = setInterval(gameTick, currentSpeed);
    return () => clearInterval(intervalId);
  }, [gameState.playing, gameState.gameOver, gameState.bulletTime]);

  return {
    ...gameState,
    startGame,
    changeDirection,
    setBulletTime,
  };
}
