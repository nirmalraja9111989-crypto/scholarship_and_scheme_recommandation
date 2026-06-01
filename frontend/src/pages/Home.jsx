import React from 'react';
import { Link } from 'react-router-dom';
import { Target, Zap, CheckSquare, Globe } from 'lucide-react';

export default function Home() {
  return (
    <div className="min-h-screen bg-white font-sans">
      
      {/* TOP NAVIGATION BAR */}
      <nav className="bg-white px-8 py-5 flex items-center gap-6 border-b border-[#E9F1FA]">
        <div className="text-xl font-extrabold text-[#0f172a] mr-auto">
          TN Scholar<span className="text-[#00ABE4]">AI</span>
        </div>
        <Link to="/" className="text-sm font-bold text-[#0f172a] hover:text-[#00ABE4] transition-colors">HOME</Link>
        
        {/* Updated Login Link */}
        <Link to="/auth" state={{ isLogin: true }} className="text-sm font-bold text-[#475569] hover:text-[#00ABE4] transition-colors">LOGIN</Link>
        
        {/* Updated Register Link */}
        <Link to="/auth" state={{ isLogin: false }} className="text-sm font-bold text-[#475569] hover:text-[#00ABE4] transition-colors">REGISTER</Link>
      </nav>

      {/* HERO SECTION */}
      <div className="bg-[#E9F1FA] py-24 px-4">
        <div className="max-w-4xl mx-auto bg-white p-12 rounded-2xl text-center shadow-lg border border-white">
          <h1 className="text-4xl md:text-5xl font-extrabold text-[#0f172a] mb-6 leading-tight">
            AI-Powered Scholarship & Scheme Recommendation
          </h1>
          <p className="text-[#475569] text-lg mb-10 max-w-2xl mx-auto">
            Discover personalized scholarships and government schemes tailored to your academic profile using Artificial Intelligence.
          </p>
          <div className="flex justify-center gap-4">
            
            {/* Updated Get Started Link (Goes to Register) */}
            <Link 
              to="/auth" 
              state={{ isLogin: false }}
              className="bg-[#00ABE4] hover:bg-blue-500 text-white font-bold py-3 px-8 rounded shadow-md shadow-blue-500/30 transition-colors uppercase tracking-wide text-sm"
            >
              Get Started
            </Link>
            
            {/* Updated Login Button (Goes to Login) */}
            <Link 
              to="/auth" 
              state={{ isLogin: true }}
              className="bg-white border-2 border-[#00ABE4] text-[#00ABE4] hover:bg-[#E9F1FA] font-bold py-3 px-8 rounded transition-colors uppercase tracking-wide text-sm"
            >
              Login
            </Link>
            
          </div>
        </div>
      </div>

      {/* FEATURES SECTION */}
      <div className="py-20 px-4 bg-white">
        <h2 className="text-3xl font-extrabold text-center text-[#0f172a] mb-12">
          Why Choose Our System?
        </h2>
        
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white p-8 rounded-2xl shadow-sm border border-[#E9F1FA] text-center hover:shadow-md hover:border-[#00ABE4] transition-all group">
            <div className="flex justify-center mb-6">
              <div className="p-4 bg-[#E9F1FA] rounded-full group-hover:bg-[#00ABE4] transition-colors">
                <Target size={32} className="text-[#00ABE4] group-hover:text-white transition-colors" />
              </div>
            </div>
            <h3 className="font-bold text-lg text-[#0f172a] mb-3">Personalized Matching</h3>
            <p className="text-sm text-[#475569] leading-relaxed">
              AI analyzes income, caste, education, and state to match the best schemes.
            </p>
          </div>

          <div className="bg-white p-8 rounded-2xl shadow-sm border border-[#E9F1FA] text-center hover:shadow-md hover:border-[#00ABE4] transition-all group">
            <div className="flex justify-center mb-6">
               <div className="p-4 bg-[#E9F1FA] rounded-full group-hover:bg-[#00ABE4] transition-colors">
                <Zap size={32} className="text-[#00ABE4] group-hover:text-white transition-colors" />
              </div>
            </div>
            <h3 className="font-bold text-lg text-[#0f172a] mb-3">Instant Results</h3>
            <p className="text-sm text-[#475569] leading-relaxed">
              Get recommendations in seconds with intelligent filtering logic.
            </p>
          </div>

          <div className="bg-white p-8 rounded-2xl shadow-sm border border-[#E9F1FA] text-center hover:shadow-md hover:border-[#00ABE4] transition-all group">
            <div className="flex justify-center mb-6">
               <div className="p-4 bg-[#E9F1FA] rounded-full group-hover:bg-[#00ABE4] transition-colors">
                <CheckSquare size={32} className="text-[#00ABE4] group-hover:text-white transition-colors" />
              </div>
            </div>
            <h3 className="font-bold text-lg text-[#0f172a] mb-3">Smart Eligibility</h3>
            <p className="text-sm text-[#475569] leading-relaxed">
              Advanced rule-based AI ensures accurate eligibility detection.
            </p>
          </div>

          <div className="bg-white p-8 rounded-2xl shadow-sm border border-[#E9F1FA] text-center hover:shadow-md hover:border-[#00ABE4] transition-all group">
            <div className="flex justify-center mb-6">
               <div className="p-4 bg-[#E9F1FA] rounded-full group-hover:bg-[#00ABE4] transition-colors">
                <Globe size={32} className="text-[#00ABE4] group-hover:text-white transition-colors" />
              </div>
            </div>
            <h3 className="font-bold text-lg text-[#0f172a] mb-3">Government Schemes</h3>
            <p className="text-sm text-[#475569] leading-relaxed">
              Includes central, state, and private scholarship programs.
            </p>
          </div>
        </div>
      </div>

    </div>
  );
}