import React, { useState } from 'react';
import { UserProfile, WritingCorrection } from '../types';
import { correctWriting } from '../services/geminiService';
import { Loader2, PenTool, AlertCircle, CheckCircle2 } from 'lucide-react';

interface WritingProps {
  user: UserProfile;
}

const WritingPractice: React.FC<WritingProps> = ({ user }) => {
  const [text, setText] = useState('');
  const [result, setResult] = useState<WritingCorrection | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!text.trim()) return;
    setLoading(true);
    const correction = await correctWriting(text, user.level);
    setResult(correction);
    setLoading(false);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-10">
      <div className="bg-white rounded-3xl shadow-xl border border-slate-100 p-8">
        <div className="flex items-center gap-3 mb-6">
            <div className="p-3 bg-blue-100 rounded-xl">
                <PenTool className="w-6 h-6 text-blue-600" />
            </div>
            <h2 className="text-2xl font-extrabold text-slate-800">写作能力评估</h2>
        </div>
        <p className="text-slate-500 font-medium mb-6 leading-relaxed">
            请写一段关于你的日常生活、最近的旅行或任何感兴趣的话题（针对 DELE {user.level} 难度）。
            AI 将会进行评分并提供详细的中文修改建议。
        </p>
        
        <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="w-full h-56 p-6 bg-slate-50 border-2 border-slate-200 rounded-2xl focus:border-blue-500 focus:bg-white focus:outline-none resize-none transition-all text-lg text-slate-800 placeholder:text-slate-400"
            placeholder="在此输入西班牙语文章..."
        ></textarea>

        <div className="mt-6 flex justify-end">
            <button
                onClick={handleSubmit}
                disabled={loading || !text.trim()}
                className="bg-blue-600 text-white text-lg font-bold px-8 py-3 rounded-2xl border-b-4 border-blue-800 active:border-b-0 active:translate-y-1 hover:bg-blue-500 disabled:opacity-50 disabled:border-b-0 disabled:translate-y-0 transition-all flex items-center gap-2 shadow-lg shadow-blue-200"
            >
                {loading && <Loader2 className="w-5 h-5 animate-spin" />}
                {loading ? '正在分析...' : '提交批改'}
            </button>
        </div>
      </div>

      {result && (
        <div className="space-y-6 animate-fade-in-up">
            {/* Score Card */}
            <div className="flex justify-center">
                 <div className="bg-white p-8 rounded-3xl border-2 border-slate-100 shadow-xl flex flex-col items-center min-w-[200px] transform hover:scale-105 transition-transform">
                    <span className="text-xs text-slate-400 uppercase font-bold tracking-widest">DELE 评分</span>
                    <div className="flex items-baseline mt-2">
                         <span className={`text-6xl font-black ${result.score >= 7 ? 'text-green-500' : 'text-orange-500'}`}>
                            {result.score}
                        </span>
                        <span className="text-2xl text-slate-300 font-bold">/10</span>
                    </div>
                 </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Corrections */}
                <div className="bg-white rounded-3xl border-2 border-green-100 shadow-lg overflow-hidden">
                    <div className="bg-green-50 p-5 border-b border-green-100 flex items-center gap-3">
                        <CheckCircle2 className="w-6 h-6 text-green-600" />
                        <h3 className="font-bold text-green-800 text-lg">修正版本</h3>
                    </div>
                    <div className="p-6 text-lg text-slate-800 leading-8">
                        {result.corrected}
                    </div>
                </div>

                {/* Feedback */}
                <div className="bg-white rounded-3xl border-2 border-indigo-100 shadow-lg overflow-hidden">
                    <div className="bg-indigo-50 p-5 border-b border-indigo-100 flex items-center gap-3">
                        <AlertCircle className="w-6 h-6 text-indigo-600" />
                        <h3 className="font-bold text-indigo-800 text-lg">详细反馈</h3>
                    </div>
                    <div className="p-6 text-slate-700 whitespace-pre-wrap leading-7">
                        {result.feedback}
                    </div>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};

export default WritingPractice;