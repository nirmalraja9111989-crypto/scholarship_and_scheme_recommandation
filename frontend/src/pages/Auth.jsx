import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Mail, Lock, GraduationCap, ArrowRight, Loader2 } from 'lucide-react';

export default function Auth() {
  const navigate = useNavigate();
  
  // States for the form
  const location = useLocation();
  // This checks if the Home page sent a message saying "open register form"
  const [isLogin, setIsLogin] = useState(location.state?.isLogin !== false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState(''); // Added for Registration
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Handle the form submission
  const handleSubmit = async (e) => {
    e.preventDefault(); 
    setError('');

    // If registering, check if passwords match first
    if (!isLogin && password !== confirmPassword) {
      setError("Passwords do not match!");
      return;
    }

    setLoading(true);

    const endpoint = isLogin ? "login" : "register";

    try {
      const response = await fetch(`http://127.0.0.1:8000/${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email, password: password })
      });

      const data = await response.json();

      if (response.ok) {
        if (isLogin) {
          // SUCCESSFUL LOGIN
          localStorage.setItem("userEmail", email);
          navigate("/dashboard"); 
        } else {
          // SUCCESSFUL REGISTRATION
          alert("Account created successfully! Please sign in.");
          setIsLogin(true); // Switch back to login view
          setPassword('');  // Clear passwords
          setConfirmPassword(''); 
        }
      } else {
        // ERROR FROM BACKEND
        setError(data.detail || "Invalid Email or Password");
      }
    } catch (err) {
      setError("Cannot connect to server. Is your Python backend running?");
    }
    
    setLoading(false);
  };

  return (
    <div className="flex min-h-screen bg-white font-sans">
      
      {/* LEFT SIDE - BRANDING PANEL */}
      <div className="hidden lg:flex flex-col justify-center w-1/2 bg-[#0f172a] p-16 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10">
           <div className="absolute -top-24 -left-24 w-96 h-96 bg-[#00abe4] rounded-full mix-blend-multiply filter blur-[128px] opacity-20"></div>
           <div className="absolute top-1/2 right-0 w-96 h-96 bg-indigo-500 rounded-full mix-blend-multiply filter blur-[128px] opacity-20"></div>
        </div>

        <div className="max-w-lg z-10">
          <div className="flex items-center gap-3 mb-8">
            <div className="p-3 bg-[#00abe4] rounded-xl text-white">
              <GraduationCap size={32} />
            </div>
            <h1 className="text-3xl font-extrabold text-white tracking-tight">
              TN Scholar<span className="text-[#00abe4]">AI</span>
            </h1>
          </div>
          
          {/* UPDATED TEXT HERE AS REQUESTED */}
          <h2 className="text-4xl font-bold text-white mb-6 leading-tight">
            AI-Powered Scholarship <br /> and Scheme Matching
          </h2>
          <p className="text-slate-400 text-lg leading-relaxed">
            Discover government scholarships and schemes perfectly matched to your profile in seconds. Stop searching, start applying.
          </p>
        </div>
      </div>

      {/* RIGHT SIDE - FORM PANEL */}
      <div className="flex flex-col justify-center w-full lg:w-1/2 p-8 sm:p-16 lg:p-24 bg-[#f8fafc]">
        <div className="max-w-md w-full mx-auto bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
          
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-[#0f172a] mb-2">
              {isLogin ? 'Welcome Back 👋' : 'Create an Account 🚀'}
            </h2>
            <p className="text-slate-500">
              {isLogin ? 'Sign in to your account to continue' : 'Sign up to start finding your matches'}
            </p>
          </div>

          {/* Error Message Display */}
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-600 rounded-xl text-sm font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email Input */}
            <div className="space-y-2">
              <label className="text-sm font-bold text-[#0f172a]">Email Address</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                  <Mail size={18} />
                </div>
                <input 
                  type="email" 
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-11 pr-4 py-3.5 border border-[#e2e8f0] rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:border-[#00abe4] focus:ring-1 focus:ring-[#00abe4] transition-colors" 
                  placeholder="name@student.edu.in" 
                />
              </div>
            </div>

            {/* Password Input */}
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <label className="text-sm font-bold text-[#0f172a]">Password</label>
                {isLogin && (
                  <a href="#" className="text-sm font-bold text-[#00abe4] hover:text-blue-600 transition-colors">
                    Forgot password?
                  </a>
                )}
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                  <Lock size={18} />
                </div>
                <input 
                  type="password" 
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-11 pr-4 py-3.5 border border-[#e2e8f0] rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:border-[#00abe4] focus:ring-1 focus:ring-[#00abe4] transition-colors" 
                  placeholder="••••••••" 
                />
              </div>
            </div>

            {/* CONFIRM PASSWORD INPUT (Only shows when Registering) */}
            {!isLogin && (
              <div className="space-y-2">
                <label className="text-sm font-bold text-[#0f172a]">Confirm Password</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                    <Lock size={18} />
                  </div>
                  <input 
                    type="password" 
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full pl-11 pr-4 py-3.5 border border-[#e2e8f0] rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:border-[#00abe4] focus:ring-1 focus:ring-[#00abe4] transition-colors" 
                    placeholder="••••••••" 
                  />
                </div>
              </div>
            )}

            {/* Submit Button */}
            <button 
              type="submit" 
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 bg-[#0f172a] text-white py-4 rounded-xl font-bold hover:bg-[#00abe4] transition-all active:scale-[0.98] disabled:opacity-70 mt-4 shadow-md"
            >
              {loading ? <Loader2 className="animate-spin" size={20} /> : (isLogin ? 'Sign In' : 'Create Account')}
              {!loading && <ArrowRight size={18} />}
            </button>
          </form>

          {/* Toggle between Sign In and Sign Up */}
          <div className="mt-8 text-center">
            <p className="text-slate-500 font-medium text-sm">
              {isLogin ? "Don't have an account? " : "Already have an account? "}
              <button 
                type="button"
                onClick={() => {
                  setIsLogin(!isLogin);
                  setError('');
                  setPassword(''); // Clear passwords when switching
                  setConfirmPassword('');
                }} 
                className="text-[#00abe4] font-bold hover:underline focus:outline-none"
              >
                {isLogin ? 'Sign up' : 'Sign in'}
              </button>
            </p>
          </div>

        </div>
      </div>
    </div>
  );
}