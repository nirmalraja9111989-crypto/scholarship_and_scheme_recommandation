import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, BookOpen, Filter, Bookmark, User, LogOut, GraduationCap, ExternalLink, Loader2, PlusCircle, Edit2, ShieldCheck, Save, Target, Zap, CheckSquare, Globe } from 'lucide-react';

// --- REUSABLE SCHOLARSHIP CARD ---
const ScholarshipCard = ({ scheme, isSaved, onSaveToggle }) => (
  <motion.div 
    layout initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9 }}
    className="bg-white border border-[#e2e8f0] p-6 rounded-2xl shadow-sm relative overflow-hidden group"
  >
    {scheme.match_score && (
      <div className="absolute top-0 right-0 bg-[#00abe4] text-white text-xs font-bold px-3 py-1 rounded-bl-lg z-10">
        {scheme.match_score}% Match
      </div>
    )}
    <div className="flex justify-between items-start mb-4 mt-2">
      <div className="p-3 bg-[#e9f1fa] rounded-lg text-[#00abe4]">
        <GraduationCap size={24} />
      </div>
      <div className="flex items-center gap-3">
        <span className="text-green-600 font-bold bg-green-50 px-3 py-1 rounded-full text-sm">
          {scheme.amount}
        </span>
        <button onClick={() => onSaveToggle(scheme.name)} className="text-slate-300 hover:text-[#00abe4] transition-colors focus:outline-none">
          <Bookmark size={24} className={isSaved ? "fill-[#00abe4] text-[#00abe4]" : ""} />
        </button>
      </div>
    </div>
    <h3 className="text-lg font-bold text-[#0f172a] mb-2">{scheme.name}</h3>
    <p className="text-[#475569] text-sm mb-4 line-clamp-2">{scheme.description}</p>
    <a href={scheme.link} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-2 w-full py-3 bg-[#0f172a] text-white rounded-xl font-semibold hover:bg-[#00abe4] transition-colors">
      Apply Now <ExternalLink size={16} />
    </a>
  </motion.div>
);

export default function Dashboard() {
  // SMART STATE: Skips the Home page automatically if the URL is /dashboard
  const [activeTab, setActiveTab] = useState(() => {
    return window.location.pathname.toLowerCase().includes('dashboard') ? 'recommended' : 'home';
  });

  const [schemes, setSchemes] = useState([]);
  const [loading, setLoading] = useState(false);
  const userEmail = localStorage.getItem("userEmail") || "test_user";

  const [isProfileCreated, setIsProfileCreated] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [userProfile, setUserProfile] = useState({
    name: '', age: '', income: '', gender: '', community: '', educationLevel: '', district: ''
  });

  const [adminStatus, setAdminStatus] = useState('');
  const [adminFormData, setAdminFormData] = useState({
    name: '', description: '', amount: '', link: '', benefits: '', deadline: '', eligibility_income: '', eligibility_community: 'All', required_documents: '', min_age: '', max_age: '', gender: 'All', target_education: 'All'
  });
  const [deleteName, setDeleteName] = useState('');
  const [deleteStatus, setDeleteStatus] = useState('');

  const [savedSchemeNames, setSavedSchemeNames] = useState([]);
  const [savedSchemesData, setSavedSchemesData] = useState([]);
  const [loadingSaved, setLoadingSaved] = useState(false);

  const fetchSavedSchemes = async () => {
    setLoadingSaved(true);
    try {
      const response = await fetch(`http://127.0.0.1:8000/saved-schemes/${userEmail}`);
      if (response.ok) {
        const data = await response.json();
        setSavedSchemeNames(data.saved_schemes); setSavedSchemesData(data.schemes_data);
      }
    } catch (error) { console.error("Error fetching saved schemes:", error); }
    setLoadingSaved(false);
  };

  const toggleSaveScheme = async (schemeName) => {
    try {
      setSavedSchemeNames(prev => prev.includes(schemeName) ? prev.filter(name => name !== schemeName) : [...prev, schemeName]);
      const response = await fetch("http://127.0.0.1:8000/toggle-save-scheme", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: userEmail, scheme_name: schemeName })
      });
      if (!response.ok) fetchSavedSchemes();
    } catch (error) { console.error("Error saving scheme:", error); }
  };

  useEffect(() => { if (userEmail) fetchSavedSchemes(); }, [userEmail, activeTab]);

  const handleDeleteScheme = async () => {
    if (!deleteName) return alert("Please enter a scheme name");
    setDeleteStatus('deleting');
    try {
      const response = await fetch(`http://127.0.0.1:8000/admin/delete-scheme/${encodeURIComponent(deleteName)}`, { method: "DELETE" });
      if (response.ok) {
        setDeleteStatus('success'); setDeleteName(''); setTimeout(() => setDeleteStatus(''), 3000);
      } else {
        setDeleteStatus('error'); setTimeout(() => setDeleteStatus(''), 3000);
      }
    } catch (error) { setDeleteStatus('error'); }
  };

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const response = await fetch(`http://127.0.0.1:8000/get-profile/${userEmail}`);
        if (response.ok) {
          const data = await response.json();
          if (data && data.name) { setUserProfile(data); setIsProfileCreated(true); }
        }
      } catch (error) { console.error("Database connection failed", error); }
    };
    loadProfile();
  }, [userEmail]);

  const handleInputChange = (e) => { const { name, value } = e.target; setUserProfile(prev => ({ ...prev, [name]: value || '' })); };
  const handleAdminInputChange = (e) => { const { name, value } = e.target; setAdminFormData(prev => ({ ...prev, [name]: value || '' })); };

  const saveProfile = async () => {
    try {
      const response = await fetch(`http://127.0.0.1:8000/save-profile/${userEmail}`, {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(userProfile)
      });
      if (response.ok) { setIsProfileCreated(true); setIsEditing(false); setActiveTab('recommended'); }
    } catch (error) { alert("Error saving profile. Check backend!"); }
  };

  const fetchRecommendations = async () => {
    if (!isProfileCreated) { alert("Please create your profile first!"); setActiveTab('profile'); return; }
    setLoading(true);
    try {
      const response = await fetch("http://127.0.0.1:8000/recommend", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(userProfile)
      });
      if (response.ok) { const data = await response.json(); setSchemes(data.matches || []); }
    } catch (error) { console.error("AI fetch failed", error); }
    setLoading(false);
  };

  const handleAddScheme = async () => {
    setAdminStatus('saving');
    const payload = {
      name: adminFormData.name, description: adminFormData.description, amount: adminFormData.amount, link: adminFormData.link,
      benefits: adminFormData.benefits, deadline: adminFormData.deadline, required_documents: adminFormData.required_documents.split(',').map(doc => doc.trim()),
      eligibility: { max_income: parseInt(adminFormData.eligibility_income) || 9999999, target_community: adminFormData.eligibility_community, min_age: parseInt(adminFormData.min_age) || 0, max_age: parseInt(adminFormData.max_age) || 99, gender: adminFormData.gender, target_education: adminFormData.target_education }
    };
    try {
      const response = await fetch("http://127.0.0.1:8000/admin/add-scheme", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      if (response.ok) {
        setAdminStatus('success'); setAdminFormData({ name: '', description: '', amount: '', link: '', benefits: '', deadline: '', eligibility_income: '', eligibility_community: 'All', required_documents: '', min_age: '', max_age: '', gender: 'All', target_education: 'All' }); setTimeout(() => setAdminStatus(''), 3000);
      }
    } catch (error) { setAdminStatus('error'); }
  };

  const isAdmin = userEmail === "nirmalraja457@gmail.com"; 

  const menuItems = [
    { id: 'recommended', label: 'AI Recommended', icon: Sparkles },
    { id: 'all', label: 'All Schemes', icon: BookOpen },
    { id: 'filters', label: 'Advanced Filters', icon: Filter },
    { id: 'saved', label: 'Saved Schemes', icon: Bookmark },
    { id: 'profile', label: 'My Profile', icon: User },
    ...(isAdmin ? [{ id: 'admin', label: 'Admin Portal', icon: ShieldCheck }] : []) 
  ];

  const tnDistricts = ["Ariyalur", "Chengalpattu", "Chennai", "Coimbatore", "Cuddalore", "Dharmapuri", "Dindigul", "Erode", "Kallakurichi", "Kanchipuram", "Kanyakumari", "Karur", "Krishnagiri", "Madurai", "Mayiladuthurai", "Nagapattinam", "Namakkal", "Nilgiris", "Perambalur", "Pudukkottai", "Ramanathapuram", "Ranipet", "Salem", "Sivaganga", "Tenkasi", "Thanjavur", "Theni", "Thoothukudi", "Tiruchirappalli", "Tirunelveli", "Tirupathur", "Tiruppur", "Tiruvallur", "Tiruvannamalai", "Tiruvarur", "Vellore", "Viluppuram", "Virudhunagar"];


  // =========================================================================
  // LAYOUT 1: FULL SCREEN LANDING PAGE (ADDED SCROLLBAR FIX HERE)
  // =========================================================================
  if (activeTab === 'home') {
    return (
      <div className="h-screen overflow-y-auto bg-[#f4f7fb] font-sans flex flex-col">
        
        {/* TOP NAVBAR */}
        <nav className="bg-white px-8 py-5 flex justify-between items-center shadow-sm shrink-0">
          <h1 className="text-xl md:text-2xl font-extrabold text-[#0f172a] tracking-tight">
            TN Scholar<span className="text-[#00abe4]">AI</span>
          </h1>
          <div className="flex gap-6 font-bold text-xs md:text-sm text-[#0f172a]">
            <button onClick={() => window.scrollTo(0,0)} className="hover:text-[#00abe4] transition-colors">HOME</button>
            <button onClick={() => setActiveTab('recommended')} className="hover:text-[#00abe4] transition-colors">LOGIN</button>
            <button onClick={() => setActiveTab('profile')} className="hover:text-[#00abe4] transition-colors">REGISTER</button>
          </div>
        </nav>

        {/* HERO SECTION */}
        <div className="flex justify-center pt-12 md:pt-20 px-4 shrink-0">
          <div className="bg-white p-10 md:p-16 rounded-2xl shadow-sm max-w-4xl w-full text-center">
            <h2 className="text-3xl md:text-5xl font-extrabold text-[#0f172a] leading-tight mb-6">
              AI-Powered Scholarship &<br className="hidden md:block"/> Scheme Recommendation
            </h2>
            <p className="text-[#475569] text-base md:text-lg mb-10">
              Discover personalized scholarships and government schemes tailored to your<br className="hidden md:block"/> academic profile using Artificial Intelligence.
            </p>
            <div className="flex justify-center gap-4">
              <button onClick={() => setActiveTab('recommended')} className="bg-[#00abe4] text-white px-6 md:px-8 py-3 rounded text-xs md:text-sm font-bold uppercase tracking-wider hover:bg-blue-500 transition-colors">
                Get Started
              </button>
              <button onClick={() => setActiveTab('recommended')} className="border border-[#00abe4] text-[#00abe4] px-6 md:px-8 py-3 rounded text-xs md:text-sm font-bold uppercase tracking-wider hover:bg-[#e9f1fa] transition-colors">
                Login
              </button>
            </div>
          </div>
        </div>

        {/* WHY CHOOSE OUR SYSTEM */}
        <div className="mt-20 max-w-5xl mx-auto px-4 pb-24 w-full flex-1 shrink-0">
          <h3 className="text-2xl font-extrabold text-[#0f172a] text-center mb-10">Why Choose Our System?</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white p-8 rounded-2xl shadow-sm text-center flex flex-col items-center">
              <div className="w-16 h-16 bg-[#e9f1fa] rounded-full flex items-center justify-center text-[#00abe4] mb-6"><Target size={24} /></div>
              <h4 className="font-bold text-[#0f172a] mb-3 text-sm md:text-base">Personalized Matching</h4>
              <p className="text-[#475569] text-xs leading-relaxed">AI analyzes income, caste, education, and state to match the best schemes.</p>
            </div>
            <div className="bg-white p-8 rounded-2xl shadow-sm text-center flex flex-col items-center">
              <div className="w-16 h-16 bg-[#e9f1fa] rounded-full flex items-center justify-center text-[#00abe4] mb-6"><Zap size={24} /></div>
              <h4 className="font-bold text-[#0f172a] mb-3 text-sm md:text-base">Instant Results</h4>
              <p className="text-[#475569] text-xs leading-relaxed">Get recommendations in seconds with intelligent filtering logic.</p>
            </div>
            <div className="bg-white p-8 rounded-2xl shadow-sm text-center flex flex-col items-center">
              <div className="w-16 h-16 bg-[#e9f1fa] rounded-full flex items-center justify-center text-[#00abe4] mb-6"><CheckSquare size={24} /></div>
              <h4 className="font-bold text-[#0f172a] mb-3 text-sm md:text-base">Smart Eligibility</h4>
              <p className="text-[#475569] text-xs leading-relaxed">Advanced rule-based AI ensures accurate eligibility detection.</p>
            </div>
            <div className="bg-white p-8 rounded-2xl shadow-sm text-center flex flex-col items-center">
              <div className="w-16 h-16 bg-[#e9f1fa] rounded-full flex items-center justify-center text-[#00abe4] mb-6"><Globe size={24} /></div>
              <h4 className="font-bold text-[#0f172a] mb-3 text-sm md:text-base">Government Schemes</h4>
              <p className="text-[#475569] text-xs leading-relaxed">Includes central, state, and private scholarship programs.</p>
            </div>
          </div>
        </div>

        {/* --- EXACT AWS-STYLE FOOTER --- */}
        <footer className="bg-[#0f172a] text-white pt-16 pb-12 px-8 rounded-t-[40px] w-full shrink-0">
          <div className="max-w-7xl mx-auto">
            {/* Top actions */}
            <div className="flex flex-col md:flex-row justify-between items-center mb-12 border-b border-slate-700 pb-8 gap-6">
              <button onClick={() => setActiveTab('recommended')} className="bg-white text-[#0f172a] px-6 py-2.5 rounded-full font-bold text-sm hover:bg-gray-200 transition-colors">
                Login / Create Account
              </button>
              <button className="flex items-center gap-2 border border-slate-500 rounded-full px-4 py-2 text-sm hover:bg-slate-800 transition-colors">
                <Globe size={16} /> English <span className="text-xs ml-1">▼</span>
              </button>
            </div>

            {/* 4 Columns */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-20">
              <div>
                <h4 className="font-bold mb-6 text-base tracking-wide">Learn</h4>
                <ul className="space-y-4 text-slate-400 text-sm font-medium">
                  <li><a href="#" className="hover:text-white hover:underline transition-all">What is TN ScholarAI?</a></li>
                  <li><a href="#" className="hover:text-white hover:underline transition-all">What is AI Matching?</a></li>
                  <li><a href="#" className="hover:text-white hover:underline transition-all">Scholarship Concepts</a></li>
                </ul>
              </div>
              <div>
                <h4 className="font-bold mb-6 text-base tracking-wide">Resources</h4>
                <ul className="space-y-4 text-slate-400 text-sm font-medium">
                  <li><a href="#" className="hover:text-white hover:underline transition-all">Getting Started</a></li>
                  <li><a href="#" className="hover:text-white hover:underline transition-all">Trust Center</a></li>
                  <li><a href="#" className="hover:text-white hover:underline transition-all">Student FAQs</a></li>
                </ul>
              </div>
              <div>
                <h4 className="font-bold mb-6 text-base tracking-wide">Developers</h4>
                <ul className="space-y-4 text-slate-400 text-sm font-medium">
                  <li><a href="#" className="hover:text-white hover:underline transition-all">API Documentation</a></li>
                  <li><a href="#" className="hover:text-white hover:underline transition-all">SDKs & Tools</a></li>
                  <li><a href="#" className="hover:text-white hover:underline transition-all">Python on ScholarAI</a></li>
                </ul>
              </div>
              <div>
                <h4 className="font-bold mb-6 text-base tracking-wide">Help</h4>
                <ul className="space-y-4 text-slate-400 text-sm font-medium">
                  <li><a href="#" className="hover:text-white hover:underline transition-all">Contact Us</a></li>
                  <li><a href="#" className="hover:text-white hover:underline transition-all">File a Support Ticket</a></li>
                  <li><a href="#" className="hover:text-white hover:underline transition-all">Legal</a></li>
                </ul>
              </div>
            </div>

            {/* Bottom Legal & Copyright */}
            <div className="border-t border-slate-700 pt-8 flex flex-col gap-6">
              <p className="text-[11px] md:text-xs text-slate-400 font-medium">
                TN ScholarAI is an equal opportunity platform and does not discriminate on the basis of protected veteran status, disability or other legally protected status.
              </p>
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 text-xs text-slate-300">
                <div className="flex flex-wrap gap-4 md:gap-6 font-medium">
                  <a href="#" className="hover:text-white hover:underline transition-colors">Privacy</a>
                  <a href="#" className="hover:text-white hover:underline transition-colors">Site terms</a>
                  <a href="#" className="hover:text-white hover:underline transition-colors">Cookie Preferences</a>
                  <span>© 2026, TN ScholarAI, Inc. All rights reserved.</span>
                </div>
              </div>
            </div>
          </div>
        </footer>
      </div>
    );
  }

  // =========================================================================
  // LAYOUT 2: DASHBOARD WITH SIDEBAR
  // =========================================================================
  return (
    <div className="flex h-screen bg-[#f8fafc] font-sans">
      {/* SIDEBAR */}
      <aside className="w-64 bg-[#0f172a] text-white flex flex-col shadow-xl z-10">
        <div className="p-6 cursor-pointer" onClick={() => setActiveTab('home')}>
          <h1 className="text-2xl font-extrabold text-white tracking-tight hover:text-gray-300 transition-colors">
            TN Scholar<span className="text-[#00abe4]">AI</span>
          </h1>
        </div>
        <nav className="flex-1 px-4 space-y-2 mt-4">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            const activeClass = item.id === 'admin' && isActive ? 'bg-indigo-600 text-white font-bold shadow-md' : 'bg-[#00abe4] text-white font-bold shadow-md';
            return (
              <button key={item.id} onClick={() => setActiveTab(item.id)} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${isActive ? activeClass : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}>
                <Icon size={20} /> {item.label}
              </button>
            );
          })}
        </nav>
        <div className="p-4 border-t border-slate-700">
          <Link to="/" onClick={() => localStorage.removeItem("userEmail")} className="flex items-center gap-3 px-4 py-3 text-slate-400 hover:text-white transition-colors">
            <LogOut size={20} /> Logout
          </Link>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-1 overflow-y-auto p-8">
        
        {/* RECOMMENDED TAB */}
        {activeTab === 'recommended' && (
          <div className="max-w-6xl mx-auto">
            <header className="flex justify-between items-center mb-8 bg-white p-6 rounded-2xl shadow-sm border border-[#e2e8f0]">
              <div>
                <h2 className="text-2xl font-bold text-[#0f172a]">AI Recommended Matches</h2>
                <p className="text-[#475569] mt-1">Personalized for {userProfile.name || 'you'}</p>
              </div>
              <button onClick={fetchRecommendations} className="flex items-center gap-2 bg-[#00abe4] text-white px-6 py-3 rounded-xl font-bold hover:bg-blue-500 shadow-md">
                {loading ? <Loader2 className="animate-spin" size={20} /> : <Sparkles size={20} />}
                Run AI Match
              </button>
            </header>
            
            {!isProfileCreated ? (
               <div className="text-center p-12 bg-white rounded-2xl border border-dashed border-slate-300">
                 <h3 className="text-xl font-bold text-[#0f172a] mb-2">Profile Required</h3>
                 <button onClick={() => setActiveTab('profile')} className="mt-4 bg-[#0f172a] text-white px-6 py-3 rounded-xl font-bold">Create Profile Now</button>
               </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <AnimatePresence>
                  {schemes.map((scheme, i) => (
                    <ScholarshipCard key={i} scheme={scheme} isSaved={savedSchemeNames.includes(scheme.name)} onSaveToggle={toggleSaveScheme} />
                  ))}
                </AnimatePresence>
              </div>
            )}
          </div>
        )}

        {/* PROFILE TAB */}
        {activeTab === 'profile' && (
          <div className="max-w-3xl mx-auto bg-white p-10 rounded-2xl shadow-sm border border-[#e2e8f0]">
            {!isProfileCreated && !isEditing && (
              <div className="text-center py-12">
                <div className="w-24 h-24 bg-[#e9f1fa] rounded-full flex items-center justify-center mx-auto mb-6"><User size={40} className="text-[#00abe4]" /></div>
                <h2 className="text-2xl font-bold text-[#0f172a] mb-2">No Profile Found</h2>
                <p className="text-[#475569] mb-8 max-w-md mx-auto">Create your student profile so our AI can accurately match you with eligible government schemes and scholarships.</p>
                <button onClick={() => setIsEditing(true)} className="flex items-center justify-center gap-2 mx-auto bg-[#00abe4] text-white px-8 py-4 rounded-xl font-bold hover:bg-blue-500 transition-colors shadow-md shadow-blue-500/20">
                  <PlusCircle size={20} /> Create My Profile
                </button>
              </div>
            )}

            {isEditing && (
              <div className="transition-all duration-300">
                <h2 className="text-2xl font-bold text-[#0f172a] mb-1">{isProfileCreated ? 'Edit Profile' : 'Setup Your Profile'}</h2>
                <p className="text-[#475569] mb-8 text-sm font-medium">Please fill in your details accurately for the best matches.</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                  <div className="flex flex-col"><label className="text-sm font-bold text-[#0f172a] mb-2">Full Name</label><input name="name" value={userProfile?.name || ''} onChange={handleInputChange} type="text" className="w-full p-3 border border-[#e2e8f0] rounded-lg bg-white focus:outline-none focus:border-[#00abe4] focus:ring-1 focus:ring-[#00abe4]" placeholder="Nirmal Raja" /></div>
                  <div className="flex flex-col"><label className="text-sm font-bold text-[#0f172a] mb-2">Age</label><input name="age" value={userProfile?.age || ''} onChange={handleInputChange} type="number" className="w-full p-3 border border-[#e2e8f0] rounded-lg bg-white focus:outline-none focus:border-[#00abe4] focus:ring-1 focus:ring-[#00abe4]" placeholder="19" /></div>
                  <div className="flex flex-col"><label className="text-sm font-bold text-[#0f172a] mb-2">Annual Family Income (₹)</label><input name="income" value={userProfile?.income || ''} onChange={handleInputChange} type="number" className="w-full p-3 border border-[#e2e8f0] rounded-lg bg-white focus:outline-none focus:border-[#00abe4] focus:ring-1 focus:ring-[#00abe4]" placeholder="500000" /></div>
                  <div className="flex flex-col"><label className="text-sm font-bold text-[#0f172a] mb-2">Gender</label><select name="gender" value={userProfile?.gender || ''} onChange={handleInputChange} className="w-full p-3 border border-[#e2e8f0] rounded-lg bg-white focus:outline-none focus:border-[#00abe4] focus:ring-1 focus:ring-[#00abe4]"><option value="">Select Gender</option><option value="Male">Male</option><option value="Female">Female</option><option value="Other">Other</option></select></div>
                  <div className="flex flex-col"><label className="text-sm font-bold text-[#0f172a] mb-2">Community</label><select name="community" value={userProfile?.community || ''} onChange={handleInputChange} className="w-full p-3 border border-[#e2e8f0] rounded-lg bg-white focus:outline-none focus:border-[#00abe4] focus:ring-1 focus:ring-[#00abe4]"><option value="">Select Category</option><option value="SC/ST">SC / ST</option><option value="OBC (BC/MBC)">OBC (BC/MBC)</option><option value="General">General</option></select></div>
                  <div className="flex flex-col"><label className="text-sm font-bold text-[#0f172a] mb-2">Education Level</label><select name="educationLevel" value={userProfile?.educationLevel || ''} onChange={handleInputChange} className="w-full p-3 border border-[#e2e8f0] rounded-lg bg-white focus:outline-none focus:border-[#00abe4] focus:ring-1 focus:ring-[#00abe4]"><option value="">Select Level</option><option value="School (10th/12th)">School (10th/12th)</option><option value="Diploma">Diploma</option><option value="Undergraduate (UG)">Undergraduate (UG)</option><option value="Postgraduate (PG)">Postgraduate (PG)</option></select></div>
                  <div className="flex flex-col md:col-span-2"><label className="text-sm font-bold text-[#0f172a] mb-2">District (Tamil Nadu)</label><select name="district" value={userProfile?.district || ''} onChange={handleInputChange} className="w-full p-3 border border-[#e2e8f0] rounded-lg bg-white focus:outline-none focus:border-[#00abe4] focus:ring-1 focus:ring-[#00abe4]"><option value="">Select District</option>{tnDistricts.map(dist => <option key={dist} value={dist}>{dist}</option>)}</select></div>
                </div>
                <div className="flex gap-4 mt-10">
                  <button onClick={saveProfile} className="flex-1 bg-[#0f172a] text-white py-3.5 rounded-xl font-bold hover:bg-[#00abe4] transition-colors uppercase tracking-wide text-sm">Save Profile</button>
                  <button onClick={() => setIsEditing(false)} className="px-8 py-3.5 border border-[#e2e8f0] rounded-xl font-bold text-[#475569] hover:bg-slate-50 transition-colors text-sm">Cancel</button>
                </div>
              </div>
            )}

            {isProfileCreated && !isEditing && (
              <div className="transition-all duration-300">
                <div className="flex justify-between items-start mb-6 border-b border-[#e2e8f0] pb-6">
                  <div><h2 className="text-2xl font-bold text-[#0f172a]">{userProfile?.name || 'User'}</h2><p className="text-[#00abe4] font-medium">{userProfile?.district || 'Tamil Nadu'}</p></div>
                  <button onClick={() => setIsEditing(true)} className="flex items-center gap-2 px-5 py-2 bg-[#e9f1fa] text-[#00abe4] rounded-lg font-bold hover:bg-[#00abe4] hover:text-white transition-colors"><Edit2 size={16} /> Edit</button>
                </div>
                <div className="grid grid-cols-2 gap-y-8 mt-4">
                  <div><p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Age</p><p className="font-bold text-[#0f172a] text-lg">{userProfile?.age || '-'}</p></div>
                  <div><p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Gender</p><p className="font-bold text-[#0f172a] text-lg">{userProfile?.gender || '-'}</p></div>
                  <div><p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Community</p><p className="font-bold text-[#0f172a] text-lg">{userProfile?.community || '-'}</p></div>
                  <div><p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Education</p><p className="font-bold text-[#0f172a] text-lg">{userProfile?.educationLevel || '-'}</p></div>
                  <div className="col-span-2"><p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Annual Income</p><p className="font-extrabold text-green-600 text-xl">₹{userProfile?.income || '0'}</p></div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* NEW ADMIN PORTAL TAB */}
        {activeTab === 'admin' && (
          <div className="max-w-4xl mx-auto">
            {/* EXCEL BATCH UPLOAD SECTION */}
            <div className="bg-white p-10 rounded-2xl shadow-sm border border-[#e2e8f0] mb-8 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-[#e9f1fa] to-transparent rounded-bl-full -z-10 opacity-60"></div>
              <h2 className="text-2xl font-bold text-[#0f172a] mb-2 flex items-center gap-3"><div className="p-2 bg-[#e9f1fa] text-[#00abe4] rounded-xl"><BookOpen size={24} /></div>Upload Excel Dataset</h2>
              <p className="text-[#475569] mb-8 text-sm font-medium ml-14">Bulk import your scholarship schemes. Ensure columns match: <span className="font-mono bg-slate-100 px-2 py-1 rounded text-xs text-indigo-600">Name, Description, Amount, Link, Benefits, Deadline, Max_Income, Target_Community, Documents</span>.</p>
              <div className="flex flex-col sm:flex-row items-center justify-between p-8 border-2 border-dashed border-[#cbd5e1] rounded-2xl bg-[#f8fafc] hover:bg-[#f1f5f9] transition-colors ml-14 group">
                <div className="flex items-center gap-4 mb-4 sm:mb-0">
                  <div className="p-4 bg-white rounded-full shadow-sm text-[#00abe4] group-hover:scale-110 transition-transform"><Sparkles size={28} /></div>
                  <div><h3 className="font-bold text-[#0f172a]">Select your .xlsx file</h3><span className="text-sm font-medium text-slate-500 flex items-center gap-2 mt-1">{adminStatus === 'saving' && <Loader2 className="animate-spin text-[#00abe4]" size={14} />}{adminStatus === 'saving' ? 'Processing dataset...' : adminStatus === 'success' ? 'Uploaded successfully!' : 'File limit: 10MB'}</span></div>
                </div>
                <input type="file" accept=".xlsx, .xls" id="file-upload" className="hidden" onChange={async (e) => { const file = e.target.files[0]; if (!file) return; setAdminStatus('saving'); const formData = new FormData(); formData.append("file", file); try { const response = await fetch("http://127.0.0.1:8000/admin/upload-dataset", { method: "POST", body: formData }); if(response.ok) { const data = await response.json(); alert(data.message); setAdminStatus('success'); setTimeout(() => setAdminStatus(''), 4000); } else { alert("Upload failed. Check your Python terminal for errors."); setAdminStatus('error'); } } catch (error) { console.error("Upload error:", error); setAdminStatus('error'); } }} />
                <label htmlFor="file-upload" className="cursor-pointer flex items-center gap-2 bg-[#00abe4] text-white px-8 py-4 rounded-xl font-bold hover:bg-blue-500 shadow-md hover:shadow-blue-500/20 transition-all active:scale-95"><PlusCircle size={20} />{adminStatus === 'saving' ? 'Uploading...' : 'Browse Files'}</label>
              </div>
            </div>

            {/* MANUAL SCHEME ENTRY FORM */}
            <div className="bg-white p-10 rounded-2xl shadow-sm border border-[#e2e8f0]">
              <h2 className="text-2xl font-bold text-[#0f172a] mb-2 flex items-center gap-2"><PlusCircle className="text-[#00abe4]" /> Add New Scheme Manually</h2>
              <p className="text-[#475569] mb-8 text-sm font-medium border-b border-slate-100 pb-6">Fill in the details below to add a single new scheme to the AI engine's database.</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                <div className="flex flex-col md:col-span-2"><label className="text-sm font-bold text-[#0f172a] mb-2">Scheme Name</label><input name="name" value={adminFormData.name} onChange={handleAdminInputChange} type="text" className="w-full p-3 border border-[#e2e8f0] rounded-lg bg-white focus:outline-none focus:border-[#00abe4] focus:ring-1 focus:ring-[#00abe4]" placeholder="e.g., Post Matric Scholarship for Minorities" /></div>
                <div className="flex flex-col md:col-span-2"><label className="text-sm font-bold text-[#0f172a] mb-2">Short Description</label><textarea name="description" value={adminFormData.description} onChange={handleAdminInputChange} rows="2" className="w-full p-3 border border-[#e2e8f0] rounded-lg bg-white focus:outline-none focus:border-[#00abe4] focus:ring-1 focus:ring-[#00abe4]" placeholder="Briefly describe who this is for..."></textarea></div>
                <div className="flex flex-col"><label className="text-sm font-bold text-[#0f172a] mb-2">Amount (₹)</label><input name="amount" value={adminFormData.amount} onChange={handleAdminInputChange} type="text" className="w-full p-3 border border-[#e2e8f0] rounded-lg bg-white focus:outline-none focus:border-[#00abe4] focus:ring-1 focus:ring-[#00abe4]" placeholder="e.g., ₹10,000 / year" /></div>
                <div className="flex flex-col"><label className="text-sm font-bold text-[#0f172a] mb-2">Other Benefits</label><input name="benefits" value={adminFormData.benefits} onChange={handleAdminInputChange} type="text" className="w-full p-3 border border-[#e2e8f0] rounded-lg bg-white focus:outline-none focus:border-[#00abe4] focus:ring-1 focus:ring-[#00abe4]" placeholder="e.g., Laptop, Free Hostel" /></div>
                <div className="flex flex-col"><label className="text-sm font-bold text-[#0f172a] mb-2">Max Income Eligibility (₹)</label><input name="eligibility_income" value={adminFormData.eligibility_income} onChange={handleAdminInputChange} type="number" className="w-full p-3 border border-[#e2e8f0] rounded-lg bg-white focus:outline-none focus:border-[#00abe4] focus:ring-1 focus:ring-[#00abe4]" placeholder="e.g., 250000" /></div>
                <div className="flex flex-col"><label className="text-sm font-bold text-[#0f172a] mb-2">Target Community</label><select name="eligibility_community" value={adminFormData.eligibility_community} onChange={handleAdminInputChange} className="w-full p-3 border border-[#e2e8f0] rounded-lg bg-white focus:outline-none focus:border-[#00abe4] focus:ring-1 focus:ring-[#00abe4]"><option value="All">All Categories</option><option value="SC/ST">SC / ST Only</option><option value="OBC (BC/MBC)">OBC (BC/MBC) Only</option><option value="Minority">Minorities Only</option></select></div>
                <div className="flex flex-col"><label className="text-sm font-bold text-[#0f172a] mb-2">Application Deadline</label><input name="deadline" value={adminFormData.deadline} onChange={handleAdminInputChange} type="date" className="w-full p-3 border border-[#e2e8f0] rounded-lg bg-white focus:outline-none focus:border-[#00abe4] focus:ring-1 focus:ring-[#00abe4]" /></div>
                <div className="flex flex-col"><label className="text-sm font-bold text-[#0f172a] mb-2">Min Age</label><input name="min_age" value={adminFormData.min_age} onChange={handleAdminInputChange} type="number" className="w-full p-3 border border-[#e2e8f0] rounded-lg bg-white focus:outline-none focus:border-[#00abe4] focus:ring-1 focus:ring-[#00abe4]" placeholder="e.g., 17" /></div>
                <div className="flex flex-col"><label className="text-sm font-bold text-[#0f172a] mb-2">Max Age</label><input name="max_age" value={adminFormData.max_age} onChange={handleAdminInputChange} type="number" className="w-full p-3 border border-[#e2e8f0] rounded-lg bg-white focus:outline-none focus:border-[#00abe4] focus:ring-1 focus:ring-[#00abe4]" placeholder="e.g., 25" /></div>
                <div className="flex flex-col"><label className="text-sm font-bold text-[#0f172a] mb-2">Target Gender</label><select name="gender" value={adminFormData.gender} onChange={handleAdminInputChange} className="w-full p-3 border border-[#e2e8f0] rounded-lg bg-white focus:outline-none focus:border-[#00abe4] focus:ring-1 focus:ring-[#00abe4]"><option value="All">All Genders</option><option value="Male">Male Only</option><option value="Female">Female Only</option></select></div>
                <div className="flex flex-col"><label className="text-sm font-bold text-[#0f172a] mb-2">Official Application Link</label><input name="link" value={adminFormData.link} onChange={handleAdminInputChange} type="url" className="w-full p-3 border border-[#e2e8f0] rounded-lg bg-white focus:outline-none focus:border-[#00abe4] focus:ring-1 focus:ring-[#00abe4]" placeholder="https://scholarships.gov.in/" /></div>
                <div className="flex flex-col md:col-span-2"><label className="text-sm font-bold text-[#0f172a] mb-2">Required Documents <span className="text-slate-400 font-normal">(Comma separated)</span></label><input name="required_documents" value={adminFormData.required_documents} onChange={handleAdminInputChange} type="text" className="w-full p-3 border border-[#e2e8f0] rounded-lg bg-white focus:outline-none focus:border-[#00abe4] focus:ring-1 focus:ring-[#00abe4]" placeholder="e.g., Aadhar Card, Income Certificate, 12th Marksheet" /></div>
              </div>
              <div className="mt-10 flex items-center gap-4">
                <button onClick={handleAddScheme} disabled={adminStatus === 'saving'} className="flex items-center gap-2 bg-[#0f172a] text-white px-8 py-4 rounded-xl font-bold hover:bg-[#00abe4] transition-colors uppercase tracking-wide text-sm disabled:opacity-50 shadow-md"><Save size={18} />{adminStatus === 'saving' ? 'Saving to Database...' : 'Save Scheme to Database'}</button>
                {adminStatus === 'success' && <span className="text-green-600 font-bold bg-green-50 px-4 py-2 rounded-lg">Successfully saved!</span>}
                {adminStatus === 'error' && <span className="text-red-500 font-bold bg-red-50 px-4 py-2 rounded-lg">Error saving. Check backend.</span>}
              </div>
            </div>

            {/* DANGER ZONE: DELETE SCHEME */}
            <div className="bg-red-50 p-10 rounded-2xl shadow-sm border border-red-100 mt-8">
              <h2 className="text-2xl font-bold text-red-600 mb-2 flex items-center gap-2">Danger Zone: Delete Scheme</h2>
              <p className="text-red-400 mb-6 text-sm font-medium border-b border-red-200 pb-6">Type the exact name of the scholarship to permanently remove it from the database. This action cannot be undone.</p>
              <div className="flex flex-col md:flex-row gap-4 items-end">
                <div className="flex flex-col flex-1"><label className="text-sm font-bold text-red-700 mb-2">Exact Scheme Name</label><input type="text" value={deleteName} onChange={(e) => setDeleteName(e.target.value)} className="w-full p-3 border border-red-200 rounded-lg bg-white focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500" placeholder="e.g., Enter Your Delete Scholarship and scheme" /></div>
                <button onClick={handleDeleteScheme} disabled={deleteStatus === 'deleting'} className="bg-red-600 text-white px-8 py-3.5 rounded-xl font-bold hover:bg-red-700 transition-colors shadow-md disabled:opacity-50 h-[50px]">{deleteStatus === 'deleting' ? 'Deleting...' : 'Delete Permanently'}</button>
              </div>
              {deleteStatus === 'success' && <p className="text-green-600 font-bold mt-4">Successfully deleted!</p>}
              {deleteStatus === 'error' && <p className="text-red-600 font-bold mt-4">Error: Scheme not found or backend issue.</p>}
            </div>
          </div>
        )}

        {/* SAVED SCHEMES TAB */}
        {activeTab === 'saved' && (
          <div className="max-w-6xl mx-auto">
            <header className="flex justify-between items-center mb-8 bg-white p-6 rounded-2xl shadow-sm border border-[#e2e8f0]">
              <div>
                <h2 className="text-2xl font-bold text-[#0f172a] flex items-center gap-2"><Bookmark className="fill-[#00abe4] text-[#00abe4]" size={24} /> My Saved Schemes</h2>
                <p className="text-[#475569] mt-1">Easily access the scholarships you want to apply for later.</p>
              </div>
            </header>
            {loadingSaved ? (
              <div className="flex justify-center items-center py-20"><Loader2 className="animate-spin text-[#00abe4]" size={40} /></div>
            ) : savedSchemesData.length === 0 ? (
              <div className="text-center p-12 bg-white rounded-2xl border border-dashed border-slate-300">
                <div className="w-24 h-24 bg-[#e9f1fa] rounded-full flex items-center justify-center mx-auto mb-6"><Bookmark size={40} className="text-[#00abe4]" /></div>
                <h3 className="text-xl font-bold text-[#0f172a] mb-2">No Saved Schemes Yet</h3>
                <p className="text-[#475569] max-w-md mx-auto">Click the bookmark icon on any scholarship card to save it here for quick access later.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <AnimatePresence>
                  {savedSchemesData.map((scheme, i) => (
                    <ScholarshipCard key={i} scheme={scheme} isSaved={true} onSaveToggle={toggleSaveScheme} />
                  ))}
                </AnimatePresence>
              </div>
            )}
          </div>
        )}

        {/* PLACEHOLDERS */}
        {(activeTab === 'all' || activeTab === 'filters') && (
          <div className="flex flex-col items-center justify-center h-full text-center pt-20">
            <div className="w-24 h-24 bg-[#e9f1fa] rounded-full flex items-center justify-center mb-6"><BookOpen size={40} className="text-[#00abe4]" /></div>
            <h2 className="text-2xl font-bold text-[#0f172a] mb-2">Under Construction</h2>
            <p className="text-[#475569] max-w-md">The <b>{activeTab}</b> tab is ready for you to build next.</p>
          </div>
        )}

      </main>
    </div>
  );
}