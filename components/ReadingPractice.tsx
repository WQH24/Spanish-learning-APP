
import React, { useEffect, useState } from 'react';
import { UserProfile, ReadingExercise, ReadingSentence } from '../types';
import { generateReadingExercise } from '../services/geminiService';
import { BookOpen, Loader2, HelpCircle, Eye, PlayCircle, ExternalLink, MessageSquare, Microscope, X } from 'lucide-react';

interface ReadingProps {
  user: UserProfile;
}

const ReadingPractice: React.FC<ReadingProps> = ({ user }) => {
  const [exercise, setExercise] = useState<ReadingExercise | null>(null);
  const [loading, setLoading] = useState(true);
  const [showAnswers, setShowAnswers] = useState<boolean[]>([]);
  const [activeSentenceIndex, setActiveSentenceIndex] = useState<number | null>(null);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const data = await generateReadingExercise(user.level);
      setExercise(data);
      if (data) {
        setShowAnswers(new Array(data.questions.length).fill(false));
      }
      setLoading(false);
    };
    load();
  }, [user.level]);

  const toggleAnswer = (idx: number) => {
    const newState = [...showAnswers];
    newState[idx] = !newState[idx];
    setShowAnswers(newState);
  };

  if (loading) {
    return (
        <div className="flex flex-col items-center justify-center h-[50vh]">
            <Loader2 className="w-12 h-12 text-emerald-500 animate-spin mb-4" />
            <p className="text-slate-500 font-bold">正在生成 {user.level} 等级阅读材料...</p>
            <p className="text-slate-400 text-sm mt-2">包含语法分析与长难句拆解</p>
        </div>
    );
  }

  if (!exercise) return <div className="text-center p-8 text-red-500 font-bold">内容加载失败，请刷新重试。</div>;

  const activeSentence: ReadingSentence | null = activeSentenceIndex !== null ? exercise.sentences[activeSentenceIndex] : null;

  return (
    <div className="max-w-4xl mx-auto pb-24 relative">
        <div className="bg-white rounded-3xl shadow-xl shadow-slate-200/60 border border-slate-100 overflow-hidden mb-8">
            {/* Header */}
            <div className="bg-emerald-600 p-8 text-white relative overflow-hidden">
                <div className="absolute top-0 right-0 p-8 opacity-10">
                    <BookOpen className="w-48 h-48 -rotate-12" />
                </div>
                <div className="relative z-10">
                    <div className="flex items-center gap-2 mb-3 opacity-90">
                        <span className="bg-emerald-500/50 backdrop-blur px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border border-emerald-400/30">
                            DELE 阅读 • {user.level}
                        </span>
                    </div>
                    <h2 className="text-3xl font-extrabold leading-tight">{exercise.title}</h2>
                </div>
            </div>

            {/* Multimedia/Video Section */}
            {exercise.videoTopic && (
                <div className="bg-slate-900 text-white p-6 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-red-600 rounded-full flex items-center justify-center flex-shrink-0 shadow-lg shadow-red-900/50">
                            <PlayCircle className="w-6 h-6 text-white" />
                        </div>
                        <div>
                            <h4 className="font-bold text-lg">推荐多媒体学习</h4>
                            <p className="text-slate-400 text-sm">主题：{exercise.videoTopic}</p>
                        </div>
                    </div>
                    <a 
                        href={`https://www.youtube.com/results?search_query=${encodeURIComponent(exercise.videoTopic)}`}
                        target="_blank"
                        rel="noreferrer"
                        className="px-5 py-2 bg-white/10 hover:bg-white/20 rounded-xl font-bold text-sm transition-colors flex items-center gap-2"
                    >
                        观看视频 <ExternalLink className="w-4 h-4" />
                    </a>
                </div>
            )}
            
            {/* Interactive Article Content */}
            <div className="p-8 md:p-12">
                <div className="mb-4 flex items-center gap-2 text-sm text-slate-400 font-bold uppercase tracking-wider">
                    <MessageSquare className="w-4 h-4" /> 点击句子查看详解
                </div>
                <div className="text-xl leading-9 text-slate-800 font-serif tracking-wide text-justify">
                    {exercise.sentences.map((sent, idx) => (
                        <span 
                            key={idx}
                            onClick={() => setActiveSentenceIndex(idx)}
                            className={`cursor-pointer transition-colors duration-200 decoration-2 underline-offset-4 rounded px-1 py-0.5
                                ${activeSentenceIndex === idx 
                                    ? 'bg-emerald-100 text-emerald-900 decoration-emerald-500' 
                                    : 'hover:bg-slate-100 hover:text-indigo-600'
                                }`}
                        >
                            {sent.original}{" "}
                        </span>
                    ))}
                </div>
            </div>
        </div>

        {/* Selected Sentence Pop-over / Card */}
        {activeSentence && (
             <div className="fixed bottom-0 left-0 right-0 z-50 p-4 md:p-6 animate-slide-up">
                <div className="max-w-3xl mx-auto bg-white/95 backdrop-blur-xl rounded-[2rem] shadow-2xl border border-emerald-100 p-6 relative">
                    <button 
                        onClick={() => setActiveSentenceIndex(null)}
                        className="absolute top-4 right-4 p-2 bg-slate-100 hover:bg-slate-200 rounded-full transition-colors"
                    >
                        <X className="w-5 h-5 text-slate-500" />
                    </button>
                    
                    <h3 className="text-xs font-bold text-emerald-600 uppercase tracking-widest mb-2">选中句子详解</h3>
                    <p className="text-lg font-bold text-slate-800 mb-3 pr-8">{activeSentence.original}</p>
                    
                    <div className="grid md:grid-cols-2 gap-4 mt-4">
                        <div className="bg-emerald-50 p-4 rounded-xl">
                            <span className="text-xs font-bold text-emerald-400 uppercase block mb-1">中文翻译</span>
                            <p className="text-slate-700 font-medium">{activeSentence.translation}</p>
                        </div>
                        <div className="bg-blue-50 p-4 rounded-xl">
                             <span className="text-xs font-bold text-blue-400 uppercase block mb-1">语法笔记</span>
                             <p className="text-slate-700 text-sm">{activeSentence.grammarNote}</p>
                        </div>
                    </div>

                    {activeSentence.keywords && activeSentence.keywords.length > 0 && (
                        <div className="mt-4 flex flex-wrap gap-2">
                            {activeSentence.keywords.map((kw, i) => (
                                <div key={i} className="px-3 py-1 bg-slate-100 rounded-lg text-sm border border-slate-200">
                                    <span className="font-bold text-slate-700">{kw.word}</span>
                                    <span className="text-slate-400 mx-1">•</span>
                                    <span className="text-slate-500">{kw.definition}</span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
             </div>
        )}

        {/* Complex Analysis Section (New Feature) */}
        {exercise.complexAnalysis && exercise.complexAnalysis.length > 0 && (
             <div className="bg-white rounded-3xl shadow-xl shadow-slate-200/60 border border-slate-100 overflow-hidden mb-8">
                <div className="bg-indigo-600 p-6 flex items-center gap-3">
                    <Microscope className="w-6 h-6 text-white" />
                    <h3 className="text-xl font-extrabold text-white">长难句剖析</h3>
                </div>
                <div className="p-6 md:p-8 space-y-6">
                    {exercise.complexAnalysis.map((item, idx) => (
                        <div key={idx} className="bg-slate-50 rounded-2xl p-6 border border-slate-200">
                             <p className="text-lg font-serif text-slate-800 mb-3 border-l-4 border-indigo-500 pl-4 italic">
                                "{item.sentence}"
                             </p>
                             <div className="space-y-3">
                                <div className="flex gap-2 text-slate-600">
                                    <span className="font-bold text-xs bg-indigo-100 text-indigo-700 px-2 py-1 rounded h-fit whitespace-nowrap">翻译</span>
                                    <p>{item.translation}</p>
                                </div>
                                <div className="flex gap-2 text-slate-600">
                                    <span className="font-bold text-xs bg-orange-100 text-orange-700 px-2 py-1 rounded h-fit whitespace-nowrap">解析</span>
                                    <p className="text-sm leading-relaxed whitespace-pre-line">{item.breakdown}</p>
                                </div>
                             </div>
                        </div>
                    ))}
                </div>
             </div>
        )}

        {/* Questions Section */}
        <div className="bg-slate-50 rounded-3xl p-8 md:p-12 border border-slate-200">
            <h3 className="text-2xl font-extrabold text-slate-900 mb-8 flex items-center gap-3">
                <HelpCircle className="w-8 h-8 text-emerald-600" />
                理解测试
            </h3>
            
            <div className="space-y-6">
                {exercise.questions.map((q: any, idx: number) => (
                    <div key={idx} className="bg-white p-6 rounded-2xl border-2 border-slate-100 hover:border-emerald-200 transition-colors shadow-sm">
                        <div className="flex gap-4">
                            <span className="flex-shrink-0 w-8 h-8 bg-slate-100 rounded-full flex items-center justify-center text-slate-500 font-bold text-sm">
                                {idx + 1}
                            </span>
                            <div className="flex-1">
                                <p className="text-lg font-bold text-slate-800 mb-4">{q.question}</p>
                                
                                {showAnswers[idx] ? (
                                    <div className="bg-emerald-50 text-emerald-900 p-4 rounded-xl text-md font-medium border border-emerald-100 animate-fade-in">
                                        <span className="font-bold text-emerald-600 block mb-1 text-sm uppercase">答案解析:</span>
                                        {q.answer}
                                    </div>
                                ) : (
                                    <button 
                                        onClick={() => toggleAnswer(idx)}
                                        className="flex items-center gap-2 text-sm text-emerald-600 font-bold bg-emerald-50 hover:bg-emerald-100 px-4 py-2 rounded-lg transition-colors"
                                    >
                                        <Eye className="w-4 h-4" /> 查看答案
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    </div>
  );
};

export default ReadingPractice;
