
import React, { useEffect, useState } from 'react';
import { UserProfile, StudyModule, ViewState } from '../types';
import { generateStudyPlan } from '../services/geminiService';
import { BookOpen, Trophy, Flame, PlayCircle, Loader2, MessageCircle, PenTool, Braces, Youtube } from 'lucide-react';

interface DashboardProps {
  user: UserProfile;
  onChangeView: (view: ViewState) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ user, onChangeView }) => {
  const [modules, setModules] = useState<StudyModule[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPlan = async () => {
      const plan = await generateStudyPlan(user.level);
      setModules(plan);
      setLoading(false);
    };
    fetchPlan();
  }, [user.level]);

  const handleStartModule = (mod: StudyModule) => {
    if (mod.type === 'GRAMMAR') {
        onChangeView(ViewState.PRACTICE_GRAMMAR);
    } else {
        onChangeView(ViewState.PRACTICE_READING);
    }
  };

  return (
    <div className="space-y-10 pb-10">
      {/* Stats Header - Gamified */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-3xl p-6 text-white shadow-xl shadow-indigo-200 transform hover:scale-[1.02] transition-transform">
          <div className="flex items-center space-x-3 mb-3 opacity-90">
            <Trophy className="w-8 h-8 text-yellow-300" />
            <h3 className="font-bold text-lg">当前等级</h3>
          </div>
          <p className="text-5xl font-extrabold tracking-tight">{user.level}</p>
          <div className="mt-4 bg-indigo-700/30 rounded-full px-3 py-1 inline-block text-sm font-semibold backdrop-blur-sm">
            DELE 标准
          </div>
        </div>

        <div className="bg-white rounded-3xl p-6 shadow-xl shadow-slate-200/50 border-2 border-slate-100 flex flex-col justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-orange-100 rounded-xl">
               <Flame className="w-8 h-8 text-orange-500" />
            </div>
            <h3 className="font-bold text-slate-700 text-lg">连胜天数</h3>
          </div>
          <div className="mt-4">
             <p className="text-4xl font-extrabold text-slate-800">{user.streak} <span className="text-lg text-slate-400 font-normal">天</span></p>
             <p className="text-slate-500 text-sm font-semibold mt-1">坚持就是胜利！</p>
          </div>
        </div>

        <div className="bg-white rounded-3xl p-6 shadow-xl shadow-slate-200/50 border-2 border-slate-100 flex flex-col justify-between">
          <div className="flex items-center space-x-3">
             <div className="p-2 bg-blue-100 rounded-xl">
                <BookOpen className="w-8 h-8 text-blue-500" />
             </div>
            <h3 className="font-bold text-slate-700 text-lg">完成模块</h3>
          </div>
           <div className="mt-4">
            <p className="text-4xl font-extrabold text-slate-800">{user.completedModules.length}</p>
            <p className="text-slate-500 text-sm font-semibold mt-1">知识点</p>
          </div>
        </div>
      </div>

      {/* Recommended Path - Timeline style */}
      <div>
        <h2 className="text-2xl font-extrabold text-slate-800 mb-6 flex items-center gap-2">
            <span className="w-2 h-8 bg-indigo-500 rounded-full"></span>
            今日学习路径
        </h2>
        {loading ? (
           <div className="flex flex-col items-center justify-center p-12 bg-white rounded-3xl border-2 border-slate-100 border-dashed">
             <Loader2 className="w-10 h-10 animate-spin text-indigo-500 mb-4" />
             <p className="text-slate-500 font-bold">正在为你规划专属课程...</p>
           </div>
        ) : (
          <div className="grid gap-5">
            {modules.map((mod, idx) => (
              <div key={idx} className="group bg-white rounded-3xl p-6 shadow-sm border-2 border-slate-100 hover:border-indigo-400 transition-all duration-300 relative overflow-hidden">
                 {/* Video indicator background */}
                 {mod.videoTopic && (
                    <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                        <Youtube className="w-32 h-32 text-red-500 -rotate-12" />
                    </div>
                 )}
                 
                <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-3 mb-2 flex-wrap">
                            <span className={`text-xs font-extrabold px-3 py-1 rounded-full uppercase tracking-wide ${mod.focus === 'DELE' ? 'bg-purple-100 text-purple-600' : 'bg-green-100 text-green-600'}`}>
                                {mod.focus === 'DELE' ? 'DELE 备考' : '生活口语'}
                            </span>
                            <span className={`text-xs font-extrabold px-3 py-1 rounded-full uppercase tracking-wide ${mod.type === 'GRAMMAR' ? 'bg-yellow-100 text-yellow-600' : 'bg-blue-100 text-blue-600'}`}>
                                {mod.type === 'GRAMMAR' ? '语法重点' : '阅读理解'}
                            </span>
                            {mod.videoTopic && (
                                <span className="flex items-center gap-1 text-xs font-bold text-red-500 bg-red-50 px-2 py-1 rounded-lg">
                                    <PlayCircle className="w-3 h-3" /> 视频课程
                                </span>
                            )}
                        </div>
                        <h3 className="text-xl font-bold text-slate-800 mb-1">{mod.title}</h3>
                        <p className="text-slate-500 text-sm font-medium">{mod.description}</p>
                    </div>
                    <button className="flex-shrink-0 bg-slate-900 text-white font-bold px-6 py-3 rounded-2xl border-b-4 border-black active:border-b-0 active:translate-y-1 transition-all flex items-center gap-2 shadow-lg group-hover:bg-indigo-600 group-hover:border-indigo-800"
                        onClick={() => handleStartModule(mod)}
                    >
                        开始学习
                    </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Quick Actions Cards */}
      <div>
         <h2 className="text-2xl font-extrabold text-slate-800 mb-6 flex items-center gap-2">
            <span className="w-2 h-8 bg-green-500 rounded-full"></span>
            专项训练
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <button 
                onClick={() => onChangeView(ViewState.PRACTICE_GRAMMAR)}
                className="group bg-white hover:bg-yellow-50 border-2 border-slate-100 hover:border-yellow-300 p-6 rounded-3xl flex flex-col items-center text-center transition-all shadow-lg shadow-slate-200/50"
            >
                <div className="w-14 h-14 bg-yellow-400 rounded-2xl flex items-center justify-center text-white mb-4 shadow-lg shadow-yellow-200 group-hover:scale-110 transition-transform">
                    <Braces className="w-7 h-7" />
                </div>
                <h3 className="text-lg font-bold text-slate-800">语法实验室</h3>
                <p className="text-xs text-slate-500 mt-2 font-medium">视频精讲 & 规则解析</p>
            </button>

            <button 
                onClick={() => onChangeView(ViewState.PRACTICE_SPEAKING)}
                className="group bg-white hover:bg-orange-50 border-2 border-slate-100 hover:border-orange-300 p-6 rounded-3xl flex flex-col items-center text-center transition-all shadow-lg shadow-slate-200/50"
            >
                <div className="w-14 h-14 bg-orange-500 rounded-2xl flex items-center justify-center text-white mb-4 shadow-lg shadow-orange-200 group-hover:scale-110 transition-transform">
                    <MessageCircle className="w-7 h-7" />
                </div>
                <h3 className="text-lg font-bold text-slate-800">AI 口语对话</h3>
                <p className="text-xs text-slate-500 mt-2 font-medium">与智能导师实时练习</p>
            </button>

            <button 
                onClick={() => onChangeView(ViewState.PRACTICE_WRITING)}
                className="group bg-white hover:bg-blue-50 border-2 border-slate-100 hover:border-blue-300 p-6 rounded-3xl flex flex-col items-center text-center transition-all shadow-lg shadow-slate-200/50"
            >
                <div className="w-14 h-14 bg-blue-500 rounded-2xl flex items-center justify-center text-white mb-4 shadow-lg shadow-blue-200 group-hover:scale-110 transition-transform">
                    <PenTool className="w-7 h-7" />
                </div>
                <h3 className="text-lg font-bold text-slate-800">写作批改</h3>
                <p className="text-xs text-slate-500 mt-2 font-medium">智能评分 & 建议</p>
            </button>

            <button 
                onClick={() => onChangeView(ViewState.PRACTICE_READING)}
                className="group bg-white hover:bg-emerald-50 border-2 border-slate-100 hover:border-emerald-300 p-6 rounded-3xl flex flex-col items-center text-center transition-all shadow-lg shadow-slate-200/50"
            >
                <div className="w-14 h-14 bg-emerald-500 rounded-2xl flex items-center justify-center text-white mb-4 shadow-lg shadow-emerald-200 group-hover:scale-110 transition-transform">
                    <BookOpen className="w-7 h-7" />
                </div>
                <h3 className="text-lg font-bold text-slate-800">DELE 阅读</h3>
                <p className="text-xs text-slate-500 mt-2 font-medium">真题模拟与多媒体</p>
            </button>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
