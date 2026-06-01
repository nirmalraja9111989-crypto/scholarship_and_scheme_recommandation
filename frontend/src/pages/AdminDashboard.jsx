import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck, PlusCircle, Save } from 'lucide-react';

export default function AdminDashboard() {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    amount: '',
    link: '',
    benefits: '',
    deadline: '',
    eligibility_income: '',
    eligibility_community: 'All',
    required_documents: '' // Admin will type comma-separated values
  });

  const [status, setStatus] = useState('');

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleAddScheme = async () => {
    setStatus('saving');

    // Clean up the data before sending to backend
    const payload = {
      name: formData.name,
      description: formData.description,
      amount: formData.amount,
      link: formData.link,
      benefits: formData.benefits,
      deadline: formData.deadline,
      // Convert document string into an Array
      required_documents: formData.required_documents.split(',').map(doc => doc.trim()),
      // Structure the eligibility into a JSON object
      eligibility: {
        max_income: parseInt(formData.eligibility_income) || 9999999,
        target_community: formData.eligibility_community
      }
    };

    try {
      const response = await fetch("http://127.0.0.1:8000/admin/add-scheme", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        setStatus('success');
        // Clear the form after successful save
        setFormData({
          name: '', description: '', amount: '', link: '', benefits: '', 
          deadline: '', eligibility_income: '', eligibility_community: 'All', required_documents: ''
        });
        setTimeout(() => setStatus(''), 3000);
      }
    } catch (error) {
      console.error("Error saving scheme:", error);
      setStatus('error');
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] font-sans p-8">
      <div className="max-w-4xl mx-auto">
        
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <div className="p-4 bg-[#0f172a] rounded-xl text-white">
            <ShieldCheck size={32} />
          </div>
          <div>
            <h1 className="text-3xl font-extrabold text-[#0f172a]">Admin Portal</h1>
            <p className="text-[#475569] font-medium">Add and manage government schemes securely.</p>
          </div>
        </div>

        {/* Form Container */}
        <div className="bg-white p-10 rounded-2xl shadow-sm border border-[#e2e8f0]">
          <h2 className="text-2xl font-bold text-[#0f172a] mb-2 flex items-center gap-2">
            <PlusCircle className="text-[#00abe4]" /> Add New Scheme
          </h2>
          <p className="text-[#475569] mb-8 text-sm font-medium border-b border-slate-100 pb-6">
            Fill in the details below to add a new scheme to the AI engine's database.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
            
            {/* SCHEME NAME */}
            <div className="flex flex-col md:col-span-2">
              <label className="text-sm font-bold text-[#0f172a] mb-2">Scheme Name</label>
              <input name="name" value={formData.name} onChange={handleInputChange} type="text" className="w-full p-3 border border-[#e2e8f0] rounded-lg bg-white focus:outline-none focus:border-[#00abe4] focus:ring-1 focus:ring-[#00abe4]" placeholder="e.g., Post Matric Scholarship for Minorities" />
            </div>

            {/* DESCRIPTION */}
            <div className="flex flex-col md:col-span-2">
              <label className="text-sm font-bold text-[#0f172a] mb-2">Short Description</label>
              <textarea name="description" value={formData.description} onChange={handleInputChange} rows="2" className="w-full p-3 border border-[#e2e8f0] rounded-lg bg-white focus:outline-none focus:border-[#00abe4] focus:ring-1 focus:ring-[#00abe4]" placeholder="Briefly describe who this is for..."></textarea>
            </div>

            {/* BENEFITS / AMOUNT */}
            <div className="flex flex-col">
              <label className="text-sm font-bold text-[#0f172a] mb-2">Amount (₹)</label>
              <input name="amount" value={formData.amount} onChange={handleInputChange} type="text" className="w-full p-3 border border-[#e2e8f0] rounded-lg bg-white focus:outline-none focus:border-[#00abe4] focus:ring-1 focus:ring-[#00abe4]" placeholder="e.g., ₹10,000 / year" />
            </div>

            <div className="flex flex-col">
              <label className="text-sm font-bold text-[#0f172a] mb-2">Other Benefits</label>
              <input name="benefits" value={formData.benefits} onChange={handleInputChange} type="text" className="w-full p-3 border border-[#e2e8f0] rounded-lg bg-white focus:outline-none focus:border-[#00abe4] focus:ring-1 focus:ring-[#00abe4]" placeholder="e.g., Laptop, Free Hostel" />
            </div>

            {/* ELIGIBILITY CRITERIA */}
            <div className="flex flex-col">
              <label className="text-sm font-bold text-[#0f172a] mb-2">Max Income Eligibility (₹)</label>
              <input name="eligibility_income" value={formData.eligibility_income} onChange={handleInputChange} type="number" className="w-full p-3 border border-[#e2e8f0] rounded-lg bg-white focus:outline-none focus:border-[#00abe4] focus:ring-1 focus:ring-[#00abe4]" placeholder="e.g., 250000" />
            </div>

            <div className="flex flex-col">
              <label className="text-sm font-bold text-[#0f172a] mb-2">Target Community</label>
              <select name="eligibility_community" value={formData.eligibility_community} onChange={handleInputChange} className="w-full p-3 border border-[#e2e8f0] rounded-lg bg-white focus:outline-none focus:border-[#00abe4] focus:ring-1 focus:ring-[#00abe4]">
                <option value="All">All Categories</option>
                <option value="SC/ST">SC / ST Only</option>
                <option value="OBC (BC/MBC)">OBC (BC/MBC) Only</option>
                <option value="Minority">Minorities Only</option>
              </select>
            </div>

            {/* DEADLINE & LINK */}
            <div className="flex flex-col">
              <label className="text-sm font-bold text-[#0f172a] mb-2">Application Deadline</label>
              <input name="deadline" value={formData.deadline} onChange={handleInputChange} type="date" className="w-full p-3 border border-[#e2e8f0] rounded-lg bg-white focus:outline-none focus:border-[#00abe4] focus:ring-1 focus:ring-[#00abe4]" />
            </div>

            <div className="flex flex-col">
              <label className="text-sm font-bold text-[#0f172a] mb-2">Official Application Link</label>
              <input name="link" value={formData.link} onChange={handleInputChange} type="url" className="w-full p-3 border border-[#e2e8f0] rounded-lg bg-white focus:outline-none focus:border-[#00abe4] focus:ring-1 focus:ring-[#00abe4]" placeholder="https://scholarships.gov.in/" />
            </div>

            {/* REQUIRED DOCUMENTS */}
            <div className="flex flex-col md:col-span-2">
              <label className="text-sm font-bold text-[#0f172a] mb-2">Required Documents <span className="text-slate-400 font-normal">(Comma separated)</span></label>
              <input name="required_documents" value={formData.required_documents} onChange={handleInputChange} type="text" className="w-full p-3 border border-[#e2e8f0] rounded-lg bg-white focus:outline-none focus:border-[#00abe4] focus:ring-1 focus:ring-[#00abe4]" placeholder="e.g., Aadhar Card, Income Certificate, 12th Marksheet" />
            </div>

          </div>

          {/* SUBMIT BUTTON */}
          <div className="mt-10 flex items-center gap-4">
            <button 
              onClick={handleAddScheme}
              disabled={status === 'saving'}
              className="flex items-center gap-2 bg-[#0f172a] text-white px-8 py-4 rounded-xl font-bold hover:bg-[#00abe4] transition-colors uppercase tracking-wide text-sm disabled:opacity-50"
            >
              <Save size={18} />
              {status === 'saving' ? 'Saving to Database...' : 'Save Scheme to Database'}
            </button>
            
            {status === 'success' && <span className="text-green-600 font-bold">Successfully saved!</span>}
            {status === 'error' && <span className="text-red-500 font-bold">Error saving. Check console.</span>}
          </div>

        </div>
      </div>
    </div>
  );
}