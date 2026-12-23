/* ═════════ HELPERS ═════════ */
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
const fine=matchMedia("(hover:hover) and (pointer:fine)").matches;
const EASE="cubic-bezier(.2,.7,.2,1)";
/* every written "IVCCE" becomes a link to the IVCCE site, opening in a new tab */
const rich=s=>s.replace(/Indorama Ventures Center for Clean Energy|IVCCE/g,m=>`<a class="ilink" href="${CONFIG.ivcceUrl}" target="_blank" rel="noopener">${m}</a>`);
const ARR=`<svg class="arr" viewBox="0 0 16 16" aria-hidden="true"><path class="ln" d="M2.5 8h10"/><path d="M8.5 3.5 13 8l-4.5 4.5"/></svg>`;

$$("[data-copy]").forEach(e=>{e.textContent=COPY[e.dataset.copy]});
$$("[data-name]").forEach(e=>{e.textContent=NAMES[e.dataset.name]});
/* ═════════ GENERATED ART (stands in for photos; swap cover() for <img> when real photos exist) ═════════ */
const rng=s=>()=>((s=(s*16807)%2147483647)/2147483647);
const ART={
cells(s=7){const r=rng(s);let o="";const w=70,h=118,g=18,x0=13,y0=36;
  for(let y=0;y<4;y++)for(let x=0;x<9;x++){const px=x0+x*(w+g),py=y0+y*(h+g),l=.18+r()*.82,ih=(h-14)*l;
    o+=`<rect x="${px+w/2-12}" y="${py-7}" width="24" height="7" fill="var(--art-line)"/><rect x="${px}" y="${py}" width="${w}" height="${h}" rx="7" fill="none" stroke="var(--art-line)" stroke-width="2"/><rect x="${px+7}" y="${(py+h-7-ih).toFixed(1)}" width="${w-14}" height="${ih.toFixed(1)}" rx="3" fill="${l>.6?"var(--art-hi)":"var(--art-mid)"}" opacity="${(.45+l*.5).toFixed(2)}"/>`}
  return o},
solar(s=3){const r=rng(s),vx=400,vy=150,ys=[190,225,272,336,424,560];
  let o=`<circle cx="610" cy="96" r="52" fill="var(--art-hi)"/><circle cx="610" cy="96" r="84" fill="none" stroke="var(--art-hi)" opacity=".35"/><circle cx="610" cy="96" r="120" fill="none" stroke="var(--art-hi)" opacity=".15"/><rect y="150" width="800" height="1.5" fill="var(--art-line)"/>`;
  for(let i=0;i<5;i++){const y1=ys[i],y2=ys[i+1],k=.42;for(let c=-6;c<6;c++){
    const xa=vx+c*(y1-vy)*k,xb=vx+(c+1)*(y1-vy)*k,xc=vx+(c+1)*(y2-vy)*k,xd=vx+c*(y2-vy)*k;
    o+=`<polygon points="${xa+2},${y1+2} ${xb-2},${y1+2} ${xc-3},${y2-3} ${xd+3},${y2-3}" fill="var(--art-mid)" opacity="${(.3+r()*.55).toFixed(2)}" stroke="var(--art-line)" stroke-width="1.5"/>`}}
  return o},
tank(s=11){const r=rng(s);let o="";
  for(let i=0;i<7;i++){const y=130+i*72,a=18+r()*22;o+=`<path d="M0 ${y} Q100 ${y-a} 200 ${y} T400 ${y} T600 ${y} T800 ${y} V600 H0Z" fill="${i%2?"var(--art-mid)":"var(--art-dark)"}" opacity="${(.5+i*.07).toFixed(2)}"/>`}
  for(let i=0;i<14;i++)o+=`<circle cx="${(40+r()*720).toFixed(0)}" cy="${(200+r()*380).toFixed(0)}" r="${(3+r()*9).toFixed(1)}" fill="none" stroke="var(--art-hi)" opacity=".6"/>`;
  return o},
wheat(s=5){const r=rng(s);let o=`<circle cx="130" cy="90" r="40" fill="var(--art-hi)"/>`;
  for(let i=0;i<3;i++){const x=90+i*250;o+=`<path d="M${x+40} 232V350M${x+190} 215V340" stroke="var(--art-line)" stroke-width="5"/><polygon points="${x},190 ${x+210},160 ${x+230},210 ${x+20},245" fill="var(--art-mid)" stroke="var(--art-line)" stroke-width="2"/>`}
  for(const yb of [430,510,600])for(let x=-10;x<820;x+=12){const h=60+r()*70,l=(r()-.5)*18;o+=`<path d="M${x} ${yb}Q${(x+l/2).toFixed(1)} ${yb-h/2} ${(x+l).toFixed(1)} ${yb-h}" stroke="${r()>.5?"var(--art-hi)":"var(--art-mid)"}" stroke-width="3" fill="none" opacity=".85"/>`}
  return o},
grid(s=9){const r=rng(s);let o="",pts=[];
  for(let y=100;y<560;y+=92)o+=`<path d="M0 ${y}H800" stroke="var(--art-line)" opacity=".4"/>`;
  for(let i=0;i<12;i++){const h=60+r()*300+i*8,x=40+i*62;o+=`<rect x="${x}" y="${(560-h).toFixed(0)}" width="40" height="${h.toFixed(0)}" fill="var(--art-mid)" opacity="${(.35+i*.04).toFixed(2)}"/>`;pts.push([x+20,520-h*.9])}
  o+=`<polyline points="${pts.map(p=>p.map(n=>n.toFixed(0)).join(",")).join(" ")}" fill="none" stroke="var(--art-hi)" stroke-width="4"/>`;
  pts.forEach(p=>o+=`<circle cx="${p[0]}" cy="${p[1].toFixed(0)}" r="7" fill="var(--art-g1)" stroke="var(--art-hi)" stroke-width="3"/>`);
  return o},
nodes(s=21){const r=rng(s),P=[...Array(26)].map(()=>[40+r()*720,40+r()*520]);let o="";
  P.forEach((a,i)=>P.forEach((b,j)=>{if(j>i&&Math.hypot(a[0]-b[0],a[1]-b[1])<170)o+=`<path d="M${a[0].toFixed(0)} ${a[1].toFixed(0)}L${b[0].toFixed(0)} ${b[1].toFixed(0)}" stroke="var(--art-line)" stroke-width="1.5"/>`}));
  P.forEach((p,i)=>o+=`<circle cx="${p[0].toFixed(0)}" cy="${p[1].toFixed(0)}" r="${i%5?6:12}" fill="${i%5?"var(--art-mid)":"var(--art-hi)"}"/>`);
  return o},
rings(){let o="";for(let i=1;i<=9;i++)o+=`<circle cx="400" cy="600" r="${i*70}" fill="none" stroke="${i%3?"var(--art-line)":"var(--art-hi)"}" stroke-width="${i%3?1.5:3}" opacity="${(1-i*.07).toFixed(2)}"/>`;return o+`<circle cx="400" cy="600" r="46" fill="var(--art-hi)"/>`}
};
let _g=0;
const cover=(k,s)=>{const id="ag"+(_g++);return `<span class="cover" aria-hidden="true"><svg viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" style="stop-color:var(--art-g1)"/><stop offset="1" style="stop-color:var(--art-g2)"/></linearGradient></defs><rect width="800" height="600" fill="url(#${id})"/>${ART[k](s)}</svg></span>`};


/* Line icons, 24x24 grid */
const ICON={
 pin:'<path d="M20 10c0 4.99-5.54 10.19-7.4 11.79a1 1 0 0 1-1.2 0C9.54 20.19 4 14.99 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>',
 scan:'<path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2"/><circle cx="12" cy="12" r="3"/><path d="m16 16-1.9-1.9"/>',
 ruler:'<path d="M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.41 2.41 0 0 1 0-3.4l2.6-2.6a2.41 2.41 0 0 1 3.4 0Z"/><path d="m14.5 12.5 2-2M11.5 9.5l2-2M8.5 6.5l2-2M17.5 15.5l2-2"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',
 wave:'<path d="M12.8 19.6A2 2 0 1 0 14 16H2M17.5 8a2.5 2.5 0 1 1 2 4H2M9.8 4.4A2 2 0 1 1 11 8H2"/>',
 bot:'<path d="M12 8V4H8"/><rect width="16" height="12" x="4" y="8" rx="2"/><path d="M2 14h2M20 14h2M15 13v2M9 13v2"/>',
 person:'<circle cx="12" cy="8" r="4"/><path d="M20 21a8 8 0 0 0-16 0"/>',
 check:'<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
 calendar:'<path d="M8 2v4M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/>',
 doc:'<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4M10 9H8M16 13H8M16 17H8"/>',
 student:'<path d="M21.42 10.92a1 1 0 0 0-.02-1.84L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.83l8.57 3.91a2 2 0 0 0 1.66 0z"/><path d="M22 10v6"/><path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5"/>',
 faculty:'<path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>',
 industry:'<path d="M2 20a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8l-7 5V8l-7 5V4a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/><path d="M17 18h1M12 18h1M7 18h1"/>',
 researcher:'<path d="M14 2v6a2 2 0 0 0 .25.96l5.51 10.08A2 2 0 0 1 18 22H6a2 2 0 0 1-1.76-2.96l5.51-10.08A2 2 0 0 0 10 8V2"/><path d="M6.45 15h11.1M8.5 2h7"/>',
 explore:'<circle cx="12" cy="12" r="10"/><path d="m16.24 7.76-1.8 5.41a2 2 0 0 1-1.27 1.27L7.76 16.24l1.8-5.41a2 2 0 0 1 1.27-1.27z"/>',
 work:'<rect width="8" height="4" x="8" y="2" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="m9 14 2 2 4-4"/>',
 connect:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
 build:'<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94z"/>',
 globe:'<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20M2 12h20"/>',
 fund:'<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
 idea:'<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6M10 22h4"/>'
};
const icon=k=>`<span class="ico" aria-hidden="true"><svg viewBox="0 0 24 24">${ICON[k]}</svg></span>`;

/* ═════════ ADDRESSES · every page has its own real URL ═════════ */
const PATHS={home:"/",join:"/join/",research:"/research/",events:"/events/",insights:"/dispatches/",community:"/community/",about:"/about/",leadership:"/leadership/",mentors:"/mentors/",team:"/team/"};
const urlOf=t=>t.startsWith("p-")?`/research/${t.slice(2)}/`:(PATHS[t]||"/");
const tokOf=path=>{
  let p=path.replace(/index\.html$/,"");if(!p.endsWith("/"))p+="/";
  const hit=Object.keys(PATHS).find(k=>PATHS[k]===p);if(hit)return hit;
  if(/^\/research\/[^/]+\/submit\/$/.test(p))return "team";
  const m=p.match(/^\/research\/([^/]+)\/$/);return m?"p-"+decodeURIComponent(m[1]):null;
};

/* ═════════ DERIVED STATE ═════════ */
PROBLEMS.forEach(p=>{const end=p.deadline?Date.parse(p.deadline):p.closes?Date.parse(p.closes+"T23:59:59+05:30"):Infinity;p.state=(p.status==="Open"&&end<Date.now())?"Closed":p.status});
const isOpen=p=>p.state==="Open";
const fmtDate=iso=>new Date(iso+"T12:00:00").toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric"});
const spots=n=>`${n} ${n===1?"spot":"spots"}`;

/* ═════════ COMPONENTS ═════════ */
const tile=o=>`<a class="tile ${o.cls||""}" href="${o.href}"${o.slug?` data-slug="${o.slug}"`:""}${o.cat?` data-cat="${o.cat}"`:""}${o.status?` data-status="${o.status}"`:""}${o.when?` data-when="${o.when}"`:""}${o.sample?" data-sample":""}>
<span class="media"${o.tilt&&fine?" data-tilt":""}>${cover(o.art,o.seed)}<span class="view">${o.label||"View"}${ARR}</span></span>
<span class="body"><span class="kick">${o.kick}</span><h${o.lvl||3}>${o.title}</h${o.lvl||3}><p>${o.desc}</p>${o.chips?`<span class="chips">${o.chips.map(c=>`<em>${c}</em>`).join("")}</span>`:""}</span></a>`;
const problemTile=(p,lvl)=>tile({lvl,href:urlOf("p-"+p.slug),slug:p.slug,art:p.band||"cells",seed:p.slug.length,cat:p.cat,status:p.state,tilt:1,sample:p.sample,label:isOpen(p)?"Apply":"View",
  kick:`<i class="st ${isOpen(p)?"open":"done"}"></i>${p.state}`,title:p.title,desc:p.desc,
  chips:isOpen(p)?[p.closes?`Closes ${fmtDate(p.closes)}`:"",p.spots!=null?spots(p.spots):""].filter(Boolean):null});
let _pi=0;   /* the first few portraits on a page load straight away; the rest wait until scrolled near */
const person=m=>{
  const alt=`${m.name}${m.tag?", "+m.tag:m.role?", "+m.role:""}`;
  const body=`<span class="portrait${m.photo?" ph":""}${m.cutout?" cut":""}">${m.photo?`<img src="${m.photo}" srcset="${m.photo.replace(".webp","-280.webp")} 280w, ${m.photo} 400w" sizes="(max-width:700px) 44vw, 200px" alt="${alt}" width="400" height="500"${_pi++<4?(_pi===1?' fetchpriority="high"':""):' loading="lazy"'} decoding="async">`:""}${m.link?`<span class="more">${m.more||"Profile"} ↗</span>`:""}</span><span class="meta"><b>${m.name}</b>${m.role?` <span>${m.role}</span>`:""}${m.org?`<small>${m.org}</small><small>${m.edu}</small><small>Interests: ${m.focus}</small>`:""}</span>${m.tag?`<span class="tagline">${m.tag}</span>`:""}`;
  const cls="person"+(m.tag?" lead":"");
  return m.link?`<a class="${cls}" href="${m.link}" target="_blank" rel="noopener">${body}</a>`:`<div class="${cls}">${body}</div>`;
};
const pageHero=t=>`<section class="phero cells"><div class="wrap"><h1 data-split>${t}</h1></div></section>`;
const chipset=(facet,vals,on,label)=>`<div class="chipset pills" data-facet="${facet}" data-sel="button" data-hover="0" role="group" aria-label="${label}"><span class="pill"></span>${vals.map(v=>`<button type="button" data-v="${v}" aria-pressed="${v===on}">${v}</button>`).join("")}</div>`;
const countEl=noun=>`<span class="count" data-count data-noun="${noun}"></span>`;
const infoRows=r=>`<section class="section"><div class="wrap"><ul class="info">${r.map(x=>`<li><h3>${x[0]}</h3><p>${x[1]}</p></li>`).join("")}</ul></div></section>`;
const sub=h=>`<nav class="sub" aria-label="About"><div class="wrap"><div class="pills" data-sel="a"><span class="pill"></span>${[["about","About"],["leadership","Leadership"],["mentors","Mentors"]].map(x=>`<a href="${urlOf(x[0])}"${h===x[0]?' aria-current="page"':""}>${x[1]}</a>`).join("")}<a href="${CONFIG.ivcceUrl}" target="_blank" rel="noopener">IVCCE</a></div></div></nav>`;
const contactLine=()=>`<p class="contact-line"><span>Or write to us at</span><a class="textlink" data-email href="mailto:${CONFIG.contactEmail}">${CONFIG.contactEmail}</a></p>`;
const moreLink=m=>{const ext=/^https?:/.test(m[0]);return `<a class="rowlink" href="${m[0]}"${ext?' target="_blank" rel="noopener"':""}><b>${m[1]}</b><span>${m[2]}</span>${ARR}</a>`};
const waysHtml=(pt0)=>`<section class="section" id="s-ways"${pt0?'':""}><div class="wrap"><div class="ways-head"><h2>${WAYS.title}</h2><p>${WAYS.lead}</p></div>
<div class="ways">${WAYS.items.map(w=>`<a class="way" href="${w[3]}">${icon(w[0])}<h3>${w[1]}</h3><p>${w[2]}</p><span class="go">${w[4]}${ARR}</span></a>`).join("")}</div></div></section>`;
const PATHCTA={community:"Join the community",mentor:"Become a mentor",partner:"Partner with us",support:"Support the work"};
const pathsHtml=(id="s-paths")=>`<section class="section ways-in" id="${id}"><div class="wrap">
<div class="ways-head"><p class="eyebrow">Open to everyone</p><h2>Find your way in.</h2><p>Whoever you are, there is a place for you at Clean Energy Forum. Joining is free and takes a minute.</p></div>
<div class="wcards">${PATHKEYS.map(k=>{const F=FORMS[k];return `<a class="wcard" href="/join/${k==="community"?"":"?path="+k}">${icon(F.icon)}<span class="ptag">${F.tag}</span><h3>${F.title}</h3><p>${F.pitch}</p><span class="go">${PATHCTA[k]}${ARR}</span></a>`}).join("")}</div>
</div></section>`;
const openHtml=()=>`<section class="section open" id="s-open"><div class="wrap">
<div class="open-top"><div><p class="eyebrow">${OPEN.eyebrow}</p><h2>${OPEN.title}</h2></div>
<div class="open-copy"><p class="open-lead">${OPEN.lead}</p><p>${OPEN.body}</p><p>${OPEN.goal}</p></div></div>
<ul class="open-cards">${OPEN.cards.map(c=>`<li>${icon(c[0])}<h3>${c[1]}</h3><p>${c[2]}</p></li>`).join("")}</ul>
<div class="open-foot"><span class="open-soon"><i class="st open"></i>${OPEN.soon}</span><a class="btn btn-primary" href="/join/?wants=projects">Join for projects${ARR}</a><a class="btn btn-ghost" href="/join/?path=partner">Collaborate with us</a></div>
</div></section>`;
const stepsHtml=()=>`<ol class="steps"><li><span>1</span>Pick a problem</li><li><span>2</span>Apply</li><li><span>3</span>Get confirmed</li></ol>`;
const pic=(ph,sizes,lazy)=>`<img src="${ph.src}-1600.webp" srcset="${ph.src}-800.webp 800w, ${ph.src}-1600.webp ${ph.w}w" sizes="${sizes}" width="${ph.w}" height="${ph.h}" alt="${esc(ph.alt)}"${lazy?' loading="lazy"':""} decoding="async">`;
/* one past event, told as a short story: photos, the question, who, what was on the table, what came out of it */
const eventStory=(e,k)=>{const d=new Date(e.iso+"T12:00:00");return `<article class="evs${k%2?" flip":""}" id="${e.slug}">
<div class="evs-pics${e.photos[1]&&e.photos[1].h>e.photos[1].w?" tall":""}">${e.photos[0]?`<figure class="evp evmain">${pic(e.photos[0],"(max-width:860px) 100vw, 55vw",k>0)}</figure>`:""}${e.photos[1]?`<figure class="evp evside">${pic(e.photos[1],"(max-width:860px) 50vw, 25vw",true)}</figure>`:""}
<span class="evs-date" aria-hidden="true"><b>${d.getDate()}</b>${d.toLocaleDateString("en-GB",{month:"short"})}<i>${d.getFullYear()}</i></span></div>
<div class="evs-copy"><p class="eyebrow">${e.kind} · ${e.past?"Past event":"Upcoming"}</p><h2>${e.title}</h2>
<p class="evs-hook">${e.hook}</p>
<dl class="evs-meta"><div><dt>When</dt><dd>${e.date}</dd></div><div><dt>Where</dt><dd>${e.loc}</dd></div><div class="w"><dt>Organised by</dt><dd>${e.organisers}</dd></div><div class="w"><dt>Clean Energy Forum’s role</dt><dd>${rich(e.role)}</dd></div></dl>
<p>${e.body}</p>
<h3 class="evs-h">On the table</h3><span class="evs-topics">${e.topics.map(t=>`<em>${t}</em>`).join("")}</span>
${e.quote?`<blockquote class="evs-quote"><p>“${e.quote[0]}”</p><cite>${e.quote[1]}</cite></blockquote>`:""}
${e.discussed?`<h3 class="evs-h">What was discussed</h3><ul class="evs-list">${e.discussed.map(d=>`<li>${d}</li>`).join("")}</ul>`:""}
${e.actions?`<h3 class="evs-h">What needs to happen</h3><ol class="evs-acts">${e.actions.map(d=>`<li>${d}</li>`).join("")}</ol>`:""}
${e.framework?`<p class="evs-frame">${e.framework}</p>`:""}
${e.speakers?`<details class="evs-who"><summary>Who spoke <span>${e.speakers.length}</span></summary><ul>${e.speakers.map(x=>`<li><b>${x[0]}</b><span>${x[1]}</span></li>`).join("")}</ul></details>`:""}
<h3 class="evs-h">In the room</h3><p class="evs-room">${e.room.join(" · ")}</p>
<div class="evs-out"><b>What came out of it</b><p>${e.outcome}</p></div>
${e.link?`<a class="textlink" href="${e.link[1]}" target="_blank" rel="noopener">${e.link[0]}${ARR}</a>`:""}
</div></article>`};
const eventTile=(e,i,lvl)=>e.photos&&e.photos[0]?`<a class="tile evtile" href="/events/#${e.slug}"><span class="media">${pic(e.photos[0],"(max-width:860px) 100vw, 45vw",true)}<span class="view">${e.past?"See what happened":"Details"}${ARR}</span></span><span class="body"><span class="kick">${e.kind} · ${e.date}</span><h${lvl||3}>${e.title}</h${lvl||3}><p>${e.desc}</p></span></a>`:tile({lvl,href:"/community/",art:e.art,seed:i+4,when:e.past?"past":"up",label:"Register",kick:e.date,title:e.title,desc:`${e.desc} ${e.loc}.`});
const insightTile=(i,k,cls,lvl)=>tile({lvl,href:i.href,cls:cls===undefined?["t-a","t-b","t-c"][k%3]:cls,art:i.art,seed:k+2,cat:i.cat,label:"Read",kick:i.cat,title:i.title,desc:i.desc});

/* Empty states: what each page says until it has real content */
const SOON={
 research:{icon:"researcher",title:"Research",line:"The first problem statements are coming soon.",about:"Real problem statements to join, open to students, faculty, mentors and partners."},
 events:{icon:"calendar",title:"Events",line:"Workshops, talks, conferences, Build Nights, hackathons and research sprints are coming soon.",about:"Workshops, talks, conferences, Build Nights, hackathons and research sprints."},
 insights:{icon:"doc",title:NAMES.insights,line:"Explainers, deep dives and project updates are coming soon.",about:"Explainers, deep dives and project updates in plain English."},
 leadership:{icon:"connect",title:"Leadership",line:"The team behind the forum will be listed here soon."}
};
const soonPanel=(k,actions,lvl=2)=>`<div class="soon">${icon(SOON[k].icon)}<div><h${lvl}>Coming soon</h${lvl}><p>${SOON[k].line}</p>${actions?`<div class="acts">${actions}</div>`:""}</div></div>`;
const soonCard=k=>`<div class="sooncard"><span class="kick">Coming soon</span><h3>${SOON[k].title}</h3><p>${SOON[k].about}</p><a class="textlink" href="${urlOf(k)}">Go to ${SOON[k].title}${ARR}</a></div>`;
const soonPage=(title,k,actions)=>`${pageHero(title)}<section class="section"><div class="wrap">${k==="research"?stepsHtml():""}${soonPanel(k,actions)}</div></section>`;
const proposeBtn=()=>`<a class="btn btn-primary" href="/join/?path=mentor&help=problem">Propose a problem</a><a class="btn btn-ghost" href="/join/?wants=projects">Get notified</a>`;

/* ═════════ PAGES ═════════ */
const vmHtml=()=>`<div class="wrap"><div class="vm"><div><h2 class="vh">${COPY.visionLabel}</h2><p>${COPY.vision}</p></div><div><h2 class="vh">${COPY.missionLabel}</h2><p>${COPY.mission}</p></div></div></div>`;
const P={
home:()=>{
  const open=PROBLEMS.filter(isOpen),list=(open.length?open:PROBLEMS).slice(0,3);
  const ev=EVENTS.find(e=>!e.past)||[...EVENTS].sort((x,y)=>y.iso.localeCompare(x.iso))[0],ins=INSIGHTS[0];
  return `
<section class="hero cells"><div class="wrap">
<h1 data-split>${COPY.motto.split(/(?<=\.)\s+/).map(s=>`<span class="l">${s}</span>`).join(" ")}</h1>
<p class="hero-sub">${rich(COPY.intro)}</p>
<div class="hero-cta"><a class="btn btn-primary" data-join href="${CONFIG.joinUrl}">Join the community${ARR}</a><a class="btn btn-ghost" href="/join/?path=partner">Partner with us</a></div>
</div></section>
<section class="section" id="s-why"><div class="wrap"><div class="why"><h2>${COPY.whyTitle}</h2><p>${COPY.why}</p></div></div></section>
<section class="vision" id="s-vision">${vmHtml()}</section>
${pathsHtml()}
<section class="section" id="s-what"><div class="wrap"><div class="what">
<h2>What you can do here.</h2>
<div class="items">${WHAT.map(w=>`<div class="item">${icon(w[0])}<h3>${w[1]}</h3><p>${w[2]}</p></div>`).join("")}</div>
</div></div></section>
${PROBLEMS.some(WIN)?roundHtml(true):`<section class="section alt" id="s-projects"><div class="wrap">
<div class="sec-head"><h2>${list.length&&!open.length?"Projects":"Open problems"}</h2><a class="textlink" href="/research/">All projects${ARR}</a></div>
${stepsHtml()}
${list.length?`<div class="grid even">${list.map(p=>problemTile(p)).join("")}</div>`:soonPanel("research",proposeBtn(),3)}
</div></section>`}
<section class="section" id="s-news"><div class="wrap">
<div class="sec-head"><h2>What’s happening</h2><span class="links2"><a class="textlink" href="/events/">All events${ARR}</a><a class="textlink" href="/dispatches/">All ${NAMES.insights.toLowerCase()}${ARR}</a></span></div>
<div class="grid even two">${ev?eventTile(ev,EVENTS.indexOf(ev)):soonCard("events")}${ins?insightTile(ins,0,""):soonCard("insights")}</div>
</div></section>
<section class="section"><div class="wrap"><div class="sec-head"><h2>Who is behind it</h2></div>${MORE.map(moreLink).join("")}</div></section>`},

research:()=>{
  if(!PROBLEMS.length)return `${pageHero("Research")}${openHtml()}
<section class="section alt" id="s-problems"><div class="wrap"><div class="sec-head"><h2>Problem statements</h2></div>${stepsHtml()}${soonPanel("research",proposeBtn(),3)}</div></section>`;
  if(PROBLEMS.some(WIN))return `${pageHero("Research")}${openHtml()}${roundHtml()}`;
  const states=["Open","In progress","Completed","Closed"].filter(s=>PROBLEMS.some(p=>p.state===s));
  return `${pageHero("Research")}${openHtml()}
<section class="section alt" id="s-problems"><div class="wrap" data-gallery>
<div class="sec-head"><h2>Problems to work on</h2></div>
${stepsHtml()}
<div class="facets">${chipset("status",["All",...states],"All","Filter by status")}${countEl("projects shown")}</div>
<div class="grid even" data-grid>${PROBLEMS.map(p=>problemTile(p,3)).join("")}</div>
<p class="empty" data-empty hidden>Nothing here yet.</p>
</div></section>`},

events:()=>!EVENTS.length?soonPage("Events","events",`<a class="btn btn-primary" href="/join/?wants=events">Get notified</a>`):`<section class="phero cells"><div class="wrap"><h1 data-split>Events</h1><p class="phero-sub">${EVENTSPAGE.lead}</p></div></section>
<section class="section evlist"><div class="wrap">
${EVENTS.filter(e=>!e.past).length?"":`<div class="evnext"><b>Next events</b><span>New workshops, talks and Build Nights will be announced here.</span><a class="btn btn-ghost" href="/join/?wants=events">Get notified</a></div>`}
${[...EVENTS].sort((x,y)=>(x.past-y.past)||y.iso.localeCompare(x.iso)).map((e,k)=>eventStory(e,k)).join("")}
</div></section>`,

insights:()=>!INSIGHTS.length?soonPage(NAMES.insights,"insights",`<a class="btn btn-primary" href="/join/?wants=updates">Get notified</a>`):`${pageHero(NAMES.insights)}
<section class="section"><div class="wrap" data-gallery>
<div class="facets">${chipset("cat",["All","Explainers","Deep dives","Project updates"],"All",`Filter ${NAMES.insights.toLowerCase()}`)}${countEl(`${NAMES.insights.toLowerCase()} shown`)}</div>
<div class="grid" data-grid>${INSIGHTS.map((i,k)=>insightTile(i,k,undefined,2)).join("")}</div>
<p class="empty" data-empty hidden>Nothing here yet.</p>
</div></section>`,

community:()=>`${pageHero("Community")}
${pathsHtml()}
${waysHtml(1)}`,

about:()=>`${pageHero("About")}
<section class="section"><div class="wrap">
<p class="about">${rich(COPY.about)}</p>
</div></section>
<section class="vision" id="s-vision">${vmHtml()}</section>
<section class="section" id="s-team"><div class="wrap"><div class="sec-head"><h2>The people and the center behind it</h2></div>
${MORE.map(moreLink).join("")}
</div></section>
<section class="section alt" id="s-faq"><div class="wrap"><div class="sec-head"><h2>Questions people ask</h2></div><ul class="info">${FAQ.map(q=>`<li><h3>${q[0]}</h3><p>${rich(q[1])}</p></li>`).join("")}</ul></div></section>`,

leadership:()=>{
  if(!LEADERS.length)return soonPage("Leadership","leadership");
  const groups=[...new Set(LEADERS.map(l=>l.group||""))];
  return `${pageHero("Leadership")}<section class="section"><div class="wrap">${groups.map((g,i)=>`<div class="vt"${i?"":' style="margin-top:0"'}><h2>${g||"Team"}</h2><div class="people">${LEADERS.filter(l=>(l.group||"")===g).map(l=>person(l)).join("")}</div></div>`).join("")}</div></section>`},

mentors:()=>!MENTORS.length?soonPage("Mentors","leadership"):`${pageHero("Mentors")}
<section class="section"><div class="wrap"><p class="about" style="margin-bottom:40px">Our mentors are faculty and researchers who help teams frame the right problem, design strong research and reach results that hold up. They guide the journey, and the teams drive it.</p><div class="people mentors">${MENTORS.map(person).join("")}</div><p style="margin-top:32px;color:var(--muted)">More mentors will be added soon.</p></div></section>`
};

/* ═════════ FORMS ENGINE · builds every form from FORMS in content.js ═════════ */
const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const ERRS={email:"Please enter a valid email address.",url:"Please enter a full link starting with https://",chips:"Please choose at least one.",choice:"Please choose one.",check:"Please tick this box.",text:"This is required.",textarea:"This is required.",tel:"Please enter a phone number."};
const REQ=`<span class="req" aria-hidden="true">*</span>`;
function fieldHtml(fid,f,opt={}){
  if(f.t==="head")return `<h3 class="fhead"${f.when?` data-when="${f.when[0]}:${f.when[1]}"`:""}>${f.l}</h3>`;
  if(f.t==="more")return `<details class="more"><summary>${f.l} <span class="opt">Optional</span></summary><div class="fgrid">${f.f.map(x=>fieldHtml(fid,x,{...opt,inMore:1})).join("")}</div></details>`;
  if(f.from&&!opt[f.from])return "";
  const id=`${fid}-${f.n}`,when=f.when?` data-when="${f.when[0]}:${f.when[1]}"`:"",tag=f.req?`${REQ}${f.hint&&f.hint!=="Optional"?`<span class="opt">${f.hint}</span>`:""}`:`<span class="opt">${f.hint||"Optional"}</span>`;
  const err=`<p class="ferr" id="${id}-e" hidden>${ERRS[f.t]||ERRS.text}</p>`;
  if(f.t==="chips"||f.t==="choice"){
    const opts=f.from?(opt[f.from]||[]):f.o;if(!opts.length)return "";
    const type=f.t==="chips"?"checkbox":"radio";
    if(f.big)return `<fieldset class="fld full bigpick" data-f="${f.n}"${when} data-req="1"><legend>${f.l} ${tag}</legend><div class="bigopts">${opts.map(o=>{const [t,d]=o[1].split("|");return `<label class="bigopt"><input type="radio" name="${f.n}" value="${esc(o[0])}"${f.def===o[0]?" checked":""}><span class="bo-i" aria-hidden="true"><svg viewBox="0 0 24 24">${ICON[o[0]==="team"?"connect":"person"]}</svg></span><span class="bo-t"><b>${t}</b><small>${d||""}</small></span><i class="bo-c" aria-hidden="true"></i></label>`}).join("")}</div>${err}</fieldset>`;
    return `<fieldset class="fld full" data-f="${f.n}"${when}${f.req?' data-req="1"':""}><legend>${f.l} ${tag}</legend><div class="chips${type==="radio"?" one":""}">${opts.map(o=>`<label class="chip"><input type="${type}" name="${f.n}" value="${esc(o[0])}"${f.def===o[0]?" checked":""}><span>${o[1]}</span></label>`).join("")}</div>${err}</fieldset>`}
  if(f.t==="check")return `<div class="fld full" data-f="${f.n}"${when}><label class="chk"><input type="checkbox" id="${id}" name="${f.n}" value="yes"${f.req?" required":""}${f.on?" checked":""}><span>${typeof opt[f.from]==="string"?opt[f.from]:f.l}${f.req?" "+REQ:""}</span></label>${f.note?`<p class="fnote2">${f.note}</p>`:""}${err}</div>`;
  if(f.t==="agree"){const a=opt[f.from];return `<div class="fld full agreebox" data-f="${f.n}"${when}><p class="ag-t">${a.title}<span>${a.id}</span></p><p class="ag-x">${a.text}</p><label class="chk"><input type="checkbox" id="${id}" name="${f.n}" value="yes" required><span>I have read and agree to the ${a.title.toLowerCase()}. ${REQ}</span></label><p class="ferr" id="${id}-e" hidden>Please tick to accept.</p></div>`}
  if(f.t==="people"){
    const row=i=>`<div class="prow"><input aria-label="Teammate ${i} name" data-k="name" placeholder="Name" maxlength="100" autocomplete="off"><input aria-label="Teammate ${i} email" data-k="email" type="email" inputmode="email" placeholder="Email" maxlength="160" autocomplete="off"><button type="button" class="prm" aria-label="Remove teammate ${i}">×</button></div>`;
    return `<fieldset class="fld full pfield" data-f="${f.n}"${when}${f.req?' data-req="1"':""} data-max="${f.max||3}"><legend>${f.l} ${tag}</legend><div class="prows">${row(1)}</div><button type="button" class="addp">+ Add a teammate</button><p class="ferr" id="${id}-e" hidden>Add each teammate's name and a valid email.</p></fieldset>`}
  const common=`id="${id}" name="${f.n}"${f.req?" required":""}${f.max?` maxlength="${f.max}"`:""}${f.ac?` autocomplete="${f.ac}"`:""}${f.ph?` placeholder="${esc(f.ph)}"`:(f.t==="url"?' placeholder="https://"':"")} aria-describedby="${id}-e"`;
  const ctl=f.t==="textarea"?`<textarea ${common} rows="${f.rows||3}"></textarea>`:`<input type="${f.t==="text"?"text":f.t}" ${common}${f.t==="email"?' inputmode="email"':f.t==="url"?' inputmode="url"':""}>`;
  return `<div class="fld${f.half?" half":" full"}" data-f="${f.n}"${when}><label for="${id}" data-l="${esc(f.l)}">${f.l} ${tag}</label>${ctl}${err}</div>`;
}
function formHtml(key,opt={}){
  const F=FORMS[key];
  return `<form class="cform" id="f-${key}" data-form="${key}"${opt.project?` data-project="${esc(opt.project)}"`:""}${opt.slug?` data-slug="${esc(opt.slug)}"`:""}${opt.nots?" data-nots=\"1\"":""} novalidate>${flatFields(F.fields).some(f=>f.req&&(!f.from||opt[f.from]))?`<p class="reqnote">Fields marked ${REQ} are required.</p>`:""}<div class="fgrid">${F.fields.map(f=>fieldHtml(key,f,opt)).join("")}</div>
<input class="hp" name="cef_trap_x" tabindex="-1" autocomplete="one-time-code" aria-hidden="true"><div class="ts"></div>
<p class="ferr fsend" role="alert" hidden></p>
<div class="jacts"><button class="btn btn-primary fsubmit" type="submit"><span>${F.submit}</span>${ARR}</button></div>
${["teamedit","checkin","submit"].includes(key)?"":`<p class="fnote">${F.note?F.note+" ":""}We use your details only to contact you about Clean Energy Forum. We never sell or share them.</p>`}</form>
<div class="jdone" hidden tabindex="-1"><div class="tick"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></div>
<h2 class="jdone-t">Thank you.</h2>${key==="apply"?`<div class="jdone-code" hidden><span>Your application ID</span><b></b><button type="button" class="btn jcopy">Copy</button><small>Keep it. You and your teammates sign in to your team page with it and your email.</small></div>`:""}<p>${F.done}</p>
<div class="jacts">${key!=="apply"&&!TEAMFORMS.includes(key)&&CONFIG.whatsappUrl?`<a class="btn btn-primary" href="${CONFIG.whatsappUrl}" target="_blank" rel="noopener">Join our WhatsApp community${ARR}</a>`:""}${TEAMFORMS.includes(key)?"":key!=="apply"?`<button class="btn${CONFIG.whatsappUrl?"":" btn-primary"}" type="button" data-share>Invite someone</button><a class="btn btn-ghost" href="/">Back to the home page</a>`:`<a class="btn btn-primary jdone-go" href="/team/">Open your team page${ARR}</a><button class="btn" type="button" data-share data-url="${opt.slug?SITE+"/research/"+opt.slug+"/?ref=share":""}" data-text="${esc(opt.project||"")}: I just applied. You should too.">Tell a friend</button>`}</div></div>`;
}
const PATHKEYS=["community","mentor","partner","support"];
const TEAMFORMS=["teamedit","checkin","submit","teamlink"];
P.join=()=>`<section class="phero jhero cells"><div class="wrap"><h1 data-split>${JOINPAGE.title}</h1><p class="phero-sub">${JOINPAGE.lead}</p></div></section>
<section class="section jsec"><div class="wrap">
<div class="paths" role="radiogroup" aria-label="How would you like to join?">${PATHKEYS.map((k,i)=>{const F=FORMS[k];return `<button type="button" class="path" role="radio" aria-checked="${i===0}" data-path="${k}" id="p-${k}">${icon(F.icon)}<span class="ptag">${F.tag}</span><b>${F.title}</b><span class="pdesc">${F.pitch}</span><span class="pmeta">${F.time}${k!=="community"?` · ${REPLY.replace(".","")}`:""}</span><i class="pcheck" aria-hidden="true"></i></button>`}).join("")}</div>
${PATHKEYS.map((k,i)=>{const F=FORMS[k];return `<div class="join" data-panel="${k}"${i?" hidden":""} role="region" aria-labelledby="h-${k}">
<div class="jcard"><h2 class="jh" id="h-${k}">${F.title}</h2>${formHtml(k)}</div>
<aside class="jside"><h3>What happens next</h3><ol class="nexts">${F.next.map(n=>`<li>${n}</li>`).join("")}</ol>
<p class="jmail">Questions? Write to <a class="ilink" data-email href="mailto:${CONFIG.contactEmail}">${CONFIG.contactEmail}</a></p></aside></div>`}).join("")}
</div></section>`;

P.notfound=()=>`${pageHero("Page not found")}<section class="section"><div class="wrap"><p class="about">That page does not exist or has moved. Head back to the home page, or explore the forum from the menu above.</p><p style="margin-top:28px"><a class="btn btn-primary" href="/">Go to the home page</a></p></div></section>`;

/* ═════════ WINTER RESEARCH PROBLEMS · Research page block, problem pages, submission pages ═════════ */
const WIN=p=>!!(p&&p.code&&p.hero);
const IST=iso=>new Date(iso);
const dShort=d=>d.toLocaleDateString("en-GB",{day:"numeric",month:"short",timeZone:"Asia/Kolkata"});
const dLong=iso=>new Date(iso.length>10?iso:iso+"T12:00:00+05:30").toLocaleDateString("en-GB",{day:"numeric",month:"long",timeZone:"Asia/Kolkata"});
const deadlineText=iso=>{const d=IST(iso);return `${d.toLocaleDateString("en-GB",{weekday:"short",day:"numeric",month:"short",timeZone:"Asia/Kolkata"})}, ${d.toLocaleTimeString("en-GB",{hour:"numeric",minute:"2-digit",hour12:true,timeZone:"Asia/Kolkata"}).replace(" "," ")} IST`};
const weekRange=i=>{const s=new Date(ROUND.kickoff+"T12:00:00+05:30");s.setUTCDate(s.getUTCDate()+7*i);const e=new Date(s);e.setUTCDate(e.getUTCDate()+6);return `${dShort(s)} – ${dShort(e)}`};
const countdown=(iso,cls="")=>`<span class="cdown ${cls}" data-countdown="${iso}" role="timer" aria-live="off"><i class="cd-dot"></i><span class="cd-txt">Applications close ${deadlineText(iso)}</span></span>`;

/* animated illustrations (all illustrative, never the confidential homes) */
function roofsArt(mini){
  const roofs=[[40,40,64,50,"#7d5a48"],[118,36,58,56,"#5d6360"],[186,44,70,46,"#8a8f8a"],[40,108,60,52,"#e6e8e3"],[112,112,66,46,"#6f5446"],[190,104,56,58,"#585e5b"],
    [330,40,62,52,"#6a706c"],[404,36,66,58,"#8a5d47"],[482,42,58,50,"#d5d6cd"],[330,110,58,54,"#5c615e"],[402,118,70,54,"#e9ece8"],[486,108,60,58,"#755446"],
    [40,268,66,54,"#5d6360"],[118,262,58,60,"#d9dbd3"],[188,270,64,50,"#7f5947"],[40,336,60,58,"#6a706c"],[112,338,70,52,"#565c59"],[194,332,56,60,"#a9aaa0"],
    [330,266,64,56,"#8a5d47"],[406,270,62,52,"#5e6461"],[480,262,66,60,"#e4e6e1"],[332,338,58,54,"#6e5345"],[402,334,70,58,"#5a605d"],[484,340,60,52,"#7b7f7a"]];
  const trees=[[100,92],[176,170],[262,150],[470,170],[300,330],[560,250],[20,240],[392,250]];
  return `<svg class="art art-roofs${mini?" mini":""}" viewBox="0 0 600 420" role="img" aria-label="Illustration: a satellite view of rooftops. A GPS pin lands beside a roof, a scanner finds the roof, measures it and checks its reflectivity.">
<defs><pattern id="g${mini?1:0}" width="30" height="30" patternUnits="userSpaceOnUse"><path d="M30 0H0V30" fill="none" stroke="#fff" stroke-opacity=".05"/></pattern>
<radialGradient id="vg${mini?1:0}" cx=".5" cy=".5" r=".75"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></radialGradient></defs>
<rect width="600" height="420" fill="#2a322d"/><rect x="0" y="182" width="600" height="58" fill="#3a413d"/><rect x="280" y="0" width="34" height="420" fill="#3a413d"/>
<path d="M0 211H600M297 0V420" stroke="#d8d2b0" stroke-opacity=".35" stroke-width="2" stroke-dasharray="14 12"/>
${trees.map(t=>`<circle cx="${t[0]}" cy="${t[1]}" r="13" fill="#2f4a36"/><circle cx="${t[0]-4}" cy="${t[1]-4}" r="7" fill="#3b5b42"/>`).join("")}
${roofs.map((r,i)=>`<g class="rf"><rect x="${r[0]}" y="${r[1]}" width="${r[2]}" height="${r[3]}" rx="2" fill="${r[4]}"/><path d="M${r[0]} ${r[1]+r[3]/2}H${r[0]+r[2]}" stroke="#000" stroke-opacity=".12"/></g>`).join("")}
<rect width="600" height="420" fill="url(#g${mini?1:0})"/>
<g class="hit"><rect x="402" y="118" width="70" height="54" rx="2" fill="#7CF2B0" fill-opacity=".28" stroke="#7CF2B0" stroke-width="3"/></g>
<g class="scan"><rect x="-38" y="-30" width="76" height="60" fill="none" stroke="#7CF2B0" stroke-width="2.5" stroke-dasharray="8 6"/><path d="M-38 -18V-30H-26M26 -30H38V-18M38 18V30H26M-26 30H-38V18" fill="none" stroke="#7CF2B0" stroke-width="4"/></g>
<g class="pin"><circle class="ring" cx="0" cy="0" r="10" fill="none" stroke="#FF6B5B" stroke-width="2"/><path d="M0 0c-9-11-14-18-14-25a14 14 0 0 1 28 0c0 7-5 14-14 25Z" fill="#FF6B5B" stroke="#fff" stroke-width="2"/><circle cx="0" cy="-25" r="5" fill="#fff"/></g>
${mini?"":`<g class="readout"><rect x="372" y="250" width="200" height="132" rx="12" fill="#0f1a14" fill-opacity=".86" stroke="#7CF2B0" stroke-opacity=".5"/>
<text x="390" y="278" class="ro ro1">✓ Roof found · 9 m off</text><text x="390" y="304" class="ro ro2">Area  ≈ 38 m²</text><text x="390" y="330" class="ro ro3">Reflectivity  0.71</text><text x="390" y="356" class="ro ro4 good">Still cool ✓  ·  conf. 92%</text></g>`}
<rect width="600" height="420" fill="url(#vg${mini?1:0})"/>
<text x="16" y="404" class="tag">Illustrative image</text></svg>`;
}
function airArt(mini){
  const segs=[["#4CAF50",0],["#9CCC65",1],["#FFEB3B",2],["#FF9800",3],["#E53935",4],["#7B1F1F",5]];
  const arc=(i)=>{const a0=Math.PI*(1-i/6),a1=Math.PI*(1-(i+1)/6),r=86,cx=150,cy=250;return `M${cx+r*Math.cos(a0)} ${cy-r*Math.sin(a0)}A${r} ${r} 0 0 1 ${cx+r*Math.cos(a1)} ${cy-r*Math.sin(a1)}`};
  const S=mini?1:0;
  /* tiny PM2.5 specks drifting through the haze */
  let seed=7;const rnd=()=>(seed=(seed*9301+49297)%233280)/233280;
  const specks=Array.from({length:mini?26:46},(_,k)=>`<circle cx="${(rnd()*600).toFixed(0)}" cy="${(40+rnd()*300).toFixed(0)}" r="${(1+rnd()*2.4).toFixed(1)}" style="--d:${(6+rnd()*8).toFixed(1)}s;--o:${(-rnd()*8).toFixed(1)}s;--x:${(20+rnd()*60).toFixed(0)}px"/>`).join("");
  const win=(x,y,w,h,c)=>{let s="";for(let yy=y+8;yy<y+h-6;yy+=14)for(let xx=x+6;xx<x+w-6;xx+=12)if(rnd()>.45)s+=`<rect x="${xx}" y="${yy}" width="5" height="7" fill="${c}"/>`;return s};
  const far=[[0,250,34,80],[38,220,26,110],[70,236,40,94],[116,200,30,130],[150,240,46,90],[200,214,28,116],[232,232,40,98],[276,190,34,140],[314,226,44,104],[362,206,30,124],[396,238,38,92],[438,196,26,134],[468,228,46,102],[518,210,32,120],[554,240,46,90]];
  const near=[[0,288,60,72],[66,262,44,98],[116,296,70,64],[192,270,40,90],[238,300,64,60],[308,276,52,84],[366,292,60,68],[432,268,44,92],[482,296,62,64],[548,278,52,82]];
  return `<svg class="art art-air${mini?" mini":""}" viewBox="0 0 600 420" role="img" aria-label="Illustration: a city under smog at dusk, an air quality gauge swinging to Very Poor, and a phone receiving a chat message with one clear action.">
<defs><linearGradient id="sk${S}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6d6a73"/><stop offset=".45" stop-color="#b48e74"/><stop offset=".8" stop-color="#d9a77a"/><stop offset="1" stop-color="#c79a74"/></linearGradient>
<radialGradient id="sun${S}" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffd9a0" stop-opacity=".95"/><stop offset=".35" stop-color="#f5b06d" stop-opacity=".55"/><stop offset="1" stop-color="#f5b06d" stop-opacity="0"/></radialGradient>
<linearGradient id="hz${S}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cdb59b" stop-opacity="0"/><stop offset=".6" stop-color="#cdb59b" stop-opacity=".55"/><stop offset="1" stop-color="#b9a088" stop-opacity=".85"/></linearGradient>
<linearGradient id="gr${S}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b332e"/><stop offset="1" stop-color="#231e1b"/></linearGradient></defs>
<rect width="600" height="420" fill="url(#sk${S})"/>
<circle cx="440" cy="150" r="120" fill="url(#sun${S})"/><circle cx="440" cy="150" r="26" fill="#ffe2b0" fill-opacity=".75"/>
<g fill="#8c7a6e" fill-opacity=".75">${far.map(b=>`<rect x="${b[0]}" y="${b[1]}" width="${b[2]}" height="${b[3]}"/>`).join("")}</g>
<rect y="180" width="600" height="160" fill="url(#hz${S})"/>
<g class="smog"><ellipse cx="160" cy="236" rx="260" ry="26" fill="#e9d6bd" fill-opacity=".35"/><ellipse cx="470" cy="270" rx="280" ry="30" fill="#e2cdb2" fill-opacity=".32"/></g>
<g fill="#4a403a">${near.map(b=>`<rect x="${b[0]}" y="${b[1]}" width="${b[2]}" height="${b[3]}"/>`).join("")}</g>
<g>${near.map(b=>win(b[0],b[1],b[2],b[3],"#f6c784")).join("")}</g>
<rect y="356" width="600" height="64" fill="url(#gr${S})"/><path d="M0 382H600" stroke="#e8d3a8" stroke-opacity=".25" stroke-width="2" stroke-dasharray="18 14"/>
<g class="specks" fill="#fff" fill-opacity=".55">${specks}</g>
<rect width="600" height="420" fill="#c9a37f" fill-opacity=".12"/>
<g class="gauge"><path d="M52 250a98 98 0 0 1 196 0Z" fill="#fffaf2" fill-opacity=".9"/>${segs.map(s=>`<path d="${arc(s[1])}" stroke="${s[0]}" stroke-width="16" fill="none"/>`).join("")}
<g class="needle"><path d="M150 250L150 178" stroke="#1d1d1d" stroke-width="5" stroke-linecap="round"/><circle cx="150" cy="250" r="9" fill="#1d1d1d"/></g>
<rect x="88" y="266" width="124" height="58" rx="12" fill="#fffaf2" fill-opacity=".92"/>
<text x="150" y="294" text-anchor="middle" class="aqi">AQI 342</text><text x="150" y="314" text-anchor="middle" class="aqil">Very poor</text></g>
${mini?"":`<g class="phone"><rect x="352" y="64" width="208" height="330" rx="26" fill="#111"/><rect x="362" y="76" width="188" height="306" rx="18" fill="#ECE5DD"/>
<rect x="362" y="76" width="188" height="40" rx="18" fill="#13623C"/><rect x="362" y="100" width="188" height="16" fill="#13623C"/><circle cx="384" cy="96" r="10" fill="#fff" fill-opacity=".9"/><text x="400" y="101" class="ph-h">Clean Air bot</text>
<g class="b b1"><rect x="434" y="130" width="104" height="30" rx="10" fill="#DCF8C6"/><text x="444" y="150" class="ph">Air today? 🙂</text></g>
<g class="b b2"><rect x="372" y="172" width="168" height="62" rx="10" fill="#fff"/><text x="382" y="192" class="ph">Air is <tspan font-weight="700" fill="#B3261E">Very Poor</tspan> near</text><text x="382" y="210" class="ph">you today (AQI 342).</text></g>
<g class="b b3"><rect x="372" y="244" width="168" height="62" rx="10" fill="#fff"/><text x="382" y="264" class="ph">✅ Close windows by 7pm.</text><text x="382" y="282" class="ph">Run a purifier if you</text><text x="382" y="298" class="ph">have one.</text></g>
<g class="b b4"><rect x="372" y="316" width="168" height="44" rx="10" fill="#fff"/><text x="382" y="336" class="ph">🏃 Skip the outdoor run;</text><text x="382" y="352" class="ph">try indoors today.</text></g></g>`}
<text x="16" y="404" class="tag">${mini?"Illustrative image":"Example chat"}</text></svg>`;
}
const artFor=(p,mini)=>p.poster?`<img class="poster" src="${p.poster}" alt="Poster: ${esc(p.title)}" width="1080" height="1350" ${mini?'loading="lazy"':'fetchpriority="high"'} decoding="async">`:(p.visual==="air"?airArt(mini):roofsArt(mini));

/* Research page: the round banner and the two problem cards */
const steps5=()=>`<ol class="steps5" data-draw>${ROUND.steps.map((s,i)=>`<li style="--k:${i}"><span class="sn">${i+1}</span><b>${s[0]}</b><small>${s[1]}</small></li>`).join("")}</ol>`;
function roundHtml(home){
  const ps=PROBLEMS.filter(WIN),open=ps.some(isOpen);
  return `<section class="section round${home?" home-round":""}" id="${home?"s-projects":"s-problems"}"><div class="wrap">
<div class="rbanner"><p class="eyebrow rb-l">${ROUND.label.toUpperCase()} · ${open?"APPLICATIONS OPEN":"APPLICATIONS CLOSED"}</p>
<h2>${ROUND.heading}</h2><p class="rb-line">${ROUND.line}</p>${open?countdown(ROUND.deadline,"big"):""}</div>
<div class="pcards">${ps.map(p=>`<a class="pcard" href="${urlOf("p-"+p.slug)}"><div class="pc-art">${artFor(p,true)}<span class="pc-no">Problem ${p.no}</span></div>
<div class="pc-body"><h3>${p.title}</h3><p>${p.desc}</p><span class="pc-chips">${p.chips.map(c=>`<em>${c}</em>`).join("")}</span><span class="go">See the problem${ARR}</span></div></a>`).join("")}</div>
${home?`<div class="acts rb-acts"><a class="btn btn-primary" href="/research/">See both problems${ARR}</a><a class="btn btn-ghost" href="/team/">Already applied? Team page</a></div>`:`<div class="rhow"><h3>How it works</h3>${steps5()}<p class="honest">${ROUND.honest}</p></div>
<div class="acts rb-acts"><a class="btn btn-ghost" href="/join/?path=mentor&help=problem">Propose a problem</a><a class="btn btn-ghost" href="/join/?wants=projects">Tell me about the next round</a></div>`}
</div></section>`;
}

/* the starter kit: key ideas, free tools, first steps and what's in the data, one tab at a time */
const albedoViz=()=>`<div class="kviz" aria-hidden="true"><div class="kv-bar"><span style="--a:.08;--c:#2b2b2b">Dark roof<b>0.1</b></span><span style="--a:.3;--c:#6E6258">Concrete<b>0.3</b></span><span style="--a:.65;--c:#f4f2ec">Cool roof<b>0.7</b></span></div><p>Albedo: the share of sunlight a roof reflects</p></div>`;
const aqiViz=()=>`<div class="kviz" aria-hidden="true"><div class="kv-scale">${[["Good","#1E7B3C","#fff"],["Satisfactory","#9ACD32","#14210A"],["Moderate","#F4C430","#2A2000"],["Poor","#F28C28","#2A1400"],["Very poor","#B3192E","#fff"],["Severe","#7E1E2E","#fff"]].map(x=>`<span style="--c:${x[1]};--t:${x[2]}">${x[0]}</span>`).join("")}</div><p>India’s AQI bands, from 0 to 500</p></div>`;
function kitHtml(p,head){
  const k=p.kit,id=p.slug,T=[["ideas","Key ideas"],["tools","Free tools"],["steps","First steps"],["data","What’s in the data"]];
  const panel={
    ideas:`<div class="kideas">${k.ideas.map(x=>`<div class="kidea">${icon(x[0])}<div><b>${x[1]}</b><p>${x[2]}</p>${x[3]==="albedo"?albedoViz():x[3]==="aqi"?aqiViz():""}</div></div>`).join("")}</div>`,
    tools:`<div class="ktools">${k.tools.map(x=>`<a class="ktool" href="${x[2]}" target="_blank" rel="noopener"><b>${x[0]}</b><span>${x[1]}</span><i>${ARR}</i></a>`).join("")}</div>`,
    steps:`<ol class="ksteps">${k.steps.map(s=>`<li>${s}</li>`).join("")}</ol>`,
    data:`<div class="kdata"><p>Each row of the confidential data has:</p><ul>${k.data.map(d=>`<li>${icon("check")}<span>${d}</span></li>`).join("")}</ul><p class="muted">You get access after kick-off, with the email you applied with.</p></div>`};
  return `<section class="wsec kit" id="kit">${head}<p class="big kintro">${k.intro}</p><p class="klearn">You’ll learn: ${p.learn.map(l=>`<em>${l}</em>`).join("")}</p>
<div class="ktabs" role="tablist" aria-label="Starter kit">${T.map((t,i)=>`<button type="button" role="tab" id="kt-${id}-${t[0]}" aria-controls="kp-${id}-${t[0]}" aria-selected="${i===0}" tabindex="${i?-1:0}">${t[1]}</button>`).join("")}</div>
${T.map((t,i)=>`<div class="kpanel" role="tabpanel" id="kp-${id}-${t[0]}" aria-labelledby="kt-${id}-${t[0]}"${i?" hidden":""}>${panel[t[0]]}</div>`).join("")}
<p class="kask">${k.ask}</p></section>`;
}
function bindKit(root){$$(".ktabs",root).forEach(tl=>{const tabs=$$("[role=tab]",tl),pick=t=>{tabs.forEach(x=>{const on=x===t;x.setAttribute("aria-selected",on);x.tabIndex=on?0:-1;document.getElementById(x.getAttribute("aria-controls")).hidden=!on})};
  tl.addEventListener("click",e=>{const t=e.target.closest("[role=tab]");if(t)pick(t)});
  tl.addEventListener("keydown",e=>{const i=tabs.indexOf(document.activeElement);if(i<0)return;let n=e.key==="ArrowRight"?i+1:e.key==="ArrowLeft"?i-1:e.key==="Home"?0:e.key==="End"?tabs.length-1:null;if(n==null)return;e.preventDefault();n=(n+tabs.length)%tabs.length;tabs[n].focus();pick(tabs[n])})})}

/* a problem page: the same 11 sections, in the same order, for every problem */
function winter(p){
  const i=PROBLEMS.indexOf(p),open=isOpen(p),other=PROBLEMS.filter(WIN).find(x=>x!==p);
  const H=(n,t)=>`<p class="snum">${String(n).padStart(2,"0")}</p><h2>${t}</h2>`;
  const flow=`<ol class="flow" data-draw>${p.flow.map((f,k)=>`<li style="--k:${k}"><span class="fl-i">${icon(f[0])}</span><b>${f[1]}</b></li>`).join(`<li class="fl-a" aria-hidden="true"><svg viewBox="0 0 60 12"><path d="M0 6H54M48 1l6 5-6 5"/></svg></li>`)}</ol>`;
  const stats=p.stats?`<div class="stats" data-draw>${p.stats.map((s,k)=>`<div class="stat" style="--v:${s[0]};--k:${k}"><b>${s[0]}%</b><span>${s[1]}</span><i><i></i></i></div>`).join("")}</div>`:"";
  return `
<section class="whero"><div class="wrap wh-grid">
<div class="wh-copy"><a class="crumb" href="/research/"><svg class="arr" style="transform:scaleX(-1)" viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 8h10"/><path d="M8.5 3.5 13 8l-4.5 4.5"/></svg>Research</a>
<p class="eyebrow">Problem ${p.no} · ${ROUND.label}</p><h1 data-split>${p.title}</h1><p class="wh-line">${p.hero}</p>
<span class="pc-chips">${p.chips.map(c=>`<em>${c}</em>`).join("")}</span>
<div class="wh-cta">${open?`<a class="btn btn-primary" href="#apply">Apply now${ARR}</a>`:`<span class="btn btn-ghost" aria-disabled="true">Applications closed</span>`}<button type="button" class="btn btn-ghost" data-share data-url="${SITE+urlOf("p-"+p.slug)}?ref=share" data-text="${esc(p.title)} ${esc(p.desc)}">Share</button></div>
${open?countdown(p.deadline||ROUND.deadline):""}</div>
<div class="wh-art">${artFor(p,false)}</div></div></section>
<div class="wbody wrap">
<section class="wsec" id="problem">${H(2,"The problem")}<div class="wp-lines">${p.problem.map((l,k)=>`<p style="--k:${k}">${l}</p>`).join("")}</div>${stats}${p.allCode?`<p class="callout">${p.allCode}</p>`:""}</section>
<section class="wsec" id="how">${H(3,"How it works")}${flow}</section>
${p.kit?kitHtml(p,H(4,"Starter kit")):""}
<section class="wsec split" id="build"><div>${H(5,"What you’ll build")}<p class="big">${p.build}</p><p class="kneed"><b>All you need:</b> ${p.need}</p></div>
<div><p class="snum">&nbsp;</p><h2>What you hand in</h2><ul class="handin">${p.handin.map(h=>`<li>${icon("check")}<span>${h}</span></li>`).join("")}</ul></div></section>
${open?`<section class="wsec apply-sec" id="apply" data-slug="${p.slug}"><p class="snum">Apply</p><h2>Apply for Problem ${p.no}</h2>
<p class="apply-lead">About 3 minutes. Alone or as a team of up to 3: one person applies for the whole team. ${p.deadline?`Closes ${deadlineText(p.deadline)}.`:""}</p>
<div class="jcard">${formHtml("apply",{project:p.title,slug:p.slug,agree:p.agree})}</div><p class="applied-already">Already applied? <a class="ilink" href="/team/">Open your team page</a></p></section>`:`<section class="wsec" id="apply"><h2>Applications are closed</h2><p class="big muted">Want to hear about the next round?</p><p><a class="btn btn-primary" href="/join/?wants=projects">Tell me about the next round</a></p></section>`}
<section class="wsec" id="weeks">${H(6,"Your five weeks")}<ol class="weeks" data-draw>${p.weeks.map((w,k)=>`<li class="${k===4?"rev":""}${w[1]==="Milestone"?" chk":""}" style="--k:${k}"><span class="wk">${k===4?"Week 5":"Week "+(k+1)}</span><b>${w[0]}</b><small>${weekRange(k)}</small>${w[1]==="Milestone"?`<span class="flag">Milestone</span>`:""}</li>`).join("")}</ol>
${p.milestone?`<div class="mstone"><h3>Week 2 milestone: required to continue</h3><ol>${p.milestone.map(m=>`<li>${m}</li>`).join("")}</ol><p>Due ${deadlineText(ROUND.checkinDue)}, on your team page. Teams that don’t hand it in on time are dropped from the project and lose access to the data. No extensions.</p></div>`:""}
<p class="fnote">Kick-off ${dLong(ROUND.kickoff)}. Online, at times that suit your team.</p></section>
<section class="wsec split" id="mentor"><div>${H(7,"Your mentor")}<div class="mcard">${p.mentor.photo?`<img src="${p.mentor.photo}" alt="${esc(p.mentor.name)}" width="120" height="120" loading="lazy">`:`<span class="mono" aria-hidden="true">${p.mentor.name.split(" ").map(w=>w[0]).join("")}</span>`}<div><b>${p.mentor.name}</b><span>${p.mentor.role}</span><p>${p.mentor.line}</p></div></div></div>
<div id="rules">${H(8,"Rules")}<div class="rules"><p class="ag-t">${p.agree.title}<span>${p.agree.id}</span></p><p>${p.agree.text}</p>
<p class="rules-more">Also: give ${p.commit}, hand in the week 2 milestone on time (or the team is dropped), attend the week 5 review, and keep your code private, shared only with the mentor. Teams are up to 3 people; one person applies for the team and confirms everyone agrees.</p></div></div></section>
<section class="wsec split" id="get"><div>${H(9,"What you get")}<ul class="handin">${ROUND.get.map(g=>`<li>${icon("check")}<span>${g}</span></li>`).join("")}</ul></div>
<div><p class="snum">&nbsp;</p><h2>What this isn’t</h2><p class="big muted">${ROUND.isnt}</p></div></section>
${other?`<a class="other" href="${urlOf("p-"+other.slug)}"><span>Problem ${other.no}</span><b>${other.title}</b>${ARR}</a>`:""}
<section class="wsec" id="faq"><h2>Questions</h2><div class="faq">${[...(p.faq||[]),...ROUND.faq].map(q=>`<details><summary>${q[0]}</summary><p>${rich(q[1])}</p></details>`).join("")}</div></section>
</div>
${open?`<a class="sticky-apply" href="#apply"><span>Apply for Problem ${p.no}</span>${ARR}</a>`:""}`;
}

/* ═════════ TEAM PAGE · /team/ · private to each team: opened from the emailed link (#ID.key) or with ID + a member's email ═════════ */
P.team=()=>`<section class="phero"><div class="wrap"><h1>Your team page</h1><p class="phero-sub">${ROUND.label}: see your team, do your week 2 check-in and hand in your final work.</p></div></section>
<section class="section tsec"><div class="wrap" id="teamapp">
<div class="tlogin">
<div class="jcard"><h2 class="jh">Sign in</h2><p class="muted">Tap the button in your welcome email, or sign in here with your application ID and the email you or your team applied with.</p>
<form class="cform" id="tlogin-f" novalidate><p class="reqnote">Fields marked ${REQ} are required.</p><div class="fgrid">
<div class="fld half"><label for="tl-id">Application ID ${REQ}</label><input id="tl-id" name="id" required maxlength="9" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="e.g. CR-7K2Q"></div>
<div class="fld half"><label for="tl-email">Your email ${REQ}</label><input id="tl-email" name="email" type="email" inputmode="email" required maxlength="160" autocomplete="email"></div></div>
<p class="ferr fsend" role="alert" hidden></p><div class="jacts"><button class="btn btn-primary fsubmit" type="submit"><span>Open team page</span>${ARR}</button></div></form></div>
<div class="jcard tlost"><h2 class="jh">Lost your ID or link?</h2>${formHtml("teamlink")}</div>
</div>
<div class="tdash" hidden aria-live="polite"></div>
</div></section>`;

function teamDash(t,flash){
  const pr=PROBLEMS.find(p=>p.slug===t.slug)||{},ci=t.checkin,sb=t.submission,ciClosed=Date.now()>Date.parse(ROUND.checkinDue);
  if(t.dropped)return `<div class="tdrop" role="status"><h2>Your team is no longer in the project</h2><p>The week 2 milestone wasn’t handed in by ${deadlineText(ROUND.checkinDue)}, so this team was dropped and its data access was removed. Thank you for taking part.</p><p>Questions? <a class="ilink" data-email href="mailto:${CONFIG.contactEmail}">${CONFIG.contactEmail}</a></p><button type="button" class="btn btn-ghost tout">Sign out</button></div>`;
  const sent=(o,lab)=>o?`<p class="tstat ok">${icon("check")}<span>${lab} sent ${esc(o.Submitted||"")}${o["Times sent"]>1?` (sent ${o["Times sent"]} times)`:""}. Sending again replaces it.</span></p>`:"";
  const member=(m,lead)=>`<li><b>${esc(m.name)}</b><span>${esc(m.email)}</span>${lead?`<em>Applied</em>`:""}</li>`;
  const dates=[["Kick-off",fmtDate(ROUND.kickoff),Date.now()>Date.parse(ROUND.kickoff)],["Week 2 milestone due",deadlineText(ROUND.checkinDue),!!ci],["Final submission due",deadlineText(ROUND.finalDue),!!sb],["Review","Week of "+fmtDate(ROUND.review),false]];
  return `${flash?`<div class="tflash" role="status">${icon("check")}<span>${esc(flash)}</span></div>`:""}
<div class="thead"><div><p class="eyebrow">Problem ${pr.no||""} · ${esc(t.short)}</p><h2>${esc(t.title)}</h2>
<p class="tmeta"><span>Application ID <b>${esc(t.id)}</b></span>${t.teamname?`<span>Team <b>${esc(t.teamname)}</b></span>`:""}</p></div>
<button type="button" class="btn btn-ghost tout">Sign out</button></div>
<div class="tgrid"><div class="tmain">
<section class="tcard" id="t-team"><h3>Your team</h3><ul class="tmembers">${member(t.lead,1)}${t.mates.map(m=>member(m)).join("")}</ul>
<details class="tedit"><summary>Change team</summary><p class="muted">Add, remove or change teammates (up to 3 people in all). Everyone on the team, old and new, gets an email about it. New teammates get the welcome email with the rules.</p>${formHtml("teamedit",{nots:1})}</details></section>
<section class="tcard" id="t-checkin"><h3>Week 2 milestone <em class="req-tag">Required</em></h3><p class="muted">Due ${deadlineText(ROUND.checkinDue)}. Teams that don’t hand it in on time are dropped and lose access to the data.</p>${pr.milestone?`<ol class="ksteps tsmall">${pr.milestone.map(m=>`<li>${m}</li>`).join("")}</ol>`:""}${sent(ci,"Milestone")}${ciClosed?(ci?"":`<p class="tstat bad">The deadline has passed.</p>`):formHtml("checkin",{nots:1,needsResults:t.needsResults,needsBot:t.needsBot})}</section>
<section class="tcard" id="t-submit"${!ci?' data-locked="1"':""}><h3>Final submission</h3>${!ci?`<p class="tstat bad">Opens after your week 2 milestone is handed in.</p>`:""}<p class="muted">Due ${deadlineText(ROUND.finalDue)}. One person hands in for the team. The PDF report is required.</p><ul class="handin tsmall">${(pr.handin||[]).map(h=>`<li>${icon("check")}<span>${h}</span></li>`).join("")}</ul>${sent(sb,"Final submission")}${formHtml("submit",{nots:1,privateRepo:t.privateRepo,needsResults:t.needsResults,needsBot:t.needsBot})}</section>
</div><aside class="tside">
<section class="tcard"><h3>Dates</h3><ol class="tdates">${dates.map(d=>`<li class="${d[2]?"done":""}"><i>${d[2]?icon("check"):""}</i><span>${d[0]}</span><b>${d[1]}</b></li>`).join("")}</ol></section>
<section class="tcard tdata"><h3>Your data</h3>${t.dataLink&&/^https:\/\//.test(t.dataLink)?`<p>Confidential. It opens only for the Google account with your application email. Use it only for this project and never share it.</p><a class="btn btn-primary" href="${esc(t.dataLink)}" target="_blank" rel="noopener noreferrer">Open the data${ARR}</a>`:`<p class="muted">At kick-off (${fmtDate(ROUND.kickoff)}) every team member gets view access with the email they applied with. The link will appear here.</p>`}</section>
<section class="tcard"><h3>Stay in touch</h3>${t.whatsapp&&/^https:\/\//.test(t.whatsapp)?`<p><a class="btn" href="${esc(t.whatsapp)}" target="_blank" rel="noopener">Participants’ WhatsApp group${ARR}</a></p>`:`<p class="muted">The participants’ WhatsApp group link arrives by email before kick-off.</p>`}
<p><a class="ilink" href="${urlOf("p-"+t.slug)}#rules">Rules</a> · <a class="ilink" href="${urlOf("p-"+t.slug)}#faq">FAQs</a></p><p class="jmail">Questions? <a class="ilink" data-email href="mailto:${CONFIG.contactEmail}">${CONFIG.contactEmail}</a></p></section>
</aside></div>`;
}
/* puts what the team already sent back into a form, so nothing has to be typed twice */
function fillForm(f,key,src,t){
  if(!f)return;flatFields(FORMS[key].fields).forEach(fd=>{
    if(fd.t==="people"){const ps=t.mates,b=f.querySelector(`[data-f="${fd.n}"]`),rows=$(".prows",b);ps.forEach((x,k)=>{if(k>0){const r=rows.firstElementChild.cloneNode(true);rows.appendChild(r)}const r=rows.children[k];$('[data-k=name]',r).value=x.name;$('[data-k=email]',r).value=x.email});$(".addp",b).hidden=rows.children.length>=+b.dataset.max;return}
    const i=f.querySelector(`[name="${fd.n}"]`);if(!i)return;
    const v=fd.n==="teamname"?t.teamname:src?src[fd.l]:"";if(v==null||v==="")return;
    if(i.type==="checkbox")i.checked=v==="Yes";else i.value=v});
}
function initTeam(root){
  const box=$("#teamapp",root);if(!box)return;
  $$("form.cform[data-form=teamlink]",box).forEach(f=>bindForm(f));
  const login=$(".tlogin",box),dash=$(".tdash",box),lf=$("#tlogin-f",box);
  const m=/^#([A-Za-z]{2}-[A-Za-z0-9]{4})\.([a-z0-9]{20})$/.exec(location.hash);
  if(m){ls.set("cef-team",{id:m[1].toUpperCase(),key:m[2]});history.replaceState(null,"",location.pathname)}   /* keep the secret out of the address bar */
  const showLogin=msg=>{dash.hidden=true;login.hidden=false;const e=$(".fsend",lf);e.hidden=!msg;if(msg)e.textContent=msg};
  const load=async(cred,flash,btn)=>{
    if(btn){btn.disabled=true;$("span",btn).textContent="Opening…"}else{login.hidden=true;dash.hidden=false;dash.innerHTML=`<p class="tload">Opening your team page…</p>`}
    try{
      const j=await postForm({kind:"team",...cred});const t=j.team;ls.set("cef-team",{id:t.id,key:t.key});
      login.hidden=true;dash.hidden=false;dash.innerHTML=teamDash(t,flash);
      fillForm($("#f-teamedit",dash),"teamedit",null,t);fillForm($("#f-checkin",dash),"checkin",t.checkin,t);fillForm($("#f-submit",dash),"submit",t.submission,t);
      const cr={id:t.id,key:t.key};
      $$("form.cform",dash).forEach(f=>bindForm(f,{extra:cr,onDone:()=>{load(cr,FORMS[f.dataset.form].done);scrollTo({top:box.getBoundingClientRect().top+scrollY-120,behavior:reduce?"auto":"smooth"});return false}}));
      const to=$(".tout",dash);if(to)to.onclick=()=>{ls.set("cef-team",null);showLogin("");$("#tl-id",lf).focus()};
      fillLive(dash);
    }catch(x){
      if(cred.key&&x.status===400)ls.set("cef-team",null);
      showLogin(x.status===400&&x.message?x.message:"We couldn’t open your team page just now. Please try again.");
    }finally{if(btn){btn.disabled=false;$("span",btn).textContent="Open team page"}}
  };
  lf.addEventListener("submit",e=>{e.preventDefault();const id=$("#tl-id",lf).value.trim().toUpperCase().replace(/\s+/g,""),em=$("#tl-email",lf).value.trim().toLowerCase();
    if(!/^[A-Z]{2}-[A-Z0-9]{4}$/.test(id)||!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em)){showLogin("Enter your application ID (like CR-7K2Q) and a valid email.");return}
    load({id,login:em},"",$(".fsubmit",lf))});
  const s=ls.get("cef-team");if(s&&s.id&&s.key)load(s);
}
/* live countdowns and the sticky Apply button */
let _cdT=null,_stickyIO=null;
function enhanceWinter(root){
  clearInterval(_cdT);const cds=$$("[data-countdown]",root);
  if(cds.length){const tick=()=>cds.forEach(el=>{const ms=Date.parse(el.dataset.countdown)-Date.now(),txt=$(".cd-txt",el);
      if(ms<=0){txt.textContent="Applications are closed";el.classList.add("done");return}
      const d=Math.floor(ms/864e5),h=Math.floor(ms/36e5)%24,m=Math.floor(ms/6e4)%60,s=Math.floor(ms/1e3)%60,z=n=>String(n).padStart(2,"0");
      txt.innerHTML=`Applications close in <b>${d}d ${z(h)}h ${z(m)}m ${z(s)}s</b>`});
    tick();_cdT=setInterval(tick,1000)}
  _stickyIO&&_stickyIO.disconnect();const sb=$(".sticky-apply",root),ap=$("#apply",root),hero=$(".whero",root);
  if(sb&&ap){const seen=new Set();_stickyIO=new IntersectionObserver(es=>{es.forEach(e=>e.isIntersecting?seen.add(e.target):seen.delete(e.target));sb.classList.toggle("show",!seen.size)},{threshold:0});_stickyIO.observe(ap);if(hero)_stickyIO.observe(hero)}
}

function detail(p){
  if(WIN(p))return winter(p);
  const i=PROBLEMS.indexOf(p),n=PROBLEMS[(i+1)%PROBLEMS.length],open=isOpen(p),has=a=>Array.isArray(a)?a.length:!!a;
  const row=(k,v)=>has(v)?`<div><dt>${k}</dt><dd>${Array.isArray(v)?`<ul>${v.map(t=>`<li>${t}</li>`).join("")}</ul>`:v}</dd></div>`:"";
  const apply=open?`<div class="apply"><p class="state"><i class="st open"></i>Open for applications</p>
<dl>${p.closes?`<dt>Closes</dt><dd>${fmtDate(p.closes)}</dd>`:""}${p.spots!=null?`<dt>Spots</dt><dd>${p.spots}</dd>`:""}${p.commit?`<dt>Time</dt><dd>${p.commit}</dd>`:""}${has(p.skills)?`<dt>Skills</dt><dd><span class="chips">${p.skills.map(s=>`<em>${s}</em>`).join("")}</span></dd>`:""}</dl>
<a class="btn btn-primary" href="#apply">Apply solo or as a team</a><button type="button" class="btn btn-ghost" data-share data-url="${SITE+urlOf("p-"+p.slug)}?ref=share" data-text="${esc(p.title)}: open for applications at Clean Energy Forum.">Share this project</button></div>`
  :`<div class="apply"><p class="state" style="margin:0"><i class="st done"></i>${p.state==="Closed"?"Applications closed":p.state}</p></div>`;
  return `
<section class="p-hero"><div class="wrap">
<a class="crumb" href="/research/"><svg class="arr" style="transform:scaleX(-1)" viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 8h10"/><path d="M8.5 3.5 13 8l-4.5 4.5"/></svg>Research</a>
<div class="tags"><span>${p.state}</span><span>${p.cat}</span></div>
<h1 data-split>${p.title}</h1></div></section>
<div class="bandimg" role="img" aria-label="Artwork for ${p.title}">${cover(p.band||"cells",i+3)}</div>
<div class="wrap layout">
<aside class="side" aria-label="Project details">${apply}<dl>${row("Team",p.team)}${row("Mentor",p.mentor)}${row("Partner",p.partner)}${row("Timeline",p.time)}</dl>
${open?"":`<a class="btn btn-primary" style="width:100%;margin-top:22px" href="/join/?wants=projects">Get notified about projects</a>`}</aside>
<article class="story">
${has(p.problem)?`<section class="chap"><h2>Problem</h2>${[].concat(p.problem).map(x=>`<p>${x}</p>`).join("")}</section>`:""}
${p.objective?`<section class="chap"><h2>Objective</h2><p class="statement">${p.objective}</p></section>`:""}
${has(p.parts)?`<section class="chap"><h2>Choose your part</h2><ul class="parts">${p.parts.map(x=>`<li><b>${x[0]}</b><div><h3>${x[1]}</h3>${x[2]?`<span class="lvl">${x[2]}</span>`:""}${x[3]?`<p>${x[3]}</p>`:""}</div></li>`).join("")}</ul></section>`:""}
${open?`<section class="chap"><h2>How to join</h2><ol class="nexts"><li>Apply on your own or as a team of 2 to 4. On your own, you can ask us to match you with a team.</li><li>${has(p.parts)?"Pick the part that fits your level. ":""}Tell us what you can bring and why this project.</li><li>We review applications and confirm teams by email${p.closes?` after ${fmtDate(p.closes)}`:""}.</li></ol></section>`:""}
${p.fig?`<figure class="fig"><div class="fimg" role="img" aria-label="Artwork">${cover(p.fig,i+8)}</div></figure>`:""}
${has(p.mile)?`<section class="chap"><h2>Progress</h2><ol class="mile" data-draw>${p.mile.map((m,k)=>`<li class="${m[2]}" style="--k:${k}"><b>${m[0]}</b><span>${m[1]}</span></li>`).join("")}</ol>${p.progress?`<p>${p.progress}</p>`:""}</section>`:""}
${p.outcome?`<section class="chap"><h2>Outcome</h2><p>${p.outcome}</p></section>`:""}
${has(p.outputs)?`<section class="chap"><h2>Outputs</h2><ul class="rows">${p.outputs.map(o=>`<li>${o[0]}<em>${o[1]}</em></li>`).join("")}</ul></section>`:""}
${has(p.links)?`<section class="chap"><h2>Links</h2><ul class="rows">${p.links.map(l=>`<li><a href="${l[1]}" target="_blank" rel="noopener">${l[0]}</a><span class="ext">Open ↗</span></li>`).join("")}</ul></section>`:""}
${open?`<section class="chap apply-sec" id="apply" data-slug="${p.slug}"><h2>Apply</h2><p class="apply-lead">Takes about 5 minutes. ${p.closes?`Applications close on ${fmtDate(p.closes)}.`:""}</p><div class="jcard">${formHtml("apply",{project:p.title,parts:(p.parts||[]).map(x=>[x[0],`<b>${x[0]}</b> ${x[1]}${x[2]?` <em>${x[2]}</em>`:""}`]),skills:(p.skills||[]).map(s=>[s,s]),commit:p.commit?`I can give ${p.commit}.`:"I can give the time this project needs.",terms:p.terms||""})}</div></section>`:""}
</article></div>
${PROBLEMS.length>1?`<a class="next" href="${urlOf("p-"+n.slug)}"><div class="section"><div class="wrap"><b>${n.title}</b><span class="btn btn-ghost">Next project${ARR}</span></div></div></a>`:""}`;
}

/* ═════════ MOTION BEHAVIOURS ═════════ */
function split(el){
  let i=0;
  const walk=n=>[...n.childNodes].forEach(c=>{
    if(c.nodeType===3){
      const f=document.createDocumentFragment();
      c.textContent.split(/(\s+)/).forEach(t=>{
        if(!t)return;
        if(/^\s+$/.test(t)){f.append(" ");return}
        const w=document.createElement("span");w.className="w";
        const s=document.createElement("span");s.textContent=t;s.style.setProperty("--i",i++);
        w.append(s);f.append(w);
      });
      c.replaceWith(f);
    }else if(c.nodeType===1)walk(c);
  });
  walk(el);
}
/* spinning counter */
function num(el,n,pad=0){
  const s=String(n).padStart(pad,"0");
  if(el.dataset.len!==String(s.length)){
    el.dataset.len=s.length;
    el.innerHTML=[...s].map((_,k)=>`<span class="dg" style="--k:${k}"><span class="col">${[0,1,2,3,4,5,6,7,8,9].map(d=>`<span>${d}</span>`).join("")}</span></span>`).join("");
    el.setAttribute("role","img");
    void el.offsetWidth;
  }
  el.setAttribute("aria-label",`${n} ${el.dataset.noun||""}`.trim());
  [...s].forEach((c,k)=>el.children[k].firstChild.style.setProperty("--v",c));
}
/* sliding pill */
function initPills(c){
  const sel=c.dataset.sel||"a",hover=c.dataset.hover!=="0";
  const items=()=>$$(sel,c);
  const act=()=>items().find(x=>x.matches('[aria-current="page"],[aria-pressed="true"],[aria-selected="true"]'));
  const move=el=>{
    if(!el||!el.offsetWidth){c.classList.remove("on");return}
    const was=c.classList.contains("on");
    if(!was)c.classList.add("snap");
    c.style.setProperty("--x",el.offsetLeft+"px");c.style.setProperty("--y",el.offsetTop+"px");
    c.style.setProperty("--w",el.offsetWidth+"px");c.style.setProperty("--h",el.offsetHeight+"px");
    c.classList.add("on");
    if(!was){void c.offsetWidth;c.classList.remove("snap")}
  };
  const rest=()=>move(act());
  c._rest=rest;
  if(hover){
    items().forEach(i=>{i.addEventListener("pointerenter",()=>move(i));i.addEventListener("focus",()=>move(i))});
    c.addEventListener("pointerleave",rest);c.addEventListener("focusout",rest);
  }
  c.classList.add("snap");rest();
  requestAnimationFrame(()=>requestAnimationFrame(()=>c.classList.remove("snap")));
}
/* 3D tilt with cursor glare */
function bindTilt(m){
  const t=m.closest(".tile")||m;
  t.addEventListener("pointermove",e=>{
    const r=m.getBoundingClientRect();
    const x=Math.min(1,Math.max(0,(e.clientX-r.left)/r.width)),y=Math.min(1,Math.max(0,(e.clientY-r.top)/r.height));
    m.classList.add("tilting");
    m.style.setProperty("--rx",((.5-y)*8).toFixed(2)+"deg");m.style.setProperty("--ry",((x-.5)*10).toFixed(2)+"deg");
    m.style.setProperty("--mx",(x*100).toFixed(1)+"%");m.style.setProperty("--my",(y*100).toFixed(1)+"%");
  });
  t.addEventListener("pointerleave",()=>{m.classList.remove("tilting");m.style.setProperty("--rx","0deg");m.style.setProperty("--ry","0deg")});
}
/* hero cell field: follows the pointer, sweeps once on load */
function bindCells(el,sweep){
  let moved=false;
  el.addEventListener("pointermove",e=>{moved=true;const r=el.getBoundingClientRect();el.style.setProperty("--sx",(e.clientX-r.left)+"px");el.style.setProperty("--sy",(e.clientY-r.top)+"px")});
  if(sweep&&!reduce){
    const w=el.clientWidth,h=el.clientHeight;
    [[.14,.35],[.5,.6],[.86,.34]].forEach((p,i)=>setTimeout(()=>{if(!moved){el.style.setProperty("--sx",w*p[0]+"px");el.style.setProperty("--sy",h*p[1]+"px")}},500+i*750));
  }else if(!moved){el.style.setProperty("--sx","72%");el.style.setProperty("--sy","40%")}
}
/* filterable gallery with FLIP re-flow */
function gallery(root){
  const grid=$("[data-grid]",root);if(!grid)return;
  const bars=$$("[data-facet]",root),cnt=$("[data-count]",root),empty=$("[data-empty]",root),tiles=$$(".tile",grid);
  const st={};bars.forEach(b=>st[b.dataset.facet]=$("button[aria-pressed=true]",b).dataset.v);
  const apply=animate=>{
    const first=new Map(tiles.map(t=>[t,t.getBoundingClientRect()]));
    let n=0;
    tiles.forEach(t=>{const ok=Object.entries(st).every(([k,v])=>v==="All"||t.dataset[k]===v);t._was=!t.hidden;t._ok=ok;t.hidden=!ok;if(ok)n++});
    empty.hidden=n>0;
    if(animate&&!reduce)tiles.forEach(t=>{
      if(!t._ok)return;
      const b=t.getBoundingClientRect();
      if(t._was){const a=first.get(t),dx=a.left-b.left,dy=a.top-b.top;if(dx||dy)t.animate([{transform:`translate(${dx}px,${dy}px)`},{transform:"none"}],{duration:560,easing:EASE})}
      else t.animate([{opacity:0,transform:"translateY(14px) scale(.94)",filter:"blur(6px)"},{opacity:1,transform:"none",filter:"blur(0)"}],{duration:560,easing:EASE,delay:90});
    });
    num(cnt,n,2);
  };
  bars.forEach(b=>b.addEventListener("click",e=>{
    const x=e.target.closest("button[data-v]");if(!x)return;
    $$("button",b).forEach(y=>y.setAttribute("aria-pressed",y===x));
    st[b.dataset.facet]=x.dataset.v;b._rest();apply(true);
  }));
  apply(false);
}
let IO=null;
function enhance(root){
  IO&&IO.disconnect();
  $$("[data-split]",root).forEach(split);
  IO=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");IO.unobserve(e.target)}}),{threshold:0,rootMargin:"0px 0px -8% 0px"});
  $$("[data-split],[data-draw]",root).forEach(el=>IO.observe(el));
  $$(".pills",root).forEach(initPills);
  if(fine)$$("[data-tilt]",root).forEach(bindTilt);
  $$(".cells",root).forEach(el=>bindCells(el,el.classList.contains("hero")));
  $$("[data-gallery]",root).forEach(gallery);
  fillLive(root);
  markApplied();
  initJoin(root);
  $$("form.cform[data-form=apply]",root).forEach(f=>bindForm(f,{onDone:()=>{const s=f.dataset.slug;if(s)store.push("cef-applied",s)}}));
  initTeam(root);
  bindKit(root);
  enhanceWinter(root);
}
/* keeps the email address and external-link labels correct everywhere, from one source */
function fillLive(root=document){
  $$("[data-email]",root).forEach(a=>{a.href="mailto:"+CONFIG.contactEmail;a.textContent=CONFIG.contactEmail});
  $$("[data-join]",root).forEach(a=>{a.href=CONFIG.joinUrl;if(!/^https?:/.test(CONFIG.joinUrl)){a.removeAttribute("target");a.removeAttribute("rel")}});
  $$("[data-ivcce]",root).forEach(a=>{a.href=CONFIG.ivcceUrl});
  $$('a[target="_blank"]',root).forEach(a=>{if(!a.getAttribute("aria-label"))a.setAttribute("aria-label",a.textContent.trim().replace(/\s*↗\s*$/,"")+" (opens in a new tab)")});
}

/* ═════════ SEARCH + AGENT-READABLE LAYER (titles, descriptions, JSON-LD, data island, window.CEF) ═════════ */
const SITE=CONFIG.siteUrl.replace(/\/$/,"");
const abs=p=>/^https?:/.test(p)?p:SITE+p;
const ORG_ID=SITE+"/#org",SITE_ID=SITE+"/#site";
const org={"@type":"Organization","@id":ORG_ID,name:COPY.fullName,alternateName:["CEF"],url:SITE+"/",email:CONFIG.contactEmail,logo:{"@type":"ImageObject",url:SITE+"/img/clean-energy-forum-logo-512.png",width:512,height:512,caption:"Clean Energy Forum logo"},image:SITE+"/img/og-image.png",description:SEO.home.desc,slogan:COPY.motto,contactPoint:{"@type":"ContactPoint",contactType:"general enquiries",email:CONFIG.contactEmail},knowsAbout:["Clean energy","Clean energy research","Renewable energy","Energy transition","Sustainable energy entrepreneurship"],isAccessibleForFree:true,...(CONFIG.social.length?{sameAs:CONFIG.social}:{}),
  memberOf:{"@type":"Organization",name:"Indorama Ventures Center for Clean Energy",alternateName:"IVCCE",url:CONFIG.ivcceUrl}};
const website={"@type":"WebSite","@id":SITE_ID,name:COPY.fullName,url:SITE+"/",publisher:{"@id":ORG_ID},inLanguage:"en-IN"};
const problemData=p=>({slug:p.slug,title:p.title,summary:p.desc,type:p.cat,status:p.state,closes:p.closes||null,spots:p.spots??null,commitment:p.commit||null,skills:p.skills||[],url:SITE+urlOf("p-"+p.slug)});
function ldFor(tok,m){
  const p=D_proj(tok),g=[org,website];
  g.push({"@type":tok==="about"?"AboutPage":"WebPage","@id":m.url+"#page",url:m.url,name:m.title,description:m.desc,isPartOf:{"@id":SITE_ID},about:{"@id":ORG_ID},inLanguage:"en-IN"});
  if(tok!=="home"&&tok!=="notfound"){
    const crumbs=[["Home","/"]];if(p)crumbs.push(["Research",urlOf("research")]);
    crumbs.push([p?p.title:(TITLES[tok]||"Page"),urlOf(tok)]);
    g.push({"@type":"BreadcrumbList",itemListElement:crumbs.map((c,i)=>({"@type":"ListItem",position:i+1,name:c[0],item:SITE+c[1]}))});
  }
  const person=(l,tag)=>({"@type":"Person",name:l.name,jobTitle:l.role||tag||l.tag||"Member",...(l.link?{sameAs:[l.link]}:{}),...(l.org?{worksFor:{"@type":"Organization",name:l.org}}:{}),...(l.photo?{image:abs(l.photo)}:{}),memberOf:{"@id":ORG_ID}});
  if(p)g.push({"@type":"ResearchProject",name:p.title,description:p.desc,url:m.url,parentOrganization:{"@id":ORG_ID},
    additionalProperty:[{"@type":"PropertyValue",name:"status",value:p.state},...(p.closes?[{"@type":"PropertyValue",name:"applicationDeadline",value:p.closes}]:[]),...(p.spots!=null?[{"@type":"PropertyValue",name:"openSpots",value:p.spots}]:[])]});
  if(p&&p.faq)g.push({"@type":"FAQPage","@id":m.url+"#faq",mainEntity:[...p.faq,...ROUND.faq].map(q=>({"@type":"Question",name:q[0],acceptedAnswer:{"@type":"Answer",text:q[1]}}))});
  if(tok==="about")g.push({"@type":"FAQPage","@id":m.url+"#faq",mainEntity:FAQ.map(q=>({"@type":"Question",name:q[0],acceptedAnswer:{"@type":"Answer",text:q[1]}}))});
  if(tok==="research"&&PROBLEMS.length)g.push({"@type":"ItemList",name:"Research problem statements",itemListElement:PROBLEMS.map((q,k)=>({"@type":"ListItem",position:k+1,url:SITE+urlOf("p-"+q.slug),name:q.title}))});
  if(tok==="events"&&EVENTS.length)g.push({"@type":"ItemList",name:"Events",itemListElement:EVENTS.map((e,k)=>({"@type":"ListItem",position:k+1,item:{"@type":"Event",name:e.title,description:e.desc,startDate:e.iso,location:{"@type":"Place",name:e.loc},organizer:{"@id":ORG_ID}}}))});
  if(tok==="leadership"&&LEADERS.length)g.push({"@type":"ItemList",name:"Leadership",itemListElement:LEADERS.map((l,k)=>({"@type":"ListItem",position:k+1,item:person(l)}))});
  if(tok==="mentors"&&MENTORS.length)g.push({"@type":"ItemList",name:"Mentors",itemListElement:MENTORS.map((l,k)=>({"@type":"ListItem",position:k+1,item:person(l,"Mentor")}))});
  return{"@context":"https://schema.org","@graph":g};
}
function seo(tok){
  const p=D_proj(tok),s=SEO[tok]||SEO.home;
  const title=p?(WIN(p)?`Problem ${p.no}: ${p.title} | ${COPY.name}`:`${p.title} | ${COPY.name}`):s.title,desc=p?p.desc:s.desc;
  const url=SITE+(tok==="notfound"?"/":urlOf(tok));
  /* a page with nothing on it yet ("Coming soon") stays out of search results until it has real content */
  const empty=tok==="notfound"||tok==="team"||(tok==="events"&&!EVENTS.length)||(tok==="insights"&&!INSIGHTS.length);
  const m={title,desc,url,robots:empty?"noindex,follow":"index,follow,max-image-preview:large"};
  m.ld=ldFor(tok,m);return m;
}
const setAttr=(id,k,v)=>{const e=document.getElementById(id);if(e)e.setAttribute(k,v)};
function applyHead(m){
  document.title=m.title;
  setAttr("m-desc","content",m.desc);setAttr("m-robots","content",m.robots);setAttr("m-canon","href",m.url);setAttr("m-ogu","content",m.url);
  setAttr("m-ogt","content",m.title);setAttr("m-ogd","content",m.desc);setAttr("m-twt","content",m.title);setAttr("m-twd","content",m.desc);
  const s=document.getElementById("ld");if(s)s.textContent=JSON.stringify(m.ld);
}
function publishData(tok){applyHead(seo(tok));app.dataset.route=tok}
$("#cef-data").textContent=JSON.stringify({site:COPY.fullName,problems:PROBLEMS.map(problemData)});
window.CEF=Object.freeze({problems:PROBLEMS.map(problemData),contact:CONFIG.contactEmail,routes:[...Object.values(PATHS),...PROBLEMS.map(p=>urlOf("p-"+p.slug))]});

/* ═════════ ROUTER · real addresses such as /research/ or /research/problem-name/ (the pages are also pre-built as static HTML) ═════════ */
const app=$("#main"),nv=$("#nv"),subEl=$("#subnav"),mp=$("#mp"),mb=$("#mb");
const NAV=[["research","Research"],["events","Events"],["insights",NAMES.insights],["community","Community"],["about","About"]];
const ABOUT=["about","leadership","mentors"];
const ORDER=["home","research","events","insights","community","about","leadership","mentors"];
const TITLES={research:"Research",events:"Events",insights:NAMES.insights,community:"Community",about:"About",leadership:"Leadership",mentors:"Mentors"};
const D_proj=t=>PROBLEMS.find(p=>"p-"+p.slug===t);
const ord=t=>t.startsWith("p-")||t==="team"?1.5:Math.max(0,ORDER.indexOf(t));
const isRoute=t=>!!P[t]||!!D_proj(t);
const cur=(t,p)=>p==="about"?ABOUT.includes(t):(t===p||(p==="research"&&(t.startsWith("p-")||t==="team")));
const navHtml=tok=>NAV.map(n=>`<a href="${urlOf(n[0])}"${tok&&cur(tok,n[0])?' aria-current="page"':""}>${n[1]}</a>`).join("");
const htmlFor=tok=>{_pi=0;return D_proj(tok)?detail(D_proj(tok)):P[tok]()};
nv.innerHTML=`<span class="pill"></span>`+navHtml();
mp.innerHTML=navHtml()+`<a href="/community/">Join</a>`;
initPills(nv);
/* used by the build step to write each page as static HTML for search engines */
window.__cefPage=tok=>({...seo(tok),main:htmlFor(tok),sub:ABOUT.includes(tok)?sub(tok):"",nav:navHtml(tok),mp:navHtml(tok)+`<a href="/community/">Join</a>`});

function chrome(tok){
  $$("a",nv).concat($$("a",mp)).forEach(a=>{const h=tokOf(a.pathname);a.removeAttribute("aria-current");if(h&&cur(tok,h))a.setAttribute("aria-current","page")});
  nv._rest();
  subEl.innerHTML=ABOUT.includes(tok)?sub(tok):"";fillLive(subEl);
}
let curTok="",seq=0;
async function navigate(tok,{push=true}={}){
  if(!isRoute(tok))tok="home";
  const my=++seq;
  if(tok===curTok){
    app.getAnimations().forEach(a=>a.cancel());
    scrollTo({top:0,behavior:reduce?"auto":"smooth"});
    return;
  }
  const pushQ=navQ;
  const first=!curTok,dir=ord(tok)>=ord(curTok)?1:-1;
  const html=htmlFor(tok);
  /* old page leaves one way, new page arrives from the other */
  if(!first&&!reduce){
    try{await app.animate([{opacity:1,transform:"none",filter:"blur(0)"},{opacity:0,transform:`translateX(${-dir*32}px)`,filter:"blur(6px)"}],{duration:200,easing:"cubic-bezier(.4,0,1,1)",fill:"forwards"}).finished}catch(e){}
    if(my!==seq)return;
  }
  curTok=tok;
  /* a page built while applications were open is redrawn if the deadline has passed since, so it closes on time */
  const winPage=tok==="home"||tok==="research"||(D_proj(tok)&&WIN(D_proj(tok)));
  const stale=first&&winPage&&PROBLEMS.some(p=>WIN(p)&&isOpen(p))!==!!app.querySelector("[data-countdown],form[data-form=apply]");
  if(!(first&&app.dataset.pre===tok)||stale)app.innerHTML=html;   /* first load: the page is already in the HTML, so only attach behaviour */
  app.getAnimations().forEach(a=>a.cancel());
  chrome(tok);publishData(tok);enhance(app);closeMenu();
  scrollTo({top:0,behavior:"instant"});
  if(!first&&!reduce)app.animate([{opacity:0,transform:`translateX(${dir*32}px)`,filter:"blur(6px)"},{opacity:1,transform:"none",filter:"blur(0)"}],{duration:560,easing:EASE});
  if(!first)app.focus({preventScroll:true});
  if(push){try{history.pushState(null,"",urlOf(tok)+(tok==="join"?pushQ:""))}catch(e){}}
}
/* which page is the address bar showing? Old #links from the single-page version still work. */
function readLoc(){
  if(document.documentElement.dataset.status==="404")return "notfound";
  const t=tokOf(location.pathname);
  if((!t||t==="home")&&location.hash.length>1){
    let h="";try{h=decodeURIComponent(location.hash.slice(1))}catch(e){}
    if(h==="work")h="community";
    if(h!=="main"&&isRoute(h)){try{history.replaceState(null,"",urlOf(h))}catch(e){}return h}
  }
  return t||"home";
}
addEventListener("popstate",()=>navigate(readLoc(),{push:false}));

/* menu dropdown */
function openMenu(){mp.classList.add("open");mp.removeAttribute("inert");mp.setAttribute("aria-hidden","false");mb.setAttribute("aria-expanded","true")}
function closeMenu(){mp.classList.remove("open");mp.setAttribute("inert","");mp.setAttribute("aria-hidden","true");mb.setAttribute("aria-expanded","false")}
mb.addEventListener("click",e=>{e.stopPropagation();mp.classList.contains("open")?closeMenu():openMenu()});
addEventListener("keydown",e=>{if(e.key==="Escape")closeMenu()});

/* toast */
function toast(msg){
  const t=document.createElement("div");t.className="toast";t.textContent=msg;$("#toasts").append(t);
  if(!reduce)t.animate([{opacity:0,transform:"translateY(14px) scale(.94)",filter:"blur(6px)"},{opacity:1,transform:"none",filter:"blur(0)"}],{duration:460,easing:"cubic-bezier(.16,1,.3,1)"});
  setTimeout(()=>{reduce?t.remove():t.animate([{opacity:1},{opacity:0,transform:"translateY(8px) scale(.97)",filter:"blur(4px)"}],{duration:260,fill:"forwards"}).finished.then(()=>t.remove())},3800);
}

/* ═════════ FORMS ═════════
   Only the apply form remains. With signupEndpoint set, the application goes to the sheet. Without it, the visitor's
   email app opens with the application already written, addressed to the contact email. */
const store={get(k){try{return JSON.parse(localStorage.getItem(k)||"[]")}catch(e){return[]}},push(k,v){try{localStorage.setItem(k,JSON.stringify([...store.get(k),v]))}catch(e){}}};
const newId=()=>(window.crypto&&crypto.randomUUID)?crypto.randomUUID():String(Date.now());
function markApplied(){$$("form[data-project]").forEach(f=>{const slug=f.closest("[data-slug]")?.dataset.slug;if(slug&&store.get("cef-applied").includes(slug)&&!f.querySelector(".applied"))f.insertAdjacentHTML("afterbegin",`<p class="applied">You have already applied from this device. Applying again updates your details.</p>`)})}
/* ═════════ FORM BEHAVIOUR ═════════ */
let navQ="";
const ls={get(k){try{return JSON.parse(localStorage.getItem(k)||"null")}catch(e){return null}},set(k,v){try{v==null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
/* where a visitor came from (?ref=qr, ?ref=whatsapp ...) is kept for the visit, so it reaches the sheet even after browsing */
(()=>{try{const r=new URLSearchParams(location.search).get("ref");if(r)sessionStorage.setItem("cef-ref",r.slice(0,40))}catch(e){}})();
const refNow=()=>{try{return sessionStorage.getItem("cef-ref")||""}catch(e){return ""}};
function loadTurnstile(cb){
  if(!CONFIG.turnstileSiteKey)return;
  if(window.turnstile){cb&&cb();return}
  (window.__tsQ=window.__tsQ||[]).push(cb);
  if(window.__tsLoading)return;window.__tsLoading=1;
  window.__tsReady=()=>{(window.__tsQ||[]).forEach(f=>f&&f());window.__tsQ=[]};
  const s=document.createElement("script");s.src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=__tsReady";s.async=true;s.onerror=()=>$$(".ts").forEach(e=>e.dataset.err=1);document.head.appendChild(s);
}
function tsRender(f){const el=$(".ts",f);if(!el||el.dataset.w||!window.turnstile)return;el.dataset.w=turnstile.render(el,{sitekey:CONFIG.turnstileSiteKey,appearance:"interaction-only",size:"flexible",theme:"light","error-callback":()=>{el.dataset.err=1;return true},"expired-callback":()=>{try{turnstile.reset(el.dataset.w)}catch(e){}}})}
async function postForm(rec){
  const r=await fetch(CONFIG.joinApi,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(rec)});
  let j={};try{j=await r.json()}catch(e){}
  if(!r.ok||!j.ok){const e=new Error(j.error||("HTTP "+r.status));e.status=r.status;throw e}
  return j;
}
function mailFallback(rec){
  const body=Object.entries(rec).filter(([k,v])=>v!==""&&v!==false&&!["t","ts","hp","kind","page"].includes(k)&&!(Array.isArray(v)&&!v.length)).map(([k,v])=>`${k}: ${Array.isArray(v)?v.join(", "):v}`).join("\n");
  return `mailto:${CONFIG.contactEmail}?subject=${encodeURIComponent("Clean Energy Forum: "+(FORMS[rec.kind]||{}).title)}&body=${encodeURIComponent(body)}`;
}
const flatFields=fs=>fs.flatMap(f=>f.t==="more"?f.f:[f]);
function bindForm(f,{extra={},onDone}={}){
  if(!f||f.dataset.bound)return;f.dataset.bound=1;
  const key=f.dataset.form,F=FORMS[key],fields=flatFields(F.fields);let t0=Date.now();
  const box=n=>f.querySelector(`[data-f="${n}"]`);
  const slug=f.closest("[data-slug]")?.dataset.slug||"";const DK=`cef-draft-${key}${slug?"-"+slug:""}`;
  const vals=n=>$$(`[name="${n}"]:checked`,f).map(i=>i.value);
  const visible=fd=>!fd.when||(fd.when[1]==="*"?vals(fd.when[0]).length>0:vals(fd.when[0]).includes(fd.when[1]));
  const sync=()=>{$$(".fhead[data-when]",f).forEach(h=>{const [a,v]=h.dataset.when.split(":");h.hidden=!vals(a).includes(v)});fields.forEach(fd=>{const b=box(fd.n);if(!b)return;const v=visible(fd);b.hidden=!v;$$("input,textarea",b).forEach(i=>i.disabled=!v);
      if(fd.notSame){const same=vals(fd.notSame)[0];$$("input",b).forEach(i=>{const hide=i.value===same;i.closest(".chip").hidden=hide;if(hide)i.checked=false})}});
    fields.filter(fd=>fd.prompt).forEach(fd=>{const b=box(fd.n);if(!b)return;const pick=vals(fd.prompt.field)[0];const lab=$("label",b);const txt=(pick&&fd.prompt.map[pick])||fd.l;lab.innerHTML=`${txt} ${fd.req?REQ:'<span class="opt">Optional</span>'}`})};
  const setErr=(fd,bad)=>{const b=box(fd.n);if(!b)return;const e=$(".ferr",b);if(e)e.hidden=!bad;$$("input,textarea",b).forEach(i=>{if(fd.t!=="chips"&&fd.t!=="choice")i.setAttribute("aria-invalid",bad?"true":"false")});b.classList.toggle("bad",bad)};
  const people=b=>$$(".prow",b).map(r=>({name:$('[data-k=name]',r).value.trim(),email:$('[data-k=email]',r).value.trim(),org:($('[data-k=org]',r)||{value:""}).value.trim()})).filter(x=>x.name||x.email||x.org);
  const check=fd=>{const b=box(fd.n);if(!b||b.hidden)return true;
    if(fd.t==="people"){const ps=people(b);if(fd.req&&!ps.length)return false;return ps.every(x=>x.name&&/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(x.email))}
    if(fd.t==="chips"||fd.t==="choice")return !fd.req||vals(fd.n).length>0;
    const i=$("input,textarea",b);if(fd.t==="check"||fd.t==="agree")return !fd.req||i.checked;
    if(fd.n==="sign"){const nm=s=>s.toLowerCase().normalize("NFKD").replace(/[^\p{L}\p{N}]+/gu," ").trim();const nf=f.querySelector('[name="name"]');return !!i.value.trim()&&(!nf||nm(i.value)===nm(nf.value))}
    const v=i.value.trim();if(fd.req&&!v)return false;if(!v)return true;
    if(fd.t==="email")return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);if(fd.t==="url")return /^https?:\/\/\S+\.\S+/i.test(v);return true};
  f.addEventListener("click",e=>{
    const add=e.target.closest(".addp"),rm=e.target.closest(".prm");if(!add&&!rm)return;
    const b=e.target.closest(".pfield"),rows=$(".prows",b),max=+b.dataset.max;
    if(add&&rows.children.length<max){const r=rows.firstElementChild.cloneNode(true);$$("input",r).forEach(i=>i.value="");const n=rows.children.length+1;$$("[aria-label]",r).forEach(x=>x.setAttribute("aria-label",x.getAttribute("aria-label").replace(/\d+/,n)));rows.appendChild(r);$("input",r).focus()}
    if(rm){const r=rm.closest(".prow");if(rows.children.length>1)r.remove();else $$("input",r).forEach(i=>i.value="")}
    add&&(add.hidden=rows.children.length>=max);$(".addp",b).hidden=rows.children.length>=max;
  });
  f.addEventListener("change",e=>{sync();const fd=fields.find(x=>x.n===e.target.name);if(fd&&box(fd.n).classList.contains("bad"))setErr(fd,!check(fd))});
  f.addEventListener("input",e=>{const pb=e.target.closest(".pfield");if(pb&&pb.classList.contains("bad")){const fd=fields.find(x=>x.n===pb.dataset.f);setErr(fd,!check(fd))}const fd=fields.find(x=>x.n===e.target.name);if(fd&&box(fd.n).classList.contains("bad"))setErr(fd,!check(fd))});
  f.addEventListener("focusout",e=>{const fd=fields.find(x=>x.n===e.target.name);if(fd&&["email","url"].includes(fd.t)&&e.target.value)setErr(fd,!check(fd))});
  const nots=!!f.dataset.nots;const arm=()=>{if(!nots)loadTurnstile(()=>tsRender(f))};f.addEventListener("focusin",arm,{once:true});f.addEventListener("pointerdown",arm,{once:true});
  f.prefill=q=>{fields.forEach(fd=>{const v=q.get(fd.n);if(v==null)return;
    if(fd.t==="chips"||fd.t==="choice")v.split(",").forEach(x=>{const i=f.querySelector(`[name="${fd.n}"][value="${CSS.escape(x)}"]`);if(i)i.checked=true});
    else{const i=f.querySelector(`[name="${fd.n}"]`);if(i&&fd.t!=="check")i.value=v.slice(0,fd.max||200)}});sync()};
  f.reset2=()=>{f.reset();t0=Date.now();fields.forEach(fd=>setErr(fd,false));$(".fsend",f).hidden=true;const s=$(".fsubmit",f);s.disabled=false;$("span",s).textContent=F.submit;f.hidden=false;const d=f.nextElementSibling;d.hidden=true;sync()};
  /* drafts: answers are kept on this device while typing, so a closed tab or a slow network never loses them */
  const snap=()=>{const o={};$$("input[name],textarea[name]",f).forEach(i=>{if(i.name==="cef_trap_x")return;if(i.type==="checkbox"||i.type==="radio"){if(i.checked)(o[i.name]=o[i.name]||[]).push(i.value)}else if(i.value)o[i.name]=i.value});
    $$(".pfield",f).forEach(b=>{o["__"+b.dataset.f]=people(b)});return o};
  const restore=o=>{if(!o)return;$$("input[name],textarea[name]",f).forEach(i=>{if(!(i.name in o))return;if(i.type==="checkbox"||i.type==="radio")i.checked=[].concat(o[i.name]).includes(i.value);else i.value=o[i.name]});
    $$(".pfield",f).forEach(b=>{const ps=o["__"+b.dataset.f]||[];const rows=$(".prows",b);ps.forEach((x,k)=>{if(k>0&&rows.children.length<+b.dataset.max){const r=rows.firstElementChild.cloneNode(true);rows.appendChild(r)}const r=rows.children[k];if(!r)return;$('[data-k=name]',r).value=x.name||"";$('[data-k=email]',r).value=x.email||"";$('[data-k=org]',r).value=x.org||""})})};
  let dt;const save=()=>{clearTimeout(dt);dt=setTimeout(()=>ls.set(DK,snap()),400)};
  restore(ls.get(DK));
  /* details people gave on any earlier form on this device are filled in for them */
  const me=ls.get("cef-me")||{};[["name","name"],["email","email"],["phone","phone"],["org","org"]].forEach(([n,k])=>{const i=f.querySelector(`input[name="${n}"]`);if(i&&!i.value&&me[k])i.value=me[k]});
  f.addEventListener("input",save);f.addEventListener("change",save);
  sync();
  f.addEventListener("submit",async e=>{
    e.preventDefault();
    const send=$(".fsubmit",f),err=$(".fsend",f);err.hidden=true;
    let first=null;fields.forEach(fd=>{const ok=check(fd);setErr(fd,!ok);if(!ok&&!first)first=box(fd.n)});
    if(first){const d=first.closest("details");if(d)d.open=true;const i=first.classList.contains("pfield")?$$("input",first).find(x=>!x.value)||$("input",first):$("input,textarea",first);i&&i.focus();first.scrollIntoView({block:"center",behavior:reduce?"auto":"smooth"});return}
    const rec={kind:key,ref:refNow(),...(f.dataset.project?{project:f.dataset.project}:{}),...(f.dataset.slug?{slug:f.dataset.slug}:{}),...extra,hp:f.cef_trap_x.value,t:Date.now()-t0,page:location.pathname+location.search};
    fields.forEach(fd=>{const b=box(fd.n);if(!b||b.hidden)return;
      if(fd.t==="people")rec[fd.n]=people(b);else if(fd.t==="chips")rec[fd.n]=vals(fd.n);else if(fd.t==="choice")rec[fd.n]=vals(fd.n)[0]||"";else if(fd.t==="check"||fd.t==="agree")rec[fd.n]=$("input",b).checked;else rec[fd.n]=$("input,textarea",b).value.trim()});
    const tsEl=$(".ts",f);
    send.disabled=true;$("span",send).textContent="Sending…";
    if(CONFIG.turnstileSiteKey&&!nots){   /* wait briefly for the invisible spam check to finish if someone was very quick */
      if(!tsEl.dataset.w){loadTurnstile(()=>tsRender(f))}
      for(let i=0;i<10&&!tsEl.dataset.err&&!(window.turnstile&&tsEl.dataset.w&&turnstile.getResponse(tsEl.dataset.w));i++)await new Promise(r=>setTimeout(r,150));
      if(window.turnstile&&tsEl.dataset.w)rec.ts=turnstile.getResponse(tsEl.dataset.w)||"";
    }
    try{
      const res=await postForm(rec);
      ls.set(DK,null);clearTimeout(dt);ls.set("cef-me",{...(ls.get("cef-me")||{}),...Object.fromEntries(["name","email","phone","org"].filter(k=>rec[k]).map(k=>[k,rec[k]]))});
      if(onDone&&onDone(rec,res)===false){send.disabled=false;$("span",send).textContent=F.submit;ls.set(DK,null);return}
      f.hidden=true;const d=f.nextElementSibling;const first=(rec.name||"").split(/\s+/)[0];$(".jdone-t",d).textContent=first?`Thank you, ${first}.`:"Thank you.";
      if(key==="community")$(".jdone-t",d).textContent=first?`You are in, ${first}.`:"You are in.";
      if(key==="apply"){$(".jdone-t",d).textContent=first?`Application sent, ${first}.`:"Application sent.";const idb=$(".jdone-code",d);if(idb&&res.id){idb.hidden=false;$("b",idb).textContent=res.id;$(".jcopy",idb).onclick=e=>{navigator.clipboard&&navigator.clipboard.writeText(res.id).then(()=>{e.target.textContent="Copied"},()=>{})}}if(res.id&&res.key){ls.set("cef-team",{id:res.id,key:res.key});const go=$(".jdone-go",d);if(go)go.href=`/team/#${res.id}.${res.key}`}}
      d.hidden=false;d.focus({preventScroll:true});
      if(!d.closest("dialog"))scrollTo({top:d.getBoundingClientRect().top+scrollY-130,behavior:reduce?"auto":"smooth"});
      if(!reduce)d.animate([{opacity:0,transform:"translateY(10px)"},{opacity:1,transform:"none"}],{duration:480,easing:EASE});
    }catch(x){
      send.disabled=false;$("span",send).textContent=F.submit;
      if(window.turnstile&&tsEl.dataset.w)turnstile.reset(tsEl.dataset.w);
      err.innerHTML=x.status===400&&x.message?esc(x.message):`That did not go through. Please try again. If it keeps failing, <a class="ilink" href="${mailFallback(rec)}">send it by email</a> instead.`;err.hidden=false;
    }
  });
}
function initJoin(root){
  const paths=$(".paths",root);if(!paths)return;
  const q=new URLSearchParams(navQ||location.search);navQ="";
  $$("form.cform",root).forEach(f=>bindForm(f));
  const show=(k,{focus=false,url=true}={})=>{
    if(!PATHKEYS.includes(k))k="community";
    $$(".path",paths).forEach(b=>{const on=b.dataset.path===k;b.setAttribute("aria-checked",on);b.tabIndex=on?0:-1});
    $$("[data-panel]",root).forEach(p=>{const on=p.dataset.panel===k;if(on&&p.hidden&&!reduce)p.animate([{opacity:0,transform:"translateY(8px)"},{opacity:1,transform:"none"}],{duration:380,easing:EASE});p.hidden=!on});
    if(url){const u=new URL(location.href);if(k==="community")u.searchParams.delete("path");else u.searchParams.set("path",k);try{history.replaceState(null,"",u.pathname+u.search)}catch(e){}}
    if(focus){const h=$(`#h-${k}`,root);h&&h.scrollIntoView({block:"start",behavior:reduce?"auto":"smooth"})}
  };
  /* old links (?as=faculty) still land on the right form */
  const legacy={faculty:"mentor",researcher:"mentor",industry:"partner"};
  let k=q.get("path")||legacy[q.get("as")]||(q.get("want")==="support"?"support":q.get("want")==="partner"?"partner":"community");
  show(k,{url:false});delete document.documentElement.dataset.path;
  const f=$(`#f-${k}`,root);if(f&&f.prefill)f.prefill(q);
  paths.addEventListener("click",e=>{const b=e.target.closest(".path");if(b)show(b.dataset.path,{focus:matchMedia("(max-width:900px)").matches})});
  paths.addEventListener("keydown",e=>{const bs=$$(".path",paths),i=bs.findIndex(b=>b===document.activeElement);if(i<0)return;
    const n={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];if(!n)return;e.preventDefault();const b=bs[(i+n+bs.length)%bs.length];b.focus();show(b.dataset.path)});
}
document.addEventListener("click",async e=>{
  const s=e.target.closest("[data-share]");if(!s)return;
  const data={title:"Clean Energy Forum",text:s.dataset.text||"Join Clean Energy Forum, an open community for anyone interested in clean energy.",url:s.dataset.url||CONFIG.siteUrl+"/join/?ref=share"};
  try{if(navigator.share){await navigator.share(data);return}await navigator.clipboard.writeText(data.url);toast("Link copied. Share it anywhere.")}catch(x){}
});

/* one click handler: links, email, forms, menu */
document.addEventListener("click",e=>{
  if(e.target.closest("[data-top]")){scrollTo({top:0,behavior:reduce?"auto":"smooth"});return}
  const a=e.target.closest("a[href]");
  if(a&&e.button===0&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey&&!a.target&&a.origin===location.origin&&!a.hash){
    const t=tokOf(a.pathname);
    if(t&&isRoute(t)){e.preventDefault();navQ=a.search;navigate(t);return}
  }
  if(!e.target.closest("#mp"))closeMenu();
});

$("#yr").textContent=new Date().getFullYear();
fillLive(document);

/* page progress line */
const prog=$("#prog");
addEventListener("scroll",()=>{const h=document.documentElement,m=h.scrollHeight-innerHeight;prog.style.setProperty("--p",m>0?Math.min(1,Math.max(0,scrollY/m)):0)},{passive:true});

const reflow=()=>$$(".pills").forEach(c=>c._rest&&c._rest());
addEventListener("resize",reflow);
document.fonts&&document.fonts.ready.then(reflow);

navigate(readLoc(),{push:false});
