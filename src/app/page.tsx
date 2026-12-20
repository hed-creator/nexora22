"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Activity, ArrowDownRight, ArrowRight, ArrowUpRight, Bot, BrainCircuit, BriefcaseBusiness,
  ChartNoAxesCombined, Check, ChevronDown, CircleHelp, Command, FileBarChart, FileText,
  Gauge, LayoutDashboard, Lightbulb, Menu, MessageSquareText, Plus, Search, Send,
  Settings2, ShieldCheck, Sparkles, Target, Workflow, X, Zap
} from "lucide-react";

type Section = "Overview" | "AI Workspace" | "AI Agents" | "Analytics" | "Automations" | "Reports" | "Company profile";
type Message = { role: "user" | "assistant"; content: string };
type Company = { name: string; industry: string; website: string; description: string };
const STORAGE_KEY = "nexora.workspace.v1";
const nav: { label: Section; icon: typeof LayoutDashboard; group: string }[] = [
  { label: "Overview", icon: LayoutDashboard, group: "WORKSPACE" },
  { label: "AI Workspace", icon: MessageSquareText, group: "WORKSPACE" },
  { label: "AI Agents", icon: Bot, group: "INTELLIGENCE" },
  { label: "Analytics", icon: ChartNoAxesCombined, group: "INTELLIGENCE" },
  { label: "Automations", icon: Workflow, group: "OPERATIONS" },
  { label: "Reports", icon: FileBarChart, group: "OPERATIONS" },
  { label: "Company profile", icon: BriefcaseBusiness, group: "SETTINGS" }
];

const agents = [
  { name: "Strategy Architect", role: "Business strategy & direction", icon: Target, color: "violet", status: "Ready" },
  { name: "Financial Analyst", role: "Financial clarity & unit economics", icon: Gauge, color: "blue", status: "Ready" },
  { name: "Growth Intelligence", role: "Acquisition & conversion", icon: Activity, color: "green", status: "Ready" },
  { name: "Operations Optimizer", role: "Processes & operational efficiency", icon: Workflow, color: "orange", status: "Ready" },
  { name: "Market Researcher", role: "Market, customers & competitors", icon: Search, color: "pink", status: "Ready" },
  { name: "Risk Advisor", role: "Business risks & resilience", icon: ShieldCheck, color: "cyan", status: "Ready" }
];

function readLocal() {
  if (typeof window === "undefined") return null;
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || "null"); } catch { return null; }
}

export default function Home() {
  const [section, setSection] = useState<Section>("Overview");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [company, setCompany] = useState<Company>({ name: "", industry: "", website: "", description: "" });
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [savedAt, setSavedAt] = useState("");

  useEffect(() => {
    const data = readLocal();
    if (data?.company) setCompany(data.company);
    if (Array.isArray(data?.messages)) setMessages(data.messages);
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ company, messages }));
    setSavedAt(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
  }, [company, messages, loaded]);

  const companyReady = Boolean(company.name.trim() && company.description.trim());
  const knownFields = useMemo(() => [company.name, company.industry, company.website, company.description].filter(Boolean).length, [company]);

  async function sendMessage() {
    const text = draft.trim();
    if (!text || busy) return;
    const next = [...messages, { role: "user" as const, content: text }];
    setMessages(next);
    setDraft("");
    setBusy(true);
    setNotice("");
    try {
      const response = await fetch("/api/assistant", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, companyContext: Object.entries(company).filter(([,v]) => v.trim()).map(([k,v]) => k + ": " + v).join("\n"), history: messages.slice(-10) })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Something went wrong.");
      setMessages(current => [...current, { role: "assistant", content: data.answer }]);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Unable to get a response.");
    } finally { setBusy(false); }
  }

  function clearHistory() { setMessages([]); setNotice("Conversation cleared from this browser."); }

  return (
    <main className="shell">
      <aside className={`sidebar ${mobileOpen ? "sidebar-open" : ""}`}>
        <div className="brand"><div className="brand-mark"><span>N</span></div><span className="brand-name">NEXORA</span><span className="brand-beta">OS</span><button className="mobile-close icon-btn" onClick={() => setMobileOpen(false)} aria-label="Close menu"><X size={18}/></button></div>
        <div className="workspace-switch"><div className="workspace-avatar">{company.name ? company.name.slice(0,1).toUpperCase() : "N"}</div><div className="workspace-meta"><strong>{company.name || "Your workspace"}</strong><span>Personal environment</span></div><ChevronDown size={15}/></div>
        <nav className="navigation">
          {(["WORKSPACE", "INTELLIGENCE", "OPERATIONS", "SETTINGS"] as const).map(group => <div className="nav-group" key={group}><div className="nav-label">{group}</div>{nav.filter(item => item.group === group).map(item => { const Icon = item.icon; return <button key={item.label} onClick={() => { setSection(item.label); setMobileOpen(false); }} className={`nav-item ${section === item.label ? "active" : ""}`}><Icon size={17}/><span>{item.label}</span>{item.label === "AI Agents" && <span className="nav-count">6</span>}</button>; })}</div>)}
        </nav>
        <div className="sidebar-bottom"><div className="sidebar-tip"><div className="tip-icon"><Lightbulb size={16}/></div><strong>Clarity compounds.</strong><p>Better decisions start with better information.</p><button onClick={() => setSection("AI Workspace")}>Open AI workspace <ArrowRight size={13}/></button></div><button className="nav-item muted" onClick={() => setSection("Company profile")}><Settings2 size={17}/>Workspace settings</button><div className="profile-row"><div className="profile-avatar">NX</div><div className="profile-meta"><strong>Local workspace</strong><span>No account connected</span></div><span className="online-dot"/></div></div>
      </aside>

      {mobileOpen && <button className="mobile-scrim" onClick={() => setMobileOpen(false)} aria-label="Close navigation"/>}
      <section className="main-area">
        <header className="topbar"><div className="top-left"><button className="mobile-menu icon-btn" onClick={() => setMobileOpen(true)} aria-label="Open menu"><Menu size={19}/></button><div className="breadcrumb">NEXORA <span>/</span> <strong>{section}</strong></div></div><div className="top-actions"><div className="local-indicator"><span className="online-dot"/> Local mode</div><button className="help-btn" onClick={() => setNotice("Your workspace is stored only in this browser. No database or account is connected.")}><CircleHelp size={16}/></button><div className="top-avatar">NX</div></div></header>
        <div className="content">
          {section === "Overview" && <Overview company={company} companyReady={companyReady} knownFields={knownFields} setSection={setSection} messagesCount={messages.length}/>}
          {section === "AI Workspace" && <Workspace messages={messages} draft={draft} setDraft={setDraft} busy={busy} notice={notice} sendMessage={sendMessage} clearHistory={clearHistory} companyReady={companyReady}/>}
          {section === "AI Agents" && <Agents setSection={setSection} setDraft={setDraft}/>}
          {section === "Analytics" && <Analytics companyReady={companyReady}/>}
          {section === "Automations" && <Automations/>}
          {section === "Reports" && <Reports messages={messages} setSection={setSection}/>}
          {section === "Company profile" && <CompanyProfile company={company} setCompany={setCompany} knownFields={knownFields} savedAt={savedAt}/>}
          {notice && section !== "AI Workspace" && <div className="toast" role="status">{notice}<button onClick={() => setNotice("")}><X size={14}/></button></div>}
          <footer className="footer"><span>© 2026 NEXORA INTELLIGENCE</span><span><i/> Your data stays in this browser</span><span>BUILT FOR BETTER DECISIONS</span></footer>
        </div>
      </section>
    </main>
  );
}

function PageHeading({eyebrow,title,description,action}:{eyebrow:string;title:string;description:string;action?:React.ReactNode}) {
  return <div className="page-heading"><div><div className="eyebrow"><span/>{eyebrow}</div><h1>{title}</h1><p>{description}</p></div>{action}</div>;
}
function Overview({company,companyReady,knownFields,setSection,messagesCount}:{company:Company;companyReady:boolean;knownFields:number;setSection:(s:Section)=>void;messagesCount:number}) {
  return <><div className="welcome-strip"><div><div className="eyebrow"><span/> YOUR BUSINESS, IN FOCUS</div><h1>Think clearly.<br/><em>Move decisively.</em></h1><p>Your intelligence layer for sharper business decisions.</p><button className="primary-btn" onClick={() => setSection("AI Workspace")}><Sparkles size={16}/> Start a conversation <ArrowRight size={15}/></button></div><div className="orb-scene"><div className="orb-grid"/><div className="orb-halo"/><div className="orb-core"><div className="orb-inner"><BrainCircuit size={44}/></div></div><div className="orbit orbit-one"/><div className="orbit orbit-two"/><span className="orbit-node node-one"/><span className="orbit-node node-two"/><span className="orbit-node node-three"/><div className="orb-caption">NEXORA <b>INTELLIGENCE</b></div></div><div className="hero-index">01 <span>/ 04</span></div></div>
    <div className="section-head"><div><div className="eyebrow"><span/> COMMAND CENTER</div><h2>Business overview</h2></div><span className="updated-label"><span className="online-dot"/> LIVE LOCAL SESSION</span></div>
    <div className="metric-grid"><Metric label="Company profile" value={companyReady ? "Configured" : "Incomplete"} sub={companyReady ? "Core context provided" : "Add business context"} icon={BriefcaseBusiness} tone="purple" tag={`${knownFields}/4 fields`}/><Metric label="AI conversations" value={String(messagesCount)} sub="Saved in this browser" icon={MessageSquareText} tone="blue" tag="LOCAL"/><Metric label="Business KPIs" value="—" sub="Awaiting verified data" icon={ChartNoAxesCombined} tone="green" tag="NO DATA"/><Metric label="Active automations" value="0" sub="No workflows configured" icon={Workflow} tone="orange" tag="NOT SET"/></div>
    <div className="overview-grid"><div className="panel intelligence-panel"><div className="panel-top"><div><div className="eyebrow"><span/> INTELLIGENCE LAYER</div><h3>Start with a clear question.</h3></div><div className="panel-icon"><BrainCircuit size={19}/></div></div><p className="panel-copy">Bring a challenge, a decision, or a business question. NEXORA will help structure the problem and identify what information is still missing.</p><div className="prompt-chips"><button onClick={() => setSection("AI Workspace")}>Find growth constraints <ArrowUpRight size={13}/></button><button onClick={() => setSection("AI Workspace")}>Review my business model <ArrowUpRight size={13}/></button><button onClick={() => setSection("AI Workspace")}>Build a strategy roadmap <ArrowUpRight size={13}/></button></div><button className="text-link" onClick={() => setSection("AI Workspace")}>Enter AI workspace <ArrowRight size={14}/></button></div>
      <div className="panel readiness-panel"><div className="panel-top"><div><div className="eyebrow"><span/> DATA FOUNDATION</div><h3>Business readiness</h3></div><span className="readiness-number">{knownFields}<small>/4</small></span></div><div className="readiness-track"><span style={{width:(knownFields/4*100)+"%"}}/></div><p className="panel-copy">Only information you provide is used. Missing values remain unknown — never estimated.</p><div className="readiness-list">{[{label:"Company name",ok:!!company.name},{label:"Industry",ok:!!company.industry},{label:"Website",ok:!!company.website},{label:"Business description",ok:!!company.description}].map(x=><div key={x.label}><span className={x.ok?"check-on":"check-off"}>{x.ok?<Check size={11}/>:<Plus size={11}/>}</span>{x.label}<span className="readiness-status">{x.ok?"ADDED":"MISSING"}</span></div>)}</div><button className="text-link" onClick={() => setSection("Company profile")}>Complete company profile <ArrowRight size={14}/></button></div></div>
    <div className="section-head agents-head"><div><div className="eyebrow"><span/> SPECIALIZED INTELLIGENCE</div><h2>Your AI specialists</h2></div><button className="text-link" onClick={() => setSection("AI Agents")}>Explore all agents <ArrowRight size={14}/></button></div><div className="agent-preview-grid">{agents.slice(0,3).map(a=><div className="agent-preview" key={a.name}><div className={`agent-icon ${a.color}`}><a.icon size={19}/></div><div><strong>{a.name}</strong><span>{a.role}</span></div><ArrowUpRight size={15}/></div>)}</div>
  </>;
}
function Metric({label,value,sub,icon:Icon,tone,tag}:{label:string;value:string;sub:string;icon:typeof Activity;tone:string;tag:string}) { return <div className="metric-card"><div className="metric-top"><span>{label}</span><div className={`metric-icon ${tone}`}><Icon size={17}/></div></div><div className="metric-value">{value}</div><div className="metric-bottom"><span>{sub}</span><b>{tag}</b></div></div>; }
function Workspace({messages,draft,setDraft,busy,notice,sendMessage,clearHistory,companyReady}:{messages:Message[];draft:string;setDraft:(v:string)=>void;busy:boolean;notice:string;sendMessage:()=>void;clearHistory:()=>void;companyReady:boolean}) {
  return <><PageHeading eyebrow="NEXORA INTELLIGENCE / 01" title="AI Workspace" description="A thinking partner for the decisions that move your business forward." action={<button className="outline-btn" onClick={clearHistory}>Clear conversation</button>}/><div className="workspace-layout"><div className="chat-panel"><div className="chat-header"><div className="chat-agent"><div className="chat-agent-icon"><Sparkles size={17}/></div><div><strong>NEXORA Intelligence</strong><span><i/> {busy?"Thinking":"Ready when you are"}</span></div></div><span className="secure-label"><ShieldCheck size={13}/> PRIVATE SESSION</span></div><div className="chat-messages">{messages.length===0?<div className="chat-empty"><div className="empty-orbit"><BrainCircuit size={30}/></div><div className="eyebrow"><span/> YOUR STRATEGIC THINKING SPACE</div><h2>What are we<br/><em>solving today?</em></h2><p>Describe the situation. We’ll identify what’s known, what’s missing, and what to do next.</p><div className="suggestion-grid">{["I want to understand my biggest growth constraints.","Help me evaluate a strategic decision.","What information do I need for a financial analysis?","Help me map an operational problem."].map(t=><button key={t} onClick={()=>setDraft(t)}>{t}<ArrowUpRight size={13}/></button>)}</div></div>:messages.map((m,i)=><div className={`message-row ${m.role}`} key={i}><div className="message-avatar">{m.role==="assistant"?<Sparkles size={15}/>: "YOU"}</div><div className="message-body"><span>{m.role==="assistant"?"NEXORA":"YOU"}</span><p>{m.content}</p></div></div>)}{busy&&<div className="message-row assistant"><div className="message-avatar"><Sparkles size={15}/></div><div className="typing"><i/><i/><i/></div></div>}</div><div className="composer-wrap">{notice&&<div className="inline-error">{notice}</div>}<div className="composer"><textarea value={draft} onChange={e=>setDraft(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();sendMessage();}}} placeholder="Describe your business challenge or ask a question..." rows={2}/><div className="composer-bottom"><span><Command size={12}/> ENTER TO SEND · SHIFT + ENTER FOR NEW LINE</span><button className="send-btn" disabled={!draft.trim()||busy} onClick={sendMessage}><Send size={15}/></button></div></div><div className="composer-foot"><ShieldCheck size={12}/> Grounded in your information. Unknowns are never fabricated.</div></div></div><aside className="workspace-aside"><div className="panel context-card"><div className="eyebrow"><span/> CONTEXT</div><h3>Company context</h3><p>{companyReady?"Your profile is available to the AI assistant.":"Add context to receive more relevant analysis."}</p><div className="context-state"><span className={companyReady?"state-dot":"state-dot warning"}/>{companyReady?"PROFILE CONNECTED":"PROFILE INCOMPLETE"}</div></div><div className="panel rules-card"><div className="panel-icon"><ShieldCheck size={18}/></div><h3>Analysis principles</h3>{["No invented metrics or benchmarks","Facts separated from assumptions","Clarifying questions when data is missing","Transparent calculations only"].map(t=><div className="rule-item" key={t}><Check size={13}/>{t}</div>)}</div><div className="privacy-note"><ShieldCheck size={15}/><span>Conversation is stored locally in this browser only.</span></div></aside></div></>;
}
function Agents({setSection,setDraft}:{setSection:(s:Section)=>void;setDraft:(s:string)=>void}) { return <><PageHeading eyebrow="SPECIALIZED INTELLIGENCE / 02" title="AI Agents" description="Focused analytical roles. One coordinated intelligence layer."/><div className="agents-intro"><div className="agents-intro-mark"><BrainCircuit size={27}/></div><div><strong>Six specialist perspectives. One source of truth.</strong><p>Each specialist follows the same evidence-first standard. No fabricated data, no unsupported conclusions.</p></div></div><div className="agents-grid">{agents.map((a,i)=><div className="agent-card" key={a.name}><div className="agent-card-top"><div className={`agent-icon large ${a.color}`}><a.icon size={22}/></div><span className="agent-number">0{i+1}</span></div><h3>{a.name}</h3><p>{a.role}</p><div className="agent-card-bottom"><span><i/> AVAILABLE</span><button onClick={()=>{setDraft("Act as my "+a.name+". Help me with: ");setSection("AI Workspace");}}>Start session <ArrowUpRight size={14}/></button></div></div>)}</div><div className="note-banner"><ShieldCheck size={17}/><span>Agents are ready to use through the AI Workspace when a valid server-side API key is configured.</span></div></>; }
function Analytics({companyReady}:{companyReady:boolean}) { return <><PageHeading eyebrow="BUSINESS INTELLIGENCE / 03" title="Analytics" description="A clear view of performance — built only from verified business data."/><div className="analytics-empty panel"><div className="analytics-visual"><div className="chart-bars"><i/><i/><i/><i/><i/><i/><i/></div><div className="chart-line"/></div><div className="eyebrow"><span/> DATA INTEGRITY FIRST</div><h2>No verified metrics yet.</h2><p>{companyReady?"Your company profile is saved. Add actual business figures before generating performance analytics.":"Complete your company profile and provide actual business figures to begin."}</p><div className="unknown-note"><ShieldCheck size={16}/> No sample KPIs, estimated values, or fabricated charts are displayed.</div></div><div className="analytics-foot-grid"><div className="panel"><span className="small-label">REVENUE</span><strong>Not provided</strong><p>Requires actual revenue data.</p></div><div className="panel"><span className="small-label">CUSTOMER ACQUISITION</span><strong>Not provided</strong><p>Requires acquisition and spend data.</p></div><div className="panel"><span className="small-label">PROFITABILITY</span><strong>Not provided</strong><p>Requires actual cost and margin data.</p></div></div></>; }
function Automations() { return <><PageHeading eyebrow="OPERATIONS / 04" title="Automation Center" description="Design repeatable workflows for the work that keeps your business moving."/><div className="automation-hero"><div><div className="eyebrow"><span/> WORKFLOW ENGINE</div><h2>Less repetition.<br/><em>More momentum.</em></h2><p>Workflow orchestration is being prepared. No background jobs run in this local-first version.</p></div><div className="automation-art"><div className="automation-ring"><Zap size={38}/></div><div className="automation-dot d1"/><div className="automation-dot d2"/><div className="automation-dot d3"/></div></div><div className="automation-empty panel"><Workflow size={24}/><h3>No workflows yet</h3><p>Automation execution will be enabled in a later phase. This workspace does not pretend to run inactive automations.</p><span className="coming-label">EXECUTION NOT CONFIGURED</span></div></>; }
function Reports({messages,setSection}:{messages:Message[];setSection:(s:Section)=>void}) { const exportChat=()=>{const blob=new Blob([messages.map(m=>(m.role==="user"?"YOU":"NEXORA")+ "\n"+m.content).join("\n\n")],{type:"text/plain"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="nexora-conversation.txt";a.click();URL.revokeObjectURL(url);};return <><PageHeading eyebrow="KNOWLEDGE & OUTPUTS / 05" title="Reports" description="Your business thinking, organized into clear deliverables."/><div className="report-overview"><div className="report-icon"><FileText size={23}/></div><div><span className="small-label">LOCAL CONVERSATION ARCHIVE</span><h2>{messages.length? "Your workspace has activity":"Your report library is empty"}</h2><p>{messages.length?"Export your current AI Workspace conversation as a text file.":"Start an AI conversation to build your first working document."}</p></div><button className="primary-btn" disabled={!messages.length} onClick={exportChat}><FileText size={15}/> Export conversation</button></div><div className="report-empty panel"><FileBarChart size={27}/><h3>No generated reports</h3><p>Reports will appear here after real analysis is completed. No placeholder reports or synthetic findings are created.</p><button className="text-link" onClick={()=>setSection("AI Workspace")}>Go to AI Workspace <ArrowRight size={14}/></button></div></>; }
function CompanyProfile({company,setCompany,knownFields,savedAt}:{company:Company;setCompany:(v:Company)=>void;knownFields:number;savedAt:string}) { const update=(key:keyof Company,value:string)=>setCompany({...company,[key]:value});return <><PageHeading eyebrow="WORKSPACE SETTINGS / 06" title="Company profile" description="Give NEXORA the context it needs. Only information you provide is used." action={<span className="save-status"><span className="online-dot"/> {savedAt?"Saved locally · "+savedAt:"Local autosave"}</span>}/><div className="profile-layout"><div className="panel profile-form"><div className="form-heading"><div className="profile-large-avatar">{company.name?company.name.slice(0,1).toUpperCase():"N"}</div><div><h3>Business identity</h3><p>Core details about your organization.</p></div></div><label>Company name<input value={company.name} onChange={e=>update("name",e.target.value)} placeholder="e.g. Northstar Studio"/></label><label>Industry<input value={company.industry} onChange={e=>update("industry",e.target.value)} placeholder="e.g. Professional services"/></label><label>Website<input value={company.website} onChange={e=>update("website",e.target.value)} placeholder="https://yourcompany.com"/></label><label>What does your business do?<textarea rows={5} value={company.description} onChange={e=>update("description",e.target.value)} placeholder="Describe your products or services, customers, business model, current stage, and key challenges..."/></label><div className="form-bottom"><span><ShieldCheck size={13}/> Stored in this browser only</span><span>{knownFields}/4 FIELDS COMPLETED</span></div></div><aside className="profile-aside"><div className="panel profile-progress"><div className="eyebrow"><span/> PROFILE COMPLETENESS</div><div className="progress-ring" style={{"--progress":(knownFields/4*100)+"%"} as React.CSSProperties}><div><strong>{Math.round(knownFields/4*100)}%</strong><span>COMPLETE</span></div></div><p>More context helps the AI ask better questions. It does not replace verified performance data.</p></div><div className="panel privacy-panel"><ShieldCheck size={18}/><h3>Your data. Your browser.</h3><p>No database, no account, no cloud sync. Clearing browser storage removes this workspace data.</p></div></aside></div></>; }