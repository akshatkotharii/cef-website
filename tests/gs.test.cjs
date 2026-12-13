const vm=require("vm"),fs=require("fs");
const tabs={};let mails=[];const props={SECRET:"s3cret",NOTIFY_EMAIL:"team@example.com",NOTIFY_SKIP:"Members",AUTO_REPLY:"on",REPLY_TO:"admin@cef.in"};
function mkSheet(){const g=[[]];return{grid:g,getLastColumn:()=>g[0].length,
 getRange:(r,c,nr=1,nc=1)=>({setValues(v){v[0].forEach((x,i)=>g[0][c-1+i]=x);return this},setValue(x){g[r-1][c-1]=x;return this},getValues(){return [g[r-1].slice(c-1,c-1+nc).concat(Array(Math.max(0,nc-(g[r-1].length-(c-1)))).fill(""))]},setFontWeight(){return this},setBackground(){return this},setFontColor(){return this}}),
 setFrozenRows(){},appendRow:r=>g.push(r)}}
const ctx={JSON,String,Object,Date,Math,
 PropertiesService:{getScriptProperties:()=>({getProperty:k=>props[k]})},
 LockService:{getScriptLock:()=>({waitLock(){},releaseLock(){}})},
 SpreadsheetApp:{getActiveSpreadsheet:()=>({getSheetByName:n=>tabs[n]||null,insertSheet:n=>tabs[n]=mkSheet(),getUrl:()=>"https://sheet"})},
 MailApp:{sendEmail:o=>mails.push(o)},ContentService:{MimeType:{JSON:"json"},createTextOutput:s=>({setMimeType:()=>s})}};
vm.createContext(ctx);vm.runInContext(fs.readFileSync("apps-script/Code.gs","utf8"),ctx);
const post=o=>JSON.parse(ctx.doPost({postData:{contents:JSON.stringify(o)}}));
const base={secret:"s3cret",name:"Raj <b>",email:"raj@x.in",title:"Partner with us"};
const r1=post({...base,secret:"bad",sheet:"Partners",headers:["Name"],values:["x"]});
post({...base,sheet:"Partners",headers:["Name","Email","Note"],values:["Raj","raj@x.in","=SUM(1)"],pairs:[["Name","Raj <b>"]]});
post({...base,sheet:"Partners",headers:["Name","Email","New Q"],values:["Raj2","r2@x.in","ans"],pairs:[]});
post({...base,sheet:"Members",headers:["Name"],values:["Asha"],email:"asha@x.in",ack:{subject:"Welcome to Clean Energy Forum",first:"Asha",text:"Hi",steps:["One"],whatsapp:"",site:"https://cleanenergyforum.in"}});
const P=tabs.Partners.grid;
const ok=[r1.ok===false,P[0].join("|")==="Submitted|Status|Name|Email|Note|New Q",P[1][1]==="New"&&P[1][2]==="Raj"&&P[1][4]==="'=SUM(1)",P[2][5]==="ans"&&P[2][4]==="",!!tabs.Members,mails.length===3,mails[2].to==="asha@x.in"&&mails[2].replyTo==="admin@cef.in"&&mails[2].htmlBody.includes("Hi Asha"),mails[0].replyTo==="raj@x.in",mails[0].subject==="[CEF Partners] Raj <b>",mails[0].htmlBody.includes("Raj &lt;b&gt;")];
console.log("gs tests:",ok.filter(Boolean).length,"/",ok.length,ok.map((x,i)=>x?"":"#"+i).join(""));
