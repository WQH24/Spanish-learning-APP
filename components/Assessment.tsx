import React, { useState, useEffect } from 'react';
import { AssessmentQuestion, ProficiencyLevel } from '../types';
import { generateAssessmentQuestions } from '../services/geminiService';
import { Loader2, CheckCircle, XCircle, ArrowRight } from 'lucide-react';

interface AssessmentProps {
  onComplete: (level: ProficiencyLevel) => void;
}

const Assessment: React.FC<AssessmentProps> = ({ onComplete }) => {
  const [questions, setQuestions] = useState<AssessmentQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [loading, setLoading] = useState(true);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);

  useEffect(() => {
    const loadQuestions = async () => {
      const qs = await generateAssessmentQuestions();
      if (qs.length > 0) {
        setQuestions(qs);
      } else {
        // Fallback
        setQuestions([
            { id: 1, question: "¿Cómo ____ tú?", options: ["estás", "eres", "tienes", "vas"], correctIndex: 0, difficulty: ProficiencyLevel.A1 },
            { id: 2, question: "Ayer yo ____ al cine.", options: ["fui", "iba", "he ido", "fuera"], correctIndex: 0, difficulty: ProficiencyLevel.A2 },
            { id: 3, question: "Si ____ dinero, viajaría más.", options: ["tengo", "tendría", "tuviera", "tuve"], correctIndex: 2, difficulty: ProficiencyLevel.B1 }
        ]);
      }
      setLoading(false);
    };
    loadQuestions();
  }, []);

  const handleAnswer = (index: number) => {
    if (isAnswered) return;
    setSelectedOption(index);
    setIsAnswered(true);

    if (index === questions[currentIdx].correctIndex) {
      setScore(s => s + 1);
    }
  };

  const handleNext = () => {
    if (currentIdx < questions.length - 1) {
      setCurrentIdx(c => c + 1);
      setSelectedOption(null);
      setIsAnswered(false);
    } else {
      calculateLevel();
    }
  };

  const calculateLevel = () => {
    const percentage = score / questions.length;
    let finalLevel = ProficiencyLevel.A1;
    if (percentage > 0.8) finalLevel = ProficiencyLevel.C1;
    else if (percentage > 0.6) finalLevel = ProficiencyLevel.B2;
    else if (percentage > 0.4) finalLevel = ProficiencyLevel.B1;
    else if (percentage > 0.2) finalLevel = ProficiencyLevel.A2;
    
    onComplete(finalLevel);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8 bg-slate-50 min-h-screen">
        <Loader2 className="w-16 h-16 text-indigo-500 animate-spin mb-6" />
        <p className="text-xl font-bold text-slate-700">正在生成能力测试...</p>
        <p className="text-slate-500 mt-2">AI 正在根据 DELE 标准准备题目</p>
      </div>
    );
  }

  const currentQ = questions[currentIdx];
  const progress = ((currentIdx + 1) / questions.length) * 100;

  return (
    <div className="max-w-2xl mx-auto p-6 flex flex-col h-screen justify-center">
      {/* Header Progress */}
      <div className="mb-12">
        <div className="flex justify-between text-slate-500 font-bold mb-3 uppercase tracking-wider text-sm">
            <span>能力评估</span>
            <span>{currentIdx + 1} / {questions.length}</span>
        </div>
        <div className="w-full bg-slate-200 h-4 rounded-full overflow-hidden">
          <div 
            className="bg-green-500 h-4 rounded-full transition-all duration-500 ease-out" 
            style={{ width: `${progress}%` }}
          >
            <div className="w-full h-full bg-white/20 rounded-full animate-pulse"></div>
          </div>
        </div>
      </div>

      {/* Question Card */}
      <div className="flex-1 flex flex-col justify-center">
        <h3 className="text-3xl font-extrabold text-slate-800 mb-10 text-center leading-relaxed">
            {currentQ.question}
        </h3>
        
        <div className="grid gap-4">
          {currentQ.options.map((opt, idx) => {
            let btnClass = "w-full p-5 text-lg font-bold rounded-2xl border-2 border-b-4 transition-all duration-150 transform active:scale-[0.98] active:border-b-2 active:translate-y-[2px] flex justify-between items-center ";
            
            if (isAnswered) {
              if (idx === currentQ.correctIndex) {
                btnClass += "border-green-600 bg-green-500 text-white shadow-green-200";
              } else if (idx === selectedOption) {
                btnClass += "border-red-600 bg-red-500 text-white shadow-red-200";
              } else {
                btnClass += "border-slate-200 bg-slate-50 text-slate-400 opacity-50";
              }
            } else {
              btnClass += "border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:border-slate-300";
            }

            return (
              <button 
                key={idx}
                onClick={() => handleAnswer(idx)}
                className={btnClass}
                disabled={isAnswered}
              >
                <span>{opt}</span>
                {isAnswered && idx === currentQ.correctIndex && <CheckCircle className="w-6 h-6 text-white" />}
                {isAnswered && idx === selectedOption && idx !== currentQ.correctIndex && <XCircle className="w-6 h-6 text-white" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Footer / Next Button */}
      <div className="h-24 flex items-center justify-end">
          {isAnswered && (
            <button 
                onClick={handleNext}
                className="bg-indigo-600 hover:bg-indigo-500 text-white text-lg font-bold py-4 px-10 rounded-2xl border-b-4 border-indigo-800 active:border-b-0 active:translate-y-1 transition-all flex items-center gap-2 shadow-xl shadow-indigo-200"
            >
                {currentIdx < questions.length - 1 ? "下一题" : "完成评估"} <ArrowRight className="w-6 h-6" />
            </button>
          )}
      </div>
    </div>
  );
};

export default Assessment;