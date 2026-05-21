import React from 'react';
import { BookOpen, Compass, Award, ArrowLeft, BrainCircuit, Play } from 'lucide-react';

export default function QuestionDetail({ question, onBack, onStartQuiz }) {
  if (!question) return null;

  return (
    <div className="slide-in flex flex-col gap-4 selectable-text">
      {/* Navigation Header */}
      <div className="flex justify-between items-center mb-1">
        <button className="btn btn-secondary" onClick={onBack} style={{ padding: '8px 12px' }}>
          <ArrowLeft size={16} />
          返回列表
        </button>
        <span className="text-xs text-slate-500 font-medium">录入时间：{new Date(question.createdAt).toLocaleDateString()}</span>
      </div>

      {/* 原始题目 Card */}
      <div className="card">
        <div className="card-header">
          <div className="card-title">
            <BookOpen className="text-indigo-400" size={18} />
            <span>原始题目</span>
          </div>
          <span className="badge badge-primary">{question.subject}</span>
        </div>
        
        <div 
          className="text-slate-200 leading-relaxed font-medium p-3 bg-slate-900/40 rounded-xl border border-slate-800"
          style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-all' }}
        >
          {question.questionText}
        </div>

        <div className="flex flex-wrap gap-1.5 mt-3">
          <span className="badge badge-info">{question.grade || '高中'}</span>
          <span className={`badge ${
            question.difficulty === '困难' ? 'badge-error' : 
            question.difficulty === '中等' ? 'badge-warning' : 
            'badge-success'
          }`}>
            {question.difficulty || '中等'}
          </span>
          {question.knowledgePoints && question.knowledgePoints.map((kp, idx) => (
            <span key={idx} className="badge badge-primary">{kp}</span>
          ))}
        </div>
      </div>

      {/* AI 深度讲解 Card */}
      <div className="card">
        <div className="card-header">
          <div className="card-title">
            <BrainCircuit className="text-violet-400" size={20} />
            <span>AI 错题分析与思路讲解</span>
          </div>
        </div>

        <div className="flex flex-col gap-2 mt-2">
          {/* Analysis block */}
          <div className="p-3 rounded-xl border border-indigo-950/40 bg-indigo-950/10 text-slate-300 mb-2">
            <div className="text-xs font-bold text-indigo-400 mb-1 flex items-center gap-1">
              <Compass size={14} />
              考点核心分析
            </div>
            <p className="text-xs leading-relaxed">{question.analysis || '正在提取考点核心分析内容。'}</p>
          </div>

          {/* Explanation steps */}
          {question.explanationSteps && question.explanationSteps.length > 0 ? (
            question.explanationSteps.map((step, idx) => (
              <div key={idx} className="step-card">
                <div className="step-number">{step.step || idx + 1}</div>
                <div className="step-title">{step.title}</div>
                <div className="step-content">{step.content}</div>
              </div>
            ))
          ) : (
            <div className="step-card">
              <div className="step-number">1</div>
              <div className="step-title">解题详析</div>
              <div className="step-content">通过解析得出答案。请点击下方“开始巩固测验”生成变式题目。</div>
            </div>
          )}

          {/* Correct Answer */}
          <div className="p-3 mt-2 rounded-xl border border-emerald-950/40 bg-emerald-950/10 text-slate-300">
            <div className="text-xs font-bold text-emerald-400 mb-1 flex items-center gap-1">
              <Award size={14} />
              正确答案参考
            </div>
            <p className="text-sm font-semibold text-emerald-300">{question.correctAnswer}</p>
          </div>
        </div>
      </div>

      {/* CTA Button */}
      <div className="mt-2" style={{ paddingBottom: '16px' }}>
        <button 
          className="btn w-full" 
          onClick={onStartQuiz}
          style={{ padding: '14px 20px', fontSize: '0.95rem' }}
        >
          <Play size={18} fill="#fff" />
          开始“举一反三”巩固练习
        </button>
        <p className="text-center text-slate-500 text-xs mt-2 leading-relaxed">
          AI 将围绕该题知识点自动生成 5-10 道巩固题，<br/>
          其中包含基础变式与 1-2 道深度进阶题，帮助您牢固掌握。
        </p>
      </div>
    </div>
  );
}
