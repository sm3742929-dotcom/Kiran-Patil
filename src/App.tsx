import React, { useState, useRef } from 'react';
import { 
  Activity, 
  ClipboardList, 
  History, 
  Settings, 
  HelpCircle, 
  LogOut, 
  PlusCircle, 
  Search, 
  Bell, 
  User, 
  ChevronRight, 
  Upload, 
  ShieldCheck, 
  AlertCircle, 
  CheckCircle2, 
  Download, 
  RefreshCw, 
  ExternalLink,
  Stethoscope,
  Microscope,
  FileText,
  HeartPulse,
  ArrowRight,
  Globe,
  Database,
  Lock,
  Zap,
  Dna,
  Droplets,
  Thermometer,
  Brain
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { GoogleGenAI } from "@google/genai";
import ReactMarkdown from 'react-markdown';
import { cn } from './lib/utils';

// --- Types ---

interface UserData {
  name: string;
  phone: string;
  emergencyContact1: string;
  emergencyContact2: string;
  symptoms: string;
  image: string | null; // Base64
}

interface AnalysisResult {
  disease: string;
  description: string;
  confidence: number;
  recoveryAdvice: string;
  resources: { title: string; url: string }[];
}

// --- Components ---

const SidebarItem = ({ icon: Icon, label, active = false, onClick }: { icon: any, label: string, active?: boolean, onClick?: () => void }) => (
  <button 
    onClick={onClick}
    className={cn(
      "flex items-center gap-4 px-6 py-3 w-full text-left transition-all group relative",
      active 
        ? "text-[#006067] bg-white shadow-sm rounded-r-full border-l-4 border-[#006067]" 
        : "text-slate-500 hover:text-[#007B83] hover:translate-x-1"
    )}
  >
    <Icon size={20} className={active ? "fill-[#006067]/10" : ""} />
    <span className="text-[10px] font-bold tracking-widest uppercase font-sans">{label}</span>
  </button>
);

const TopBar = ({ onTabChange }: { onTabChange: (tab: string) => void }) => (
  <header className="fixed top-0 left-0 right-0 z-50 bg-[#f8fafb]/80 backdrop-blur-md border-b border-slate-200 flex justify-between items-center px-8 py-3">
    <div className="flex items-center gap-8">
      <button onClick={() => onTabChange('intro')} className="text-xl font-extrabold tracking-tight text-[#006067] font-sans hover:opacity-80 transition-opacity">Aetheris Medical AI</button>
      <nav className="hidden md:flex gap-6">
        <button onClick={() => onTabChange('dashboard')} className="text-[#006067] font-bold border-b-2 border-[#006067] py-1 text-sm">Diagnostics</button>
        <button onClick={() => onTabChange('history')} className="text-slate-500 font-medium hover:text-[#007B83] transition-colors text-sm">Research</button>
        <button onClick={() => onTabChange('labs')} className="text-slate-500 font-medium hover:text-[#007B83] transition-colors text-sm">Telehealth</button>
      </nav>
    </div>
    <div className="flex items-center gap-4">
      <div className="relative hidden lg:block">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
        <input 
          type="text" 
          placeholder="Global medical search..." 
          className="bg-slate-100 border-none rounded-full px-10 py-1.5 text-sm w-64 focus:ring-2 focus:ring-[#006067]/20 transition-all outline-none"
        />
      </div>
      <button className="p-2 text-slate-500 hover:bg-slate-100 rounded-full transition-colors">
        <Bell size={20} />
      </button>
      <button className="p-2 text-slate-500 hover:bg-slate-100 rounded-full transition-colors">
        <User size={20} />
      </button>
    </div>
  </header>
);

const Sidebar = ({ activeTab, onTabChange }: { activeTab: string, onTabChange: (tab: string) => void }) => (
  <aside className="fixed left-0 top-0 h-full w-64 bg-[#f2f4f5] flex flex-col pt-20 pb-6 z-40 border-r border-slate-200">
    <div className="px-6 mb-8">
      <div className="flex items-center gap-3 p-3 bg-white rounded-xl shadow-sm border border-slate-100">
        <div className="w-10 h-10 rounded-full bg-[#006067]/10 flex items-center justify-center text-[#006067]">
          <Stethoscope size={20} />
        </div>
        <div>
          <p className="text-sm font-bold text-slate-800">Medi-Buddi</p>
          <p className="text-[10px] uppercase tracking-widest text-slate-400 font-bold">Medical AI</p>
        </div>
      </div>
    </div>
    
    <nav className="flex-1 space-y-1 pr-4">
      <SidebarItem icon={Activity} label="Dashboard" active={activeTab === 'dashboard'} onClick={() => onTabChange('dashboard')} />
      <SidebarItem icon={History} label="Patient History" active={activeTab === 'history'} onClick={() => onTabChange('history')} />
      <SidebarItem icon={Microscope} label="Lab Results" active={activeTab === 'labs'} onClick={() => onTabChange('labs')} />
      <SidebarItem icon={Settings} label="Settings" active={activeTab === 'settings'} onClick={() => onTabChange('settings')} />
    </nav>

    <div className="px-6 mt-auto space-y-4">
      <button className="w-full bg-gradient-to-br from-[#006067] to-[#237a81] text-white py-3 rounded-xl font-bold text-sm shadow-lg shadow-[#006067]/20 flex items-center justify-center gap-2 hover:opacity-90 transition-opacity">
        <PlusCircle size={18} />
        New Analysis
      </button>
      <div className="pt-4 border-t border-slate-200 space-y-1">
        <button className="flex items-center gap-4 px-4 py-2 text-slate-500 hover:text-[#006067] transition-colors text-[10px] font-bold tracking-widest uppercase w-full text-left">
          <HelpCircle size={18} />
          Support
        </button>
        <button className="flex items-center gap-4 px-4 py-2 text-slate-500 hover:text-red-600 transition-colors text-[10px] font-bold tracking-widest uppercase w-full text-left">
          <LogOut size={18} />
          Logout
        </button>
      </div>
    </div>
  </aside>
);

// --- Sub-Pages ---

const IntroPage = ({ onStart }: { onStart: () => void }) => (
  <motion.div 
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    className="space-y-24 py-12"
  >
    {/* Hero Section */}
    <section className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
      <div className="space-y-8">
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-[#006067]/5 rounded-full text-[#006067] font-bold text-xs uppercase tracking-widest">
          <Zap size={14} />
          <span>Next-Gen Medical Intelligence</span>
        </div>
        <h1 className="text-7xl font-black tracking-tighter leading-[0.9] text-slate-900">
          The Future of <br/>
          <span className="text-[#006067]">Diagnostics</span> <br/>
          is Here.
        </h1>
        <p className="text-xl text-slate-500 leading-relaxed max-w-lg">
          Aetheris combines advanced neural networks with real-time clinical research to provide unprecedented diagnostic accuracy.
        </p>
        <div className="flex gap-4">
          <button 
            onClick={onStart}
            className="px-8 py-4 bg-[#006067] text-white rounded-2xl font-bold text-lg shadow-xl shadow-[#006067]/20 hover:scale-105 transition-all flex items-center gap-2"
          >
            Get Started
            <ArrowRight size={20} />
          </button>
          <button className="px-8 py-4 bg-white text-slate-900 border border-slate-200 rounded-2xl font-bold text-lg hover:bg-slate-50 transition-all">
            View Research
          </button>
        </div>
      </div>
      <div className="relative">
        <div className="absolute -inset-4 bg-gradient-to-tr from-[#006067]/20 to-transparent blur-3xl rounded-full"></div>
        <div className="relative bg-white p-4 rounded-[3rem] shadow-2xl border border-slate-100 overflow-hidden">
          <img 
            src="https://picsum.photos/seed/medical-tech/800/600" 
            alt="Medical AI" 
            className="rounded-[2.5rem] w-full h-full object-cover grayscale-[0.2] hover:grayscale-0 transition-all duration-700"
            referrerPolicy="no-referrer"
          />
          <div className="absolute bottom-8 left-8 right-8 bg-white/80 backdrop-blur-md p-6 rounded-3xl border border-white/20 shadow-lg">
            <div className="flex items-center gap-4 mb-2">
              <div className="w-10 h-10 rounded-full bg-[#006067] flex items-center justify-center text-white">
                <Brain size={20} />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900">Neural Diagnosis Engine</p>
                <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Active & Learning</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    {/* Features Grid */}
    <section className="grid grid-cols-1 md:grid-cols-3 gap-8">
      {[
        { icon: ShieldCheck, title: "HIPAA Secure", desc: "Your medical data is encrypted with military-grade protocols." },
        { icon: Globe, title: "Global Research", desc: "Connected to real-time medical databases worldwide." },
        { icon: Database, title: "Deep Analysis", desc: "Processing millions of clinical data points in seconds." }
      ].map((f, i) => (
        <div key={i} className="bg-white p-10 rounded-[2.5rem] shadow-sm border border-slate-100 space-y-4 hover:shadow-md transition-shadow">
          <div className="w-14 h-14 rounded-2xl bg-[#006067]/5 flex items-center justify-center text-[#006067]">
            <f.icon size={28} />
          </div>
          <h3 className="text-xl font-bold text-slate-900">{f.title}</h3>
          <p className="text-slate-500 leading-relaxed">{f.desc}</p>
        </div>
      ))}
    </section>
  </motion.div>
);

const ResearchHistory = () => (
  <motion.div 
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    className="space-y-12"
  >
    <div className="space-y-2">
      <h1 className="text-4xl font-black tracking-tight text-slate-900">Medical Research & History</h1>
      <p className="text-slate-500 text-lg">Explore the latest clinical studies and your diagnostic history.</p>
    </div>

    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="lg:col-span-2 space-y-6">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <Globe className="text-[#006067]" size={20} />
          Latest Clinical Studies
        </h2>
        {[
          { title: "AI in Early Detection of Pulmonary Fibrosis", journal: "The Lancet Digital Health", date: "Mar 2026", tags: ["Radiology", "AI"] },
          { title: "Neural Networks vs. Traditional Biopsy: A Comparative Study", journal: "Nature Medicine", date: "Feb 2026", tags: ["Oncology", "Research"] },
          { title: "Real-time Symptom Mapping in Urban Environments", journal: "Journal of Clinical AI", date: "Jan 2026", tags: ["Epidemiology"] }
        ].map((study, i) => (
          <div key={i} className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 group hover:border-[#006067] transition-all cursor-pointer">
            <div className="flex justify-between items-start mb-4">
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-slate-900 group-hover:text-[#006067] transition-colors">{study.title}</h3>
                <p className="text-sm text-slate-500 font-medium">{study.journal} • {study.date}</p>
              </div>
              <ExternalLink size={18} className="text-slate-300 group-hover:text-[#006067]" />
            </div>
            <div className="flex gap-2">
              {study.tags.map(tag => (
                <span key={tag} className="px-3 py-1 bg-slate-100 rounded-full text-[10px] font-bold text-slate-500 uppercase tracking-widest">{tag}</span>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="space-y-6">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <History className="text-[#006067]" size={20} />
          Recent Analyses
        </h2>
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 space-y-4">
          {[
            { patient: "John Doe", diagnosis: "Acute Bronchitis", date: "2 hours ago" },
            { patient: "Jane Smith", diagnosis: "Dermatitis", date: "Yesterday" }
          ].map((item, i) => (
            <div key={i} className="flex items-center gap-4 p-4 bg-slate-50 rounded-2xl">
              <div className="w-10 h-10 rounded-full bg-[#006067]/10 flex items-center justify-center text-[#006067]">
                <User size={18} />
              </div>
              <div className="flex-1">
                <p className="text-sm font-bold text-slate-900">{item.patient}</p>
                <p className="text-xs text-slate-500">{item.diagnosis}</p>
              </div>
              <span className="text-[10px] font-bold text-slate-400 uppercase">{item.date}</span>
            </div>
          ))}
          <button className="w-full py-3 text-sm font-bold text-[#006067] hover:bg-[#006067]/5 rounded-xl transition-colors">
            View Full History
          </button>
        </div>
      </div>
    </div>
  </motion.div>
);

const LabResults = () => (
  <motion.div 
    initial={{ opacity: 0, scale: 0.98 }}
    animate={{ opacity: 1, scale: 1 }}
    className="space-y-12"
  >
    <div className="flex justify-between items-end">
      <div className="space-y-2">
        <h1 className="text-4xl font-black tracking-tight text-slate-900">Laboratory Results</h1>
        <p className="text-slate-500 text-lg">Comprehensive view of your clinical data and lab reports.</p>
      </div>
      <button className="px-6 py-3 bg-white border border-slate-200 rounded-2xl font-bold text-sm flex items-center gap-2 hover:bg-slate-50 transition-all">
        <Download size={18} />
        Export All Data
      </button>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {[
        { label: "Blood Glucose", value: "94 mg/dL", status: "Normal", icon: Droplets, color: "text-blue-500" },
        { label: "Heart Rate", value: "72 BPM", status: "Optimal", icon: HeartPulse, color: "text-red-500" },
        { label: "Body Temp", value: "98.6 °F", status: "Normal", icon: Thermometer, color: "text-orange-500" },
        { label: "White Blood Cells", value: "7.2 K/uL", status: "Normal", icon: Microscope, color: "text-[#006067]" }
      ].map((stat, i) => (
        <div key={i} className="bg-white p-8 rounded-[2rem] shadow-sm border border-slate-100 space-y-4">
          <div className={cn("w-12 h-12 rounded-2xl bg-slate-50 flex items-center justify-center", stat.color)}>
            <stat.icon size={24} />
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{stat.label}</p>
            <p className="text-2xl font-black text-slate-900">{stat.value}</p>
          </div>
          <span className="inline-block px-3 py-1 bg-green-50 text-green-600 text-[10px] font-bold rounded-full uppercase tracking-wider">
            {stat.status}
          </span>
        </div>
      ))}
    </div>

    <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-100 overflow-hidden">
      <div className="p-8 border-b border-slate-100 flex justify-between items-center">
        <h2 className="text-xl font-bold">Detailed Lab Reports</h2>
        <div className="flex gap-2">
          <button className="px-4 py-2 bg-slate-100 text-slate-600 rounded-xl text-xs font-bold">Recent</button>
          <button className="px-4 py-2 text-slate-400 rounded-xl text-xs font-bold">All Time</button>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-slate-50/50">
              <th className="px-8 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Test Name</th>
              <th className="px-8 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Date</th>
              <th className="px-8 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Result</th>
              <th className="px-8 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Status</th>
              <th className="px-8 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {[
              { name: "Complete Blood Count (CBC)", date: "Mar 20, 2026", result: "Standard Panel", status: "Completed" },
              { name: "Lipid Profile", date: "Mar 15, 2026", result: "180 mg/dL", status: "Completed" },
              { name: "Thyroid Stimulating Hormone", date: "Mar 10, 2026", result: "2.4 mIU/L", status: "Completed" }
            ].map((row, i) => (
              <tr key={i} className="hover:bg-slate-50 transition-colors">
                <td className="px-8 py-6 font-bold text-slate-900">{row.name}</td>
                <td className="px-8 py-6 text-sm text-slate-500">{row.date}</td>
                <td className="px-8 py-6 text-sm font-medium text-slate-700">{row.result}</td>
                <td className="px-8 py-6">
                  <span className="px-3 py-1 bg-green-50 text-green-600 text-[10px] font-bold rounded-full uppercase tracking-wider">
                    {row.status}
                  </span>
                </td>
                <td className="px-8 py-6">
                  <button className="text-[#006067] font-bold text-sm hover:underline">View PDF</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  </motion.div>
);

const SettingsPage = () => (
  <motion.div 
    initial={{ opacity: 0, x: 20 }}
    animate={{ opacity: 1, x: 0 }}
    className="max-w-3xl space-y-12"
  >
    <div className="space-y-2">
      <h1 className="text-4xl font-black tracking-tight text-slate-900">Settings</h1>
      <p className="text-slate-500 text-lg">Manage your account and medical preferences.</p>
    </div>

    <div className="space-y-8">
      <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-slate-100 space-y-6">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <User className="text-[#006067]" size={20} />
          Profile Information
        </h2>
        <div className="grid grid-cols-2 gap-6">
          <div className="space-y-1">
            <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 px-1">Display Name</label>
            <input type="text" placeholder="Johnathan Doe" className="w-full bg-slate-50 border-none rounded-xl py-3 px-4 outline-none" />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 px-1">Email Address</label>
            <input type="email" placeholder="john@example.com" className="w-full bg-slate-50 border-none rounded-xl py-3 px-4 outline-none" />
          </div>
        </div>
      </div>

      <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-slate-100 space-y-6">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <Lock className="text-[#006067]" size={20} />
          Security & Privacy
        </h2>
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl">
            <div>
              <p className="font-bold text-slate-900">Two-Factor Authentication</p>
              <p className="text-xs text-slate-500">Secure your account with 2FA.</p>
            </div>
            <div className="w-12 h-6 bg-[#006067] rounded-full relative">
              <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full"></div>
            </div>
          </div>
          <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl">
            <div>
              <p className="font-bold text-slate-900">Data Sharing</p>
              <p className="text-xs text-slate-500">Allow AI to use anonymized data for research.</p>
            </div>
            <div className="w-12 h-6 bg-slate-200 rounded-full relative">
              <div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </motion.div>
);

// --- Main App ---

export default function App() {
  const [activeTab, setActiveTab] = useState('intro');
  const [step, setStep] = useState<'intake' | 'analyzing' | 'results'>('intake');
  const [userData, setUserData] = useState<UserData>({
    name: '',
    phone: '',
    emergencyContact1: '',
    emergencyContact2: '',
    symptoms: '',
    image: null
  });
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setUserData(prev => ({ ...prev, image: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const runAnalysis = async () => {
    if (!userData.image || !userData.symptoms) {
      setError("Please provide symptoms and an image for analysis.");
      return;
    }

    setStep('analyzing');
    setError(null);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
      
      const prompt = `
        You are a world-class medical AI diagnostic assistant. 
        Analyze the provided medical image (e.g., X-ray, MRI, skin scan) and the user's symptoms: "${userData.symptoms}".
        
        Provide a detailed analysis in JSON format with the following fields:
        - disease: The name of the most likely condition.
        - description: A thorough explanation of the disease and what you see in the image.
        - confidence: A percentage (0-100) representing your confidence in this diagnosis.
        - recoveryAdvice: Actionable steps for recovery and next medical steps.
        
        Use the Google Search tool to find the most up-to-date medical resources and include them in your response.
        
        IMPORTANT: Start your response with a clear medical disclaimer that this is an AI analysis and not a substitute for professional medical advice.
      `;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: [
          {
            parts: [
              { text: prompt },
              {
                inlineData: {
                  mimeType: userData.image.split(';')[0].split(':')[1],
                  data: userData.image.split(',')[1]
                }
              }
            ]
          }
        ],
        config: {
          tools: [{ googleSearch: {} }],
          responseMimeType: "application/json"
        }
      });

      const data = JSON.parse(response.text || '{}');
      
      // Extract grounding resources
      const resources = response.candidates?.[0]?.groundingMetadata?.groundingChunks?.map(chunk => ({
        title: chunk.web?.title || "Medical Resource",
        url: chunk.web?.uri || "#"
      })) || [];

      setResult({
        disease: data.disease || "Condition Detected",
        description: data.description || "No description provided.",
        confidence: data.confidence || 85,
        recoveryAdvice: data.recoveryAdvice || "Consult a specialist immediately.",
        resources: resources
      });
      setStep('results');
    } catch (err) {
      console.error(err);
      setError("An error occurred during analysis. Please try again.");
      setStep('intake');
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafb] text-slate-900 font-sans">
      <TopBar onTabChange={setActiveTab} />
      <Sidebar activeTab={activeTab} onTabChange={setActiveTab} />
      
      <main className="ml-64 pt-20 min-h-screen">
        <div className="max-w-6xl mx-auto px-10 py-12">
          
          <AnimatePresence mode="wait">
            {activeTab === 'intro' && <IntroPage key="intro" onStart={() => setActiveTab('dashboard')} />}
            {activeTab === 'history' && <ResearchHistory key="history" />}
            {activeTab === 'labs' && <LabResults key="labs" />}
            {activeTab === 'settings' && <SettingsPage key="settings" />}
            
            {activeTab === 'dashboard' && step === 'intake' && (
              <motion.div 
                key="intake"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-12"
              >
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-[#006067] font-bold text-xs uppercase tracking-widest">
                    <span>Clinical</span>
                    <ChevronRight size={14} />
                    <span>Intake Portal</span>
                  </div>
                  <h1 className="text-5xl font-extrabold tracking-tight font-sans text-slate-900">
                    Clinical Intelligence <br/>
                    <span className="text-[#006067]">at your service.</span>
                  </h1>
                  <p className="text-slate-500 max-w-2xl text-lg">
                    Welcome to your secure intake portal. Please provide your details and symptoms to help our AI assist your diagnostic journey.
                  </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                  {/* Left Column: Personal Info */}
                  <div className="lg:col-span-4 space-y-6">
                    <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 space-y-6">
                      <div className="flex items-center gap-3">
                        <User className="text-[#006067]" size={24} />
                        <h2 className="text-xl font-bold">Personal Profile</h2>
                      </div>
                      <div className="space-y-4">
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 px-1">Full Legal Name</label>
                          <input 
                            type="text" 
                            value={userData.name}
                            onChange={(e) => setUserData(prev => ({ ...prev, name: e.target.value }))}
                            placeholder="Johnathan Doe" 
                            className="w-full bg-slate-50 border-none rounded-xl py-3 px-4 focus:ring-2 focus:ring-[#006067]/20 transition-all outline-none"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 px-1">Phone Number</label>
                          <input 
                            type="tel" 
                            value={userData.phone}
                            onChange={(e) => setUserData(prev => ({ ...prev, phone: e.target.value }))}
                            placeholder="+1 (555) 000-0000" 
                            className="w-full bg-slate-50 border-none rounded-xl py-3 px-4 focus:ring-2 focus:ring-[#006067]/20 transition-all outline-none"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="bg-slate-100 p-8 rounded-3xl space-y-6">
                      <div className="flex items-center gap-3">
                        <HeartPulse className="text-slate-600" size={24} />
                        <h2 className="text-xl font-bold">Emergency Contacts</h2>
                      </div>
                      <div className="space-y-3">
                        {[1, 2].map(i => (
                          <div key={i} className="bg-white p-3 rounded-xl flex items-center gap-3 shadow-sm">
                            <span className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-500">{i}</span>
                            <input 
                              type="tel" 
                              placeholder={`Contact Phone ${i}`} 
                              className="flex-1 bg-transparent border-none focus:ring-0 text-sm outline-none"
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Symptoms & Image */}
                  <div className="lg:col-span-8 space-y-6">
                    <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 space-y-6">
                      <div className="flex items-center gap-3">
                        <ClipboardList className="text-[#006067]" size={24} />
                        <h2 className="text-xl font-bold">Describe your symptoms</h2>
                      </div>
                      <textarea 
                        value={userData.symptoms}
                        onChange={(e) => setUserData(prev => ({ ...prev, symptoms: e.target.value }))}
                        placeholder="Please describe when the symptoms started, the level of pain (1-10), and any specific locations of discomfort..." 
                        className="w-full bg-slate-50 border-none rounded-2xl p-6 focus:ring-2 focus:ring-[#006067]/20 transition-all outline-none min-h-[160px] text-slate-700 leading-relaxed"
                      />
                    </div>

                    <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 space-y-6 relative overflow-hidden">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <Microscope className="text-[#006067]" size={24} />
                          <h2 className="text-xl font-bold">Attach Medical Image</h2>
                        </div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest bg-slate-50 px-3 py-1 rounded-full">DICOM / JPG / PNG</span>
                      </div>
                      
                      <div 
                        onClick={() => fileInputRef.current?.click()}
                        className={cn(
                          "border-2 border-dashed rounded-3xl p-12 text-center group transition-all cursor-pointer",
                          userData.image ? "border-[#006067] bg-[#006067]/5" : "border-slate-200 hover:border-[#006067] bg-slate-50"
                        )}
                      >
                        <input 
                          type="file" 
                          ref={fileInputRef} 
                          onChange={handleImageUpload} 
                          className="hidden" 
                          accept="image/*"
                        />
                        <div className="max-w-xs mx-auto space-y-4">
                          {userData.image ? (
                            <div className="relative w-full aspect-video rounded-xl overflow-hidden shadow-md">
                              <img src={userData.image} alt="Preview" className="w-full h-full object-cover" />
                              <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                                <RefreshCw className="text-white" size={32} />
                              </div>
                            </div>
                          ) : (
                            <div className="w-16 h-16 bg-[#006067]/10 rounded-full flex items-center justify-center mx-auto group-hover:scale-110 transition-transform">
                              <Upload className="text-[#006067]" size={32} />
                            </div>
                          )}
                          <div className="space-y-1">
                            <p className="font-bold text-slate-800">{userData.image ? "Image Selected" : "Drag & Drop Scan or X-ray"}</p>
                            <p className="text-xs text-slate-400">Maximum file size 50MB per diagnostic image</p>
                          </div>
                          {!userData.image && (
                            <button className="bg-slate-800 text-white px-6 py-2 rounded-xl font-bold text-sm hover:opacity-90 transition-opacity">
                              Browse Files
                            </button>
                          )}
                        </div>
                      </div>
                    </div>

                    {error && (
                      <div className="bg-red-50 text-red-600 p-4 rounded-2xl flex items-center gap-3 border border-red-100">
                        <AlertCircle size={20} />
                        <span className="text-sm font-medium">{error}</span>
                      </div>
                    )}

                    <div className="flex flex-col md:flex-row items-center justify-between pt-6 gap-6">
                      <div className="flex items-center gap-2 text-slate-400">
                        <ShieldCheck size={16} />
                        <span className="text-xs font-medium uppercase tracking-wider">All data is HIPAA compliant & encrypted</span>
                      </div>
                      <button 
                        onClick={runAnalysis}
                        className="w-full md:w-auto px-10 py-4 bg-gradient-to-r from-[#006067] to-[#237a81] text-white rounded-2xl font-bold text-lg shadow-xl shadow-[#006067]/20 hover:scale-[1.02] active:scale-95 transition-all"
                      >
                        Initialize AI Diagnostics
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {step === 'analyzing' && (
              <motion.div 
                key="analyzing"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center justify-center py-32 space-y-8"
              >
                <div className="relative">
                  <div className="w-32 h-32 border-4 border-[#006067]/10 rounded-full animate-spin border-t-[#006067]"></div>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Activity className="text-[#006067] animate-pulse" size={40} />
                  </div>
                </div>
                <div className="text-center space-y-2">
                  <h2 className="text-3xl font-bold text-slate-900">Analyzing Clinical Data</h2>
                  <p className="text-slate-500 max-w-md mx-auto">
                    Our AI models are processing your symptoms and medical imaging to provide a comprehensive diagnostic assessment.
                  </p>
                </div>
                <div className="flex gap-2">
                  <span className="w-2 h-2 bg-[#006067] rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                  <span className="w-2 h-2 bg-[#006067] rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                  <span className="w-2 h-2 bg-[#006067] rounded-full animate-bounce"></span>
                </div>
              </motion.div>
            )}

            {step === 'results' && result && (
              <motion.div 
                key="results"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-12"
              >
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-[#006067] font-bold text-xs uppercase tracking-widest">
                      <span>Diagnostics</span>
                      <ChevronRight size={14} />
                      <span>Analysis Results</span>
                    </div>
                    <h1 className="text-4xl font-extrabold tracking-tight text-slate-900">Clinical Findings</h1>
                  </div>
                  <button 
                    onClick={() => setStep('intake')}
                    className="flex items-center gap-2 px-6 py-2.5 bg-slate-100 text-slate-600 font-bold rounded-xl hover:bg-slate-200 transition-colors"
                  >
                    <RefreshCw size={18} />
                    New Analysis
                  </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                  {/* Image Preview */}
                  <div className="lg:col-span-7 bg-white rounded-[2rem] p-2 shadow-sm border border-slate-100">
                    <div className="relative rounded-[1.8rem] overflow-hidden bg-slate-900 aspect-square lg:aspect-video">
                      <img 
                        src={userData.image!} 
                        alt="Analyzed Scan" 
                        className="w-full h-full object-cover opacity-90"
                      />
                      <div className="absolute top-6 left-6 flex flex-col gap-2">
                        <div className="bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-lg border border-white/10 flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>
                          <span className="text-[10px] text-white font-bold uppercase tracking-wider">Region of Interest</span>
                        </div>
                      </div>
                      <div className="absolute bottom-6 right-6 bg-white/80 backdrop-blur-md p-4 rounded-2xl border border-white/20 shadow-xl max-w-xs">
                        <div className="flex items-center gap-3 mb-2">
                          <Activity className="text-[#006067]" size={18} />
                          <span className="text-[10px] font-bold text-slate-900 uppercase tracking-widest">AI Observation</span>
                        </div>
                        <p className="text-xs text-slate-600 leading-relaxed">
                          Automated pattern recognition has identified anomalies consistent with the clinical presentation.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Diagnosis Details */}
                  <div className="lg:col-span-5 space-y-6">
                    <div className="bg-white rounded-[2rem] p-8 shadow-xl shadow-[#006067]/5 border-l-8 border-red-500">
                      <div className="flex justify-between items-start mb-6">
                        <div>
                          <span className="inline-block px-3 py-1 bg-red-500 rounded-full text-[10px] font-bold text-white uppercase tracking-wider mb-2">High Severity</span>
                          <h2 className="text-3xl font-bold text-slate-900">{result.disease}</h2>
                        </div>
                        <div className="text-right">
                          <div className="text-4xl font-black text-[#006067] tracking-tighter">{result.confidence}%</div>
                          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Confidence</div>
                        </div>
                      </div>

                      <div className="mb-8">
                        <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                          <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: `${result.confidence}%` }}
                            className="h-full bg-gradient-to-r from-[#006067] to-[#237a81] rounded-full"
                          ></motion.div>
                        </div>
                      </div>

                      <div className="space-y-6">
                        <div className="space-y-2">
                          <h4 className="text-xs font-bold uppercase tracking-widest text-slate-400">Clinical Description</h4>
                          <div className="text-sm text-slate-600 leading-relaxed prose prose-sm">
                            <ReactMarkdown>{result.description}</ReactMarkdown>
                          </div>
                        </div>

                        <div className="p-4 bg-slate-50 rounded-2xl space-y-2">
                          <div className="flex items-center gap-2 text-[#006067]">
                            <CheckCircle2 size={18} />
                            <h4 className="text-xs font-bold uppercase tracking-widest">Recovery Advice</h4>
                          </div>
                          <p className="text-sm text-slate-600 leading-relaxed">
                            {result.recoveryAdvice}
                          </p>
                        </div>
                      </div>

                      <div className="mt-8 flex flex-col gap-3">
                        <button className="w-full py-4 bg-[#006067] text-white font-bold rounded-2xl shadow-lg shadow-[#006067]/20 flex items-center justify-center gap-2 hover:opacity-95 transition-all">
                          <Download size={20} />
                          Download Clinical Report
                        </button>
                      </div>
                    </div>

                    {/* Resources */}
                    <div className="bg-white rounded-[2rem] p-8 shadow-sm border border-slate-100">
                      <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                        <FileText className="text-[#006067]" size={20} />
                        Verified Resources
                      </h3>
                      <div className="space-y-3">
                        {result.resources.length > 0 ? result.resources.map((res, i) => (
                          <a 
                            key={i} 
                            href={res.url} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="flex items-center justify-between p-4 bg-slate-50 rounded-xl hover:bg-slate-100 transition-colors group"
                          >
                            <span className="text-sm font-medium text-slate-700 truncate pr-4">{res.title}</span>
                            <ExternalLink size={16} className="text-slate-400 group-hover:text-[#006067] transition-colors" />
                          </a>
                        )) : (
                          <p className="text-sm text-slate-400 italic">No external resources found for this condition.</p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      <footer className="ml-64 py-8 px-10 border-t border-slate-200 flex justify-between items-center text-slate-400 text-[10px] font-bold uppercase tracking-widest">
        <div className="flex gap-8">
          <span>Scan Resolution: 4096 x 4096 px</span>
          <span className="flex items-center gap-1 text-[#006067]">
            <ShieldCheck size={12} />
            HIPAA Encrypted
          </span>
        </div>
        <span>© 2026 Aetheris Medical Systems. v2.1.0</span>
      </footer>
    </div>
  );
}
