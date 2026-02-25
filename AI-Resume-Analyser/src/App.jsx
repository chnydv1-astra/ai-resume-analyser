import {useState,useEffect} from "react"
import constants, { METRIC_CONFIG, buildPresenceChecklist,} from "./constant.js";
import*as pdfjslib from "pdfjs-dist";
import pdfjsWorker from "pdfjs-dist/build/pdf.worker.min?url"
pdfjslib.GlobalWorkerOptions.workerSrc = pdfjsWorker;



function App() {
  const [aiReady,setAiReady] = useState(false);
  const [isLoading,setIsLoading] = useState(false);
  const [uploadedFile,setUploadedFile]=useState(null);
  const [analysis,setAnalysis] =useState(null)
  const [resumeText,setResumeText]=useState('');
  const [presenceCheckList,setPresenceCheckList]= useState([]);

useEffect(()=> {
  const Interval = setInterval (()=> {
    if (window.puter?.ai?.chat) {
      setAiReady(true);
      clearInterval(Interval);
    }
  },300);
  return ()=> clearInterval(Interval);
},[])




const extractPDFText = async (File) => {
  const arrayBuffer = await File.arrayBuffer();
  const pdf = await pdfjslib.getDocument({data : arrayBuffer}).promise;

  const texts = await Promise.all (
    Array.from({length:pdf.numPages}, (_,i) => pdf.
    getPage (i+1).then (
      (page) => 
        page
          .getTextContent()
          .then ((tc)=> tc.items.map((i)=>i.str).join("")) 

    ))
    )
    
  return texts.join("\n").trim();
};



const parseJSONResponse = (reply) => {
  try{
    const match= reply.match (/\{[\s\S]*\}/);
    const parsed =match? JSON.parse(match[0]): {};
    if (!parsed.overallScore && !parsed.error) {
      throw new Error ("invalid AI response");
    }
    return parsed;
  } catch (err) {
    throw new Error(`failed to parse AI response:${err.message}`)
  }
}

const analyzeResume = async (text) => {
  const prompt = constants.ANALYZE_RESUME_PROMPT.replace("{{DOCUMENT_TEXT}}",text)
  if (!puter.auth.isSignedIn()) {
    try {
      await puter.auth.signIn();
    } catch (authErr) {
      return alert("Sign-in failed: " + authErr.message);
    }
  }


  try {
    // 3. Request AI response
    const response = await window.puter.ai.chat(
      [
        {role:"system",content:"you are an expert resume reviewer..."},
        {role:"user",content:prompt},
      ],
      {
        model: "gpt-4o",
      }
    );
    
    const result = parseJSONResponse(
      typeof response === "string"? response:response.message?.content|| ""
    );
    if (result.error) throw new Error(result.error);
    return result;
  } catch (err) {
    // 4. Robust error handling
    console.error("Analysis failed:", err);
    alert(`Analysis Error: ${err.message ?? "The AI service is currently unavailable."}`);
  }
};

const handleFileUpload = async (e) => {
  const file = e.target.files[0];
  if (!file ||file.type !=="application/pdf"){
    return alert ("please upload a pdf file only")
  }
  setUploadedFile(file);
  setIsLoading(true);
  setAnalysis(null)
  setResumeText("")
  setPresenceCheckList([]);

  try {
    const text = await extractPDFText(file);
    setResumeText(text);
    setPresenceCheckList(buildPresenceChecklist(text));
    setAnalysis(await analyzeResume(text));
  } catch (err) {
    alert(`Error:${err.message}`);
    reset();
  }finally{
    setIsLoading(false);
  }
}

const reset=()=> {
  setUploadedFile(null)
  setAnalysis(null)
  setResumeText("")
  setPresenceCheckList([]);
}




return (
  <div style={{textAlign:"center", marginTop:"120px", backgroundColor:"cyan", opacity:"0.8", padding:"40px", borderRadius:"8px", width:"80%", marginLeft:"10%",boxShadow:"6px 6px 20px rgba(239, 223, 223, 0.8)"}}>
    <div >
      <div>
        <h1 style={{fontFamily:"Arial, sans-serif", color:"black",textAlign:"center"}}> AI RESUME ANALYSER</h1>
       <p style={{color:"black"}}> Upload your pdf resume and get instant AI feedback</p>
      </div>
      {!uploadedFile && (
        <div style={{marginTop:"40px", border:"3px solid black", padding:"40px", borderRadius:"8px", backgroundColor:"rgba(255, 255, 255, 0.1)", color:"black"}}>
          
          <h3 style={{ textAlign:"center", fontSize:"38px", fontWeight:"bold"}}>
            Upload Your Resume Here
          </h3>
          <p style={{marginTop:"2px"}}>PDF FILES ONLY </p>
          <input type="file" accept=".pdf" onChange={handleFileUpload} style={{padding:"12px",border:" 3px solid black", borderRadius:"5px",hover:{backgroundColor:"black", color:"white",boxShadow:"6px 6px 0px rgba(239, 223, 223, 0.8)"}, cursor:"pointer"}}
          disabled={!aiReady}
          className="hidden" id="file-upload"/> <label htmlFor="file-upload"></label>
        </div>
      )}
      { isLoading && (
        <div>
         <div style={{textAlign:"center", marginTop:"120px", backgroundColor:"cyan", opacity:"0.8", padding:"40px", borderRadius:"8px", width:"80%", marginLeft:"10%"}}>
          <div><h3>ANALYSING YOUR RESUME</h3>
           <p>Please wait while the AI reviews your resume...</p>
           </div>
         </div>
        </div>
      )}
      { analysis && uploadedFile && (
        <><div style={{ padding: "40px", borderRadius: "8px", backgroundColor: "rgba(255, 255, 255, 0.1)", color: "black" }}>
          <div className="file-info-card">

            <div>
              <span> File </span>

              <div>
                <h3>Analysis Complete</h3>
                <p>{uploadedFile.name}</p>
              </div>
              <div>
                <button onClick={reset}>New analysis</button>
              </div>
            </div>
          </div>

          <div>
            <h3>OverallScore</h3>
          </div>
          <div style={{ textAlign: "center", fontSize: "48px", fontWeight: "bold", color: parseInt(analysis.overallScore) >= 8 ? "green" : parseInt(analysis.overallScore) >= 6 ? "orange" : "red" }}>
            <p>{analysis.overallScore || "7"}</p>
          </div>
          <div className={`${parseInt(analysis.overallScore) >= 8 ? "score-status-excellent" :
            parseInt(analysis.overallScore) >= 6 ? "score-status-good" : "score-status-improvment"}`}>
            <span> {parseInt(analysis.overallScore) >= 8 ? "Excellent Resume!"
              : parseInt(analysis.overallScore) >= 6 ? "Good Resume, but there's room for improvement."
                : "Needs Improvement, consider revising your resume."}
            </span>
          </div>
          <p>
            Score based on content quality,formatting and keyword usage.
          </p>
           <div style={{marginTop:"12px"}}>
            <h2>EXECUTIVE SUMMARY</h2>
            <p style={{ textAlign: "center", fontSize: "18px", fontWeight: "bold"}}>{analysis.summary}</p>
          </div>
          <div style={{ marginTop: "10px", border: "2px solid black", padding: "25px", borderRadius: "8px", backgroundColor: "rgba(255, 255, 255, 0.1)", color: "black", display:" flex", justifyContent: "space-around", alignItems: "center", flexWrap: "wrap", gap: "20px" }}>
            <div style={{ padding: "20px", borderRadius: "8px", backgroundColor: "rgba(255, 255, 255, 0.1)", color: "black", width: "40%", boxShadow: "6px 6px 0px rgba(239, 223, 223, 0.8)" }}>
              <h4 style={{ textAlign: "center", fontSize: "18px", fontWeight: "bold" }}>TOP STRENGTHS</h4>
              <div>
                {analysis.strengths.slice(0, 3).map((strengths, index) => (
                  <div key={index}>

                    <span> 👌 {strengths}</span>
                  </div>))}
              </div>
            </div>
            <div style={{ padding: "20px", borderRadius: "8px", backgroundColor: "rgba(255, 255, 255, 0.1)", color: "black", width: "40%", boxShadow: "6px 6px 0px rgba(239, 223, 223, 0.8)" }}>
              <h4 style={{ textAlign: "center", fontSize: "18px", fontWeight: "bold" }}>IMPROVEMENT</h4>
              <div>
                {analysis.improvements.slice(0, 3).map((improvements, index) => (
                  <div key={index}>
                    <span> 🚨 {improvements}</span>
                  </div>))}

              </div>

            </div>

          </div>
         
        </div></>
      )}
    </div>

  </div>
);
} 
export default App;