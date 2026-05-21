import React from 'react';
import { BookOpen, Layers, Zap, Target, GitMerge, Calculator } from 'lucide-react';

export default function TheorySection() {
  const concepts = [
    {
      icon: <Layers size={24} />,
      title: '状态 (State, S)',
      desc: '环境可能处于的具体情况或配置。比如在迷宫中，它代表你当前所在的某个具体网格位置。',
    },
    {
      icon: <Zap size={24} />,
      title: '动作 (Action, A)',
      desc: '智能体在给定状态下可以采取的所有可能行动。例如：向上、向下、向左或向右移动。',
    },
    {
      icon: <GitMerge size={24} />,
      title: '状态转移模型 (P)',
      desc: '在给定当前状态 (S) 和采取的动作 (A) 后，到达新状态 (S\') 的概率。它模拟了环境的不确定性（例如：想向上走，但有可能滑到右边）。',
    },
    {
      icon: <Target size={24} />,
      title: '奖励 (Reward, R)',
      desc: '过渡到某个状态后收到的即时反馈。它定义了目标（例如：到达出口得到+10，掉进陷阱-10，每走一步-1）。',
    },
    {
      icon: <BookOpen size={24} />,
      title: '策略 (Policy, π)',
      desc: '智能体遵循的“蓝图”或规则。它明确规定了在每一个可能的状态下应该采取什么动作，以最大化长期奖励。',
    },
    {
      icon: <Calculator size={24} />,
      title: '价值函数 (Value, V)',
      desc: '预测从某个状态开始的预期未来总奖励。它告诉我们处于该状态的“好坏”程度。',
    }
  ];

  return (
    <section className="section theory-section">
      <h2 className="section-title">
        <BookOpen strokeWidth={2.5} />
        核心概念
      </h2>
      <div className="glass-panel" style={{ marginBottom: '30px' }}>
        <p style={{ marginBottom: '20px', fontSize: '1.1rem' }}>
          <strong>马尔可夫决策过程 (MDP)</strong> 提供了一个数学框架，用于模拟那些结果部分随机、部分受决策者控制的情境下的决策过程。
        </p>
        <p style={{ color: 'var(--text-muted)' }}>
          解决 MDP 的核心问题是为决策者寻找一个“最优策略（Optimal Policy）”：一个能指定在每个状态下应采取何种最佳行动的函数。
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
        {concepts.map((item, idx) => (
          <div key={idx} className="glass-panel concept-card" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', color: 'var(--accent-blue)' }}>
              {item.icon}
              <h3 style={{ fontSize: '1.2rem', margin: 0 }}>{item.title}</h3>
            </div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>{item.desc}</p>
          </div>
        ))}
      </div>

      <div className="glass-panel" style={{ marginTop: '40px', background: 'linear-gradient(145deg, rgba(59, 130, 246, 0.1), rgba(139, 92, 246, 0.1))' }}>
        <h3 style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Calculator color="var(--accent-purple)" />
          贝尔曼方程 (The Bellman Equation)
        </h3>
        <p style={{ marginBottom: '16px', color: 'var(--text-muted)' }}>
          解决 MDP 的魔法所在。它的核心思想是：一个状态的价值，等于“即时奖励”加上在后续状态遵循最优策略行动所期望的“打折后未来价值“。
        </p>
        <div style={{ background: 'rgba(0,0,0,0.3)', padding: '20px', borderRadius: '8px', fontFamily: 'Fira Code, monospace', textAlign: 'center', fontSize: '1.1rem', letterSpacing: '0.05em' }}>
          V(s) = max<sub>a</sub> [ R(s,a) + γ * Σ P(s'|s,a) * V(s') ]
        </div>
      </div>
    </section>
  );
}
