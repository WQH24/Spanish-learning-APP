
import React, { useState } from 'react';
import { ViewState, UserProfile, ProficiencyLevel } from './types';
import Assessment from './components/Assessment';
import Dashboard from './components/Dashboard';
import ChatPractice from './components/ChatPractice';
import WritingPractice from './components/WritingPractice';
import ReadingPractice from './components/ReadingPractice';
import GrammarPractice from './components/GrammarPractice';
import { LayoutDashboard, BookOpen, MessageCircle, LogOut, Braces } from 'lucide-react';

const App: React.FC = () => {
  const [view, setView] = useState<ViewState>(ViewState.ONBOARDING);
  const [user, setUser] = useState<UserProfile>({
    name: '学习者',
    level: ProficiencyLevel.UNKNOWN,
    xp: 0,
    streak: 1,
    completedModules: []
  });

  const handleAssessmentComplete = (level: ProficiencyLevel) => {
    setUser(prev => ({ ...prev, level }));
    setView(ViewState.DASHBOARD);
  };

  const renderContent = () => {
    switch (view) {
      case ViewState.ONBOARDING:
        return (
          <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-500 to-purple-600 p-6">
            <div className="bg-white/95 backdrop-blur-xl p-10 rounded-[2.5rem] shadow-2xl max-w-md w-full text-center border-4 border-white/20 relative overflow-hidden">
               {/* Background decoration */}
               <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-green-400 via-blue-500 to-purple-600"></div>
               
              <h1 className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600 mb-6 tracking-tight">
                HolaDELE AI
              </h1>
              <p className="text-slate-500 mb-10 text-lg font-medium leading-relaxed">
                您的智能西语私教。<br/>
                从零基础到 DELE C2，量身定制。
              </p>
              <button 
                onClick={() => setView(ViewState.ASSESSMENT)}
                className="w-full bg-indigo-600 text-white py-5 rounded-2xl font-extrabold text-xl shadow-xl shadow-indigo-200 border-b-4 border-indigo-800 active:border-b-0 active:translate-y-1 transition-all hover:bg-indigo-500"
              >
                开始能力评估
              </button>
              <p className="mt-6 text-xs text-slate-400 font-bold uppercase tracking-widest">Powered by Google Gemini</p>
            </div>
          </div>
        );
      case ViewState.ASSESSMENT:
        return (
          <div className="min-h-screen bg-slate-50">
            <Assessment onComplete={handleAssessmentComplete} />
          </div>
        );
      case ViewState.DASHBOARD:
        return <Dashboard user={user} onChangeView={setView} />;
      case ViewState.PRACTICE_SPEAKING:
        return <ChatPractice user={user} />;
      case ViewState.PRACTICE_WRITING:
        return <WritingPractice user={user} />;
      case ViewState.PRACTICE_READING:
        return <ReadingPractice user={user} />;
      case ViewState.PRACTICE_GRAMMAR:
        return <GrammarPractice user={user} />;
      default:
        return <div>View not found</div>;
    }
  };

  // If in onboarding or assessment, full screen layout
  if (view === ViewState.ONBOARDING || view === ViewState.ASSESSMENT) {
    return renderContent();
  }

  // Main App Layout with Apple-like Sidebar
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row font-sans">
      {/* Sidebar / Navbar */}
      <aside className="w-full md:w-72 bg-white/80 backdrop-blur-xl border-r border-slate-200 flex-shrink-0 flex flex-col z-20 sticky top-0 md:h-screen">
        <div className="p-8 pb-4">
           <h1 className="text-3xl font-black text-indigo-600 tracking-tight">HolaDELE</h1>
           <p className="text-xs text-slate-400 font-bold tracking-[0.2em] mt-2 uppercase">AI 西语大师</p>
        </div>
        
        <nav className="p-4 space-y-3 flex-1 overflow-y-auto custom-scrollbar">
          <button 
            onClick={() => setView(ViewState.DASHBOARD)}
            className={`w-full flex items-center gap-4 px-6 py-4 rounded-2xl font-bold text-lg transition-all duration-200 ${
                view === ViewState.DASHBOARD 
                ? 'bg-indigo-50 text-indigo-600 shadow-sm border border-indigo-100' 
                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700'
            }`}
          >
            <LayoutDashboard className={`w-6 h-6 ${view === ViewState.DASHBOARD ? 'fill-indigo-600' : ''}`} />
            学习主页
          </button>
          
          <button 
             onClick={() => setView(ViewState.PRACTICE_GRAMMAR)}
             className={`w-full flex items-center gap-4 px-6 py-4 rounded-2xl font-bold text-lg transition-all duration-200 ${
                view === ViewState.PRACTICE_GRAMMAR 
                ? 'bg-yellow-50 text-yellow-600 shadow-sm border border-yellow-100' 
                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700'
             }`}
          >
            <Braces className={`w-6 h-6 ${view === ViewState.PRACTICE_GRAMMAR ? 'text-yellow-600' : ''}`} />
            语法重点
          </button>

          <button 
             onClick={() => setView(ViewState.PRACTICE_READING)}
             className={`w-full flex items-center gap-4 px-6 py-4 rounded-2xl font-bold text-lg transition-all duration-200 ${
                view === ViewState.PRACTICE_READING 
                ? 'bg-emerald-50 text-emerald-600 shadow-sm border border-emerald-100' 
                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700'
             }`}
          >
            <BookOpen className={`w-6 h-6 ${view === ViewState.PRACTICE_READING ? 'fill-emerald-600' : ''}`} />
            阅读理解
          </button>

          <button 
             onClick={() => setView(ViewState.PRACTICE_SPEAKING)}
             className={`w-full flex items-center gap-4 px-6 py-4 rounded-2xl font-bold text-lg transition-all duration-200 ${
                view === ViewState.PRACTICE_SPEAKING 
                ? 'bg-orange-50 text-orange-600 shadow-sm border border-orange-100' 
                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700'
             }`}
          >
            <MessageCircle className={`w-6 h-6 ${view === ViewState.PRACTICE_SPEAKING ? 'fill-orange-600' : ''}`} />
            口语对话
          </button>
        </nav>

        <div className="p-6 border-t border-slate-100 bg-slate-50/50">
          <div className="flex items-center gap-3 mb-5 p-2 rounded-xl">
             <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center text-white font-black text-xl shadow-lg">
               {user.name.charAt(0)}
             </div>
             <div>
               <p className="text-base font-bold text-slate-800">{user.name}</p>
               <p className="text-xs font-semibold text-slate-400 uppercase">Level: <span className="text-indigo-600">{user.level}</span></p>
             </div>
          </div>
          <button 
            onClick={() => setView(ViewState.ONBOARDING)}
            className="w-full flex items-center justify-center gap-2 text-sm font-bold text-slate-400 hover:text-red-500 hover:bg-red-50 py-3 rounded-xl transition-all"
          >
            <LogOut className="w-4 h-4" /> 退出登录
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto h-screen p-4 md:p-10 relative">
        <header className="mb-8 flex justify-between items-center md:hidden">
          <h1 className="text-2xl font-black text-slate-800">HolaDELE</h1>
          <span className="bg-indigo-600 text-white text-xs px-3 py-1 rounded-full font-bold">{user.level}</span>
        </header>
        {renderContent()}
      </main>
    </div>
  );
};

export default App;
