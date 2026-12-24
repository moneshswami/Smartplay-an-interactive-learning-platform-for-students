import React,{useState} from "react";
import {readReport} from "./report.js";
export function External({label,url,record,save}){
  const [draft,setDraft]=useState(null),[columns,setColumns]=useState([]),[message,say]=useState("");
  const [busy,setBusy]=useState(false);
  const update=async value=>{
    setBusy(true);
    try{await save(value);setDraft(null);setColumns([]);say(value===null?"Cleared":"Saved to SmartPlay")}
    catch{say("Could not save. Try again.")}
    finally{setBusy(false)}
  };
  return <div className="external-row">
    <a href={url} target="_blank" rel="noopener noreferrer">{label} ↗</a>
    {record && <div><progress max="100" value={record.percent}/> {record.percent}% · {record.source==="report"?"From your CSV":"Entered by you"} · {new Date(record.at).toLocaleDateString()}</div>}
    {draft===null ? <button onClick={()=>{setDraft({percent:record?.percent??"",source:"manual"});say("")}}>{record?"Update progress":"Record progress"}</button> :
    <form onSubmit={e=>{e.preventDefault();update(draft)}}>
      <label>Course progress (%)<input required type="number" min="0" max="100" step="1" value={draft.percent} onChange={e=>setDraft({percent:e.target.value===""?"":Number(e.target.value),source:"manual"})}/></label>
      <details><summary>Import a percentage from CSV</summary>
        <p>Use one header row and your own row only. Choose the course percentage, then check it before saving. Your file stays on this device.</p>
        <input aria-label="Single-student CSV" type="file" accept=".csv,text/csv" onChange={async e=>{
          const file=e.target.files[0];setColumns([]);say("");
          if(!file)return;
          try{
            if(file.size>500000)throw Error("Choose a CSV under 500 KB.");
            setColumns(readReport(await file.text()))
          }catch(err){say(err.message)}
        }}/>
        {columns.map(({label,percent},i)=><button key={i} type="button" onClick={()=>setDraft({percent,source:"report"})}>Use {label} · {percent}%</button>)}
      </details>
      <div className="tools"><button className="primary" disabled={busy}>Save progress</button>
      <button type="button" disabled={busy} onClick={()=>{setDraft(null);setColumns([]);say("")}}>Cancel</button>
      {record && <button type="button" disabled={busy} onClick={()=>update(null)}>Clear progress</button>}</div>
    </form>}
    <span role="status">{message}</span>
  </div>
}
