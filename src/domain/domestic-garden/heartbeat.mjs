// Household Heartbeat: date-only private projection, no scheduling or mutations.
const cadence={"homestead":"annual","deed":"event","consent":"event","tax":"monthly","insurance":"annual","utility":"weekly","poa":"event","office":"event","trust":"event","monthly":"monthly"};
const bands=["overdue","today","next-7-days","next-30-days","later","undated"];
function dayNumber(s){
 if(typeof s!=="string"||!/^\d{4}-\d\d-\d\d$/.test(s))throw Error("Invalid review date");
 const ms=Date.parse(s+"T00:00:00Z");
 if(!Number.isFinite(ms)||new Date(ms).toISOString().slice(0,10)!==s)throw Error("Invalid review date");
 return ms/86400000;
}
function localReviewDate(now=new Date()){
 return String(now.getFullYear()).padStart(4,"0")+"-"+String(now.getMonth()+1).padStart(2,"0")+"-"+String(now.getDate()).padStart(2,"0");
}
function heartbeat(view,asOf){
 const today=dayNumber(asOf);
 if(!view||view.schema!=="memoria-domus-private/v1"||view.visibility!=="device-private"||!Array.isArray(view.cards)||view.cards.length>10)throw Error("Invalid private projection");
 const ids=new Set();
 const cards=view.cards.map(c=>{
  if(!c||!Object.hasOwn(cadence,c.localId)||ids.has(c.localId)||!["open","in-progress","awaiting-confirmation"].includes(c.status))throw Error("Invalid attention card");
  ids.add(c.localId);
  const days=c.deadline===null?null:dayNumber(c.deadline)-today;
  const band=days===null?"undated":days<0?"overdue":days===0?"today":days<=7?"next-7-days":days<=30?"next-30-days":"later";
  return {localId:c.localId,status:c.status,deadline:c.deadline,days,band,cadence:cadence[c.localId]};
 }).sort((a,b)=>bands.indexOf(a.band)-bands.indexOf(b.band)||(a.days??0)-(b.days??0)||a.localId.localeCompare(b.localId,"en"));
 return {asOf,visibility:"device-private",cards,groups:bands.map(band=>({band,cards:cards.filter(c=>c.band===band)})),awaitingConfirmation:cards.filter(c=>c.status==="awaiting-confirmation").length,publicationAuthorized:false,actualEvidenceVerified:false};
}
function checkHeartbeat(){
 const checks=[],ok=(n,v)=>{if(!v)throw Error(n);checks.push(n)},reject=(n,f)=>{let b=false;try{f()}catch{b=true}ok(n,b)};
 const card=(localId,deadline,status="open")=>({localId,deadline,status});
 const v={schema:"memoria-domus-private/v1",visibility:"device-private",cards:[card("deed",null),card("tax","2026-11-29"),card("utility","2026-11-30"),card("homestead","2026-12-31","awaiting-confirmation"),card("monthly","2026-12-07"),card("insurance","2026-12-30"),card("consent","2026-12-08")],privateRef:"PRIVATE"};
 const original=JSON.stringify(v),h=heartbeat(v,"2026-11-30"),get=id=>h.cards.find(c=>c.localId===id);
 ok("overdue",get("tax").band==="overdue"&&get("tax").days===-1);
 ok("today",get("utility").band==="today");
 ok("seven inclusive",get("monthly").band==="next-7-days");
 ok("eight in next 30",get("consent").band==="next-30-days");
 ok("thirty inclusive",get("insurance").band==="next-30-days");
 ok("31 later",get("homestead").band==="later");
 ok("undated remains visible",get("deed").band==="undated"&&get("deed").days===null);
 ok("submitted stays awaiting confirmation",h.awaitingConfirmation===1&&get("homestead").status==="awaiting-confirmation");
 ok("one card per band",h.groups.flatMap(g=>g.cards).length===v.cards.length);
 ok("no invented dates",get("deed").deadline===null);
 ok("review cadence is distinct",get("tax").cadence==="monthly"&&get("tax").deadline==="2026-11-29");
 ok("source unchanged",JSON.stringify(v)===original);
 ok("private extra fields omitted",!JSON.stringify(h).includes("PRIVATE"));
 ok("no authority",!h.publicationAuthorized&&!h.actualEvidenceVerified);
 ok("review advances explicitly",heartbeat(v,"2026-12-01").cards.find(c=>c.localId==="utility").band==="overdue");
 ok("DST civil-day math",dayNumber("2026-11-02")-dayNumber("2026-11-01")===1);
 ok("local date formatting",localReviewDate(new Date(2026,10,30,23,59))==="2026-11-30");
 reject("bad date",()=>heartbeat(v,"2026-02-30"));
 reject("duplicate task",()=>heartbeat({...v,cards:[v.cards[0],v.cards[0]]},"2026-11-30"));
 reject("unknown task",()=>heartbeat({...v,cards:[card("mystery",null)]},"2026-11-30"));
 reject("wrong scope",()=>heartbeat({...v,visibility:"shared"},"2026-11-30"));
 ok("empty view does not assert household safe",heartbeat({...v,cards:[]},"2026-11-30").cards.length===0&&!heartbeat({...v,cards:[]},"2026-11-30").actualEvidenceVerified);
 return checks;
}
export {heartbeat,localReviewDate,checkHeartbeat};
