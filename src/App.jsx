import { useState, useEffect, useRef } from "react";
import { SpeedInsights } from "@vercel/speed-insights/react";

/* ═══════════════════ CONSTANTS ═══════════════════ */

var THEMES = {
  forest: { name:"포레스트", emoji:"🌿", primary:"#4a7c59", primaryLight:"#e8f0e4", primaryMid:"#b8d4b0", accent:"#2d5a3f", bg:"#f7f9f5", card:"#ffffff", warm:"#f0f5ed", text:"#2c3e2d", textL:"#6b7e6c", bdr:"#d4e2cf" },
  blossom: { name:"블로썸", emoji:"🌸", primary:"#c97b8b", primaryLight:"#fdf0f3", primaryMid:"#e8c4cd", accent:"#a15568", bg:"#fef8f9", card:"#ffffff", warm:"#fdf0f3", text:"#4a2c35", textL:"#8a6b73", bdr:"#f0d5dc" },
  ocean: { name:"오션", emoji:"🌊", primary:"#5b8fa8", primaryLight:"#e6f1f6", primaryMid:"#a8ced9", accent:"#3a6d85", bg:"#f5f9fb", card:"#ffffff", warm:"#e6f1f6", text:"#2a3d47", textL:"#6a8490", bdr:"#c8dde6" },
  autumn: { name:"어텀", emoji:"🍂", primary:"#b8865c", primaryLight:"#faf3ec", primaryMid:"#dcc4a8", accent:"#8f6340", bg:"#fdf9f4", card:"#ffffff", warm:"#f7eee2", text:"#3e2e1e", textL:"#8a7560", bdr:"#e6d5c1" },
  lavender: { name:"라벤더", emoji:"🪻", primary:"#8e7bb5", primaryLight:"#f2eef9", primaryMid:"#c9bfdf", accent:"#6b5a94", bg:"#f9f7fc", card:"#ffffff", warm:"#f0ecf7", text:"#332b45", textL:"#7a7090", bdr:"#ddd5ec" },
};
var MO = ["1월","2월","3월","4월","5월","6월","7월","8월","9월","10월","11월","12월"];
var MO_EN = ["January","February","March","April","May","June","July","August","September","October","November","December"];
var DEF_CATS = ["책","음식","요리","간식","노래","옷","문화생활","콘텐츠","채널","공간","구매","질문","도전"];
var CAT_E = {"책":"📖","음식":"🍽️","요리":"🧑‍🍳","간식":"🍰","노래":"🎵","옷":"👔","문화생활":"🎭","콘텐츠":"📺","채널":"📡","공간":"📍","구매":"🛒","질문":"❓","도전":"🔥"};
var REPORT_DEFS = [
  { id:"q1", label:"Q1", sub:"1분기", months:[0,1,2], deadlineMonth:2, deadlineDay:31, emoji:"🌱" },
  { id:"q2", label:"Q2", sub:"2분기", months:[3,4,5], deadlineMonth:5, deadlineDay:30, emoji:"☀️" },
  { id:"q3", label:"Q3", sub:"3분기", months:[6,7,8], deadlineMonth:8, deadlineDay:30, emoji:"🍁" },
  { id:"q4", label:"Q4", sub:"4분기", months:[9,10,11], deadlineMonth:11, deadlineDay:31, emoji:"❄️" },
  { id:"h1", label:"상반기", sub:"1~6월", months:[0,1,2,3,4,5], deadlineMonth:5, deadlineDay:30, emoji:"🌤️" },
  { id:"h2", label:"하반기", sub:"7~12월", months:[6,7,8,9,10,11], deadlineMonth:11, deadlineDay:31, emoji:"🌙" },
  { id:"annual", label:"연간", sub:"1~12월", months:[0,1,2,3,4,5,6,7,8,9,10,11], deadlineMonth:11, deadlineDay:31, emoji:"⭐" },
];

/* ═══════════════════ HELPERS ═══════════════════ */

function freshMonth() { return { photos:[], picks:{}, customCategories:[], praise:[], reflect:[], happiness:[], selfDiscovery:[], oneSentence:"", nextMonthGoals:[] }; }
function getSuffix(n) { if(!n)return"은"; var c=n.charCodeAt(n.length-1); if(c<0xAC00||c>0xD7A3)return"은"; return(c-0xAC00)%28===0?"는":"은"; }
async function sLoad(k) { try { var v=localStorage.getItem(k); return v?JSON.parse(v):null; } catch(e) { return null; } }
async function sSave(k,v) { try { localStorage.setItem(k,JSON.stringify(v)); } catch(e) { console.error(e); } }
async function sDel(k) { try { localStorage.removeItem(k); } catch(e) { console.error(e); } }
function isUnlocked(def,year) { var now=new Date(); return now>=new Date(year,def.deadlineMonth,def.deadlineDay,23,59,59); }
function hasMD(md,y,mi) { var d=md[y+"-"+mi]; return d&&(d.oneSentence||(d.praise&&d.praise.length>0)||(d.happiness&&d.happiness.length>0)||(d.selfDiscovery&&d.selfDiscovery.length>0)); }

function gatherForReport(md, year, months) {
  var sentences=[], selfs=[], happy=[], praise=[], reflect=[], picks={};
  for(var i=0;i<months.length;i++){
    var mi=months[i]; var d=md[year+"-"+mi]; if(!d)continue;
    if(d.oneSentence) sentences.push({month:mi,text:d.oneSentence});
    if(d.selfDiscovery) for(var j=0;j<d.selfDiscovery.length;j++) selfs.push({month:mi,text:d.selfDiscovery[j]});
    if(d.happiness) for(var j=0;j<d.happiness.length;j++) happy.push({month:mi,text:d.happiness[j]});
    if(d.praise) for(var j=0;j<d.praise.length;j++) praise.push({month:mi,text:d.praise[j]});
    if(d.reflect) for(var j=0;j<d.reflect.length;j++) reflect.push({month:mi,text:d.reflect[j]});
    if(d.picks){ var cats=Object.keys(d.picks); for(var j=0;j<cats.length;j++){ var items=d.picks[cats[j]]; if(items&&items.length>0){ if(!picks[cats[j]])picks[cats[j]]=[]; for(var k=0;k<items.length;k++) picks[cats[j]].push({month:mi,text:items[k]}); }}}
  }
  return {sentences:sentences,selfs:selfs,happy:happy,praise:praise,reflect:reflect,picks:picks};
}

/* ═══════════════════ SHARED UI ═══════════════════ */

function Sec({title,emoji,children,t,sx}) {
  return(<div style={Object.assign({},{background:t.card,borderRadius:18,padding:"20px 18px",border:"1px solid "+t.bdr,boxShadow:"0 2px 10px "+t.primary+"06"},sx||{})}>
    <h3 style={{display:"flex",alignItems:"center",gap:8,fontSize:15.5,fontWeight:700,color:t.text,margin:"0 0 12px",fontFamily:"'Noto Serif KR',serif"}}><span style={{fontSize:18}}>{emoji}</span>{title}</h3>
    {children}</div>);
}

function ListEditor({items,onChange,t,ph}) {
  var _a=useState(""),d=_a[0],setD=_a[1];
  var add=function(){if(d.trim()){onChange([].concat(items,[d.trim()]));setD("");}};
  return(<div>
    {items.map(function(x,i){return(<div key={i} style={{display:"flex",alignItems:"flex-start",gap:8,marginBottom:5,padding:"7px 11px",background:t.warm,borderRadius:9}}>
      <span style={{color:t.primary,marginTop:1,fontSize:12}}>•</span>
      <span style={{flex:1,fontSize:13,color:t.text,lineHeight:1.6,wordBreak:"break-word"}}>{x}</span>
      <button onClick={function(){onChange(items.filter(function(_,j){return j!==i;}));}} style={{background:"none",border:"none",color:t.textL,cursor:"pointer",fontSize:14,padding:"0 2px",opacity:.4}}>×</button>
    </div>);})}
    <div style={{display:"flex",gap:6,marginTop:4}}>
      <input value={d} onChange={function(e){setD(e.target.value);}} placeholder={ph||"내용을 입력하세요"} onKeyDown={function(e){if(e.key==="Enter")add();}}
        style={{flex:1,padding:"8px 11px",borderRadius:8,border:"1.5px solid "+t.bdr,fontSize:13,fontFamily:"'Pretendard',sans-serif",background:t.card,color:t.text,outline:"none"}}/>
      <button onClick={add} style={{padding:"8px 13px",borderRadius:8,border:"none",background:t.primary,color:"#fff",fontSize:12.5,cursor:"pointer",fontWeight:600,fontFamily:"'Pretendard',sans-serif"}}>추가</button>
    </div></div>);
}

function PhotoArea({photos,onChange,t}) {
  var ref=useRef(null);
  var upload=function(e){var files=Array.from(e.target.files||[]);var room=10-photos.length;if(room<=0)return;files.slice(0,room).forEach(function(f){var reader=new FileReader();reader.onload=function(ev){onChange(function(prev){return prev.concat([ev.target.result]).slice(0,10);});};reader.readAsDataURL(f);});e.target.value="";};
  if(photos.length===0)return(<div><button onClick={function(){if(ref.current)ref.current.click();}} style={{width:"100%",padding:"32px",borderRadius:14,border:"2px dashed "+t.bdr,background:t.warm,cursor:"pointer",color:t.textL,fontSize:13.5,fontFamily:"'Pretendard',sans-serif"}}>📷 클릭해서 사진을 업로드하세요 (최대 10장)</button><input ref={ref} type="file" accept="image/*" multiple onChange={upload} style={{display:"none"}}/></div>);
  return(<div>
    <div style={{display:"grid",gridTemplateColumns:photos.length===1?"1fr":photos.length<=4?"1fr 1fr":"repeat(5,1fr)",gap:5}}>
      {photos.map(function(p,i){return(<div key={i} style={{position:"relative",borderRadius:10,overflow:"hidden",aspectRatio:photos.length===1?"16/9":"1/1"}}><img src={p} alt="" style={{width:"100%",height:"100%",objectFit:"cover",display:"block"}}/><button onClick={function(){onChange(photos.filter(function(_,j){return j!==i;}));}} style={{position:"absolute",top:3,right:3,background:"rgba(0,0,0,.55)",color:"#fff",border:"none",borderRadius:6,padding:"2px 7px",cursor:"pointer",fontSize:11}}>×</button></div>);})}
    </div>
    {photos.length<10&&(<button onClick={function(){if(ref.current)ref.current.click();}} style={{marginTop:8,padding:"7px 14px",borderRadius:9,border:"1.5px dashed "+t.bdr,background:"transparent",cursor:"pointer",color:t.textL,fontSize:12,fontFamily:"'Pretendard',sans-serif"}}>{"+ 사진 추가 ("+photos.length+"/10)"}</button>)}
    <input ref={ref} type="file" accept="image/*" multiple onChange={upload} style={{display:"none"}}/>
  </div>);
}

function PicksArea({picks,onChange,cats,t}) {
  var _a=useState(null),active=_a[0],setActive=_a[1]; var _b=useState(""),d=_b[0],setD=_b[1];
  var addItem=function(cat){if(!d.trim())return;var cur=picks[cat]||[];if(cur.length>=4)return;var np=Object.assign({},picks);np[cat]=cur.concat([d.trim()]);onChange(np);setD("");};
  var rmItem=function(cat,idx){var np=Object.assign({},picks);np[cat]=(picks[cat]||[]).filter(function(_,i){return i!==idx;});onChange(np);};
  return(<div>
    <div style={{display:"flex",flexWrap:"wrap",gap:6,marginBottom:14}}>
      {cats.map(function(cat){var items=picks[cat]||[];var on=active===cat;
        return(<button key={cat} onClick={function(){setActive(on?null:cat);setD("");}} style={{padding:"6px 13px",borderRadius:20,border:on?"2px solid "+t.primary:items.length>0?"1.5px solid "+t.primaryMid:"1.5px solid "+t.bdr,background:on?t.primaryLight:items.length>0?t.primaryLight+"88":"transparent",cursor:"pointer",fontSize:12.5,fontFamily:"'Pretendard',sans-serif",color:items.length>0?t.accent:t.textL,fontWeight:items.length>0?600:400,display:"flex",alignItems:"center",gap:4,transition:"all .15s"}}>
          <span style={{fontSize:13}}>{CAT_E[cat]||"🏷️"}</span>{cat}{items.length>0&&<span style={{background:t.primary,color:"#fff",borderRadius:10,padding:"0px 6px",fontSize:10.5,fontWeight:700,marginLeft:1}}>{items.length}</span>}
        </button>);})}</div>
    {active&&(<div style={{background:t.warm,borderRadius:14,padding:"14px 16px",border:"1px solid "+t.bdr}}>
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:10}}><span style={{fontSize:14.5,fontWeight:700,color:t.text}}>{(CAT_E[active]||"🏷️")+" "+active}</span><span style={{fontSize:11.5,color:t.textL}}>{(picks[active]||[]).length+"/4"}</span></div>
      <div style={{display:"flex",flexWrap:"wrap",gap:6,marginBottom:(picks[active]||[]).length<4?10:0}}>
        {(picks[active]||[]).map(function(x,i){return(<span key={i} style={{padding:"5px 11px",borderRadius:16,background:t.card,color:t.accent,fontSize:12.5,display:"inline-flex",alignItems:"center",gap:5,border:"1px solid "+t.bdr}}>{x}<button onClick={function(){rmItem(active,i);}} style={{background:"none",border:"none",color:t.textL,cursor:"pointer",fontSize:13,padding:0,lineHeight:1}}>×</button></span>);})}</div>
      {(picks[active]||[]).length<4&&(<div style={{display:"flex",gap:6}}>
        <input value={d} onChange={function(e){setD(e.target.value);}} placeholder={active+" 항목 추가 (최대 4개)"} onKeyDown={function(e){if(e.key==="Enter")addItem(active);}} style={{flex:1,padding:"8px 11px",borderRadius:8,border:"1.5px solid "+t.bdr,fontSize:13,fontFamily:"'Pretendard',sans-serif",background:t.card,color:t.text,outline:"none"}}/>
        <button onClick={function(){addItem(active);}} style={{padding:"8px 13px",borderRadius:8,border:"none",background:t.primary,color:"#fff",fontSize:12.5,cursor:"pointer",fontWeight:600,fontFamily:"'Pretendard',sans-serif"}}>추가</button></div>)}
    </div>)}</div>);
}

/* ═══════════════════ ONBOARDING ═══════════════════ */

function Onboarding({onDone}) {
  var _a=useState(""),name=_a[0],setName=_a[1]; var _b=useState("forest"),sel=_b[0],setSel=_b[1]; var _c=useState(1),step=_c[0],setStep=_c[1]; var t=THEMES[sel];
  if(step===1) return(
    <div style={{minHeight:"100vh",background:"linear-gradient(135deg,"+t.bg+","+t.warm+","+t.primaryLight+")",display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"'Noto Serif KR',Georgia,serif",transition:"background .6s"}}>
      <div style={{background:t.card,borderRadius:24,padding:"48px 40px",maxWidth:460,width:"90%",boxShadow:"0 8px 40px "+t.primary+"15",border:"1px solid "+t.bdr,textAlign:"center"}}>
        <div style={{fontSize:40,marginBottom:8}}>📔</div>
        <h1 style={{color:t.text,fontSize:26,fontWeight:600,margin:"0 0 8px"}}>나의 월간 회고 저널</h1>
        <p style={{color:t.textL,fontSize:15,margin:"0 0 32px",lineHeight:1.7,fontFamily:"'Pretendard',sans-serif"}}>매달 나를 돌아보고, 기록하고, 성장하는 공간</p>
        <label style={{display:"block",textAlign:"left",color:t.textL,fontSize:13,marginBottom:8,fontFamily:"'Pretendard',sans-serif"}}>회고 저널에서 사용할 이름</label>
        <input value={name} onChange={function(e){setName(e.target.value);}} placeholder="이름을 입력해주세요" onKeyDown={function(e){if(e.key==="Enter"&&name.trim())setStep(2);}} style={{width:"100%",boxSizing:"border-box",padding:"14px 16px",borderRadius:12,border:"1.5px solid "+t.bdr,fontSize:16,fontFamily:"'Pretendard',sans-serif",outline:"none",background:t.bg,color:t.text}}/>
        <button onClick={function(){if(name.trim())setStep(2);}} disabled={!name.trim()} style={{marginTop:20,width:"100%",padding:"14px",borderRadius:12,border:"none",background:name.trim()?t.primary:t.bdr,color:"#fff",fontSize:16,fontWeight:600,cursor:name.trim()?"pointer":"default",fontFamily:"'Pretendard',sans-serif"}}>다음</button>
      </div></div>);
  return(
    <div style={{minHeight:"100vh",background:"linear-gradient(135deg,"+t.bg+","+t.warm+","+t.primaryLight+")",display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"'Noto Serif KR',Georgia,serif",transition:"background .6s"}}>
      <div style={{background:t.card,borderRadius:24,padding:"48px 40px",maxWidth:460,width:"90%",boxShadow:"0 8px 40px "+t.primary+"15",border:"1px solid "+t.bdr,textAlign:"center"}}>
        <h2 style={{color:t.text,fontSize:22,fontWeight:600,margin:"0 0 8px"}}>{name+"님의 테마를 골라주세요"}</h2>
        <p style={{color:t.textL,fontSize:14,margin:"0 0 28px",fontFamily:"'Pretendard',sans-serif"}}>나중에 설정에서 바꿀 수 있어요</p>
        <div style={{display:"flex",flexDirection:"column",gap:10,marginBottom:28}}>
          {Object.entries(THEMES).map(function(entry){var k=entry[0];var th=entry[1];return(
            <button key={k} onClick={function(){setSel(k);}} style={{display:"flex",alignItems:"center",gap:14,padding:"14px 18px",borderRadius:14,border:sel===k?"2.5px solid "+th.primary:"1.5px solid "+th.bdr,background:sel===k?th.primaryLight:th.card,cursor:"pointer",fontFamily:"'Pretendard',sans-serif"}}>
              <span style={{fontSize:24}}>{th.emoji}</span><span style={{fontWeight:600,color:th.text,fontSize:15}}>{th.name}</span>
              <div style={{marginLeft:"auto",display:"flex",gap:4}}>{[th.primary,th.primaryMid,th.primaryLight].map(function(c,i){return <div key={i} style={{width:20,height:20,borderRadius:"50%",background:c,border:"1px solid "+th.bdr}}/>;})}</div>
            </button>);})}</div>
        <div style={{display:"flex",gap:10}}>
          <button onClick={function(){setStep(1);}} style={{flex:1,padding:"14px",borderRadius:12,border:"1.5px solid "+t.bdr,background:t.card,color:t.text,fontSize:15,fontWeight:600,cursor:"pointer",fontFamily:"'Pretendard',sans-serif"}}>이전</button>
          <button onClick={function(){onDone(name.trim(),sel);}} style={{flex:2,padding:"14px",borderRadius:12,border:"none",background:t.primary,color:"#fff",fontSize:15,fontWeight:600,cursor:"pointer",fontFamily:"'Pretendard',sans-serif"}}>시작하기 ✨</button>
        </div></div></div>);
}

/* ═══════════════════ MONTHLY EDITOR ═══════════════════ */

function Editor({year,month,data,setData,theme,userName,cats,onBack}) {
  var t=THEMES[theme]; var up=function(k,v){var next=Object.assign({},data);next[k]=v;setData(next);}; var suffix=getSuffix(userName);
  return(
    <div style={{minHeight:"100vh",background:"linear-gradient(180deg,"+t.warm+","+t.bg+" 300px)",fontFamily:"'Pretendard',sans-serif"}}>
      <div style={{maxWidth:720,margin:"0 auto",padding:"20px 16px 60px"}}>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:22,paddingTop:8}}>
          <button onClick={onBack} style={{background:t.card,border:"1.5px solid "+t.bdr,borderRadius:12,padding:"10px 18px",cursor:"pointer",color:t.text,fontSize:14,fontWeight:600,fontFamily:"'Pretendard',sans-serif"}}>← 홈으로</button>
          <div style={{textAlign:"right"}}><div style={{fontSize:13,color:t.textL}}>{year+"년"}</div><div style={{fontSize:26,fontWeight:700,color:t.text,fontFamily:"'Noto Serif KR',serif"}}>{MO[month]+" 회고"}</div></div>
        </div>
        <Sec title="이달의 사진" emoji="📷" t={t} sx={{marginBottom:14}}><PhotoArea photos={data.photos||[]} onChange={function(v){if(typeof v==="function"){up("photos",v(data.photos||[]));}else{up("photos",v);}}} t={t}/></Sec>
        <Sec title="이달의 PICK" emoji="⭐" t={t} sx={{marginBottom:14}}><PicksArea picks={data.picks||{}} onChange={function(v){up("picks",v);}} cats={cats} t={t}/></Sec>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:14}}>
          <Sec title="칭찬합니다!" emoji="👏" t={t}><ListEditor items={data.praise||[]} onChange={function(v){up("praise",v);}} t={t} ph="나를 칭찬할 점"/></Sec>
          <Sec title="반성합니다!" emoji="💭" t={t}><ListEditor items={data.reflect||[]} onChange={function(v){up("reflect",v);}} t={t} ph="반성할 점"/></Sec>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:14}}>
          <Sec title={MO[month]+"의 행복"} emoji="☀️" t={t}><ListEditor items={data.happiness||[]} onChange={function(v){up("happiness",v);}} t={t} ph="행복했던 순간"/></Sec>
          <Sec title={"나 "+userName+suffix} emoji="🪞" t={t}><ListEditor items={data.selfDiscovery||[]} onChange={function(v){up("selfDiscovery",v);}} t={t} ph="이번 달 발견한 나의 모습"/></Sec>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
          <Sec title="이달의 한 문장" emoji="✏️" t={t}><textarea value={data.oneSentence||""} onChange={function(e){up("oneSentence",e.target.value);}} placeholder="이번 달을 한 문장으로 정리해주세요" rows={3} style={{width:"100%",boxSizing:"border-box",padding:"12px 14px",borderRadius:11,border:"1.5px solid "+t.bdr,fontSize:14,fontFamily:"'Noto Serif KR',serif",background:t.warm,color:t.text,outline:"none",resize:"vertical",lineHeight:1.8}}/></Sec>
          <Sec title="다음 달 목표/다짐" emoji="🎯" t={t}><ListEditor items={data.nextMonthGoals||[]} onChange={function(v){up("nextMonthGoals",v);}} t={t} ph="다음 달 목표나 다짐"/></Sec>
        </div>
      </div></div>);
}

/* ═══════════════════ MONTH CARD ═══════════════════ */

function MonthCard({month,data,theme,onClick,year}) {
  var t=THEMES[theme]; var has=data&&(data.oneSentence||(data.praise&&data.praise.length>0)||(data.happiness&&data.happiness.length>0));
  var thumb=data&&data.photos&&data.photos[0]; var _a=useState(false),hover=_a[0],setHover=_a[1];
  return(
    <button onClick={onClick} onMouseEnter={function(){setHover(true);}} onMouseLeave={function(){setHover(false);}}
      style={{background:has?t.card:t.warm+"88",border:"1.5px solid "+(has?t.primaryMid:t.bdr),borderRadius:18,padding:0,cursor:"pointer",textAlign:"left",transition:"all .25s",position:"relative",overflow:"hidden",fontFamily:"'Pretendard',sans-serif",minHeight:thumb?175:135,display:"flex",flexDirection:"column",transform:hover?"translateY(-3px)":"none",boxShadow:hover?"0 8px 24px "+t.primary+"18":"none"}}>
      {thumb&&<div style={{width:"100%",height:85,overflow:"hidden"}}><img src={thumb} alt="" style={{width:"100%",height:"100%",objectFit:"cover",display:"block"}}/></div>}
      <div style={{padding:"14px 16px",flex:1,display:"flex",flexDirection:"column",justifyContent:"space-between"}}>
        {has&&!thumb&&<div style={{position:"absolute",top:12,right:14,width:8,height:8,borderRadius:"50%",background:t.primary,opacity:.7}}/>}
        <div><div style={{fontSize:11.5,color:t.textL}}>{year}</div><div style={{fontSize:19,fontWeight:700,color:t.text}}>{MO[month]}</div><div style={{fontSize:10.5,color:t.textL,letterSpacing:.5}}>{MO_EN[month]}</div></div>
        {has&&data.oneSentence?<p style={{fontSize:11.5,color:t.textL,margin:"8px 0 0",lineHeight:1.6,overflow:"hidden",display:"-webkit-box",WebkitLineClamp:2,WebkitBoxOrient:"vertical"}}>{"\u201C"+data.oneSentence+"\u201D"}</p>
        :<p style={{fontSize:11,color:t.bdr,margin:"8px 0 0",fontStyle:"italic"}}>아직 작성 전이에요</p>}
      </div></button>);
}

/* ═══════════════════ REPORT CARD ═══════════════════ */

function ReportCard({def,year,monthsData,report,theme,onGenerate,onView}) {
  var t=THEMES[theme]; var unlocked=isUnlocked(def,year);
  var hasData=false; for(var i=0;i<def.months.length;i++){if(hasMD(monthsData,year,def.months[i])){hasData=true;break;}}
  var done=!!report; var _a=useState(false),hover=_a[0],setHover=_a[1];
  var status=!unlocked?"locked":done?"done":hasData?"ready":"nodata";
  var sl=status==="locked"?"🔒 아직 잠겨있어요":status==="done"?"✅ 생성 완료":status==="ready"?"✨ 생성 가능":"📝 작성된 회고가 없어요";
  return(
    <div onMouseEnter={function(){setHover(true);}} onMouseLeave={function(){setHover(false);}}
      style={{background:status==="locked"?t.warm+"66":t.card,border:"1.5px solid "+(status==="done"||status==="ready"?t.primaryMid:t.bdr),borderRadius:18,padding:"22px 20px",transition:"all .25s",opacity:status==="locked"?.6:1,transform:hover&&status!=="locked"?"translateY(-2px)":"none",boxShadow:hover&&status!=="locked"?"0 6px 20px "+t.primary+"15":"none"}}>
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:12}}>
        <div style={{display:"flex",alignItems:"center",gap:10}}><span style={{fontSize:24}}>{def.emoji}</span><div><div style={{fontSize:17,fontWeight:700,color:t.text,fontFamily:"'Noto Serif KR',serif"}}>{def.label}</div><div style={{fontSize:12,color:t.textL}}>{def.sub}</div></div></div>
        <span style={{fontSize:11.5,color:status==="done"?t.primary:status==="ready"?t.accent:t.textL,fontWeight:600}}>{sl}</span>
      </div>
      {status==="locked"&&<p style={{margin:0,fontSize:12.5,color:t.textL,fontStyle:"italic"}}>{(def.deadlineMonth+1)+"/"+def.deadlineDay+" 이후 생성 가능"}</p>}
      {status==="nodata"&&<p style={{margin:0,fontSize:12.5,color:t.textL}}>해당 기간의 월간 회고를 먼저 작성해주세요</p>}
      {status==="ready"&&<button onClick={onGenerate} style={{width:"100%",padding:"12px",borderRadius:12,border:"none",background:t.primary,color:"#fff",fontSize:14,fontWeight:600,cursor:"pointer",fontFamily:"'Pretendard',sans-serif",marginTop:4}}>✨ 리포트 만들기</button>}
      {status==="done"&&<div style={{display:"flex",gap:8,marginTop:4}}>
        <button onClick={onView} style={{flex:2,padding:"12px",borderRadius:12,border:"none",background:t.primary,color:"#fff",fontSize:14,fontWeight:600,cursor:"pointer",fontFamily:"'Pretendard',sans-serif"}}>리포트 보기</button>
        <button onClick={onGenerate} style={{flex:1,padding:"12px",borderRadius:12,border:"1.5px solid "+t.bdr,background:t.card,color:t.textL,fontSize:13,cursor:"pointer",fontFamily:"'Pretendard',sans-serif"}}>수정하기</button>
      </div>}
    </div>);
}

/* ═══════════════════ REPORT WIZARD ═══════════════════ */

function WizardProgress({step,total,t}) {
  return(<div style={{display:"flex",gap:4,marginBottom:28}}>
    {Array.from({length:total}).map(function(_,i){return <div key={i} style={{flex:1,height:4,borderRadius:2,background:i<=step?t.primary:t.bdr,transition:"background .3s"}}/>;})}</div>);
}

function ReportWizard({def,year,monthsData,userName,theme,onComplete,onCancel,existingReport}) {
  var t=THEMES[theme]; var gathered=gatherForReport(monthsData,year,def.months);
  var ex=existingReport||{};
  var _a=useState(0),step=_a[0],setStep=_a[1];
  var _b=useState(ex.oneSentence||""),oneSentence=_b[0],setOneSentence=_b[1];
  var _c=useState(ex.selSelfs||[]),selSelfs=_c[0],setSelSelfs=_c[1];
  var _d=useState(ex.selfMemo||""),selfMemo=_d[0],setSelfMemo=_d[1];
  var _e=useState(ex.selHappy||[]),selHappy=_e[0],setSelHappy=_e[1];
  var _f=useState(ex.happyMemo||""),happyMemo=_f[0],setHappyMemo=_f[1];
  var _g=useState(ex.praiseMemo||""),praiseMemo=_g[0],setPraiseMemo=_g[1];
  var _h=useState(ex.pickMemo||""),pickMemo=_h[0],setPickMemo=_h[1];

  var toggleSelf=function(idx){var s=[].concat(selSelfs);var pos=s.indexOf(idx);if(pos>=0)s.splice(pos,1);else if(s.length<10)s.push(idx);setSelSelfs(s);};
  var toggleHappy=function(idx){var s=[].concat(selHappy);var pos=s.indexOf(idx);if(pos>=0)s.splice(pos,1);else if(s.length<10)s.push(idx);setSelHappy(s);};

  var pickCats=Object.keys(gathered.picks);

  var btnStyle=function(primary){return{padding:"14px 24px",borderRadius:12,border:primary?"none":"1.5px solid "+t.bdr,background:primary?t.primary:t.card,color:primary?"#fff":t.text,fontSize:15,fontWeight:600,cursor:"pointer",fontFamily:"'Pretendard',sans-serif"};};
  var memoStyle={width:"100%",boxSizing:"border-box",padding:"14px",borderRadius:12,border:"1.5px solid "+t.bdr,fontSize:14,fontFamily:"'Pretendard',sans-serif",background:t.warm,color:t.text,outline:"none",resize:"vertical",lineHeight:1.8,marginTop:14};

  var stepContent;

  if(step===0) {
    stepContent=(<div>
      <h2 style={{fontSize:20,fontWeight:700,color:t.text,margin:"0 0 6px",fontFamily:"'Noto Serif KR',serif"}}>✏️ 이 기간의 한 문장</h2>
      <p style={{color:t.textL,fontSize:13.5,margin:"0 0 20px",lineHeight:1.7}}>월별 한 문장을 보고, 이 기간을 종합하는 새로운 한 문장을 써보세요.</p>
      {gathered.sentences.length>0?gathered.sentences.map(function(s,i){return(
        <div key={i} style={{padding:"14px 16px",background:t.warm,borderRadius:12,marginBottom:8,border:"1px solid "+t.bdr}}>
          <span style={{fontSize:12,color:t.primary,fontWeight:700}}>{MO[s.month]}</span>
          <p style={{margin:"4px 0 0",fontSize:14,color:t.text,lineHeight:1.7}}>{"\u201C"+s.text+"\u201D"}</p>
        </div>);}):<p style={{color:t.textL,fontSize:13,fontStyle:"italic"}}>작성된 한 문장이 없어요</p>}
      <textarea value={oneSentence} onChange={function(e){setOneSentence(e.target.value);}} placeholder="이 기간을 종합하는 한 문장을 써보세요" rows={2} style={memoStyle}/>
      <p style={{color:t.textL,fontSize:12,marginTop:6}}>마지막 단계에서 수정할 수 있어요</p>
    </div>);
  } else if(step===1) {
    stepContent=(<div>
      <h2 style={{fontSize:20,fontWeight:700,color:t.text,margin:"0 0 6px",fontFamily:"'Noto Serif KR',serif"}}>🪞 나는 이런 사람이었다</h2>
      <p style={{color:t.textL,fontSize:13.5,margin:"0 0 20px",lineHeight:1.7}}>{"가장 공감되는 항목을 골라보세요. ("+selSelfs.length+"/10)"}</p>
      {gathered.selfs.length>0?gathered.selfs.map(function(s,i){var on=selSelfs.indexOf(i)>=0;return(
        <button key={i} onClick={function(){toggleSelf(i);}} style={{display:"flex",alignItems:"flex-start",gap:10,width:"100%",textAlign:"left",padding:"12px 14px",background:on?t.primaryLight:t.warm,borderRadius:10,marginBottom:6,border:on?"2px solid "+t.primary:"1.5px solid "+t.bdr,cursor:"pointer",fontFamily:"'Pretendard',sans-serif",transition:"all .15s"}}>
          <span style={{fontSize:16,marginTop:1}}>{on?"✅":"⬜"}</span>
          <div><span style={{fontSize:11,color:t.primary,fontWeight:600}}>{MO[s.month]}</span><p style={{margin:"2px 0 0",fontSize:13.5,color:t.text,lineHeight:1.6}}>{s.text}</p></div>
        </button>);}):<p style={{color:t.textL,fontSize:13,fontStyle:"italic"}}>작성된 항목이 없어요</p>}
      <textarea value={selfMemo} onChange={function(e){setSelfMemo(e.target.value);}} placeholder="고르면서 어떤 생각이 들었나요?" rows={3} style={memoStyle}/>
    </div>);
  } else if(step===2) {
    stepContent=(<div>
      <h2 style={{fontSize:20,fontWeight:700,color:t.text,margin:"0 0 6px",fontFamily:"'Noto Serif KR',serif"}}>☀️ 행복 아카이브</h2>
      <p style={{color:t.textL,fontSize:13.5,margin:"0 0 20px",lineHeight:1.7}}>{"가장 기억에 남는 행복을 골라보세요. ("+selHappy.length+"/10)"}</p>
      {gathered.happy.length>0?gathered.happy.map(function(s,i){var on=selHappy.indexOf(i)>=0;return(
        <button key={i} onClick={function(){toggleHappy(i);}} style={{display:"flex",alignItems:"flex-start",gap:10,width:"100%",textAlign:"left",padding:"12px 14px",background:on?t.primaryLight:t.warm,borderRadius:10,marginBottom:6,border:on?"2px solid "+t.primary:"1.5px solid "+t.bdr,cursor:"pointer",fontFamily:"'Pretendard',sans-serif",transition:"all .15s"}}>
          <span style={{fontSize:16,marginTop:1}}>{on?"✅":"⬜"}</span>
          <div><span style={{fontSize:11,color:t.primary,fontWeight:600}}>{MO[s.month]}</span><p style={{margin:"2px 0 0",fontSize:13.5,color:t.text,lineHeight:1.6}}>{s.text}</p></div>
        </button>);}):<p style={{color:t.textL,fontSize:13,fontStyle:"italic"}}>작성된 항목이 없어요</p>}
      <textarea value={happyMemo} onChange={function(e){setHappyMemo(e.target.value);}} placeholder="이 행복들을 보면서 어떤 생각이 드나요?" rows={3} style={memoStyle}/>
    </div>);
  } else if(step===3) {
    stepContent=(<div>
      <h2 style={{fontSize:20,fontWeight:700,color:t.text,margin:"0 0 6px",fontFamily:"'Noto Serif KR',serif"}}>🔄 칭찬·반성 돌아보기</h2>
      <p style={{color:t.textL,fontSize:13.5,margin:"0 0 20px",lineHeight:1.7}}>이 기간의 칭찬과 반성을 모아봤어요.</p>
      {gathered.praise.length>0&&<div style={{marginBottom:16}}>
        <h4 style={{fontSize:14,fontWeight:700,color:t.text,margin:"0 0 8px"}}>👏 칭찬 ({gathered.praise.length}개)</h4>
        {gathered.praise.map(function(s,i){return(<div key={i} style={{padding:"8px 12px",background:t.primaryLight,borderRadius:8,marginBottom:4,fontSize:13,color:t.text,lineHeight:1.6}}><span style={{fontSize:11,color:t.primary,fontWeight:600,marginRight:6}}>{MO[s.month]}</span>{s.text}</div>);})}
      </div>}
      {gathered.reflect.length>0&&<div style={{marginBottom:16}}>
        <h4 style={{fontSize:14,fontWeight:700,color:t.text,margin:"0 0 8px"}}>💭 반성 ({gathered.reflect.length}개)</h4>
        {gathered.reflect.map(function(s,i){return(<div key={i} style={{padding:"8px 12px",background:t.warm,borderRadius:8,marginBottom:4,fontSize:13,color:t.text,lineHeight:1.6}}><span style={{fontSize:11,color:t.accent,fontWeight:600,marginRight:6}}>{MO[s.month]}</span>{s.text}</div>);})}
      </div>}
      {gathered.praise.length===0&&gathered.reflect.length===0&&<p style={{color:t.textL,fontSize:13,fontStyle:"italic"}}>작성된 항목이 없어요</p>}
      <textarea value={praiseMemo} onChange={function(e){setPraiseMemo(e.target.value);}} placeholder="모아서 보니 어떤 생각이 드나요?" rows={3} style={memoStyle}/>
    </div>);
  } else if(step===4) {
    stepContent=(<div>
      <h2 style={{fontSize:20,fontWeight:700,color:t.text,margin:"0 0 6px",fontFamily:"'Noto Serif KR',serif"}}>📊 PICK 컬렉션</h2>
      <p style={{color:t.textL,fontSize:13.5,margin:"0 0 20px",lineHeight:1.7}}>이 기간 동안 고른 것들을 모아봤어요.</p>
      {pickCats.length>0?pickCats.map(function(cat){var items=gathered.picks[cat];return(
        <div key={cat} style={{marginBottom:16}}>
          <h4 style={{fontSize:14,fontWeight:700,color:t.text,margin:"0 0 8px"}}>{(CAT_E[cat]||"🏷️")+" "+cat}</h4>
          <div style={{display:"flex",flexWrap:"wrap",gap:6}}>
            {items.map(function(item,i){return(<span key={i} style={{padding:"6px 12px",borderRadius:16,background:t.primaryLight,color:t.accent,fontSize:12.5,display:"inline-flex",alignItems:"center",gap:4,border:"1px solid "+t.primaryMid}}>
              <span style={{fontSize:10,color:t.primary,fontWeight:600}}>{MO[item.month]}</span>{item.text}
            </span>);})}
          </div>
        </div>);}):<p style={{color:t.textL,fontSize:13,fontStyle:"italic"}}>작성된 PICK이 없어요</p>}
      {pickCats.length>0&&<div style={{marginTop:20}}>
        <h4 style={{fontSize:14,fontWeight:700,color:t.text,margin:"0 0 10px"}}>📅 월별 흐름</h4>
        {def.months.map(function(mi){var d=monthsData[year+"-"+mi]; if(!d||!d.picks)return null;
          var monthPicks=Object.keys(d.picks).filter(function(c){return d.picks[c]&&d.picks[c].length>0;});
          if(monthPicks.length===0)return null;
          return(<div key={mi} style={{padding:"10px 14px",background:t.warm,borderRadius:10,marginBottom:6,border:"1px solid "+t.bdr}}>
            <span style={{fontSize:12,fontWeight:700,color:t.primary}}>{MO[mi]}</span>
            <div style={{display:"flex",flexWrap:"wrap",gap:4,marginTop:4}}>
              {monthPicks.map(function(c){return d.picks[c].map(function(item,j){return(<span key={c+j} style={{padding:"3px 8px",borderRadius:10,background:t.card,fontSize:11.5,color:t.text,border:"1px solid "+t.bdr}}>{(CAT_E[c]||"🏷️")+" "+item}</span>);});})}
            </div></div>);})}
      </div>}
      <textarea value={pickMemo} onChange={function(e){setPickMemo(e.target.value);}} placeholder="나의 취향을 돌아보며..." rows={3} style={memoStyle}/>
    </div>);
  } else {
    stepContent=(<div>
      <h2 style={{fontSize:20,fontWeight:700,color:t.text,margin:"0 0 6px",fontFamily:"'Noto Serif KR',serif"}}>✅ 최종 확인</h2>
      <p style={{color:t.textL,fontSize:13.5,margin:"0 0 20px",lineHeight:1.7}}>이 한 문장으로 확정할까요? 수정할 수 있어요.</p>
      <div style={{background:t.primaryLight,borderRadius:16,padding:"24px 20px",border:"2px solid "+t.primaryMid,textAlign:"center",marginBottom:20}}>
        <textarea value={oneSentence} onChange={function(e){setOneSentence(e.target.value);}} rows={2}
          style={{width:"100%",boxSizing:"border-box",padding:"12px",borderRadius:10,border:"1.5px solid "+t.primaryMid,fontSize:16,fontFamily:"'Noto Serif KR',serif",background:"#fff",color:t.text,outline:"none",resize:"none",textAlign:"center",lineHeight:1.8}}/>
      </div>
      <div style={{background:t.warm,borderRadius:14,padding:"16px 18px",border:"1px solid "+t.bdr}}>
        <h4 style={{fontSize:14,fontWeight:700,color:t.text,margin:"0 0 10px"}}>리포트 요약</h4>
        <p style={{fontSize:12.5,color:t.textL,margin:"0 0 4px"}}>{"🪞 나는 이런 사람: "+selSelfs.length+"개 선택"+(selfMemo?" + 회고 메모":"")}</p>
        <p style={{fontSize:12.5,color:t.textL,margin:"0 0 4px"}}>{"☀️ 행복 아카이브: "+selHappy.length+"개 선택"+(happyMemo?" + 회고 메모":"")}</p>
        <p style={{fontSize:12.5,color:t.textL,margin:"0 0 4px"}}>{"🔄 칭찬·반성: 총 "+(gathered.praise.length+gathered.reflect.length)+"개"+(praiseMemo?" + 회고 메모":"")}</p>
        <p style={{fontSize:12.5,color:t.textL,margin:0}}>{"📊 PICK 컬렉션: "+pickCats.length+"개 카테고리"+(pickMemo?" + 회고 메모":"")}</p>
      </div>
    </div>);
  }

  var canNext=step===0?true:step===5?true:true;

  return(
    <div style={{minHeight:"100vh",background:"linear-gradient(180deg,"+t.warm+","+t.bg+" 300px)",fontFamily:"'Pretendard',sans-serif"}}>
      <div style={{maxWidth:640,margin:"0 auto",padding:"20px 16px 60px"}}>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:16,paddingTop:8}}>
          <button onClick={onCancel} style={{background:t.card,border:"1.5px solid "+t.bdr,borderRadius:12,padding:"10px 18px",cursor:"pointer",color:t.text,fontSize:14,fontWeight:600,fontFamily:"'Pretendard',sans-serif"}}>← 취소</button>
          <div style={{textAlign:"right"}}><div style={{fontSize:13,color:t.textL}}>{"Step "+(step+1)+"/6"}</div><div style={{fontSize:18,fontWeight:700,color:t.text,fontFamily:"'Noto Serif KR',serif"}}>{def.emoji+" "+def.label+" 리포트"}</div></div>
        </div>
        <WizardProgress step={step} total={6} t={t}/>
        <div style={{background:t.card,borderRadius:20,padding:"28px 22px",border:"1px solid "+t.bdr,boxShadow:"0 2px 12px "+t.primary+"06",marginBottom:20}}>
          {stepContent}
        </div>
        <div style={{display:"flex",justifyContent:"space-between",gap:12}}>
          {step>0?<button onClick={function(){setStep(step-1);}} style={btnStyle(false)}>이전</button>:<div/>}
          {step<5?<button onClick={function(){setStep(step+1);}} style={btnStyle(true)}>다음</button>
          :<button onClick={function(){onComplete({oneSentence:oneSentence,selSelfs:selSelfs,selfMemo:selfMemo,selHappy:selHappy,happyMemo:happyMemo,praiseMemo:praiseMemo,pickMemo:pickMemo,gathered:gathered,generatedAt:new Date().toISOString()});}} style={btnStyle(true)}>리포트 저장 ✨</button>}
        </div>
      </div></div>);
}

/* ═══════════════════ REPORT VIEW ═══════════════════ */

function MemoBlock({memo,t}) {
  if(!memo) return null;
  return(<div style={{borderLeft:"3px solid "+t.primary,paddingLeft:16,marginTop:14}}>
    <p style={{margin:0,fontSize:14,color:t.text,lineHeight:1.9,fontFamily:"'Noto Serif KR',serif",fontStyle:"italic"}}>{memo}</p>
  </div>);
}

function SectionLabel({text,emoji,t,sub}) {
  return(<div style={{marginBottom:18}}>
    <div style={{display:"flex",alignItems:"center",gap:8}}>
      <span style={{fontSize:22}}>{emoji}</span>
      <h2 style={{margin:0,fontSize:19,fontWeight:700,color:t.text,fontFamily:"'Noto Serif KR',serif"}}>{text}</h2>
    </div>
    {sub&&<p style={{margin:"4px 0 0 30px",fontSize:12.5,color:t.textL}}>{sub}</p>}
  </div>);
}

function CollapsibleSubReport({subDef,subReport,t,userName}) {
  var _a=useState(false),open=_a[0],setOpen=_a[1];
  var suffix=getSuffix(userName);
  if(!subReport) return(
    <div style={{background:t.warm+"88",borderRadius:14,padding:"16px 18px",border:"1px solid "+t.bdr,opacity:.6,marginBottom:8}}>
      <div style={{display:"flex",alignItems:"center",gap:8}}>
        <span style={{fontSize:18}}>{subDef.emoji}</span>
        <span style={{fontSize:14,fontWeight:700,color:t.text}}>{subDef.label}</span>
        <span style={{fontSize:12,color:t.textL,marginLeft:"auto",fontStyle:"italic"}}>아직 작성 전</span>
      </div>
    </div>);
  var g=subReport.gathered||{};
  var pickCats=g.picks?Object.keys(g.picks):[];
  return(
    <div style={{background:t.card,borderRadius:14,border:"1px solid "+(open?t.primaryMid:t.bdr),marginBottom:8,overflow:"hidden",transition:"border .2s"}}>
      <button onClick={function(){setOpen(!open);}} style={{width:"100%",display:"flex",alignItems:"center",gap:10,padding:"16px 18px",background:"transparent",border:"none",cursor:"pointer",fontFamily:"'Pretendard',sans-serif",textAlign:"left"}}>
        <span style={{fontSize:18}}>{subDef.emoji}</span>
        <div style={{flex:1}}>
          <span style={{fontSize:14,fontWeight:700,color:t.text}}>{subDef.label}</span>
          {subReport.oneSentence&&<p style={{margin:"2px 0 0",fontSize:12.5,color:t.textL,lineHeight:1.5}}>{"\u201C"+subReport.oneSentence+"\u201D"}</p>}
        </div>
        <span style={{fontSize:16,color:t.textL,transition:"transform .2s",transform:open?"rotate(180deg)":"rotate(0)"}}>{"\u25BE"}</span>
      </button>
      {open&&<div style={{padding:"0 18px 20px",borderTop:"1px solid "+t.bdr}}>
        {/* Sentences */}
        {g.sentences&&g.sentences.length>0&&<div style={{marginTop:16,marginBottom:16}}>
          <div style={{fontSize:12,fontWeight:700,color:t.primary,marginBottom:8}}>📝 월별 한 문장</div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:6}}>
            {g.sentences.map(function(s,i){return(<div key={i} style={{padding:"8px 10px",background:t.warm,borderRadius:8,fontSize:12.5,color:t.text,lineHeight:1.5}}>
              <span style={{fontSize:10,color:t.primary,fontWeight:700}}>{MO[s.month]+" "}</span>{s.text}
            </div>);})}
          </div>
        </div>}
        {/* Self + Happy side by side */}
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:12}}>
          {subReport.selSelfs&&subReport.selSelfs.length>0&&<div>
            <div style={{fontSize:12,fontWeight:700,color:t.primary,marginBottom:6}}>{"🪞 나 "+userName+suffix}</div>
            {subReport.selSelfs.map(function(idx,i){var s=g.selfs&&g.selfs[idx];if(!s)return null;return(
              <div key={i} style={{fontSize:12,color:t.text,lineHeight:1.5,padding:"3px 0"}}><span style={{color:t.primary,fontSize:10,fontWeight:700}}>{MO[s.month]+" "}</span>{s.text}</div>);})}
            {subReport.selfMemo&&<div style={{borderLeft:"2px solid "+t.primaryMid,paddingLeft:8,marginTop:6,fontSize:12,color:t.textL,fontStyle:"italic",lineHeight:1.5}}>{subReport.selfMemo}</div>}
          </div>}
          {subReport.selHappy&&subReport.selHappy.length>0&&<div>
            <div style={{fontSize:12,fontWeight:700,color:t.primary,marginBottom:6}}>☀️ 행복</div>
            {subReport.selHappy.map(function(idx,i){var s=g.happy&&g.happy[idx];if(!s)return null;return(
              <div key={i} style={{fontSize:12,color:t.text,lineHeight:1.5,padding:"3px 0"}}><span style={{color:t.primary,fontSize:10,fontWeight:700}}>{MO[s.month]+" "}</span>{s.text}</div>);})}
            {subReport.happyMemo&&<div style={{borderLeft:"2px solid "+t.primaryMid,paddingLeft:8,marginTop:6,fontSize:12,color:t.textL,fontStyle:"italic",lineHeight:1.5}}>{subReport.happyMemo}</div>}
          </div>}
        </div>
        {/* Praise/Reflect summary */}
        {(g.praise&&g.praise.length>0||g.reflect&&g.reflect.length>0)&&<div style={{display:"flex",gap:12,marginBottom:12}}>
          {g.praise&&g.praise.length>0&&<div style={{flex:1,background:t.primaryLight,borderRadius:10,padding:"10px 12px"}}>
            <div style={{fontSize:12,fontWeight:700,color:t.text,marginBottom:4}}>{"👏 칭찬 "+g.praise.length+"개"}</div>
            {g.praise.slice(0,3).map(function(s,i){return(<div key={i} style={{fontSize:11.5,color:t.text,lineHeight:1.5,padding:"2px 0"}}>{s.text}</div>);})}
            {g.praise.length>3&&<div style={{fontSize:11,color:t.textL,marginTop:2}}>{"...외 "+(g.praise.length-3)+"개"}</div>}
          </div>}
          {g.reflect&&g.reflect.length>0&&<div style={{flex:1,background:t.warm,borderRadius:10,padding:"10px 12px"}}>
            <div style={{fontSize:12,fontWeight:700,color:t.text,marginBottom:4}}>{"💭 반성 "+g.reflect.length+"개"}</div>
            {g.reflect.slice(0,3).map(function(s,i){return(<div key={i} style={{fontSize:11.5,color:t.text,lineHeight:1.5,padding:"2px 0"}}>{s.text}</div>);})}
            {g.reflect.length>3&&<div style={{fontSize:11,color:t.textL,marginTop:2}}>{"...외 "+(g.reflect.length-3)+"개"}</div>}
          </div>}
        </div>}
        {subReport.praiseMemo&&<div style={{borderLeft:"2px solid "+t.primaryMid,paddingLeft:8,marginBottom:12,fontSize:12,color:t.textL,fontStyle:"italic",lineHeight:1.5}}>{subReport.praiseMemo}</div>}
        {/* PICK summary */}
        {pickCats.length>0&&<div>
          <div style={{fontSize:12,fontWeight:700,color:t.primary,marginBottom:6}}>📊 PICK</div>
          <div style={{display:"flex",flexWrap:"wrap",gap:4}}>
            {pickCats.map(function(cat){return g.picks[cat].map(function(item,j){return(
              <span key={cat+j} style={{padding:"3px 8px",borderRadius:10,background:t.primaryLight,fontSize:11,color:t.accent,border:"1px solid "+t.primaryMid}}>{(CAT_E[cat]||"🏷️")+" "+item.text}</span>);});})}
          </div>
          {subReport.pickMemo&&<div style={{borderLeft:"2px solid "+t.primaryMid,paddingLeft:8,marginTop:8,fontSize:12,color:t.textL,fontStyle:"italic",lineHeight:1.5}}>{subReport.pickMemo}</div>}
        </div>}
      </div>}
    </div>);
}

var SUB_REPORT_MAP = {
  h1: ["q1","q2"],
  h2: ["q3","q4"],
  annual: ["q1","q2","h1","q3","q4","h2"],
};

function ReportView({report,def,year,theme,userName,onBack,reportsData}) {
  var t=THEMES[theme]; var g=report.gathered||{};
  var suffix=getSuffix(userName);
  var pickCats=g.picks?Object.keys(g.picks):[];
  var subIds=SUB_REPORT_MAP[def.id]||[];

  var exportPDF=function(){
    var el=document.querySelector(".report-print");
    if(!el)return;
    var html="<!DOCTYPE html><html><head><meta charset='utf-8'><title>"+def.label+" 리포트 "+year+"</title>"
      +"<link href='https://fonts.googleapis.com/css2?family=Noto+Serif+KR:wght@400;600;700&display=swap' rel='stylesheet'>"
      +"<style>body{margin:0;-webkit-print-color-adjust:exact;print-color-adjust:exact;} .no-print{display:none!important;} @media print{@page{margin:10mm;}}</style>"
      +"</head><body>"+el.outerHTML+"</body></html>";
    var blob=new Blob([html],{type:"text/html"});
    var url=URL.createObjectURL(blob);
    var w=window.open(url,"_blank");
    if(w){setTimeout(function(){w.print();},800);}else{var a=document.createElement("a");a.href=url;a.download=def.label+"_리포트_"+year+".html";document.body.appendChild(a);a.click();document.body.removeChild(a);}
    setTimeout(function(){URL.revokeObjectURL(url);},5000);
  };
  var exportJSON=function(){
    var blob=new Blob([JSON.stringify(report,null,2)],{type:"application/json"});
    var url=URL.createObjectURL(blob); var a=document.createElement("a"); a.href=url; a.download=def.label+"_리포트_"+year+".json";
    document.body.appendChild(a); a.click(); document.body.removeChild(a); URL.revokeObjectURL(url);
  };

  return(
    <div style={{minHeight:"100vh",background:t.bg,fontFamily:"'Pretendard',sans-serif"}} className="report-print">
      {/* ── NAV BAR ── */}
      <div className="no-print" style={{position:"sticky",top:0,zIndex:100,background:t.card+"ee",backdropFilter:"blur(12px)",borderBottom:"1px solid "+t.bdr,padding:"10px 20px",display:"flex",alignItems:"center",justifyContent:"space-between"}}>
        <button onClick={onBack} style={{background:"none",border:"none",cursor:"pointer",color:t.text,fontSize:14,fontWeight:600,fontFamily:"'Pretendard',sans-serif",padding:"6px 0"}}>← 리포트 목록</button>
        <div style={{display:"flex",gap:6}}>
          <button onClick={exportJSON} style={{background:t.warm,border:"1px solid "+t.bdr,borderRadius:8,padding:"6px 12px",cursor:"pointer",color:t.textL,fontSize:12,fontFamily:"'Pretendard',sans-serif"}}>📄 JSON</button>
          <button onClick={exportPDF} style={{background:t.warm,border:"1px solid "+t.bdr,borderRadius:8,padding:"6px 12px",cursor:"pointer",color:t.textL,fontSize:12,fontFamily:"'Pretendard',sans-serif"}}>🖨️ PDF</button>
        </div>
      </div>

      {/* ── HERO HEADER ── */}
      <div style={{background:"linear-gradient(180deg,"+t.primaryLight+","+t.warm+" 100%)",padding:"60px 20px 50px",textAlign:"center",borderBottom:"2px solid "+t.primaryMid}}>
        <div style={{maxWidth:700,margin:"0 auto"}}>
          <div style={{display:"inline-block",padding:"4px 16px",borderRadius:20,background:t.card,border:"1px solid "+t.primaryMid,fontSize:12,color:t.accent,fontWeight:600,marginBottom:16}}>{year+"년 "+def.sub}</div>
          <h1 style={{margin:"0 0 16px",fontSize:34,fontWeight:700,color:t.text,fontFamily:"'Noto Serif KR',serif",letterSpacing:-0.5}}>{def.emoji+" "+def.label+" 리포트"}</h1>
          {report.oneSentence&&<div style={{maxWidth:500,margin:"0 auto"}}>
            <p style={{margin:0,fontSize:20,color:t.accent,fontFamily:"'Noto Serif KR',serif",lineHeight:1.8,fontWeight:500}}>{"\u201C"+report.oneSentence+"\u201D"}</p>
          </div>}
          <div style={{fontSize:12,color:t.textL,marginTop:20}}>{userName+" \u00b7 "+new Date(report.generatedAt).toLocaleDateString("ko-KR")+" 작성"}</div>
        </div>
      </div>

      <div style={{maxWidth:820,margin:"0 auto",padding:"40px 20px 80px"}}>

        {/* ── SECTION 1: MONTHLY SENTENCES (card grid) ── */}
        {g.sentences&&g.sentences.length>0&&<div style={{marginBottom:48}}>
          <SectionLabel text="월별 한 문장 모아보기" emoji="📝" t={t} sub="매달 남긴 한 문장들"/>
          <div style={{display:"grid",gridTemplateColumns:g.sentences.length<=3?"repeat("+g.sentences.length+",1fr)":"repeat(3,1fr)",gap:12}}>
            {g.sentences.map(function(s,i){return(
              <div key={i} style={{background:t.card,borderRadius:16,padding:"20px 18px",border:"1px solid "+t.bdr,position:"relative",display:"flex",flexDirection:"column",justifyContent:"space-between",minHeight:100}}>
                <div style={{position:"absolute",top:12,right:14,fontSize:10,color:t.card,fontWeight:700,background:t.primary,borderRadius:10,padding:"2px 8px"}}>{MO[s.month]}</div>
                <p style={{margin:0,fontSize:14.5,color:t.text,lineHeight:1.8,fontFamily:"'Noto Serif KR',serif",paddingTop:8}}>{s.text}</p>
              </div>);})}
          </div>
        </div>}

        {/* ── SECTION 2 & 3: SELF + HAPPINESS (side by side) ── */}
        {((report.selSelfs&&report.selSelfs.length>0)||(report.selHappy&&report.selHappy.length>0))&&
        <div style={{display:"grid",gridTemplateColumns:(report.selSelfs&&report.selSelfs.length>0)&&(report.selHappy&&report.selHappy.length>0)?"1fr 1fr":"1fr",gap:20,marginBottom:48}}>

          {/* Self discovery */}
          {report.selSelfs&&report.selSelfs.length>0&&<div style={{background:t.card,borderRadius:20,padding:"28px 24px",border:"1px solid "+t.bdr}}>
            <SectionLabel text={"나 "+userName+suffix} emoji="🪞" t={t} sub="내가 고른 나의 모습들"/>
            <div style={{display:"flex",flexDirection:"column",gap:8}}>
              {report.selSelfs.map(function(idx,i){var s=g.selfs&&g.selfs[idx]; if(!s)return null; return(
                <div key={i} style={{display:"flex",alignItems:"flex-start",gap:10}}>
                  <div style={{minWidth:6,height:6,borderRadius:"50%",background:t.primary,marginTop:8,flexShrink:0}}/>
                  <div>
                    <span style={{fontSize:10.5,color:t.primary,fontWeight:700}}>{MO[s.month]}</span>
                    <p style={{margin:"1px 0 0",fontSize:13.5,color:t.text,lineHeight:1.65}}>{s.text}</p>
                  </div>
                </div>);})}
            </div>
            <MemoBlock memo={report.selfMemo} t={t}/>
          </div>}

          {/* Happiness */}
          {report.selHappy&&report.selHappy.length>0&&<div style={{background:t.card,borderRadius:20,padding:"28px 24px",border:"1px solid "+t.bdr}}>
            <SectionLabel text="이 기간의 행복" emoji="☀️" t={t} sub="내가 고른 행복한 순간들"/>
            <div style={{display:"flex",flexDirection:"column",gap:8}}>
              {report.selHappy.map(function(idx,i){var s=g.happy&&g.happy[idx]; if(!s)return null; return(
                <div key={i} style={{display:"flex",alignItems:"flex-start",gap:10}}>
                  <div style={{minWidth:6,height:6,borderRadius:"50%",background:t.primary,marginTop:8,flexShrink:0}}/>
                  <div>
                    <span style={{fontSize:10.5,color:t.primary,fontWeight:700}}>{MO[s.month]}</span>
                    <p style={{margin:"1px 0 0",fontSize:13.5,color:t.text,lineHeight:1.65}}>{s.text}</p>
                  </div>
                </div>);})}
            </div>
            <MemoBlock memo={report.happyMemo} t={t}/>
          </div>}
        </div>}

        {/* ── SECTION 4: PRAISE & REFLECT (side by side columns) ── */}
        {(g.praise&&g.praise.length>0||g.reflect&&g.reflect.length>0)&&<div style={{marginBottom:48}}>
          <SectionLabel text="칭찬·반성 돌아보기" emoji="🔄" t={t}/>
          <div style={{display:"grid",gridTemplateColumns:(g.praise&&g.praise.length>0)&&(g.reflect&&g.reflect.length>0)?"1fr 1fr":"1fr",gap:16,marginBottom:0}}>

            {g.praise&&g.praise.length>0&&<div style={{background:t.primaryLight,borderRadius:16,padding:"22px 20px",border:"1px solid "+t.primaryMid}}>
              <div style={{display:"flex",alignItems:"center",gap:6,marginBottom:12}}>
                <span style={{fontSize:16}}>👏</span>
                <span style={{fontSize:14,fontWeight:700,color:t.text}}>칭찬</span>
                <span style={{fontSize:11,color:t.primary,fontWeight:600,background:t.card,borderRadius:10,padding:"2px 8px",marginLeft:"auto"}}>{g.praise.length+"개"}</span>
              </div>
              {g.praise.map(function(s,i){return(
                <div key={i} style={{padding:"8px 0",borderBottom:i<g.praise.length-1?"1px solid "+t.primaryMid+"66":"none"}}>
                  <span style={{fontSize:10,color:t.primary,fontWeight:700}}>{MO[s.month]}</span>
                  <p style={{margin:"2px 0 0",fontSize:13,color:t.text,lineHeight:1.6}}>{s.text}</p>
                </div>);})}
            </div>}

            {g.reflect&&g.reflect.length>0&&<div style={{background:t.warm,borderRadius:16,padding:"22px 20px",border:"1px solid "+t.bdr}}>
              <div style={{display:"flex",alignItems:"center",gap:6,marginBottom:12}}>
                <span style={{fontSize:16}}>💭</span>
                <span style={{fontSize:14,fontWeight:700,color:t.text}}>반성</span>
                <span style={{fontSize:11,color:t.accent,fontWeight:600,background:t.card,borderRadius:10,padding:"2px 8px",marginLeft:"auto"}}>{g.reflect.length+"개"}</span>
              </div>
              {g.reflect.map(function(s,i){return(
                <div key={i} style={{padding:"8px 0",borderBottom:i<g.reflect.length-1?"1px solid "+t.bdr:"none"}}>
                  <span style={{fontSize:10,color:t.accent,fontWeight:700}}>{MO[s.month]}</span>
                  <p style={{margin:"2px 0 0",fontSize:13,color:t.text,lineHeight:1.6}}>{s.text}</p>
                </div>);})}
            </div>}
          </div>
          <MemoBlock memo={report.praiseMemo} t={t}/>
        </div>}

        {/* ── SECTION 5: PICK COLLECTION (visual grid) ── */}
        {pickCats.length>0&&<div style={{marginBottom:48}}>
          <SectionLabel text="PICK 컬렉션" emoji="📊" t={t} sub="이 기간 동안 내가 고른 것들"/>
          <div style={{display:"grid",gridTemplateColumns:pickCats.length>=3?"repeat(3,1fr)":pickCats.length===2?"1fr 1fr":"1fr",gap:14}}>
            {pickCats.map(function(cat){var items=g.picks[cat]; return(
              <div key={cat} style={{background:t.card,borderRadius:16,padding:"18px 16px",border:"1px solid "+t.bdr}}>
                <div style={{display:"flex",alignItems:"center",gap:6,marginBottom:10}}>
                  <span style={{fontSize:18}}>{CAT_E[cat]||"🏷️"}</span>
                  <span style={{fontSize:14,fontWeight:700,color:t.text}}>{cat}</span>
                </div>
                <div style={{display:"flex",flexDirection:"column",gap:4}}>
                  {items.map(function(item,i){return(
                    <div key={i} style={{display:"flex",alignItems:"center",gap:6,padding:"5px 0"}}>
                      <span style={{fontSize:9.5,color:t.card,fontWeight:700,background:t.primaryMid,borderRadius:6,padding:"1px 6px",flexShrink:0}}>{MO[item.month]}</span>
                      <span style={{fontSize:13,color:t.text}}>{item.text}</span>
                    </div>);})}
                </div>
              </div>);})}
          </div>
          <MemoBlock memo={report.pickMemo} t={t}/>
        </div>}

        {/* ── SUB-REPORTS ── */}
        {subIds.length>0&&<div style={{marginBottom:48}}>
          <SectionLabel text="하위 리포트 모아보기" emoji="📂" t={t} sub="이 기간에 포함된 리포트들을 펼쳐보세요"/>
          {subIds.map(function(sid){
            var sDef=REPORT_DEFS.find(function(d){return d.id===sid;});
            var sData=reportsData?reportsData[year+"-"+sid]:null;
            if(!sDef)return null;
            return <CollapsibleSubReport key={sid} subDef={sDef} subReport={sData} t={t} userName={userName}/>;
          })}
        </div>}

        {/* ── FOOTER ── */}
        <div style={{textAlign:"center",padding:"32px 0",borderTop:"1px solid "+t.bdr}}>
          <div style={{fontSize:28,marginBottom:8}}>{def.emoji}</div>
          <p style={{margin:0,fontSize:13,color:t.textL}}>{userName+"의 "+year+"년 "+def.label+" 리포트"}</p>
        </div>
      </div>
      <style>{"\n@media print { .no-print { display: none !important; } body { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }\n"}</style>
    </div>);
}

/* ═══════════════════ MODALS ═══════════════════ */

function ExportModal({allData,reportsData,userName,year,theme,onClose}) {
  var t=THEMES[theme];
  var doExport=function(){var json=JSON.stringify({userName:userName,year:year,theme:theme,months:allData,reports:reportsData},null,2);var blob=new Blob([json],{type:"application/json"});var url=URL.createObjectURL(blob);var a=document.createElement("a");a.href=url;a.download="회고저널_"+userName+"_"+year+".json";document.body.appendChild(a);a.click();document.body.removeChild(a);URL.revokeObjectURL(url);};
  return(<div style={{position:"fixed",top:0,left:0,right:0,bottom:0,background:"rgba(0,0,0,.4)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:1000,fontFamily:"'Pretendard',sans-serif"}} onClick={onClose}>
    <div onClick={function(e){e.stopPropagation();}} style={{background:t.card,borderRadius:20,padding:"32px 28px",maxWidth:400,width:"90%",boxShadow:"0 16px 48px rgba(0,0,0,.15)"}}>
      <h3 style={{margin:"0 0 8px",color:t.text,fontSize:20}}>내보내기</h3>
      <p style={{margin:"0 0 24px",color:t.textL,fontSize:14}}>회고 + 리포트 데이터를 JSON으로 저장해요</p>
      <button onClick={doExport} style={{width:"100%",padding:"14px",borderRadius:12,border:"none",background:t.primary,color:"#fff",fontSize:15,fontWeight:600,cursor:"pointer",marginBottom:10}}>📄 JSON 파일로 저장</button>
      <button onClick={onClose} style={{width:"100%",padding:"14px",borderRadius:12,border:"1.5px solid "+t.bdr,background:t.card,color:t.textL,fontSize:14,cursor:"pointer"}}>닫기</button>
    </div></div>);
}

function SettingsModal({userName,setUserName,theme,setTheme,customCats,setCustomCats,hiddenCats,setHiddenCats,onClose,onReset}) {
  var t=THEMES[theme]; var _a=useState(userName),name=_a[0],setName=_a[1]; var _b=useState(""),nc=_b[0],setNc=_b[1]; var _c=useState("general"),tab=_c[0],setTab=_c[1]; var _d=useState(false),cr=_d[0],setCr=_d[1];
  var addCat=function(){var v=nc.trim();if(v&&!DEF_CATS.includes(v)&&!customCats.includes(v)){setCustomCats([].concat(customCats,[v]));setNc("");}};
  var visibleDefCats=DEF_CATS.filter(function(c){return hiddenCats.indexOf(c)<0;});
  var hideDef=function(c){setHiddenCats([].concat(hiddenCats,[c]));};
  var restoreDef=function(c){setHiddenCats(hiddenCats.filter(function(x){return x!==c;}));};
  return(<div style={{position:"fixed",top:0,left:0,right:0,bottom:0,background:"rgba(0,0,0,.4)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:1000,fontFamily:"'Pretendard',sans-serif"}} onClick={onClose}>
    <div onClick={function(e){e.stopPropagation();}} style={{background:t.card,borderRadius:20,padding:"28px 24px",maxWidth:480,width:"92%",maxHeight:"85vh",overflowY:"auto",boxShadow:"0 16px 48px rgba(0,0,0,.15)"}}>
      <h3 style={{margin:"0 0 20px",color:t.text,fontSize:20}}>설정</h3>
      <div style={{display:"flex",gap:6,marginBottom:24}}>
        <button onClick={function(){setTab("general");}} style={{padding:"8px 16px",borderRadius:10,border:tab==="general"?"2px solid "+t.primary:"1.5px solid "+t.bdr,background:tab==="general"?t.primaryLight:"transparent",color:tab==="general"?t.accent:t.textL,fontSize:13.5,fontWeight:600,cursor:"pointer",fontFamily:"'Pretendard',sans-serif"}}>일반</button>
        <button onClick={function(){setTab("categories");}} style={{padding:"8px 16px",borderRadius:10,border:tab==="categories"?"2px solid "+t.primary:"1.5px solid "+t.bdr,background:tab==="categories"?t.primaryLight:"transparent",color:tab==="categories"?t.accent:t.textL,fontSize:13.5,fontWeight:600,cursor:"pointer",fontFamily:"'Pretendard',sans-serif"}}>PICK 카테고리</button>
      </div>
      {tab==="general"?(<div>
        <label style={{display:"block",color:t.textL,fontSize:13,marginBottom:8}}>이름</label>
        <input value={name} onChange={function(e){setName(e.target.value);}} onBlur={function(){if(name.trim())setUserName(name.trim());}} style={{width:"100%",boxSizing:"border-box",padding:"12px 14px",borderRadius:10,border:"1.5px solid "+t.bdr,fontSize:15,fontFamily:"'Pretendard',sans-serif",background:t.bg,color:t.text,outline:"none",marginBottom:20}}/>
        <label style={{display:"block",color:t.textL,fontSize:13,marginBottom:8}}>테마</label>
        <div style={{display:"flex",flexDirection:"column",gap:8,marginBottom:24}}>
          {Object.entries(THEMES).map(function(entry){var k=entry[0];var th=entry[1];return(
            <button key={k} onClick={function(){setTheme(k);}} style={{display:"flex",alignItems:"center",gap:12,padding:"12px 16px",borderRadius:12,border:theme===k?"2px solid "+th.primary:"1.5px solid "+th.bdr,background:theme===k?th.primaryLight:th.card,cursor:"pointer",fontFamily:"'Pretendard',sans-serif"}}>
              <span style={{fontSize:20}}>{th.emoji}</span><span style={{fontWeight:600,color:th.text,fontSize:14}}>{th.name}</span>
              <div style={{marginLeft:"auto",display:"flex",gap:3}}>{[th.primary,th.primaryMid,th.primaryLight].map(function(c,i){return <div key={i} style={{width:16,height:16,borderRadius:"50%",background:c,border:"1px solid "+th.bdr}}/>;})}</div>
            </button>);})}</div>
      </div>):(<div>
        <p style={{color:t.textL,fontSize:13,margin:"0 0 16px",lineHeight:1.6}}>카테고리를 관리해요. 기본 카테고리도 숨길 수 있어요.</p>
        <div style={{marginBottom:16}}><div style={{fontSize:13,fontWeight:600,color:t.text,marginBottom:8}}>사용 중인 카테고리</div>
          <div style={{display:"flex",flexWrap:"wrap",gap:5}}>
            {visibleDefCats.map(function(c){return(<span key={c} style={{padding:"4px 11px",borderRadius:14,background:t.warm,color:t.textL,fontSize:12,display:"inline-flex",alignItems:"center",gap:5}}>{(CAT_E[c]||"🏷️")+" "+c}<button onClick={function(){hideDef(c);}} style={{background:"none",border:"none",color:t.textL,cursor:"pointer",fontSize:13,padding:0,lineHeight:1,opacity:.5}}>×</button></span>);})}
            {customCats.map(function(c){return(<span key={c} style={{padding:"4px 11px",borderRadius:14,background:t.primaryLight,color:t.accent,fontSize:12,display:"inline-flex",alignItems:"center",gap:5}}>{"🏷️ "+c}<button onClick={function(){setCustomCats(customCats.filter(function(x){return x!==c;}));}} style={{background:"none",border:"none",color:t.textL,cursor:"pointer",fontSize:13,padding:0,lineHeight:1}}>×</button></span>);})}
          </div></div>
        {hiddenCats.length>0&&<div style={{marginBottom:16}}><div style={{fontSize:13,fontWeight:600,color:t.text,marginBottom:8}}>숨긴 카테고리</div>
          <div style={{display:"flex",flexWrap:"wrap",gap:5}}>
            {hiddenCats.map(function(c){return(<span key={c} style={{padding:"4px 11px",borderRadius:14,background:t.bdr+"66",color:t.textL,fontSize:12,display:"inline-flex",alignItems:"center",gap:5,opacity:.7}}>{(CAT_E[c]||"🏷️")+" "+c}<button onClick={function(){restoreDef(c);}} style={{background:t.primaryMid,border:"none",color:t.card,cursor:"pointer",fontSize:10,padding:"1px 6px",borderRadius:8,fontWeight:600}}>복원</button></span>);})}
          </div></div>}
        <div style={{marginBottom:16}}><div style={{fontSize:13,fontWeight:600,color:t.text,marginBottom:8}}>카테고리 추가</div>
          <div style={{display:"flex",gap:6}}>
            <input value={nc} onChange={function(e){setNc(e.target.value);}} placeholder="새 카테고리명" onKeyDown={function(e){if(e.key==="Enter")addCat();}} style={{flex:1,padding:"9px 12px",borderRadius:9,border:"1.5px solid "+t.bdr,fontSize:13,fontFamily:"'Pretendard',sans-serif",background:t.bg,color:t.text,outline:"none"}}/>
            <button onClick={addCat} style={{padding:"9px 14px",borderRadius:9,border:"none",background:t.primary,color:"#fff",fontSize:13,cursor:"pointer",fontWeight:600,fontFamily:"'Pretendard',sans-serif"}}>+ 추가</button>
          </div></div>
      </div>)}
      <button onClick={onClose} style={{width:"100%",padding:"14px",borderRadius:12,border:"none",background:t.primary,color:"#fff",fontSize:15,fontWeight:600,cursor:"pointer",marginTop:8}}>완료</button>
      {tab==="general"&&!cr&&<button onClick={function(){setCr(true);}} style={{width:"100%",padding:"12px",borderRadius:12,border:"none",background:"transparent",color:"#c44",fontSize:13,cursor:"pointer",marginTop:8}}>모든 데이터 초기화</button>}
      {tab==="general"&&cr&&<div style={{marginTop:12,padding:"16px",background:"#fff0f0",borderRadius:12,textAlign:"center"}}><p style={{margin:"0 0 12px",color:"#c44",fontSize:13,fontWeight:600}}>정말 모든 데이터를 삭제할까요?</p><div style={{display:"flex",gap:8}}><button onClick={function(){setCr(false);}} style={{flex:1,padding:"10px",borderRadius:10,border:"1px solid #ddd",background:"#fff",color:"#666",fontSize:13,cursor:"pointer"}}>취소</button><button onClick={onReset} style={{flex:1,padding:"10px",borderRadius:10,border:"none",background:"#c44",color:"#fff",fontSize:13,fontWeight:600,cursor:"pointer"}}>초기화</button></div></div>}
    </div></div>);
}

/* ═══════════════════ MAIN APP ═══════════════════ */

export default function App() {
  var _a=useState(false),loaded=_a[0],setLoaded=_a[1];
  var _b=useState(null),userName=_b[0],setUserName=_b[1];
  var _c=useState("forest"),theme=_c[0],setTheme=_c[1];
  var _d=useState([]),customCats=_d[0],setCustomCats=_d[1];
  var _d2=useState([]),hiddenCats=_d2[0],setHiddenCats=_d2[1];
  var _e=useState(new Date().getFullYear()),year=_e[0],setYear=_e[1];
  var _f=useState({}),monthsData=_f[0],setMonthsData=_f[1];
  var _g=useState(null),editMonth=_g[0],setEditMonth=_g[1];
  var _h=useState(false),showExport=_h[0],setShowExport=_h[1];
  var _i=useState(false),showSettings=_i[0],setShowSettings=_i[1];
  var _j=useState("monthly"),mainTab=_j[0],setMainTab=_j[1];
  var _k=useState({}),reportsData=_k[0],setReportsData=_k[1];
  var _l=useState(null),viewingReport=_l[0],setViewingReport=_l[1];
  var _m=useState(null),wizardDef=_m[0],setWizardDef=_m[1];
  var timer=useRef(null);

  useEffect(function(){var cancelled=false;async function init(){
    var p=await sLoad("jrnl-profile");if(!cancelled&&p){setUserName(p.name);setTheme(p.theme||"forest");setCustomCats(p.customCats||[]);setHiddenCats(p.hiddenCats||[]);}
    var d=await sLoad("jrnl-data");if(!cancelled&&d)setMonthsData(d);
    var r=await sLoad("jrnl-reports");if(!cancelled&&r)setReportsData(r);
    if(!cancelled)setLoaded(true);
  }init();return function(){cancelled=true;};},[]);

  useEffect(function(){if(!loaded||!userName)return;if(timer.current)clearTimeout(timer.current);
    timer.current=setTimeout(function(){sSave("jrnl-profile",{name:userName,theme:theme,customCats:customCats,hiddenCats:hiddenCats});sSave("jrnl-data",monthsData);sSave("jrnl-reports",reportsData);},600);
    return function(){if(timer.current)clearTimeout(timer.current);};},[userName,theme,customCats,hiddenCats,monthsData,reportsData,loaded]);

  var cats=DEF_CATS.filter(function(c){return hiddenCats.indexOf(c)<0;}).concat(customCats);
  var getMD=function(m){return monthsData[year+"-"+m]||freshMonth();};
  var setMD=function(m,d){setMonthsData(function(prev){var next=Object.assign({},prev);next[year+"-"+m]=d;return next;});};
  var handleReset=async function(){await sDel("jrnl-profile");await sDel("jrnl-data");await sDel("jrnl-reports");setUserName(null);setMonthsData({});setReportsData({});setCustomCats([]);setHiddenCats([]);setEditMonth(null);setShowSettings(false);};

  if(!loaded) return <div style={{minHeight:"100vh",display:"flex",alignItems:"center",justifyContent:"center",background:"#f7f9f5",fontFamily:"'Pretendard',sans-serif",color:"#6b7e6c"}}>불러오는 중...</div>;
  if(!userName) return <Onboarding onDone={function(n,th){setUserName(n);setTheme(th);}}/>;

  var t=THEMES[theme];

  if(editMonth!==null) return <Editor year={year} month={editMonth} data={getMD(editMonth)} setData={function(d){setMD(editMonth,d);}} theme={theme} userName={userName} cats={cats} onBack={function(){setEditMonth(null);}}/>;

  if(wizardDef) {var existingRpt=reportsData[year+"-"+wizardDef.id]||null; return <ReportWizard def={wizardDef} year={year} monthsData={monthsData} userName={userName} theme={theme} existingReport={existingRpt}
    onComplete={function(result){var key=year+"-"+wizardDef.id;setReportsData(function(prev){var next=Object.assign({},prev);next[key]=result;return next;});setWizardDef(null);}}
    onCancel={function(){setWizardDef(null);}}/>;}
  if(viewingReport){var rDef=REPORT_DEFS.find(function(d){return d.id===viewingReport;});var rData=reportsData[year+"-"+viewingReport];
    if(rDef&&rData) return <ReportView report={rData} def={rDef} year={year} theme={theme} userName={userName} reportsData={reportsData} onBack={function(){setViewingReport(null);}}/>;}

  var written=0; for(var i=0;i<12;i++){var d=monthsData[year+"-"+i];if(d&&(d.oneSentence||(d.praise&&d.praise.length>0)||(d.happiness&&d.happiness.length>0)))written++;}

  return(
    <div style={{minHeight:"100vh",background:"linear-gradient(180deg,"+t.warm+","+t.bg+" 400px)",fontFamily:"'Pretendard',sans-serif"}}>
      <div style={{maxWidth:840,margin:"0 auto",padding:"28px 20px 60px"}}>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:24}}>
          <div><h1 style={{margin:0,fontSize:28,fontWeight:700,color:t.text,fontFamily:"'Noto Serif KR',serif"}}>{"📔 "+userName+"의 회고 저널"}</h1><p style={{margin:"6px 0 0",color:t.textL,fontSize:14}}>매달 나를 돌아보고, 기록하고, 성장하는 공간</p></div>
          <div style={{display:"flex",gap:8}}>
            <button onClick={function(){setShowExport(true);}} style={{background:t.card,border:"1.5px solid "+t.bdr,borderRadius:10,padding:"8px 14px",cursor:"pointer",color:t.textL,fontSize:13}}>📤</button>
            <button onClick={function(){setShowSettings(true);}} style={{background:t.card,border:"1.5px solid "+t.bdr,borderRadius:10,padding:"8px 14px",cursor:"pointer",color:t.textL,fontSize:13}}>⚙️</button>
          </div></div>

        <div style={{display:"flex",alignItems:"center",justifyContent:"center",gap:20,marginBottom:20}}>
          <button onClick={function(){setYear(function(y){return y-1;});}} style={{background:"none",border:"none",fontSize:20,color:t.textL,cursor:"pointer",padding:"4px 8px"}}>‹</button>
          <span style={{fontSize:22,fontWeight:700,color:t.text,fontFamily:"'Noto Serif KR',serif"}}>{year+"년"}</span>
          <button onClick={function(){setYear(function(y){return y+1;});}} style={{background:"none",border:"none",fontSize:20,color:t.textL,cursor:"pointer",padding:"4px 8px"}}>›</button>
        </div>

        <div style={{display:"flex",gap:4,marginBottom:28,background:t.warm,borderRadius:14,padding:4}}>
          <button onClick={function(){setMainTab("monthly");}} style={{flex:1,padding:"12px 16px",borderRadius:11,border:"none",background:mainTab==="monthly"?t.card:"transparent",color:mainTab==="monthly"?t.text:t.textL,fontSize:14.5,fontWeight:600,cursor:"pointer",fontFamily:"'Pretendard',sans-serif",boxShadow:mainTab==="monthly"?"0 2px 8px "+t.primary+"12":"none",transition:"all .2s"}}>📅 월간 회고</button>
          <button onClick={function(){setMainTab("reports");}} style={{flex:1,padding:"12px 16px",borderRadius:11,border:"none",background:mainTab==="reports"?t.card:"transparent",color:mainTab==="reports"?t.text:t.textL,fontSize:14.5,fontWeight:600,cursor:"pointer",fontFamily:"'Pretendard',sans-serif",boxShadow:mainTab==="reports"?"0 2px 8px "+t.primary+"12":"none",transition:"all .2s"}}>📊 리포트</button>
        </div>

        {mainTab==="monthly"&&<div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(185px,1fr))",gap:14}}>
            {[0,1,2,3,4,5,6,7,8,9,10,11].map(function(i){return <MonthCard key={i} month={i} year={year} data={monthsData[year+"-"+i]} theme={theme} onClick={function(){setEditMonth(i);}}/>;})}</div>
          <div style={{textAlign:"center",marginTop:32,color:t.textL,fontSize:13}}>{written+"/12개월 작성 완료"}</div>
        </div>}

        {mainTab==="reports"&&<div>
          <div style={{marginBottom:20}}><h3 style={{margin:"0 0 12px",fontSize:16,fontWeight:700,color:t.text,fontFamily:"'Noto Serif KR',serif"}}>분기별</h3>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>{[0,1,2,3].map(function(i){var def=REPORT_DEFS[i];return <ReportCard key={def.id} def={def} year={year} monthsData={monthsData} report={reportsData[year+"-"+def.id]} theme={theme} onGenerate={function(){setWizardDef(def);}} onView={function(){setViewingReport(def.id);}}/>;})}</div></div>
          <div style={{marginBottom:20}}><h3 style={{margin:"0 0 12px",fontSize:16,fontWeight:700,color:t.text,fontFamily:"'Noto Serif KR',serif"}}>반기별</h3>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>{[4,5].map(function(i){var def=REPORT_DEFS[i];return <ReportCard key={def.id} def={def} year={year} monthsData={monthsData} report={reportsData[year+"-"+def.id]} theme={theme} onGenerate={function(){setWizardDef(def);}} onView={function(){setViewingReport(def.id);}}/>;})}</div></div>
          <div><h3 style={{margin:"0 0 12px",fontSize:16,fontWeight:700,color:t.text,fontFamily:"'Noto Serif KR',serif"}}>연간</h3>
            <div>{[6].map(function(i){var def=REPORT_DEFS[i];return <ReportCard key={def.id} def={def} year={year} monthsData={monthsData} report={reportsData[year+"-"+def.id]} theme={theme} onGenerate={function(){setWizardDef(def);}} onView={function(){setViewingReport(def.id);}}/>;})}</div></div>
        </div>}
      </div>
      {showExport&&<ExportModal allData={monthsData} reportsData={reportsData} userName={userName} year={year} theme={theme} onClose={function(){setShowExport(false);}}/>}
      {showSettings&&<SettingsModal userName={userName} setUserName={setUserName} theme={theme} setTheme={setTheme} customCats={customCats} setCustomCats={setCustomCats} hiddenCats={hiddenCats} setHiddenCats={setHiddenCats} onClose={function(){setShowSettings(false);}} onReset={handleReset}/>}
      <SpeedInsights />
    </div>);
}
