
import React, { useState, useEffect } from 'react';
import { UserProfile, GrammarExercise } from '../types';
import { generateGrammarExercise } from '../services/geminiService';
import { Braces, Loader2, Play, CheckCircle, XCircle, ExternalLink, Lightbulb } from 'lucide-react';

interface GrammarProps {
  user: UserProfile;
}

const GrammarPractice: React.FC<GrammarProps> = ({ user }) => {
  const [exercise, setExercise] = useState<GrammarExercise | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedAnswers, setSelectedAnswers] = useState<(number | null)[]>([]);

  useEffect(() => {
    const load = async () => {
      const data = await generateGrammarExercise(user.level);
      setExercise(data);
      if (data) {
        setSelectedAnswers(new Array(data.practice.length).fill(null));
      }
      setLoading(false);
    };
    load();
  }, [user.level]);

  const handleSelect = (qIdx: number, optIdx: number) => {
    if (selectedAnswers[qIdx] !== null) return;
    const newAnswers = [...selectedAnswers];
    newAnswers[qIdx] = optIdx;
    setSelectedAnswers(newAnswers);
  };

  if (loading) {
    return (
        <div className="flex flex-col items-center justify-center h-[50vh]">
            <Loader2 className="w-12 h-12 text-yellow-500 animate-spin mb-4" />
            <p className="text-slate-500 font-bold">正在分析 {user.level} 语法难点...</p>
        </div>
    );
  }

  if (!exercise) return <div>Load failed</div>;

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
        {/* Header & Concept */}
        <div className="bg-white rounded-3xl shadow-xl shadow-yellow-100/50 border border-slate-100 overflow-hidden">
            <div className="bg-yellow-400 p-8 text-yellow-900 relative">
                 <Braces className="absolute right-6 top-6 w-32 h-32 opacity-10 rotate-12" />
                 <h2 className="text-3xl font-black mb-2 relative z-10">{exercise.title}</h2>
                 <p className="font-bold opacity-80 relative z-10">核心语法点 • {user.level}</p>
            </div>
            
            <div className="p-8">
                <div className="prose prose-slate max-w-none">
                    <h3 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
                        <Lightbulb className="w-6 h-6 text-yellow-500" />
                        知识点解析
                    </h3>
                    <div className="text-lg leading-relaxed text-slate-600 whitespace-pre-line bg-slate-50 p-6 rounded-2xl border border-slate-100">
                        {exercise.explanation}
                    </div>
                </div>
            </div>

            {/* Video Card */}
            <div className="px-8 pb-8">
                <div className="bg-slate-900 rounded-2xl p-1 overflow-hidden shadow-2xl">
                    <div className="relative bg-slate-800 rounded-xl overflow-hidden group">
                        {/* Mock Video UI */}
                        <div className="aspect-video flex items-center justify-center bg-gradient-to-br from-slate-800 to-slate-900">
                             <div className="text-center p-6">
                                 <h4 className="text-white font-bold text-xl mb-2">{exercise.title} - Video Tutorial</h4>
                                 <p className="text-slate-400 mb-6">Topic: {exercise.videoSearchQuery}</p>
                                 <a 
                                    href={`https://www.youtube.com/results?search_query=${encodeURIComponent(exercise.videoSearchQuery)}`}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-3 bg-red-600 hover:bg-red-500 text-white font-bold py-3 px-8 rounded-full transition-transform hover:scale-105 shadow-lg shadow-red-900/40"
                                 >
                                     <Play className="w-5 h-5 fill-current" /> 观看教学视频
                                 </a>
                             </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        {/* Practice Questions */}
        <div>
            <h3 className="text-2xl font-extrabold text-slate-800 mb-6 ml-2">巩固练习</h3>
            <div className="grid gap-6">
                {exercise.practice.map((q, qIdx) => {
                    const isAnswered = selectedAnswers[qIdx] !== null;
                    const isCorrect = selectedAnswers[qIdx] === q.correctIndex;

                    return (
                        <div key={qIdx} className="bg-white p-6 rounded-3xl border-2 border-slate-100 shadow-sm">
                            <h4 className="text-lg font-bold text-slate-800 mb-4">{qIdx + 1}. {q.question}</h4>
                            <div className="grid gap-3">
                                {q.options.map((opt, optIdx) => {
                                    let btnClass = "w-full text-left p-4 rounded-xl font-medium border-2 transition-all flex justify-between items-center ";
                                    if (isAnswered) {
                                        if (optIdx === q.correctIndex) {
                                            btnClass += "bg-green-100 border-green-500 text-green-700";
                                        } else if (optIdx === selectedAnswers[qIdx]) {
                                            btnClass += "bg-red-50 border-red-500 text-red-700";
                                        } else {
                                            btnClass += "bg-slate-50 border-transparent text-slate-400 opacity-50";
                                        }
                                    } else {
                                        btnClass += "bg-white border-slate-200 hover:border-yellow-400 hover:bg-yellow-50 text-slate-600";
                                    }

                                    return (
                                        <button
                                            key={optIdx}
                                            onClick={() => handleSelect(qIdx, optIdx)}
                                            disabled={isAnswered}
                                            className={btnClass}
                                        >
                                            {opt}
                                            {isAnswered && optIdx === q.correctIndex && <CheckCircle className="w-5 h-5 text-green-600" />}
                                            {isAnswered && optIdx === selectedAnswers[qIdx] && optIdx !== q.correctIndex && <XCircle className="w-5 h-5 text-red-500" />}
                                        </button>
                                    );
                                })}
                            </div>
                            {isAnswered && (
                                <div className={`mt-4 p-4 rounded-xl text-sm font-medium ${isCorrect ? 'bg-green-50 text-green-800' : 'bg-orange-50 text-orange-800'}`}>
                                    <span className="font-bold block mb-1">解析:</span>
                                    {q.explanation}
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    </div>
  );
};

export default GrammarPractice;
