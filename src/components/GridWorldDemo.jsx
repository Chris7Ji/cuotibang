import React, { useState, useEffect, useRef } from 'react';
import { Play, RotateCcw, FastForward, ArrowRight, ArrowLeft, ArrowUp, ArrowDown, Bot } from 'lucide-react';

const ROWS = 4;
const COLS = 4;
const DISCOUNT = 0.9;
const STEP_COST = -0.1;

// Define special states
const GOAL = { r: 0, c: 3, reward: 10 };
const TRAPS = [{ r: 1, c: 3, reward: -10 }];
const WALLS = [{ r: 1, c: 1 }];

// Possible actions
const ACTIONS = ['UP', 'RIGHT', 'DOWN', 'LEFT'];

export default function GridWorldDemo() {
  const [values, setValues] = useState(
    Array(ROWS).fill(null).map(() => Array(COLS).fill(0))
  );
  const [policy, setPolicy] = useState(
    Array(ROWS).fill(null).map(() => Array(COLS).fill(null))
  );
  
  const [agentPos, setAgentPos] = useState({ r: 3, c: 0 });
  const [isRunning, setIsRunning] = useState(false);
  const [updatedCells, setUpdatedCells] = useState([]);

  // Check if state is terminal or wall
  const isGoal = (r, c) => r === GOAL.r && c === GOAL.c;
  const isTrap = (r, c) => TRAPS.some(t => t.r === r && t.c === c);
  const isWall = (r, c) => WALLS.some(w => w.r === r && w.c === c);
  const isTerminal = (r, c) => isGoal(r, c) || isTrap(r, c);

  // Get next state deterministically
  const getNextState = (r, c, action) => {
    let nr = r, nc = c;
    if (action === 'UP') nr = Math.max(0, r - 1);
    if (action === 'DOWN') nr = Math.min(ROWS - 1, r + 1);
    if (action === 'LEFT') nc = Math.max(0, c - 1);
    if (action === 'RIGHT') nc = Math.min(COLS - 1, c + 1);
    
    if (isWall(nr, nc)) return { r, c }; // Bounce back
    return { r: nr, c: nc };
  };

  // Compute Q-value for a state-action pair
  const computeQValue = (r, c, action, currentValues) => {
    const nextState = getNextState(r, c, action);
    
    // Reward logic
    let reward = STEP_COST;
    if (isGoal(nextState.r, nextState.c)) reward = GOAL.reward;
    else if (isTrap(nextState.r, nextState.c)) reward = TRAPS.find(t => t.r === nextState.r && t.c === nextState.c).reward;

    // Terminal states transition to themselves with 0 additional future reward
    const targetValue = isTerminal(nextState.r, nextState.c) ? 0 : currentValues[nextState.r][nextState.c];
    
    return reward + DISCOUNT * targetValue;
  };

  const stepValueIteration = () => {
    const newValues = values.map(row => [...row]);
    const changed = [];

    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        if (isTerminal(r, c) || isWall(r, c)) continue;

        let maxVal = -Infinity;
        for (const action of ACTIONS) {
          const qVal = computeQValue(r, c, action, values);
          if (qVal > maxVal) maxVal = qVal;
        }

        if (Math.abs(newValues[r][c] - maxVal) > 0.01) {
          changed.push({ r, c });
        }
        newValues[r][c] = maxVal;
      }
    }
    
    setValues(newValues);
    setUpdatedCells(changed);
    setTimeout(() => setUpdatedCells([]), 600); // clear animation
  };

  const extractPolicy = () => {
    const newPolicy = policy.map(row => [...row]);
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        if (isTerminal(r, c) || isWall(r, c)) continue;

        let maxVal = -Infinity;
        let bestAction = null;

        for (const action of ACTIONS) {
          const qVal = computeQValue(r, c, action, values);
          if (qVal > maxVal) {
            maxVal = qVal;
            bestAction = action;
          }
        }
        newPolicy[r][c] = bestAction;
      }
    }
    setPolicy(newPolicy);
  };

  useEffect(() => {
    let interval;
    if (isRunning) {
      interval = setInterval(() => {
        setAgentPos(pos => {
          if (isTerminal(pos.r, pos.c)) {
            setIsRunning(false);
            return pos;
          }
          const action = policy[pos.r][pos.c];
          if (!action) {
            setIsRunning(false);
            return pos;
          }
          return getNextState(pos.r, pos.c, action);
        });
      }, 500);
    }
    return () => clearInterval(interval);
  }, [isRunning, policy]);

  const runAgent = () => {
    setAgentPos({ r: 3, c: 0 }); // reset to start
    if (!policy[3][0]) extractPolicy(); // auto extract if empty
    setIsRunning(true);
  };

  const resetAll = () => {
    setValues(Array(ROWS).fill(null).map(() => Array(COLS).fill(0)));
    setPolicy(Array(ROWS).fill(null).map(() => Array(COLS).fill(null)));
    setAgentPos({ r: 3, c: 0 });
    setIsRunning(false);
  };

  const renderArrow = (action) => {
    switch(action) {
      case 'UP': return <ArrowUp size={20} className="policy-arrow" />;
      case 'DOWN': return <ArrowDown size={20} className="policy-arrow" />;
      case 'LEFT': return <ArrowLeft size={20} className="policy-arrow" />;
      case 'RIGHT': return <ArrowRight size={20} className="policy-arrow" />;
      default: return null;
    }
  };

  return (
    <section className="section demo-section">
      <h2 className="section-title">
        <Play strokeWidth={2.5} />
        迷宫网格交互演示 (Grid World)
      </h2>
      <p style={{ color: 'var(--text-muted)', marginBottom: '24px' }}>
        观察贝尔曼方程的实际运作。点击“单步价值迭代”来验证奖励是如何通过网格逐步扩散的，最后提取最优策略，并观看智能体依靠策略去寻找目标。
      </p>

      <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        
        <div style={{ display: 'flex', gap: '12px', marginBottom: '20px', flexWrap: 'wrap', justifyContent: 'center' }}>
          <button onClick={stepValueIteration} disabled={isRunning}>
            <FastForward size={18} /> 单步价值迭代 (Value Iteration)
          </button>
          <button onClick={extractPolicy} disabled={isRunning}>
            <ArrowRight size={18} /> 提取策略 (Extract Policy)
          </button>
          <button onClick={runAgent} className="primary" disabled={isRunning}>
            <Bot size={18} /> 运行智能体 (Run Agent)
          </button>
          <button onClick={resetAll} disabled={isRunning} style={{ color: 'var(--color-danger)' }}>
            <RotateCcw size={18} /> 重置 (Reset)
          </button>
        </div>

        <div className="grid-container" style={{ gridTemplateColumns: `repeat(${COLS}, 1fr)` }}>
          {Array(ROWS).fill(0).map((_, r) => 
            Array(COLS).fill(0).map((_, c) => {
              const isW = isWall(r, c);
              const isG = isGoal(r, c);
              const isT = isTrap(r, c);
              const isUpdated = updatedCells.some(cell => cell.r === r && cell.c === c);
              const hasAgent = agentPos.r === r && agentPos.c === c;

              let cellClass = 'grid-cell';
              if (isW) cellClass += ' state-wall';
              else if (isG) cellClass += ' state-goal';
              else if (isT) cellClass += ' state-trap';
              if (isUpdated) cellClass += ' cell-updated';

              // Display value
              let displayVal = values[r][c].toFixed(2);
              if (isG) displayVal = `+${GOAL.reward}`;
              if (isT) displayVal = `${TRAPS[0].reward}`;
              if (isW) displayVal = '墙 (WALL)';

              return (
                <div key={`${r}-${c}`} className={cellClass}>
                  {!isW && <span className="cell-coord">({r},{c})</span>}
                  
                  {hasAgent && <Bot size={36} className="agent-icon" />}
                  
                  {!isW && !hasAgent && policy[r][c] && renderArrow(policy[r][c])}
                  
                  <span className="cell-value" style={{ zIndex: 6, position: 'relative', fontSize: isW ? '0.9rem' : '1.2rem' }}>
                    {displayVal}
                  </span>
                </div>
              );
            })
          )}
        </div>
        
        <div style={{ display: 'flex', gap: '24px', marginTop: '16px', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
          <span>🟩 目标 (Goal, +10)</span>
          <span>🟥 陷阱 (Trap, -10)</span>
          <span>⬛ 墙壁障碍 (Wall)</span>
          <span>🤖 智能体 (Agent)</span>
        </div>
      </div>
    </section>
  );
}
