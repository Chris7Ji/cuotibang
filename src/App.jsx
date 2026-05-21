import React, { useState, useEffect } from 'react';
import Dashboard from './components/Dashboard';
import CameraCapture from './components/CameraCapture';
import QuestionDetail from './components/QuestionDetail';
import QuizSection from './components/QuizSection';
import Settings from './components/Settings';
import Auth from './components/Auth';
import { BookOpen, Camera, Sliders, Brain, Sparkles } from 'lucide-react';
import { API_BASE_URL } from './config/api';

const DB_NAME = 'WrongQuestionDB';
const DB_VERSION = 1;
const STORE_NAME = 'questions';

// Initial Mock Questions to populate on first load
const INITIAL_MOCK_QUESTIONS = [
  {
    id: 1001,
    questionText: '已知函数 \\(f(x) = x^2 - 4x + 3\\) 在区间 \\([1, 4]\\) 上的最大值和最小值。',
    subject: '数学',
    grade: '高一',
    knowledgePoints: ['二次函数的性质', '区间最值问题', '配方法'],
    difficulty: '中等',
    analysis: '这道题考查闭区间上二次函数的最值问题。核心思路是利用配方法确定对称轴的位置，然后分析对称轴是否在给定区间内，进而根据二次函数的单调性求解。',
    explanationSteps: [
      {
        step: 1,
        title: '配方并求出对称轴',
        content: '对解析式进行配方：\\(f(x) = x^2 - 4x + 3 = (x-2)^2 - 1\\)。由此可知，二次函数的图象是开口向上的抛物线，其顶点坐标为 \\((2, -1)\\)，对称轴为直线 \\(x = 2\\)。'
      },
      {
        step: 2,
        title: '判断对称轴是否在区间内',
        content: '给定的区间是 \\([1, 4]\\)。对称轴 \\(x = 2\\) 显然在区间 \\([1, 4]\\) 内。'
      },
      {
        step: 3,
        title: '求解区间最值',
        content: '因为抛物线开口向上，当 \\(x = 2\\)（即顶点处）时，函数取得最小值：\\(f(2) = -1\\)。在区间 \\([1, 4]\\) 上，距离对称轴 \\(x = 2\\) 较远端点为 \\(x = 4\\)，当 \\(x = 4\\) 时，函数取得最大值：\\(f(4) = 4^2 - 4\\times4 + 3 = 3\\)。'
      }
    ],
    correctAnswer: '最小值为 -1，最大值为 3',
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(), // 2 days ago
    quizzesRun: 2,
    quizzesCorrect: 7,
    quizzesAttempted: 10
  },
  {
    id: 1002,
    questionText: '在串联电路中，电源电压恒为 6V。定值电阻 R1 = 10Ω，滑动变阻器 R2 的最大阻值为 20Ω。求电路中电流表的最小示数。',
    subject: '物理',
    grade: '初三',
    knowledgePoints: ['欧姆定律', '串联电路电阻规律', '动态电路分析'],
    difficulty: '容易',
    analysis: '定值电阻和滑动变阻器串联。要使电路中的电流表示数（即电路电流）最小，根据欧姆定律 \\(I = \\frac{U}{R}\\)，在电源电压恒定的情况下，需要使电路的总电阻 \\(R\\) 达到最大。',
    explanationSteps: [
      {
        step: 1,
        title: '计算电路最大总电阻',
        content: '滑动变阻器和定值电阻串联，当变阻器滑片滑到最右端（最大阻值处）时，电路总电阻最大：\\(R_{\\text{max}} = R_1 + R_2 = 10\\Omega + 20\\Omega = 30\\Omega\\)。'
      },
      {
        step: 2,
        title: '应用欧姆定律求最小电流',
        content: '根据欧姆定律公式 \\(I_{\\text{min}} = \\frac{U}{R_{\\text{max}}}\\)，代入数据得：\\(I_{\\text{min}} = \\frac{6\\text{V}}{30\\Omega} = 0.2\\text{A}\\)。'
      }
    ],
    correctAnswer: '电流表最小示数为 0.2A',
    createdAt: new Date(Date.now() - 86400000).toISOString(), // 1 day ago
    quizzesRun: 0,
    quizzesCorrect: 0,
    quizzesAttempted: 0
  }
];

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard'); // 'dashboard', 'camera', 'settings'
  const [db, setDb] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [selectedQuestion, setSelectedQuestion] = useState(null);
  const [isQuizzing, setIsQuizzing] = useState(false);
  const [showSplash, setShowSplash] = useState(true);
  
  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem('current_user');
    return saved ? JSON.parse(saved) : null;
  });

  // Splash Screen timer
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowSplash(false);
    }, 2800);
    return () => clearTimeout(timer);
  }, []);

  const handleLoginSuccess = (user) => {
    setCurrentUser(user);
    if (user && user.grade) {
      setSettings(prev => {
        const next = { ...prev, grade: user.grade };
        localStorage.setItem('app_settings', JSON.stringify(next));
        return next;
      });
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('current_user');
    setCurrentUser(null);
    setActiveTab('dashboard');
    setSelectedQuestion(null);
    setIsQuizzing(false);
  };
  
  // Settings loaded from localstorage
  const [settings, setSettings] = useState(() => {
    const saved = localStorage.getItem('app_settings');
    const parsed = saved ? JSON.parse(saved) : null;
    
    const defaultConfig = {
      provider: 'qwen',
      apiKey: '',
      baseUrl: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
      model: 'qwen-vl-plus',
      grade: '高一',
      syllabus: '北京大纲'
    };

    if (parsed) {
      let changed = false;
      if (parsed.model === 'deepseek-chat') {
        parsed.model = 'deepseek-v4-flash';
        changed = true;
      }
      // Migrate empty API key configs or previous blocked Gemini configurations to the new Qwen default
      const shouldApplyQwenPlusDefault =
        parsed.provider === 'qwen' &&
        parsed.model === 'qwen-vl-max' &&
        localStorage.getItem('qwen_plus_default_applied_v1') !== 'true';
      if (!parsed.apiKey || parsed.apiKey === '' || parsed.provider === 'gemini' || shouldApplyQwenPlusDefault) {
        parsed.provider = 'qwen';
        parsed.apiKey = '';
        parsed.baseUrl = 'https://dashscope.aliyuncs.com/compatible-mode/v1';
        parsed.model = 'qwen-vl-plus';
        localStorage.setItem('qwen_plus_default_applied_v1', 'true');
        changed = true;
      }
      if (changed) {
        localStorage.setItem('app_settings', JSON.stringify(parsed));
      }
      return parsed;
    }
    return defaultConfig;
  });

  // Initialize IndexedDB
  useEffect(() => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onerror = (e) => console.error('Database error:', e.target.error);
    request.onsuccess = (e) => {
      const activeDb = e.target.result;
      setDb(activeDb);
      loadAllQuestions(activeDb);
    };
    request.onupgradeneeded = (e) => {
      const activeDb = e.target.result;
      if (!activeDb.objectStoreNames.contains(STORE_NAME)) {
        activeDb.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
  }, []);

  // Check if proxy server is running, for user convenience log
  useEffect(() => {
    fetch(`${API_BASE_URL}/api/health`)
      .then(() => console.log('Backend proxy server detected on port 3001'))
      .catch(() => console.warn('Backend proxy server is not running locally. Real LLM OCR calls will fail; falling back to mock results. Run "npm run server" to start.'));
  }, []);

  const loadAllQuestions = (activeDb) => {
    const transaction = activeDb.transaction([STORE_NAME], 'readonly');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.getAll();

    request.onsuccess = (event) => {
      let list = event.target.result;
      if (list.length === 0) {
        // Populate default mock data on first launch
        const populateTx = activeDb.transaction([STORE_NAME], 'readwrite');
        const populateStore = populateTx.objectStore(STORE_NAME);
        INITIAL_MOCK_QUESTIONS.forEach(q => populateStore.put(q));
        list = INITIAL_MOCK_QUESTIONS;
      }
      // Sort by createdAt descending
      list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      setQuestions(list);
    };
  };

  const handleSaveQuestion = (newQuestion) => {
    if (!db) return;
    const transaction = db.transaction([STORE_NAME], 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.put(newQuestion);

    request.onsuccess = () => {
      loadAllQuestions(db);
      // Navigate to detailed explanation view right away
      setSelectedQuestion(newQuestion);
      setActiveTab('dashboard');
    };
  };

  const handleDeleteQuestion = (id) => {
    if (!db) return;
    const transaction = db.transaction([STORE_NAME], 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.delete(id);

    request.onsuccess = () => {
      loadAllQuestions(db);
      if (selectedQuestion && selectedQuestion.id === id) {
        setSelectedQuestion(null);
      }
    };
  };

  const handleUpdateQuizStats = (questionId, attempted, correct) => {
    const questionToUpdate = questions.find(q => q.id === questionId);
    if (!questionToUpdate || !db) return;

    const updated = {
      ...questionToUpdate,
      quizzesRun: (questionToUpdate.quizzesRun || 0) + 1,
      quizzesAttempted: (questionToUpdate.quizzesAttempted || 0) + attempted,
      quizzesCorrect: (questionToUpdate.quizzesCorrect || 0) + correct
    };

    const transaction = db.transaction([STORE_NAME], 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    store.put(updated);

    transaction.oncomplete = () => {
      loadAllQuestions(db);
      setSelectedQuestion(updated); // Sync selected state
    };
  };

  const handleSaveSettings = (newSettings) => {
    setSettings(newSettings);
    localStorage.setItem('app_settings', JSON.stringify(newSettings));
    
    // Also sync the grade back to current user's profile
    if (currentUser) {
      const updatedUser = { ...currentUser, grade: newSettings.grade };
      setCurrentUser(updatedUser);
      localStorage.setItem('current_user', JSON.stringify(updatedUser));
      
      // Update in app_users database as well
      const usersStr = localStorage.getItem('app_users');
      if (usersStr) {
        const users = JSON.parse(usersStr);
        const userIdx = users.findIndex(u => u.account === currentUser.account);
        if (userIdx !== -1) {
          users[userIdx].grade = newSettings.grade;
          localStorage.setItem('app_users', JSON.stringify(users));
        }
      }
    }
  };

  return (
    <div className="app-viewport">
      {/* Welcome Splash Screen overlay */}
      {showSplash && (
        <div className="splash-screen">
          <div className="splash-background" style={{ backgroundImage: 'url(/welcome_splash.png)' }}></div>
          <div className="splash-overlay"></div>
          <div className="splash-content">
            <div className="splash-logo-container">
              <div className="splash-logo">
                <Brain size={48} className="text-indigo-400" />
              </div>
            </div>
            <h1 className="splash-title">错题帮👍🏻</h1>
            <p className="splash-subtitle">智能错题本</p>
            <div className="splash-loader">
              <div className="splash-loader-bar"></div>
            </div>
            <p className="splash-footer">基于 K-12 教学大纲与多模态大模型</p>
          </div>
        </div>
      )}

      {/* Auth Screen (Login/Register) if not logged in */}
      {!showSplash && !currentUser ? (
        <Auth onLoginSuccess={handleLoginSuccess} />
      ) : (
        <>
          {/* Top App Bar */}
          <header className="app-header">
            <div className="app-title-container">
              <div className="app-title-logo">
                <Brain size={18} className="text-white" />
              </div>
              <span className="app-title-text">错题智能本</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Sparkles className="text-indigo-400 animate-pulse" size={14} />
              <span className="text-xs text-indigo-300 font-semibold" style={{ letterSpacing: '0.05em' }}>AI ASSISTANT</span>
            </div>
          </header>

          {/* Main Content scroll window */}
          <main className="app-content">
            {activeTab === 'dashboard' && (
              selectedQuestion ? (
                isQuizzing ? (
                  <QuizSection 
                    question={selectedQuestion}
                    apiConfig={settings}
                    settings={settings}
                    onBack={() => setIsQuizzing(false)}
                    onUpdateStats={handleUpdateQuizStats}
                  />
                ) : (
                  <QuestionDetail 
                    question={selectedQuestion}
                    onBack={() => setSelectedQuestion(null)}
                    onStartQuiz={() => setIsQuizzing(true)}
                  />
                )
              ) : (
                <Dashboard 
                  questions={questions}
                  onSelectQuestion={setSelectedQuestion}
                  onDeleteQuestion={handleDeleteQuestion}
                  onNavigateToCamera={() => setActiveTab('camera')}
                  settings={settings}
                />
              )
            )}

            {activeTab === 'camera' && (
              <CameraCapture 
                apiConfig={settings}
                settings={settings}
                onQuestionArchived={handleSaveQuestion}
              />
            )}

            {activeTab === 'settings' && (
              <Settings 
                settings={settings}
                onSaveSettings={handleSaveSettings}
                currentUser={currentUser}
                onLogout={handleLogout}
              />
            )}
          </main>

          {/* Navigation Tab Bar */}
          <nav className="app-tabbar">
            <div 
              className={`tab-item ${activeTab === 'dashboard' ? 'active' : ''}`}
              onClick={() => {
                setActiveTab('dashboard');
                setSelectedQuestion(null);
                setIsQuizzing(false);
              }}
            >
              <BookOpen size={20} />
              <span>错题本</span>
            </div>

            <div 
              className={`tab-item ${activeTab === 'camera' ? 'active' : ''}`}
              onClick={() => {
                setActiveTab('camera');
                setSelectedQuestion(null);
                setIsQuizzing(false);
              }}
            >
              <Camera size={20} />
              <span>拍照录入</span>
            </div>

            <div 
              className={`tab-item ${activeTab === 'settings' ? 'active' : ''}`}
              onClick={() => {
                setActiveTab('settings');
                setSelectedQuestion(null);
                setIsQuizzing(false);
              }}
            >
              <Sliders size={20} />
              <span>应用设置</span>
            </div>
          </nav>
        </>
      )}
    </div>
  );
}
