import { useState, useEffect } from "react";
import constants, { METRIC_CONFIG, buildPresenceChecklist } from "./constant.js";
import * as pdfjslib from "pdfjs-dist";
import pdfjsWorker from "pdfjs-dist/build/pdf.worker.min?url";
pdfjslib.GlobalWorkerOptions.workerSrc = pdfjsWorker;

function App() {
  const [aiReady, setAiReady] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [uploadedFile, setUploadedFile] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [resumeText, setResumeText] = useState("");
  const [presenceCheckList, setPresenceCheckList] = useState([]);

  useEffect(() => {
    const Interval = setInterval(() => {
      if (window.puter?.ai?.chat) {
        setAiReady(true);
        clearInterval(Interval);
      }
    }, 300);
    return () => clearInterval(Interval);
  }, []);

  const extractPDFText = async (File) => {
    const arrayBuffer = await File.arrayBuffer();
    const pdf = await pdfjslib.getDocument({ data: arrayBuffer }).promise;
    const texts = await Promise.all(
      Array.from({ length: pdf.numPages }, (_, i) =>
        pdf.getPage(i + 1).then((page) =>
          page.getTextContent().then((tc) => tc.items.map((i) => i.str).join(""))
        )
      )
    );
    return texts.join("\n").trim();
  };

  const parseJSONResponse = (reply) => {
    try {
      const match = reply.match(/\{[\s\S]*\}/);
      const parsed = match ? JSON.parse(match[0]) : {};
      if (!parsed.overallScore && !parsed.error) throw new Error("invalid AI response");
      return parsed;
    } catch (err) {
      throw new Error(`failed to parse AI response:${err.message}`);
    }
  };

  const analyzeResume = async (text) => {
    const prompt = constants.ANALYZE_RESUME_PROMPT.replace("{{DOCUMENT_TEXT}}", text);
    if (!puter.auth.isSignedIn()) {
      try { await puter.auth.signIn(); }
      catch (authErr) { return alert("Sign-in failed: " + authErr.message); }
    }
    try {
      const response = await window.puter.ai.chat(
        [
          { role: "system", content: "you are an expert resume reviewer..." },
          { role: "user", content: prompt },
        ],
        { model: "gpt-4o" }
      );
      const result = parseJSONResponse(
        typeof response === "string" ? response : response.message?.content || ""
      );
      if (result.error) throw new Error(result.error);
      return result;
    } catch (err) {
      console.error("Analysis failed:", err);
      alert(`Analysis Error: ${err.message ?? "The AI service is currently unavailable."}`);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file || file.type !== "application/pdf") return alert("please upload a pdf file only");
    setUploadedFile(file); setIsLoading(true); setAnalysis(null); setResumeText(""); setPresenceCheckList([]);
    try {
      const text = await extractPDFText(file);
      setResumeText(text);
      setPresenceCheckList(buildPresenceChecklist(text));
      setAnalysis(await analyzeResume(text));
    } catch (err) {
      alert(`Error:${err.message}`);
      reset();
    } finally {
      setIsLoading(false);
    }
  };

  const reset = () => {
    setUploadedFile(null); setAnalysis(null); setResumeText(""); setPresenceCheckList([]);
  };

  const score = parseInt(analysis?.overallScore) || 0;
  const scoreColor = score >= 8 ? "#2e7d32" : score >= 6 ? "#1565c0" : "#c62828";
  const scoreBg   = score >= 8 ? "#e8f5e9" : score >= 6 ? "#e3f2fd" : "#ffebee";
  const scoreMsg  = score >= 8 ? "crazy work man" : score >= 6 ? "hmm you are something" : "You need to improve";

  return (
    <div style={{ minHeight:"100vh", background:"#f4f6f8", fontFamily:"'Segoe UI', sans-serif", color:"#1a1a1a" }}>

      <div style={{ background:"#fff", borderBottom:"1px solid #e0e0e0", padding:"16px 32px", display:"flex", alignItems:"center", gap:"10px" }}>
        <span style={{ fontSize:"22px" }}>📄</span>
        <span style={{ fontWeight:700, fontSize:"1.1rem", letterSpacing:"-0.01em" }}>AI Resume Analyser</span>
      </div>

     
      <div style={{ maxWidth:"600px", margin:"48px auto", padding:"0 16px" }}>

        <div style={{ textAlign:"center", marginBottom:"36px" }}>
          <h1 style={{ fontSize:"1.75rem", fontWeight:700, margin:0 }}>AI RESUME ANALYSER</h1>
          <p style={{ marginTop:"8px", color:"#666", fontSize:"0.95rem" }}>Upload your PDF resume and get instant AI feedback</p>
        </div>

       
        {!uploadedFile && !isLoading && (
          <div style={{
            background:"#fff", border:"2px dashed #c5cae9",
            borderRadius:"12px", padding:"40px 32px",
            textAlign:"center",
          }}>
            <div style={{ fontSize:"48px", marginBottom:"12px" }}>📂</div>
            <h3 style={{ fontSize:"1.1rem", fontWeight:600, marginBottom:"6px" }}>Upload your resume</h3>
            <p style={{ color:"#888", fontSize:"0.875rem", marginBottom:"24px" }}>PDF files only</p>

            <label
              htmlFor="file-upload"
              style={{
                display:"inline-block",
                background: aiReady ? "#3f51b5" : "#9e9e9e",
                color:"#fff",
                padding:"10px 24px",
                borderRadius:"8px",
                fontWeight:600, fontSize:"0.9rem",
                cursor: aiReady ? "pointer" : "not-allowed",
              }}
            >
              Choose File
            </label>
            <input
              type="file" accept=".pdf"
              onChange={handleFileUpload}
              disabled={!aiReady}
              style={{ display:"none" }}
              id="file-upload"
            />

            {!aiReady && (
              <p style={{ marginTop:"12px", fontSize:"0.8rem", color:"#aaa" }}>Loading AI engine…</p>
            )}
          </div>
        )}

        
        {isLoading && (
          <div style={{
            background:"#fff", borderRadius:"12px", padding:"48px 32px",
            textAlign:"center", border:"1px solid #e0e0e0",
          }}>
            <div style={{
              width:"44px", height:"44px", margin:"0 auto 20px",
              border:"3px solid #e8eaf6", borderTopColor:"#3f51b5",
              borderRadius:"50%",
              animation:"spin 0.8s linear infinite",
            }} />
            <style>{`@keyframes spin { to { transform:rotate(360deg); } }`}</style>
            <h3 style={{ fontSize:"1rem", fontWeight:600, marginBottom:"6px" }}>ANALYSING YOUR RESUME</h3>
            <p style={{ color:"#888", fontSize:"0.875rem" }}>Please wait while the AI reviews your resume...</p>
          </div>
        )}

       
        {analysis && uploadedFile && (
          <div style={{ display:"flex", flexDirection:"column", gap:"16px" }}>

           
            <div style={{
              background:"#fff", border:"1px solid #e0e0e0",
              borderRadius:"12px", padding:"16px 20px",
              display:"flex", alignItems:"center", justifyContent:"space-between", gap:"12px",
            }}>
              <div style={{ display:"flex", alignItems:"center", gap:"10px" }}>
                <span style={{ fontSize:"24px" }}>📄</span>
                <div>
                  <div style={{ fontSize:"0.72rem", color:"#999", textTransform:"uppercase", letterSpacing:"0.06em" }}>File</div>
                  <div style={{ fontWeight:600, fontSize:"0.9rem" }}>{uploadedFile.name}</div>
                </div>
              </div>
              <button
                onClick={reset}
                style={{
                  background:"#f5f5f5", border:"1px solid #ddd",
                  borderRadius:"8px", padding:"7px 14px",
                  fontSize:"0.82rem", fontWeight:500, cursor:"pointer",
                  color:"#333",
                }}
              >
                New analysis
              </button>
            </div>

          
            <div style={{
              background:"#fff", border:"1px solid #e0e0e0",
              borderRadius:"12px", padding:"24px",
            }}>
              <div style={{ fontSize:"0.72rem", color:"#999", textTransform:"uppercase", letterSpacing:"0.06em", marginBottom:"4px" }}>Result</div>
              <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between" }}>
                <div>
                  <h3 style={{ fontSize:"1rem", fontWeight:600, margin:0 }}>Overall Score</h3>
                  <div style={{
                    display:"inline-block", marginTop:"8px",
                    background: scoreBg, color: scoreColor,
                    padding:"4px 12px", borderRadius:"100px",
                    fontSize:"0.8rem", fontWeight:600,
                  }}>
                    {scoreMsg}
                  </div>
                  <p style={{ marginTop:"10px", fontSize:"0.8rem", color:"#888" }}>
                    Score based on content quality, formatting and keyword usage
                  </p>
                </div>
                <div style={{
                  width:"64px", height:"64px", borderRadius:"50%", flexShrink:0,
                  background: scoreBg, border:`3px solid ${scoreColor}`,
                  display:"flex", alignItems:"center", justifyContent:"center",
                  fontWeight:700, fontSize:"1.4rem", color: scoreColor,
                }}>
                  {score}
                </div>
              </div>
            </div>
            <div style={{ background:"#fff", border:"1px solid #e0e0e0", borderRadius:"12px", padding:"24px" }}>
              <div style={{ display:"flex", alignItems:"center", gap:"8px", marginBottom:"14px" }}>
            <h2 style={{ fontSize:"16px" }}>EXECUTIVE SUMMARY</h2>
            <p style={{ fontSize:"0.9rem", color:"#333", lineHeight:1.5 }}>{analysis.summary}</p>
          </div> </div>

            <div style={{ background:"#fff", border:"1px solid #e0e0e0", borderRadius:"12px", padding:"24px" }}>
              <div style={{ display:"flex", alignItems:"center", gap:"8px", marginBottom:"14px" }}>
                <span style={{ fontSize:"16px" }}>✅</span>
                <h4 style={{ fontSize:"0.85rem", fontWeight:700, textTransform:"uppercase", letterSpacing:"0.06em", margin:0 }}>Top Strengths</h4>
              </div>
              {analysis.strengths?.slice(0, 3).map((s, i) => (
                <div key={i} style={{
                  display:"flex", alignItems:"flex-start", gap:"10px",
                  padding:"10px 0", borderBottom: i < 2 ? "1px solid #f0f0f0" : "none",
                }}>
                  <span style={{ color:"#2e7d32", marginTop:"2px", fontSize:"14px" }}>✓</span>
                  <span style={{ fontSize:"0.9rem", color:"#333", lineHeight:1.5 }}>{s}</span>
                </div>
              ))}
            </div>

            {/* Improvements */}
            <div style={{ background:"#fff", border:"1px solid #e0e0e0", borderRadius:"12px", padding:"24px" }}>
              <div style={{ display:"flex", alignItems:"center", gap:"8px", marginBottom:"14px" }}>
                <span style={{ fontSize:"16px" }}>🔧</span>
                <h4 style={{ fontSize:"0.85rem", fontWeight:700, textTransform:"uppercase", letterSpacing:"0.06em", margin:0 }}>Improvements</h4>
              </div>
              {analysis.improvements?.slice(0, 3).map((s, i) => (
                <div key={i} style={{
                  display:"flex", alignItems:"flex-start", gap:"10px",
                  padding:"10px 0", borderBottom: i < 2 ? "1px solid #f0f0f0" : "none",
                }}>
                  <span style={{ color:"#c62828", marginTop:"2px", fontSize:"14px" }}>→</span>
                  <span style={{ fontSize:"0.9rem", color:"#333", lineHeight:1.5 }}>{s}</span>
                </div>
              ))}
            </div>

          </div>
        )}
      </div>
    </div>
  );
}

export default App;
