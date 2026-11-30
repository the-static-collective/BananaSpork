// Source-pinned snapshot adapter. Do not edit the source-owned contract here.
const sourcePins={"trustRef":"3024ffd096854e86115fc675d7dd2d9966aedb41","administratioBlob":"4047b2b3187f43d4da813640a5b00e1ace073bbb","projectionBlob":"8963da7a3f01a4a3373c68ac0dee4bb58145f8d2"};
const tasks=[["homestead","Relative homestead: confirm actual occupancy, classification and application","2026-12-31","https://www.wasecacounty.gov/m/NewsFlash/Home/Detail/414","Assessor confirmation and submitted application/receipt if eligible"],["deed","Recover current deed and legal description","","","Recorded deed and title review; mortgage releases if any"],["consent","Obtain each actual owner's administrative-assistance permission","","","Each owner's separately retained consent and scope"],["tax","Reconcile property tax statements and unpaid amounts","","https://www.wasecacounty.gov/9/Online-Services","Current statement, actual installment dates and payment receipts"],["insurance","Check insurance coverage and renewal","","","Insurer confirmation of vacancy, occupancy, utilities and intended use"],["utility","Recover utility records and arrange owner-authorized diagnosis","","","Utility status and licensed repair quotes"],["poa","Independent review of narrow agency or limited durable POA","","https://www.revisor.mn.gov/statutes/2026/cite/523.23","Executed scope and acceptance by relevant institutions, if chosen"],["office","Separate permission for registered-office use","","","Actual owner's permission and state/local eligibility review"],["trust","Independent family trust and succession consultation","","","Owner-selected advisers and actual decisions, no title transfer assumed"],["monthly","Prepare first owner report","","","Open issues, authorizations, expenditures and evidence references"]];
const choices=["Organize records and prepare forms for our review","Track property-tax, insurance and other deadlines","Request information and obtain nonbinding repair estimates where accepted","Prepare utility, insurer and assessor correspondence for our approval","Explore limited signing authority with our independent adviser","Explore a family trust with our independent adviser"];
function validate(s){
 if(!s||s.version!==1||!Array.isArray(s.rows)||s.rows.length!==tasks.length||!Array.isArray(s.owners)||s.owners.length!==2)throw Error("Invalid desk format");
 const date=x=>x===""||typeof x==="string"&&/^\d{4}-\d\d-\d\d$/.test(x)&&!isNaN(Date.parse(x+"T00:00:00Z"))&&new Date(x+"T00:00:00Z").toISOString().slice(0,10)===x;
 const ids=new Set();
 const rows=s.rows.map(r=>{if(!r||!tasks.some(t=>t[0]===r.id)||ids.has(r.id)||!["open","in-progress","submitted","confirmed","not-applicable"].includes(r.status)||!date(r.due)||typeof r.ref!=="string"||r.ref.length>300||(["confirmed","not-applicable","submitted"].includes(r.status)&&!r.ref.trim()))throw Error("Invalid task or missing evidence reference");ids.add(r.id);return {id:r.id,status:r.status,due:r.due,ref:r.ref}});
 const owners=s.owners.map(o=>{if(!o||!Array.isArray(o.choices)||o.choices.length!==choices.length||o.choices.some(x=>!["undecided","yes","no"].includes(x)))throw Error("Invalid owner choices");return {choices:[...o.choices]}});
 return {version:1,rows,owners};
}
function fresh(){return {version:1,rows:tasks.map(t=>({id:t[0],status:"open",due:t[2],ref:""})),owners:[0,1].map(()=>({choices:choices.map(()=>"undecided")}))}}
function summarize(s){const v=validate(s);return {open:v.rows.filter(r=>!["confirmed","not-applicable"].includes(r.status)).length,submitted:v.rows.filter(r=>r.status==="submitted").length,ownerAgreement:choices.map((_,i)=>v.owners.every(o=>o.choices[i]==="yes")?"both interested":v.owners.some(o=>o.choices[i]==="no")?"declined by at least one":"undecided"),actualEvidenceVerified:false,authorityGranted:false,transactionsAuthorized:false}}


// MEMORIA DOMUS 001: local projection; no transport, no canonical events.
const routes={"homestead":"administrative-paperwork","deed":"administrative-paperwork","consent":"administrative-paperwork","tax":"administrative-paperwork","insurance":"administrative-paperwork","utility":"home-maintenance","poa":"administrative-paperwork","office":"administrative-paperwork","trust":"administrative-paperwork","monthly":"administrative-paperwork"};
function project(admin,raw){
 const s=admin.validate(raw);
 return {schema:"memoria-domus-private/v1",visibility:"device-private",cards:s.rows.filter(r=>!["confirmed","not-applicable"].includes(r.status)).map(r=>({localId:r.id,category:routes[r.id],status:r.status==="submitted"?"awaiting-confirmation":r.status,deadline:r.due||null})),publicationAuthorized:false,actualEvidenceVerified:false};
}
function prepareAttention(view,id,selected){
 if(!view||view.schema!=="memoria-domus-private/v1"||selected!==true||!Object.hasOwn(routes,id)||!view.cards.some(c=>c.localId===id))throw Error("Explicit selection of open local item required");
 return {schema:"memoria-domus-attention-draft/v1",state:"HOLD",category:routes[id],text:routes[id]==="home-maintenance"?"Could someone help identify an appropriate qualified home-maintenance service?":"Could someone help with organizing paperwork or identifying the right administrative resource?",publicationAuthorized:false,authorityGranted:false};
}
function verify(admin){
 const checks=[],ok=(n,v)=>{if(!v)throw Error(n);checks.push(n)},reject=(n,f)=>{let b=false;try{f()}catch{b=true}ok(n,b)};
 const a=admin.fresh(),p=project(admin,a);
 ok("source-owned admin ten open cards",p.cards.length===10);
 a.rows[0].status="submitted";a.rows[0].ref="PRIVATE-SYNTHETIC-REF";
 const v=project(admin,a);ok("submission remains open",v.cards.find(x=>x.localId==="homestead").status==="awaiting-confirmation");
 ok("no source evidence refs or owner choices projected",!JSON.stringify(v).includes("PRIVATE-SYNTHETIC-REF")&&!Object.hasOwn(v,"owners"));
 const d=prepareAttention(v,"homestead",true);
 ok("only fixed generic category and text cross",!JSON.stringify(d).includes("homestead")&&!JSON.stringify(d).includes("2026-12-31"));
 ok("HOLD not published",d.state==="HOLD"&&!d.publicationAuthorized&&!d.authorityGranted);
 reject("no implicit selection",()=>prepareAttention(v,"homestead",false));
 a.rows[0].status="confirmed";const w=project(admin,a);
 ok("confirmed disappears from open view",w.cards.length===9);
 reject("closed item refuses new draft",()=>prepareAttention(w,"homestead",true));
 ok("private source unchanged",a.rows[0].ref==="PRIVATE-SYNTHETIC-REF");
 ok("deterministic projection",JSON.stringify(w)===JSON.stringify(project(admin,a)));
 return {checks,example:d};
}
function importAttention(raw){
 if(typeof raw!=="string"||raw.length>65536)throw Error("Backup missing or too large");
 const parsed=JSON.parse(raw);
 return project({validate},parsed);
}
function draftAttention(view,id){return prepareAttention(view,id,true)}
function checkDomestic(){
 const checks=verify({fresh,validate,summarize}).checks.slice();
 const ok=(n,v)=>{if(!v)throw Error(n);checks.push(n)},reject=(n,f)=>{let b=false;try{f()}catch{b=true}ok(n,b)};
 let a=fresh();a.rows[0].ref="PRIVATE-EVIDENCE-SENTINEL";a.owners[0].choices[0]="yes";a.privateAddress="PRIVATE-ADDRESS-SENTINEL";
 const view=importAttention(JSON.stringify(a));
 ok("import returns only projection",view.cards.length===10&&!JSON.stringify(view).includes("PRIVATE-")&&!Object.hasOwn(view,"owners"));
 ok("draft excludes dates and IDs",!JSON.stringify(draftAttention(view,"homestead")).includes("2026-12-31")&&!JSON.stringify(draftAttention(view,"homestead")).includes("homestead"));
 reject("wrong backup refused",()=>importAttention("{}"));reject("oversize refused",()=>importAttention(" ".repeat(65537)));
 a.rows[0].id="unknown";reject("unknown task refused",()=>importAttention(JSON.stringify(a)));
 return checks;
}
export {sourcePins,importAttention,draftAttention,checkDomestic};
