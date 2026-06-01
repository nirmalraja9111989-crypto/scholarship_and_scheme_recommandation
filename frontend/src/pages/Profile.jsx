import React from 'react';
import { Link } from 'react-router-dom';

export default function Profile() {
  return (
    <div className="min-h-screen bg-[#e9f1fa] flex justify-center items-center p-4">
      <div className="bg-white p-8 rounded-xl shadow-lg max-w-2xl w-full border border-blue-100">
        <h2 className="text-3xl font-bold text-[#0f172a] mb-2">Build Your AI Profile</h2>
        <p className="text-[#475569] mb-8">Enter your details so our AI engine can find your perfect matches.</p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
             <label className="block text-sm font-bold text-[#0f172a] mb-1">Community Category</label>
             <select className="w-full p-3 border border-[#e2e8f0] rounded bg-white focus:outline-none focus:border-[#00abe4]">
               <option>BC</option><option>MBC</option><option>SC/ST</option><option>General</option>
             </select>
          </div>
          <div>
             <label className="block text-sm font-bold text-[#0f172a] mb-1">Annual Family Income (₹)</label>
             <input type="number" className="w-full p-3 border border-[#e2e8f0] rounded focus:outline-none focus:border-[#00abe4]" placeholder="e.g. 150000" />
          </div>
          <div>
             <label className="block text-sm font-bold text-[#0f172a] mb-1">Last Exam Marks (%)</label>
             <input type="number" className="w-full p-3 border border-[#e2e8f0] rounded focus:outline-none focus:border-[#00abe4]" placeholder="e.g. 85.5" />
          </div>
           <div>
             <label className="block text-sm font-bold text-[#0f172a] mb-1">Gender</label>
             <select className="w-full p-3 border border-[#e2e8f0] rounded bg-white focus:outline-none focus:border-[#00abe4]">
               <option>Female</option><option>Male</option><option>Other</option>
             </select>
          </div>
        </div>
        
        <Link to="/dashboard" className="block w-full text-center bg-[#0f172a] text-white py-4 rounded font-bold hover:bg-[#00abe4] transition-colors mt-8">
          Save Profile & Find Matches
        </Link>
      </div>
    </div>
  );
}