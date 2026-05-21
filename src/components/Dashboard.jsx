import React, { useState } from 'react';
import { BookOpen, Search, PlusCircle, Brain, Calendar, Trophy, ChevronRight, Trash2, Camera, ScanLine, Sparkles } from 'lucide-react';

export default function Dashboard({ 
  questions, 
  onSelectQuestion, 
  onDeleteQuestion, 
  onNavigateToCamera, 
  settings 
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('全部');

  const subjects = ['全部', '数学', '语文', '英语', '物理', '化学', '地理', '生物', '历史', '政治', '美术', '音乐', '体育', '其他'];

  // Filter wrong questions based on search query and selected subject
  const filteredQuestions = questions.filter(q => {
    const matchesSubject = selectedSubject === '全部' || q.subject === selectedSubject;
    const matchesSearch = q.questionText.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          (q.knowledgePoints && q.knowledgePoints.some(kp => kp.toLowerCase().includes(searchQuery.toLowerCase())));
    return matchesSubject && matchesSearch;
  });

  // Calculate statistics
  const totalQuestions = questions.length;
  const totalQuizzes = questions.reduce((sum, q) => sum + (q.quizzesRun || 0), 0);
  const totalCorrectAnswers = questions.reduce((sum, q) => sum + (q.quizzesCorrect || 0), 0);
  const totalAttemptedQuestions = questions.reduce((sum, q) => sum + (q.quizzesAttempted || 0), 0);
  const averageScore = totalAttemptedQuestions > 0 
    ? Math.round((totalCorrectAnswers / totalAttemptedQuestions) * 100) 
    : 0;

  return (
    <div className="slide-in flex flex-col gap-4">
      <section className="home-camera-cta" aria-label="拍照归档错题主入口">
        <div className="home-camera-copy">
          <div className="home-camera-icon">
            <ScanLine size={24} />
          </div>
          <div>
            <h2>拍照归档错题</h2>
            <p>拍下错题后自动识别科目、年级和知识点，生成讲解与举一反三练习。</p>
          </div>
        </div>

        <button
          type="button"
          className="btn home-camera-button"
          onClick={onNavigateToCamera}
          aria-label="拍照添加错题"
        >
          <Camera size={20} />
          <span>拍照添加错题</span>
        </button>

        <div className="home-camera-tags" aria-label="拍照后自动处理能力">
          <span><Sparkles size={12} /> 自动分类</span>
          <span>AI 讲解</span>
          <span>5-10 题巩固</span>
        </div>
      </section>

      {/* 学习概览 Card */}
      <div className="card learning-overview-card">
        <div className="card-header">
          <div className="card-title">
            <Trophy className="text-yellow-400" size={20} />
            <span>智能学习概览 ({settings.syllabus})</span>
          </div>
          <span className="badge badge-primary">{settings.grade}</span>
        </div>

        <div className="stats-grid mt-2">
          <div className="stat-item">
            <span className="stat-value">{totalQuestions}</span>
            <span className="stat-label">已归档错题</span>
          </div>
          <div className="stat-item">
            <span className="stat-value">{totalQuizzes}</span>
            <span className="stat-label">练习测验次数</span>
          </div>
          <div className="stat-item">
            <span className="stat-value">{averageScore}%</span>
            <span className="stat-label">测验平均正确率</span>
          </div>
          <div className="stat-item" style={{ cursor: 'pointer' }} onClick={onNavigateToCamera}>
            <span className="stat-value text-indigo-400 flex items-center gap-1">
              <PlusCircle size={22} />
              <span style={{ fontSize: '0.95rem' }}>拍照归档</span>
            </span>
            <span className="stat-label">快速录入</span>
          </div>
        </div>
      </div>

      {/* 学科选择 Slider */}
      <div className="flex gap-2 overflow-x-auto pb-1" style={{ scrollbarWidth: 'none', WebkitOverflowScrolling: 'touch' }}>
        {subjects.map(subject => (
          <button 
            key={subject}
            className={`subject-pill ${selectedSubject === subject ? 'active' : ''}`}
            onClick={() => setSelectedSubject(subject)}
            style={{ padding: '6px 14px', whiteSpace: 'nowrap' }}
          >
            {subject}
          </button>
        ))}
      </div>

      {/* 搜索框 */}
      <div style={{ position: 'relative' }}>
        <input 
          type="text" 
          placeholder="搜索错题内容或知识点..." 
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          style={{ paddingLeft: '36px' }}
          className="selectable-text"
        />
        <Search 
          size={16} 
          style={{ 
            position: 'absolute', 
            left: '12px', 
            top: '50%', 
            transform: 'translateY(-50%)', 
            color: 'var(--text-secondary)' 
          }} 
        />
      </div>

      {/* 错题本列表 */}
      <div className="card">
        <div className="card-header">
          <div className="card-title">
            <BookOpen className="text-indigo-400" size={18} />
            <span>错题本列表 ({filteredQuestions.length})</span>
          </div>
        </div>

        <div className="flex flex-col gap-3 mt-2">
          {filteredQuestions.length === 0 ? (
            <div className="text-center py-8 text-sm text-slate-500">
              <Brain size={36} className="mx-auto text-slate-600 mb-2 opacity-50" />
              <span>没有找到对应的错题。</span>
              <p className="text-xs text-indigo-400 mt-2 cursor-pointer" onClick={onNavigateToCamera}>
                立即拍照录入第一道错题吧
              </p>
            </div>
          ) : (
            filteredQuestions.map((q) => (
              <div 
                key={q.id} 
                className="wrong-question-item"
              >
                <div className="flex justify-between items-start gap-2">
                  <div className="flex flex-wrap gap-1">
                    <span className="badge badge-primary">{q.subject}</span>
                    {q.grade && <span className="badge badge-info" style={{ background: 'rgba(99, 102, 241, 0.15)', color: 'rgb(165, 180, 252)', borderColor: 'rgba(99, 102, 241, 0.3)' }}>{q.grade}</span>}
                    {q.knowledgePoints && q.knowledgePoints.slice(0, 1).map((kp, idx) => (
                      <span key={idx} className="badge badge-info">{kp}</span>
                    ))}
                    <span className={`badge ${
                      q.difficulty === '困难' ? 'badge-error' : 
                      q.difficulty === '中等' ? 'badge-warning' : 
                      'badge-success'
                    }`}>
                      {q.difficulty || '中等'}
                    </span>
                  </div>
                  
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      if (confirm('确认删除这道错题吗？')) {
                        onDeleteQuestion(q.id);
                      }
                    }}
                    style={{
                      background: 'none',
                      border: 'none',
                      padding: '4px',
                      color: 'var(--text-muted)',
                      boxShadow: 'none',
                      cursor: 'pointer'
                    }}
                    className="hover:text-red-400"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>

                <div 
                  className="wrong-question-text selectable-text mt-1 text-slate-300 font-medium"
                  onClick={() => onSelectQuestion(q)}
                >
                  {q.questionText}
                </div>

                <div 
                  className="flex justify-between items-center text-xs text-slate-500 mt-1"
                  onClick={() => onSelectQuestion(q)}
                >
                  <span className="flex items-center gap-1">
                    <Calendar size={12} />
                    {new Date(q.createdAt).toLocaleDateString()}
                  </span>
                  
                  <span className="flex items-center text-indigo-400 font-semibold gap-1">
                    {q.quizzesRun ? `已测验 ${q.quizzesRun} 次` : '未开始巩固'}
                    <ChevronRight size={14} />
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
