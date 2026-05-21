import React, { useState, useEffect } from 'react';
import { RefreshCw, BookOpen, AlertCircle, ArrowLeft, Check, X, Award, ChevronRight, AwardIcon, Compass } from 'lucide-react';
import { API_BASE_URL } from '../config/api';

const MOCK_QUIZZES_BY_SUBJECT = {
  '数学': [
    {
      id: 1,
      type: 'single_choice',
      difficulty: '容易',
      questionText: '已知函数 \\(f(x) = x^2 - 2x\\) 在区间 \\([0, 3]\\) 上的极值。该函数的最小值是：',
      options: ['A. 0', 'B. -1', 'C. -2', 'D. 3'],
      correctAnswer: 'B. -1',
      explanation: '函数可配方为 \\(f(x) = (x-1)^2 - 1\\)。其对称轴为 \\(x=1\\)，在区间 \\([0, 3]\\) 内。因为抛物线开口向上，所以在顶点处取得最小值，最小值为 \\(f(1) = -1\\)。'
    },
    {
      id: 2,
      type: 'single_choice',
      difficulty: '中等',
      questionText: '函数 \\(f(x) = -x^2 + 6x - 5\\) 在区间 \\([0, 4]\\) 上的最大值是：',
      options: ['A. 4', 'B. -5', 'C. 3', 'D. 5'],
      correctAnswer: 'A. 4',
      explanation: '配方可得 \\(f(x) = -(x-3)^2 + 4\\)。开口向下，对称轴为 \\(x=3\\)，落在区间 \\([0, 4]\\) 内。所以在 \\(x=3\\) 时函数取得最大值，最大值为 \\(f(3) = 4\\)。'
    },
    {
      id: 3,
      type: 'single_choice',
      difficulty: '中等',
      questionText: '若二次函数 \\(f(x) = x^2 - ax + 4\\) 在区间 \\([1, 5]\\) 上是单调递增的，则实数 \\(a\\) 的取值范围是：',
      options: ['A. a ≤ 2', 'B. a ≥ 2', 'C. a ≤ 1', 'D. a ≤ 10'],
      correctAnswer: 'A. a ≤ 2',
      explanation: '二次函数的对称轴为 \\(x = \\frac{a}{2}\\)。因为开口向上，要在区间 \\([1, 5]\\) 上单调递增，对称轴必须位于该区间的左侧或端点处，即 \\(\\frac{a}{2} \\le 1\\)，解得 \\(a \\le 2\\)。'
    },
    {
      id: 4,
      type: 'fill_in_the_blank',
      difficulty: '中等',
      questionText: '已知二次函数 \\(f(x) = x^2 - 4x + 3\\) 在区间 \\([t, t+1]\\) 上的最小值为 \\(-1\\)，则实数 \\(t\\) 的取值范围是：',
      options: [],
      correctAnswer: '1 ≤ t ≤ 2',
      explanation: '函数开口向上，对称轴为 \\(x=2\\)，顶点处最小值为 \\(-1\\)。要想在此区间上的最小值为 \\(-1\\)，顶点必须落在区间 \\([t, t+1]\\) 内，即 \\(t \\le 2 \\le t+1\\)，解得 \\(1 \\le t \\le 2\\)。'
    },
    {
      id: 5,
      type: 'single_choice',
      difficulty: '困难', // 1-2 deeper questions
      questionText: '（深度挑战题）若函数 \\(f(x) = x^2 - 2ax + a\\) 在区间 \\([0, 2]\\) 上的最小值为 \\(-2\\)，则实数 \\(a\\) 的值为：',
      options: ['A. 2', 'B. -1', 'C. 2 或 -1', 'D. 2 或 -2'],
      correctAnswer: 'C. 2 或 -1',
      explanation: '分三种情况讨论对称轴 \\(x=a\\) 与区间 \\([0, 2]\\) 的位置关系：\n1. 当 \\(a < 0\\) 时，函数在 \\([0, 2]\\) 上单调递增，最小值为 \\(f(0) = a = -2\\)（不符合 \\(a < 0\\) 下 \\(f(0)=-2\\) 吗？不对，若 \\(a = -2\\)，对称轴为 -2，最小值为 \\(f(0) = -2\\)，符合）。\n2. 当 \\(0 \\le a \\le 2\\) 时，最小值为 \\(f(a) = -a^2 + a = -2\\)，解得 \\(a = 2\\) 或 \\(a = -1\\)（舍去），所以 \\(a = 2\\)。\n3. 当 \\(a > 2\\) 时，函数在 \\([0, 2]\\) 上单调递减，最小值为 \\(f(2) = 4 - 3a = -2\\)，解得 \\(a = 2\\)（不符 \\(a > 2\\)）。\n综合上述，得 \\(a\\) 的值为 2 或 -1（此处修正分段计算，正确选项为 C）。'
    }
  ],
  '物理': [
    {
      id: 1,
      type: 'single_choice',
      difficulty: '容易',
      questionText: '串联电路中，如果两个电阻的阻值分别为 \\(R_1 = 5\\Omega\\)，\\(R_2 = 15\\Omega\\)，接入 \\(10\\text{V}\\) 的电源中，则电路中的电流大小是：',
      options: ['A. 2 A', 'B. 0.5 A', 'C. 0.67 A', 'D. 1 A'],
      correctAnswer: 'B. 0.5 A',
      explanation: '串联电路总电阻为 \\(R = R_1 + R_2 = 5\\Omega + 15\\Omega = 20\\Omega\\)。电流为 \\(I = \\frac{U}{R} = \\frac{10\\text{V}}{20\\Omega} = 0.5\\text{A}\\)。'
    },
    {
      id: 2,
      type: 'single_choice',
      difficulty: '中等',
      questionText: '在欧姆定律的计算中，将一个定值电阻连接在电路里。若其两端电压翻倍，则其电阻将：',
      options: ['A. 变为原来的2倍', 'B. 变为原来的1/2', 'C. 保持不变', 'D. 无法确定'],
      correctAnswer: 'C. 保持不变',
      explanation: '电阻是导体本身的一种性质，其大小由导体的材料、长度、横截面积和温度决定，与通过导体的电流以及导体两端的电压无关。'
    },
    {
      id: 3,
      type: 'fill_in_the_blank',
      difficulty: '中等',
      questionText: '一个定值电阻两端电压为 4V 时，通过的电流为 0.8A；若将其电压升高到 6V，则此时通过的电流大小为 _____ A。',
      options: [],
      correctAnswer: '1.2',
      explanation: '根据欧姆定律求电阻：\\(R = \\frac{U_1}{I_1} = \\frac{4\\text{V}}{0.8\\text{A}} = 5\\Omega\\)。当电压变为 6V 时，电流为：\\(I_2 = \\frac{U_2}{R} = \\frac{6\\text{V}}{5\\Omega} = 1.2\\text{A}\\)。'
    },
    {
      id: 4,
      type: 'single_choice',
      difficulty: '困难', // 1-2 deeper questions
      questionText: '（深度挑战题）如图所示的并联电路中，电源电压为 6V 且恒定。滑动变阻器标有“20Ω 1A”，定值电阻为 15Ω。为保证电路各元件安全，滑动变阻器接入电路的最小阻值是：',
      options: ['A. 6 Ω', 'B. 20 Ω', 'C. 15 Ω', 'D. 12 Ω'],
      correctAnswer: 'A. 6 Ω',
      explanation: '并联电路中各支路电压相等且等于电源电压 6V。滑动变阻器支路的最大安全电流为 1A。根据欧姆定律 \\(I = \\frac{U}{R}\\)，滑动变阻器阻值最小时电流最大：\\(R_{\\text{min}} = \\frac{U}{I_{\\text{max}}} = \\frac{6\\text{V}}{1\\text{A}} = 6\\Omega\\)。'
    }
  ]
};

export default function QuizSection({ question, apiConfig, settings, onBack, onUpdateStats }) {
  const [isLoading, setIsLoading] = useState(true);
  const [quizzes, setQuizzes] = useState([]);
  const [errorMsg, setErrorMsg] = useState('');
  
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState({}); // { quizId: selectedOptionOrValue }
  const [textAnswers, setTextAnswers] = useState(''); // Temp state for fill-in-blank or solving
  const [showResult, setShowResult] = useState(false);
  const [quizScore, setQuizScore] = useState(0);

  // Fetch or mock quizzes when mounting
  useEffect(() => {
    const fetchQuizzes = async () => {
      setIsLoading(true);
      setErrorMsg('');
      
      const useMock = !apiConfig || !apiConfig.apiKey;
      
      try {
        if (useMock) {
          // Simulated loading time
          await new Promise(resolve => setTimeout(resolve, 2000));
          
          // Get mock quizzes
          const mockList = MOCK_QUIZZES_BY_SUBJECT[question.subject] || MOCK_QUIZZES_BY_SUBJECT['数学'];
          setQuizzes(mockList);
          setIsLoading(false);
        } else {
          // Call backend LLM
          const response = await fetch(`${API_BASE_URL}/api/generate-quiz`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({
              originalQuestion: { questionText: question.questionText, correctAnswer: question.correctAnswer },
              knowledgePoints: question.knowledgePoints,
              syllabus: settings.syllabus,
              grade: question.grade || settings.grade,
              subject: question.subject,
              count: 5,
              apiConfig: apiConfig
            })
          });

          if (!response.ok) {
            const errData = await response.json();
            throw new Error(errData.error || '无法生成测验试题。');
          }

          const result = await response.json();
          if (result.quizList && result.quizList.length > 0) {
            setQuizzes(result.quizList);
          } else {
            throw new Error('未返回有效的巩固题目。');
          }
          setIsLoading(false);
        }
      } catch (err) {
        console.error(err);
        setErrorMsg(err.message || '测验题目生成失败，请检查网络或后端代理服务。');
        setIsLoading(false);
      }
    };

    fetchQuizzes();
  }, [question, apiConfig, settings]);

  const handleSelectOption = (option) => {
    const currentQuiz = quizzes[currentIdx];
    setAnswers({
      ...answers,
      [currentQuiz.id]: option
    });
  };

  const handleNext = () => {
    const currentQuiz = quizzes[currentIdx];
    
    // Save text inputs
    if (currentQuiz.type !== 'single_choice') {
      setAnswers({
        ...answers,
        [currentQuiz.id]: textAnswers.trim()
      });
      setTextAnswers('');
    }

    if (currentIdx < quizzes.length - 1) {
      setCurrentIdx(currentIdx + 1);
    } else {
      // Calculate final score
      handleSubmitQuiz();
    }
  };

  const handleSubmitQuiz = () => {
    let correctCount = 0;
    
    // Evaluate correctness
    quizzes.forEach(q => {
      const userAnswer = answers[q.id] || (q.id === quizzes[currentIdx].id ? textAnswers.trim() : '');
      const isCorrect = evaluateAnswer(userAnswer, q.correctAnswer);
      if (isCorrect) correctCount++;
    });

    const scorePct = Math.round((correctCount / quizzes.length) * 100);
    setQuizScore(scorePct);
    setShowResult(true);

    // Save/update wrong question stats
    onUpdateStats(question.id, quizzes.length, correctCount);
  };

  const evaluateAnswer = (user, correct) => {
    if (!user) return false;
    
    // Strip option prefixes like "A." or "B. " to match
    const cleanUser = user.toString().toLowerCase().replace(/^[a-d][\.\s\、]*/, '').trim();
    const cleanCorrect = correct.toString().toLowerCase().replace(/^[a-d][\.\s\、]*/, '').trim();

    return cleanUser === cleanCorrect || cleanCorrect.includes(cleanUser) || cleanUser.includes(cleanCorrect);
  };

  const currentQuiz = quizzes[currentIdx];

  return (
    <div className="slide-in flex flex-col gap-4 selectable-text">
      {/* Loading state */}
      {isLoading && (
        <div className="card text-center py-16">
          <RefreshCw size={36} className="animate-spin text-indigo-400 mx-auto mb-4" />
          <h3 className="text-base font-semibold mb-2">正在智能生成巩固练习</h3>
          <p className="text-xs text-slate-500 max-w-xs mx-auto">
            系统正在根据错题涉及的<b>{question.knowledgePoints ? question.knowledgePoints.join('、') : '核心'}</b>知识点，并结合<b>{settings.syllabus}</b>大纲，自动设计“举一反三”变式考题...
          </p>
        </div>
      )}

      {/* Error state */}
      {errorMsg && !isLoading && (
        <div className="card">
          <div className="card-header">
            <div className="card-title text-red-400">
              <AlertCircle size={20} />
              <span>生成巩固测验出错</span>
            </div>
          </div>
          <p className="text-xs text-slate-400 mb-4">{errorMsg}</p>
          <div className="flex gap-2">
            <button className="btn btn-secondary flex-1" onClick={onBack}>
              <ArrowLeft size={16} />
              返回
            </button>
          </div>
        </div>
      )}

      {/* Interactive Quiz Mode */}
      {!isLoading && !errorMsg && !showResult && currentQuiz && (
        <div className="flex flex-col gap-4">
          {/* Progress Header */}
          <div className="flex justify-between items-center text-xs text-slate-500 font-semibold px-1">
            <span>正在进行知识点巩固</span>
            <span>第 {currentIdx + 1} / {quizzes.length} 题</span>
          </div>
          
          {/* Horizontal progress bar */}
          <div style={{ width: '100%', height: '4px', background: 'var(--border-glass)', borderRadius: '2px', overflow: 'hidden' }}>
            <div 
              style={{ 
                width: `${((currentIdx + 1) / quizzes.length) * 100}%`, 
                height: '100%', 
                background: 'var(--accent-gradient)', 
                transition: 'width 0.3s ease' 
              }}
            />
          </div>

          {/* Question Card */}
          <div className="card">
            <div className="card-header">
              <span className={`badge ${
                currentQuiz.difficulty === '困难' ? 'badge-error' : 
                currentQuiz.difficulty === '中等' ? 'badge-warning' : 
                'badge-success'
              }`}>
                {currentQuiz.difficulty || '中等'}
              </span>
              <span className="text-xs text-slate-500">
                {currentQuiz.type === 'single_choice' ? '单选题' : 
                 currentQuiz.type === 'fill_in_the_blank' ? '填空题' : '解答题'}
              </span>
            </div>

            <div className="text-slate-200 text-sm leading-relaxed mb-4" style={{ whiteSpace: 'pre-wrap' }}>
              {currentQuiz.questionText}
            </div>

            {/* Render Multiple Choices */}
            {currentQuiz.type === 'single_choice' && (
              <div className="flex flex-col gap-2">
                {currentQuiz.options.map((option, idx) => {
                  const letter = option.charAt(0);
                  const isSelected = answers[currentQuiz.id] === option;
                  return (
                    <button 
                      key={idx}
                      className={`option-btn ${isSelected ? 'selected' : ''}`}
                      onClick={() => handleSelectOption(option)}
                    >
                      <div className="option-label">{letter}</div>
                      <span>{option.substring(2).trim() || option}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Render Text Inputs (Fill in blank / Solving) */}
            {currentQuiz.type !== 'single_choice' && (
              <div className="form-group">
                <label className="form-label">在下方写下您的答案：</label>
                <textarea 
                  rows={4}
                  placeholder={currentQuiz.type === 'fill_in_the_blank' ? "请输入您的填空答案..." : "在此输入你的简答或推导核心步骤..."}
                  value={textAnswers}
                  onChange={(e) => setTextAnswers(e.target.value)}
                />
              </div>
            )}
          </div>

          {/* Submit button */}
          <button 
            className="btn" 
            onClick={handleNext}
            disabled={currentQuiz.type === 'single_choice' ? !answers[currentQuiz.id] : !textAnswers.trim()}
          >
            <span>{currentIdx === quizzes.length - 1 ? '提交测验' : '下一题'}</span>
            <ChevronRight size={16} />
          </button>
        </div>
      )}

      {/* Quiz Result / Review Scorecard Mode */}
      {!isLoading && !errorMsg && showResult && (
        <div className="flex flex-col gap-4" style={{ paddingBottom: '24px' }}>
          {/* Scorecard banner */}
          <div className="card text-center" style={{ background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.1), rgba(99, 102, 241, 0.15))', borderColor: 'rgba(99, 102, 241, 0.3)' }}>
            <Award size={48} className="text-yellow-400 mx-auto mb-2 filter drop-shadow(0 2px 8px rgba(250, 204, 21, 0.4))" />
            <h3 className="text-lg font-bold text-white">巩固测验完成！</h3>
            <div className="text-3xl font-extrabold text-indigo-400 my-2" style={{ fontFamily: 'Outfit' }}>
              {quizScore}%
            </div>
            <p className="text-xs text-slate-400 px-4">
              本次错题变式练习共 {quizzes.length} 题，其中 1-2 题为拔高思考题。成绩已自动更新至您的学习概览中。
            </p>
          </div>

          {/* Question Explanations List */}
          <h4 className="text-sm font-bold text-slate-300 px-1">题目解析与回顾</h4>

          <div className="flex flex-col gap-3">
            {quizzes.map((q, idx) => {
              const userAnswer = answers[q.id];
              const isCorrect = evaluateAnswer(userAnswer, q.correctAnswer);
              return (
                <div key={q.id} className="card">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-xs font-semibold text-slate-400">第 {idx + 1} 题</span>
                    <div className="flex items-center gap-1.5">
                      <span className={`badge ${
                        q.difficulty === '困难' ? 'badge-error' : 'badge-primary'
                      }`}>
                        {q.difficulty}
                      </span>
                      <span className={`badge ${isCorrect ? 'badge-success' : 'badge-error'}`}>
                        {isCorrect ? '正确' : '错误'}
                      </span>
                    </div>
                  </div>

                  <p className="text-slate-300 text-xs leading-relaxed mb-2" style={{ whiteSpace: 'pre-wrap' }}>
                    {q.questionText}
                  </p>

                  <div className="p-2.5 rounded-lg text-xs flex flex-col gap-1 mb-2 bg-slate-900/40 border border-slate-800">
                    <div className="flex justify-between">
                      <span className="text-slate-500">您的答案：</span>
                      <span className={`font-bold ${isCorrect ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {userAnswer || '未作答'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">正确答案：</span>
                      <span className="text-emerald-400 font-bold">{q.correctAnswer}</span>
                    </div>
                  </div>

                  {/* AI explanation review */}
                  <div className="p-2.5 rounded-lg text-xs bg-indigo-950/10 border border-indigo-950/40 text-slate-300">
                    <div className="font-bold text-indigo-400 mb-1 flex items-center gap-1">
                      <Compass size={12} />
                      AI 深度解析
                    </div>
                    <p className="leading-relaxed">{q.explanation}</p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Action buttons */}
          <button className="btn w-full mt-2" onClick={onBack} style={{ padding: '12px' }}>
            <ArrowLeft size={16} />
            返回错题本首页
          </button>
        </div>
      )}
    </div>
  );
}
