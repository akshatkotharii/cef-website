/* ═════════ CONFIG · the only values you need to touch to go live ═════════ */
const CONFIG={
  contactEmail:"admin@cleanenergyforum.in",
  siteUrl:"https://cleanenergyforum.in",          /* the live address, used in search-engine tags and the sitemap */
  joinUrl:"/join/",          /* the sign-up page on this site. Every Join button opens it. */
  joinApi:"/api/join",       /* where the form sends answers (functions/api/join.js on Cloudflare) */
  turnstileSiteKey:"",       /* Cloudflare Turnstile site key (spam check). Leave empty to switch the check off. */
  whatsappUrl:"",            /* WhatsApp community invite link, shown after someone joins. Leave empty to hide it. */
  ivcceUrl:"https://ivcce.atplaksha.in/",
  social:[],   /* full web addresses of the forum's LinkedIn, Instagram, YouTube and so on. They tell Google these profiles belong to the forum. */
  /* (project applications also go through joinApi) */
  _end:0
};

const mail=subject=>`mailto:${CONFIG.contactEmail}?subject=${encodeURIComponent(subject)}`;

/* ═════════ DATA ═════════ */
/* ═════════ SITE COPY · edit the wording here ═════════ */
const NAMES={insights:"Dispatches"};   /* visible name of the section at #insights (its web address is /dispatches/) */
const COPY={
  name:"Clean Energy Forum",
  fullName:"Clean Energy Forum",
  motto:"Real problems. Real research. Cleaner energy.",
  intro:"Clean Energy Forum is a global community building a clean energy future. Students, academics and practitioners from every corner of the world come together here to research, build and grow. Powered by IVCCE. Everyone is welcome.",
  whyTitle:"Why it matters",
  why:"Energy shapes how we live, work, move and grow. The shift to clean energy is the defining opportunity of our time, and it will be won by people working together across disciplines, industries and borders. That is what we are here to make happen.",
  visionLabel:"Our vision",
  vision:"To be a leading global community that enables a clean, equitable, and resilient energy future.",
  missionLabel:"Our mission",
  mission:"To bring together students, academics, and practitioners to exchange ideas, advance research, and build solutions to the energy challenges of today and tomorrow.",
  about:"Clean Energy Forum is a global community with a simple ambition: to make clean energy a culture, everywhere. Powered by IVCCE, we bring students, academics and practitioners together to exchange ideas, advance research and build solutions that matter. Every kind of contribution is welcome, whether it is funding, a project, mentorship, a research problem or a bold idea we can help incubate and connect to stronger networks in the energy space.",
  footer:"Powered by IVCCE."
};

/* PROBLEMS: copy the template, edit it, and the problem appears on Research with its own page and an Apply button.
   status: "Open" | "In progress" | "Completed". An "Open" problem closes itself after its closes date (YYYY-MM-DD).
   band / fig: artwork for the page, one of: cells | solar | tank | wheat | grid | nodes | rings
{slug:"short-link-name",title:"Title of the problem",cat:"Research",status:"Open",closes:"2026-12-31",spots:3,
 commit:"4 to 6 hours a week for one semester",skills:["Python","Lab work"],desc:"One or two sentences for the card.",
 team:["Name (Lead)","Name"],mentor:"Prof. Name",partner:"Organisation",time:"Jan 2027 to Jun 2027",
 problem:["First paragraph.","Second paragraph."],objective:"One sentence.",band:"cells",fig:"solar",
 mile:[["Step one","Done","done"],["Step two","In progress","now"],["Step three","Next",""]],progress:"Where things stand.",
 outcome:"What success looks like.",outputs:[["Dataset","Data"]],links:[["Label","https://example.com"]],
 parts:[["1A","Short name of the part","Beginner","One line on what you build"],["1B","Another part","Intermediate",""]]}
   Only slug, title, cat, status and desc are required. Leave out anything you do not have yet (team, progress, outputs...)
   and that section simply does not show. With parts:, applicants pick one part on the form.                          */
const PROBLEMS=[{slug:"cool-roofs",title:"Cool roofs from open data",cat:"Research",status:"Open",closes:"2099-12-31",spots:9,commit:"8 to 10 hours a week for 4 weeks",skills:["Python","Maps"],desc:"Map and size cool roof potential in Chandigarh using open satellite data.",mentor:"To be confirmed",problem:["Roofs trap heat."],objective:"Size the prize.",parts:[["1A","Size the prize","Beginner","An interactive map of roof area and heat."],["1B","Spot them from space","Intermediate",""],["1C","Label smarter","Advanced",""]]}];
/* EVENTS:    {title:"…",date:"15 Jan 2027",iso:"2027-01-15",loc:"Campus",art:"nodes",desc:"…",past:false}
   INSIGHTS:  {cat:"Explainers" | "Deep dives" | "Project updates",art:"tank",href:"https://…" or "/research/",title:"…",desc:"…"}
   MENTORS:   {name:"…",role:"Mentor",photo:"image URL or data URI",link:"https://…"}
   LEADERS:   {name:"…",role:"…",group:"Chair" | "Research" | …,photo:"…",link:"https://…"}
   While a list is empty, its page shows "Coming soon". Add the first item and everything switches on by itself. */
const EVENTS=[];
const INSIGHTS=[];
const MENTORS=[
  {name:"Akhil Goyal",role:"Program Manager",tag:"Mentor",photo:"/img/people/akhil-goyal.webp",link:"https://www.linkedin.com/in/akhilofficial19",more:"LinkedIn",org:"Indorama Ventures Center for Clean Energy",edu:"MBA, International Business",focus:"Entrepreneurship &amp; Sustainable Capitalism"},
  {name:"Vishal Garg",role:"Mentor",cutout:true,photo:"/img/people/vishal-garg.webp"}
];
const LEADERS=[
{name:"Akhil Goyal",role:"Program Manager",tag:"Mentor",group:"Mentor",photo:"/img/people/akhil-goyal.webp",link:"https://www.linkedin.com/in/akhilofficial19",more:"LinkedIn",org:"Indorama Ventures Center for Clean Energy",edu:"MBA, International Business",focus:"Entrepreneurship &amp; Sustainable Capitalism"},
{name:"Akanksha Parija",tag:"Chair",group:"Chair",photo:"/img/people/akanksha-parija.webp"},
{name:"Akshat Kothari",tag:"Lead",group:"Research &amp; Entrepreneurship",photo:"/img/people/akshat-kothari.webp"},
{name:"Neev Gala",role:"Member",group:"Research &amp; Entrepreneurship",photo:"/img/people/neev-gala.webp"},
{name:"Saanvi Singh",role:"Member",group:"Research &amp; Entrepreneurship",photo:"/img/people/saanvi-singh.webp"},
{name:"Samikaa Bansal",role:"Member",group:"Research &amp; Entrepreneurship",photo:"/img/people/samikaa-bansal.webp"},
{name:"Maira Singhal",role:"Member",group:"Research &amp; Entrepreneurship",photo:"/img/people/maira-singhal.webp"},
{name:"Naintaraa Bhatia",role:"Member",group:"Research &amp; Entrepreneurship",photo:"/img/people/naintaraa-bhatia.webp"},
{name:"Yashvi Panpalia",role:"Member",group:"Research &amp; Entrepreneurship",photo:"/img/people/yashvi-panpalia.webp"},
{name:"Sahana Naik",tag:"Lead",group:"Events",photo:"/img/people/sahana-naik.webp"},
{name:"Mohit Sharma",role:"Member",group:"Events",photo:"/img/people/mohit-sharma.webp"},
{name:"Niyati Apoorva Vinjamuri",role:"Member",group:"Events"},
{name:"Palakshi Agarwal",role:"Member",group:"Events"},
{name:"Sayesha Jain",role:"Member",group:"Events",photo:"/img/people/sayesha-jain.webp"},
{name:"Shambhavi Moitra",role:"Member",group:"Events",photo:"/img/people/shambhavi-moitra.webp"},
{name:"Navya Karthika Kethineedi",tag:"Lead",group:"Socials",photo:"/img/people/navya-karthika-kethineedi.webp"},
{name:"Ryan Karim Keshwani",role:"Member",group:"Socials"},
{name:"Meenal Lamba",role:"Member",group:"Socials",photo:"/img/people/meenal-lamba.webp"},
{name:"Anaya Vij",role:"Member",group:"Socials",photo:"/img/people/anaya-vij.webp"},
{name:"Falak Grover",role:"Member",group:"Socials"}
];
/* Work with us: fill = hover colour. A card opens a page, or an email with the subject already written. */
const TRACKS=[
{who:"Students",action:"Join as a student",icon:"student",href:"/join/?as=student",fill:"#13623C"},
{who:"Faculty",action:"Propose a problem",icon:"faculty",href:"/join/?as=faculty&want=problem",fill:"#2F8F5B"},
{who:"Industry professionals",action:"Share a challenge",icon:"industry",href:"/join/?as=industry&want=problem",fill:"#14502F"},
{who:"Researchers",action:"Offer your time",icon:"researcher",href:"/join/?as=researcher&want=mentor",fill:"#1D6F47"},
{who:"Supporters",action:"Back the work",icon:"fund",href:"/join/?want=support",fill:"#0B3D24"}];
/* Research page: the "open to everyone" message. Edit the wording here. */
const OPEN={
  eyebrow:"Open to everyone",
  title:"Clean energy research, open to everyone.",
  lead:"Our research is open to everyone. Students, faculty, mentors and curious minds from anywhere in the world are invited to step in, learn alongside experts and shape what comes next.",
  body:"Expect real-world projects from industry leaders and active research efforts running across the globe, with new collaborations on the way.",
  goal:"Our goal is to bring the whole world into the clean energy ecosystem, so you can experience the work, build with it and leave your mark on it.",
  cards:[["industry","Real-world projects","Take on live challenges from industry leaders and see your work meet real needs."],
         ["globe","Global research","Join active research efforts from around the world and contribute from wherever you are."],
         ["connect","One open community","Students, faculty, mentors and builders side by side. Everyone has a place."]],
  soon:"New collaborations are on the way."
};
/* Join the community: the welcome block on Home and Community. The Join button opens CONFIG.joinUrl. */
const JOIN={
  eyebrow:"Open to everyone",
  title:"Everyone is welcome here.",
  lead:"Clean Energy Forum is open to anyone with an interest in clean energy, from anywhere in the world. Join a growing global community that is shaping the energy future together, at no cost.",
  body:"We would love to have you with us. Bring your curiosity, your expertise or your unfinished idea, and find the people and the platform to take it further.",
  cards:[["student","Students","Work on real problems, learn from leading mentors and build alongside peers who share your drive."],
         ["faculty","Mentors and faculty","Shape the next generation of energy leaders and take part in research that is just getting started."],
         ["industry","Industry leaders","Put real challenges in front of motivated minds and connect with emerging talent and fresh ideas."],
         ["researcher","Researchers and experts","Share your expertise, collaborate across disciplines and take important work from idea to impact."],
         ["build","People with unfinished projects","Bring a project that deserves to be finished. Find collaborators, guidance and momentum here."],
         ["idea","Anyone passionate about energy","No background required. If clean energy excites you, there is a place for you with us."]],
  cta:"Join the community",
  note:"Free to join. Open to everyone, everywhere."
};
/* ═════════ JOIN PAGE · the four ways in ═════════
   Each path is one short form. Answers go to its own tab in the Google Sheet (sheet:), and the team gets an email.
   Field types: text, email, url, tel, textarea, chips (pick several), choice (pick one), more (a fold-out group of optional fields).
   req:1 makes a field required. when:["field","value"] shows a field only when that answer is picked.
   The first item of each option is what is saved, keep it short. Labels are what people see. */
const REPLY="We reply within 7 days.";
const FORMS={
 community:{
  sheet:"Members",icon:"connect",title:"Join the community",tag:"Anyone",time:"30 seconds",
  pitch:"For anyone interested in clean energy. Students, professionals, researchers, founders and the curious.",
  next:["You get a welcome email and our community updates.","You hear first about workshops, talks and projects as they open.","Join a project, an event or a conversation whenever you like."],
  submit:"Join the community",done:"Welcome to Clean Energy Forum. We will email you as events, projects and opportunities that match your interests open.",
  fields:[
   {n:"roles",t:"chips",l:"I am",hint:"Choose all that fit",req:1,o:[["student","A student"],["professional","A working professional"],["academic","A researcher or academic"],["founder","A founder or builder"],["curious","Curious about clean energy"]]},
   {n:"name",t:"text",l:"Full name",req:1,ac:"name",max:100,half:1},
   {n:"email",t:"email",l:"Email",req:1,ac:"email",max:160,half:1},
   {n:"wants",t:"chips",l:"What are you interested in?",hint:"Optional",o:[["events","Workshops and events"],["projects","Working on projects"],["learning","Learning the basics"],["network","Meeting people in energy"],["idea","Building an idea or startup"],["updates","Just staying updated"]]},
   {n:"about",t:"textarea",l:"Anything you would like us to know?",max:1500,rows:3,prompt:{field:"roles",map:{student:"What do you study, and which year are you in?",professional:"What do you work on?",academic:"What is your research area?",founder:"What are you building?",curious:"What got you interested in clean energy?"}}},
   {t:"more",l:"Add more about you",f:[
    {n:"org",t:"text",l:"Organisation or college",ac:"organization",max:140,half:1},
    {n:"city",t:"text",l:"City and country",ac:"address-level2",max:100,half:1},
    {n:"link",t:"url",l:"LinkedIn or website",ac:"url",max:300,half:1},
    {n:"phone",t:"tel",l:"Phone or WhatsApp",ac:"tel",max:30,half:1}]},
   {n:"updates",t:"check",l:"Email me about events and opportunities."}]},
 mentor:{
  sheet:"Mentors",icon:"faculty",title:"Become a mentor",tag:"Experts",time:"2 minutes",
  pitch:"Faculty, researchers and industry experts. Guide teams, review work or give a talk. You choose how much time.",
  next:["We reply within 7 days to understand how you would like to help.","We match you with teams, projects or events that fit your expertise.","You decide your time. No minimum commitment."],
  submit:"Send mentor details",done:"Thank you for offering your expertise. We will reply within 7 days to find the best way for you to help.",
  fields:[
   {n:"name",t:"text",l:"Full name",req:1,ac:"name",max:100,half:1},
   {n:"email",t:"email",l:"Email",req:1,ac:"email",max:160,half:1},
   {n:"role",t:"text",l:"Current role and organisation",req:1,ac:"organization-title",max:160,ph:"For example: Professor, IIT Delhi"},
   {n:"areas",t:"chips",l:"Your areas of expertise",hint:"Choose all that fit",req:1,o:[["solar","Solar"],["storage","Storage and batteries"],["grid","Grids and power systems"],["mobility","EVs and mobility"],["buildings","Buildings and efficiency"],["air","Air quality and climate"],["hydrogen","Hydrogen and fuels"],["policy","Policy and regulation"],["finance","Finance and business"],["data","Data and AI"],["hardware","Hardware and manufacturing"],["other","Something else"]]},
   {n:"help",t:"chips",l:"How would you like to help?",hint:"Choose all that fit",req:1,o:[["mentor","Mentor a project team"],["review","Review work and give feedback"],["talk","Give a talk or workshop"],["problem","Bring a problem for teams"],["founders","Advise founders"]]},
   {n:"time",t:"choice",l:"Time you can give",req:1,o:[["1h-month","About an hour a month"],["2h-month","2 to 3 hours a month"],["weekly","30 minutes a week"],["flexible","It depends"]]},
   {n:"link",t:"url",l:"LinkedIn or profile page",ac:"url",max:300,half:1},
   {n:"phone",t:"tel",l:"Phone",hint:"Optional",ac:"tel",max:30,half:1},
   {t:"more",l:"Have a problem you would like to mentor?",f:[
    {n:"problem",t:"textarea",l:"The problem or idea",max:2000,rows:4,ph:"What is it, why does it matter, and what would a good result look like?"},
    {n:"duration",t:"choice",l:"How long might it take?",o:[["4w","About 4 weeks"],["8-12w","8 to 12 weeks"],["semester","A semester"],["unsure","Not sure yet"]]},
    {n:"meet",t:"choice",l:"How often would you meet the team?",o:[["weekly","Weekly"],["biweekly","Every two weeks"],["flexible","Flexible"]]},
    {n:"mode",t:"choice",l:"Meeting style",o:[["online","Online"],["inperson","In person"],["either","Either"]]},
    {n:"ip",t:"choice",l:"Who should own the results?",o:[["open","Open, shared with the team"],["mine","My organisation"],["discuss","Let us discuss"]]}]},
   {n:"about",t:"textarea",l:"Anything else?",hint:"Optional",max:1500,rows:2}]},
 partner:{
  sheet:"Partners",icon:"industry",title:"Partner with us",tag:"Organisations",time:"3 minutes",
  pitch:"Companies, startups, labs, NGOs and institutions. Bring a real problem, co-host an event, sponsor a project or meet talent.",
  next:["We reply within 7 days and set up a short call.","Together we shape the problem or the collaboration: scope, timeline and what you need back.","We bring in mentors and teams and keep you updated as the work moves."],
  submit:"Send partnership request",done:"Thank you. We have your request and will reply within 7 days to set up a call.",
  fields:[
   {n:"org",t:"text",l:"Organisation name",req:1,ac:"organization",max:160,half:1},
   {n:"website",t:"url",l:"Website",ac:"url",max:300,half:1,ph:"https://"},
   {n:"orgtype",t:"choice",l:"Type of organisation",req:1,o:[["company","Company"],["startup","Startup"],["lab","University or research lab"],["ngo","NGO or non-profit"],["public","Government or public body"],["other","Other"]]},
   {n:"name",t:"text",l:"Your name",req:1,ac:"name",max:100,half:1},
   {n:"role",t:"text",l:"Your role",req:1,ac:"organization-title",max:120,half:1},
   {n:"email",t:"email",l:"Work email",req:1,ac:"email",max:160,half:1},
   {n:"phone",t:"tel",l:"Phone",hint:"Optional",ac:"tel",max:30,half:1},
   {n:"ways",t:"chips",l:"How would you like to work with us?",hint:"Choose all that fit",req:1,o:[["problem","Bring a real problem for teams"],["sponsor","Sponsor a project or prize"],["event","Co-host an event or workshop"],["mentors","Offer mentors or experts"],["talent","Meet or hire talent"],["resources","Share data, tools or facilities"],["other","Something else"]]},
   {n:"details",t:"textarea",l:"Tell us about it",req:1,max:3000,rows:5,prompt:{field:"ways",map:{problem:"Describe the problem: what you are trying to solve, what a good result looks like, and any data you could share.",sponsor:"What would you like to sponsor, and what matters to you about it?",event:"What kind of event, roughly when, and for whom?",mentors:"Who could mentor, and in which areas?",talent:"What kind of people or skills are you looking for?",resources:"What could you share: data, tools, lab time, facilities?"}}},
   {t:"more",l:"Timeline and confidentiality",f:[
    {n:"timeline",t:"choice",l:"When would you like to start?",o:[["now","As soon as possible"],["1-3m","In 1 to 3 months"],["3-6m","In 3 to 6 months"],["exploring","Just exploring"]]},
    {n:"confidential",t:"choice",l:"Can the problem be shared publicly?",o:[["public","Yes, it can be public"],["nda","It needs an NDA"],["unsure","Not sure"]]}]}]},
 support:{
  sheet:"Supporters",icon:"fund",title:"Support the work",tag:"Funders",time:"2 minutes",
  pitch:"Individuals and organisations who want to fund projects and events, or give venues, tools, data or prizes.",
  next:["We reply within 7 days to understand what you would like to support.","We share where your support would make the most difference.","Any contribution is handled through official channels, with full transparency."],
  submit:"Send support enquiry",done:"Thank you for wanting to back clean energy work. We will reply within 7 days.",
  note:"We do not take payments on this website. Our team follows up and handles any support through official channels.",
  fields:[
   {n:"as",t:"choice",l:"I am giving as",req:1,o:[["individual","An individual"],["organisation","An organisation"]]},
   {n:"name",t:"text",l:"Your name",req:1,ac:"name",max:100,half:1},
   {n:"email",t:"email",l:"Email",req:1,ac:"email",max:160,half:1},
   {n:"org",t:"text",l:"Organisation",req:1,ac:"organization",max:160,when:["as","organisation"]},
   {n:"give",t:"chips",l:"What would you like to support?",hint:"Choose all that fit",req:1,o:[["projects","Fund research projects"],["events","Fund events and workshops"],["prizes","Prizes for challenges"],["venue","A venue"],["resources","Data, tools or cloud credits"],["equipment","Equipment or lab access"],["outreach","Media or outreach"],["other","Something else"]]},
   {n:"budget",t:"choice",l:"Rough size of support",hint:"Optional",o:[["discuss","Prefer to discuss"],["small","Under ₹50,000"],["mid","₹50,000 to ₹2 lakh"],["large","₹2 lakh to ₹10 lakh"],["xl","Above ₹10 lakh"],["inkind","In kind, not money"]]},
   {n:"phone",t:"tel",l:"Phone",hint:"Optional",ac:"tel",max:30},
   {n:"details",t:"textarea",l:"Anything you would like us to know?",hint:"Optional",max:2000,rows:3}]},
 apply:{
  sheet:"Project applications",title:"Apply to this project",submit:"Send application",
  done:"Thank you. We will review applications and get back to you by email.",
  fields:[
   {n:"part",t:"choice",l:"Which part would you like to work on?",req:1,from:"parts"},
   {n:"name",t:"text",l:"Full name",req:1,ac:"name",max:100,half:1},
   {n:"email",t:"email",l:"Email",req:1,ac:"email",max:160,half:1},
   {n:"background",t:"text",l:"Your background",req:1,max:160,ph:"Course and year, or your role"},
   {n:"team",t:"choice",l:"Applying",req:1,o:[["solo","On my own"],["team","As a team of 2 to 4"]]},
   {n:"match",t:"check",l:"Match me with a team if possible.",when:["team","solo"]},
   {n:"teamname",t:"text",l:"Team name",hint:"Optional",max:80,when:["team","team"]},
   {n:"mates",t:"textarea",l:"Teammates: one per line, name and email",req:1,max:600,rows:3,ph:"Riya Sharma, riya@example.com",when:["team","team"]},
   {n:"skills",t:"textarea",l:"What can you bring?",req:1,max:800,rows:2},
   {n:"why",t:"textarea",l:"Why this project?",req:1,max:1200,rows:3},
   {n:"link",t:"url",l:"Link to past work",hint:"Optional",ac:"url",max:300},
   {n:"commit",t:"check",l:"I can give the time this project needs.",req:1}]}
};
const JOINPAGE={title:"Join Clean Energy Forum",lead:"There is a place for everyone in clean energy. Pick how you would like to be part of it. Free, and no sign-in."};
/* Ways to take part: shown on Home and Community. href is a page or an email with the subject already written. */
const WAYS={
  title:"Every way to take part.",
  lead:"Clean energy needs everyone, and every contribution counts. Whether you bring funding, time, a problem or a spark of an idea, there is a place for you here.",
  items:[
    ["work","Join a project","Roll up your sleeves with a team on a live clean energy problem.","/join/?want=project","Join for projects"],
    ["faculty","Mentor and guide","Share your experience with students and early researchers, one conversation at a time.","/join/?as=faculty&want=mentor","Offer your time"],
    ["researcher","Bring a research problem","Have a hard question in clean energy? Hand it to a motivated team and watch it move.","/join/?want=problem","Share a problem"],
    ["idea","Pitch an idea","Got an idea? We will help you incubate it and connect you to stronger networks in the energy space.","/join/?as=founder&want=problem","Pitch it to us"],
    ["connect","Open doors","Introduce us to people, labs, companies and communities across energy and everything around it.","/join/?want=partner","Make an introduction"],
    ["fund","Back the work","Support clean energy research and projects financially, and help good ideas become real results.","/join/?want=support","Write to us"]]
};
/* Home page copy: what CEF does, and the pages that go deeper. */
const WHAT=[["explore","Explore","Discover the questions worth pursuing."],["work","Work","Join research, projects, and problem-solving teams."],["connect","Connect","Meet researchers, founders, industry professionals, faculty, and students."],["build","Build","Turn ideas into useful outputs."]];
const MORE=[["/leadership/","Leadership","The team that runs the forum day to day."],["/mentors/","Mentors","The faculty and researchers who guide the work."],[CONFIG.ivcceUrl,"IVCCE","The center that powers the forum."]];

/* ═════════ SEARCH ENGINE TEXT · the title and description Google shows for each page ═════════
   Titles: aim for 60 characters or fewer. Descriptions: aim for 155 or fewer. Project pages use the project title and desc. */
const SEO={
  home:{title:"Clean Energy Forum | Clean Energy Research Open to Everyone",desc:"A global community of students, academics and practitioners advancing clean energy research. Powered by IVCCE. Join a project, mentor or pitch an idea."},
  research:{title:"Clean Energy Research Projects | Clean Energy Forum",desc:"Real clean energy problem statements open to students, faculty, mentors and partners worldwide. See how to join a project or bring a problem of your own."},
  events:{title:"Clean Energy Events and Workshops | Clean Energy Forum",desc:"Workshops, talks, conferences, Build Nights, hackathons and research sprints from Clean Energy Forum. Dates are announced here first."},
  insights:{title:"Dispatches: Clean Energy Explainers and Updates",desc:"Plain English explainers, deep dives and project updates on clean energy research from Clean Energy Forum."},
  community:{title:"Join the Clean Energy Community | Clean Energy Forum",desc:"Free and open to everyone. Students, mentors, industry leaders, researchers and the simply curious are all welcome. Join the Clean Energy Forum community."},
  about:{title:"About Clean Energy Forum | Vision and Mission",desc:"Our vision is a clean, equitable and resilient energy future. Our mission is to bring students, academics and practitioners together to build solutions."},
  leadership:{title:"Leadership Team | Clean Energy Forum",desc:"Meet the people behind Clean Energy Forum: our mentor, our chair and the leads for research and entrepreneurship, events and socials."},
  mentors:{title:"Clean Energy Mentors | Clean Energy Forum",desc:"Meet the faculty and researchers who mentor Clean Energy Forum, guiding teams from research design through to real, working projects."},
  join:{title:"Join Clean Energy Forum | Members, Mentors, Partners",desc:"Join the community, become a mentor, partner as an organisation or support clean energy work. Free, open to everyone, no sign-in."},
  notfound:{title:"Page not found | Clean Energy Forum",desc:"This page could not be found. Go back to the Clean Energy Forum home page."}
};

/* ═════════ QUESTIONS PEOPLE ASK · shown on the About page and read by search and answer engines ═════════
   Keep each answer a plain, true sentence or two. Add a question by copying a line. */
const FAQ=[
  ["What is Clean Energy Forum?","Clean Energy Forum is a global community of students, academics and practitioners working on clean energy problems. It is powered by IVCCE, the Indorama Ventures Center for Clean Energy."],
  ["What is the vision of Clean Energy Forum?","To be a leading global community that enables a clean, equitable, and resilient energy future."],
  ["What is the mission of Clean Energy Forum?","To bring together students, academics, and practitioners to exchange ideas, advance research, and build solutions to the energy challenges of today and tomorrow."],
  ["How do I join Clean Energy Forum?","Fill in the one-minute form on the Join page of this website. It is free, needs no account, and is open to anyone, anywhere."],
  ["Does it cost anything to join?","No. Joining Clean Energy Forum is free for everyone. It is a community built on learning from one another."],
  ["Who can take part?","Everyone. Students, mentors, industry leaders, researchers, people with unfinished projects and people who are simply passionate about energy are all welcome. You do not need to be an expert."],
  ["How can I get involved?","You can attend workshops and events, join a project, mentor and guide teams, bring a research problem, pitch an idea for us to help incubate, introduce us to people and organisations in energy, or back the work. Tell us which on the Join page."],
  ["What is IVCCE?","IVCCE is the Indorama Ventures Center for Clean Energy. It powers Clean Energy Forum."],
  ["Where can I find research problems to work on?","Problem statements are listed on the Research page, each with its own page that explains the problem, the objective and how to apply."],
  ["How do I contact Clean Energy Forum?","Write to admin@cleanenergyforum.in, or use the Join page and tell us what you have in mind."]
];
