// Parse locally. The file, headings and student identifiers never leave the device.
export function readReport(csv) {
  const rows = [];
  let row=[], value="", quoted=false;
  for(let i=0;i<csv.length;i++){
    const c=csv[i];
    if(c==='"'){
      if(quoted && csv[i+1]==='"'){value+='"';i++}
      else quoted=!quoted;
    }else if(!quoted && (c===','||c==='\n'||c==='\r')){
      row.push(value.trim()); value="";
      if(c!==','){
        if(row.some(Boolean))rows.push(row);
        row=[];
        if(c==='\r' && csv[i+1]==='\n')i++;
      }
    }else value+=c;
  }
  if(quoted)throw Error("Check the CSV quotation marks.");
  row.push(value.trim());
  if(row.some(Boolean))rows.push(row);
  if(rows.length!==2)throw Error("Use a CSV with one header row and only your own data row.");
  const options=[];
  rows[1].forEach((val,i)=>{
    if(!rows[0][i] || !/^\d{1,3}(?:\.\d+)?\s*%?$/.test(val)) return;
    if(!val.endsWith('%') && !/percent|%|mastery|progress|completion/i.test(rows[0][i]))return;
    const n=parseFloat(val);
    if(n<=100) options.push({label:rows[0][i],percent:Math.round(n)});
  });
  if(!options.length)throw Error("No percentage found. Enter your progress by hand.");
  return options;
}
