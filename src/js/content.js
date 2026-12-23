/* ═════════ CONFIG · the only values you need to touch to go live ═════════ */
const CONFIG={
  contactEmail:"plakshacef@gmail.com",
  siteUrl:"https://cleanenergyforum.in",          /* the live address, used in search-engine tags and the sitemap */
  joinUrl:"/join/",          /* the sign-up page on this site. Every Join button opens it. */
  joinApi:"/api/join",       /* where the form sends answers (functions/api/join.js on Cloudflare) */
  turnstileSiteKey:"0x4AAAAAAGtgRwkE5dyj0Kai",       /* Cloudflare Turnstile site key (spam check). Leave empty to switch the check off. */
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
  intro:"Clean Energy Forum is a global community building a clean energy future. Students, academics and practitioners from every corner of the world come together here to research, build and grow. Powered by Indorama Ventures Center for Clean Energy. Everyone is welcome.",
  whyTitle:"Why it matters",
  why:"Energy shapes how we live, work, move and grow. The shift to clean energy is the defining opportunity of our time, and it will be won by people working together across disciplines, industries and borders. That is what we are here to make happen.",
  visionLabel:"Our vision",
  vision:"To be a leading global community that enables a clean, equitable, and resilient energy future.",
  missionLabel:"Our mission",
  mission:"To bring together students, academics, and practitioners to exchange ideas, advance research, and build solutions to the energy challenges of today and tomorrow.",
  about:"Clean Energy Forum is a global community with a simple ambition: to make clean energy a culture, everywhere. Powered by the Indorama Ventures Center for Clean Energy, we bring students, academics and practitioners together to exchange ideas, advance research and build solutions that matter. Every kind of contribution is welcome, whether it is funding, a project, mentorship, a research problem or a bold idea we can help incubate and connect to stronger networks in the energy space.",
  footer:"Powered by Indorama Ventures Center for Clean Energy."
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
   terms: one sentence applicants must accept, e.g. "This is a learning project: no paper, credit or recommendation is guaranteed."
   skills: shown on the page and offered as tick boxes on the form.
   Only slug, title, cat, status and desc are required. Leave out anything you do not have yet (team, progress, outputs...)
   and that section simply does not show. With parts:, applicants pick one part on the form.                          */
/* ═════════ WINTER RESEARCH PROBLEMS ═════════
   Dates: deadline is when the form stops accepting (India time). The server enforces it too.
   agree: the confidentiality or consent text applicants must accept and sign. Change its id whenever the wording changes,
   so the sheet records exactly which version each person agreed to. */
const ROUND={
  label:"Winter Research Problems",
  heading:"Two real problems. Four weeks to crack one.",
  line:"Real data from IVCCE. Solo or a team of 3. No experience needed. Open to everyone who applies.",
  deadline:"2026-12-23T23:59:00+05:30", replyBy:"2026-12-23", kickoff:"2026-12-28", checkinDue:"2027-01-10T23:59:00+05:30", finalDue:"2027-01-24T23:59:00+05:30", review:"2027-01-25",
  steps:[["Pick a problem","Two real problems with real data."],["Apply, alone or as a team","Up to 3 people. Takes 3 minutes."],["You’re in","Everyone who applies is in. Your team page link arrives by email."],["Build for 4 weeks","Hand in a required milestone in week 2."],["Hand in and present","A PDF report and your code. Present in week 5."]],
  honest:"This is a project, not a test or a selection. Everyone who applies takes part. Build something real, keep it for your portfolio, and if your work stands out, the lab may invite you to keep working with them.",
  get:["Real, confidential data from IVCCE","A finished project for your portfolio","Mentor feedback in weeks 2 and 5","A chance to keep working with the lab if your work stands out"],
  isnt:"A selection round, an entrance test or a research position. Nobody is ranked or rejected. There is no paper, certificate or payment. It is a hands-on project you do in your own time, with real data and a mentor.",
  faq:[
   ["I’ve never coded. Can I apply?","Yes. You’ll learn as you go, and AI tools are welcome."],
   ["Is this a selection or a test?","No. Everyone who applies before the deadline takes part. Nobody is ranked or rejected. It’s a project you do for yourself, with real data and a mentor."],
   ["Who gets in?","Everyone who applies before the deadline is in. You’ll see your application ID on screen and get a welcome email straight away."],
   ["How much time does it take?","A few hours a week for 4 weeks, a required milestone in week 2, and the review in week 5."],
   ["What is the week 2 milestone?","A small, concrete piece of work with proof, handed in on your team page by 10 January, 11:59 pm IST. Each problem page says exactly what it is. It’s required: teams that don’t hand it in on time are dropped from the project and lose access to the data. There’s no extension."],
   ["Can I work with friends?","Yes, in teams of up to 3. Solo is fine too. One person applies for the whole team. You can add or change teammates later on your team page."],
   ["What is the team page?","A private page for your team, opened from the link in your welcome email. There you can see your team, change teammates, hand in the week 2 milestone and your final work. No password needed. If you lose the link, enter your email on the team page and we’ll send it again."],
   ["What do I hand in?","On your team page, by the end of week 4: a PDF report, a link to your code, and one thing specific to your problem. A short demo video is optional. The problem page lists exactly what goes in each. You can hand in again to replace it until the deadline."],
   ["Is the data confidential?","Yes, for both problems. Everyone on the team accepts a confidentiality agreement. You get access to the data after kick-off, through your own Google account, and you must not share it, publish it or upload it anywhere public."],
   ["Do I need to be from Plaksha?","No. It’s online, and anyone anywhere can apply."],
   ["Is it paid? Will I get a paper or a certificate?","No. You get real work, real data and mentor feedback. If your work stands out, the lab may invite you to keep working with them."],
   ["Can I apply for both problems?","Pick one. If you really want both, say so in “Why this problem?”."],
   ["Who do I contact?","plakshacef@gmail.com"]]
};
const PROBLEMS=[
{slug:"cool-roofs",code:"CR",no:"01",short:"Cool roofs",title:"6,000 cool roofs. Are they really there?",cat:"Research",status:"Open",
 deadline:ROUND.deadline,closes:"2026-12-23",commit:"a few hours a week for 4 weeks",
 desc:"Use free satellite images to check whether new buildings in a big Indian city really have cool roofs.",
 hero:"Start from a map point. Find the buildings, measure their roofs, and check from space whether they reflect the sun.",
 chips:["4 weeks","Solo or up to 3","Online","Everyone who applies takes part"],visual:"roofs",poster:"",
 problem:["Cool roofs reflect sunlight, so buildings stay cooler and use less power.","An Indian state now requires them on large new buildings. Each approved site is logged as one map point.","Nobody knows yet how many of those roofs are really cool. You’ll find out from space."],
 allCode:"It’s all code. You write the program; nobody checks thousands of roofs by hand, or even 20.",
 flow:[["pin","Map point"],["scan","Find the buildings"],["ruler","Measure roof area"],["sun","Measure albedo"]],
 build:"A program, tested on 20 real sites, that finds the buildings at each point, measures their roof area, estimates how much sunlight the roofs reflect, and says how confident it is.",
 handin:["PDF report, 3 to 5 pages: your method, results for the 20 sites, what went wrong, and how you would run it on every site","Results table (Google Sheet or CSV link): one row per site with location, roof area, albedo and confidence","Code in a private GitHub repository shared with the mentor, or a Google Drive folder","Optional: a short demo video showing your program run"],
 needsResults:true,
 milestone:["Pick 5 sites from the data and find the buildings on each plot.","Measure the total roof area for each of the 5 sites and compare it with the plot area in the data.","Hand in: a 1 to 2 page progress PDF with a map image of the 5 sites and their building outlines, a table (Google Sheet) of the 5 sites with roof area and plot area, and a link to your code."],
 learn:["Python","Satellite images","Mapping with code","Albedo"],
 need:"Curiosity, a few hours a week, and any AI tool you like. No experience needed.",
 weeks:[["Explore the data and the map",""],["Find buildings, measure roofs","Milestone"],["Albedo",""],["Run on 20 sites and write up",""],["Review","Present"]],
 mentor:{name:"Aviruch Bhatia",role:"IVCCE, Plaksha University",line:"Mentors both Winter Research Problems.",photo:""},
 privateRepo:true,
 kit:{
  intro:"Hints to get you started. They point the way without giving the answer.",
  ideas:[
   ["sun","Albedo","How much sunlight a surface bounces back, from 0 to 1. A dark roof is about 0.1, a white cool roof 0.6 or more. Higher albedo, cooler building.","albedo"],
   ["scan","Building footprint","The outline of a building seen from above. Its area is roughly the roof area."],
   ["pin","Map point","Each site in the data is one latitude and longitude, usually somewhere inside the plot. One plot can hold many buildings."],
   ["ruler","Resolution","The size of one pixel on the ground. Free Sentinel-2 images are 10 m per pixel: fine for big rooftops, too coarse for a small house."]],
  tools:[
   ["Google Open Buildings","Ready-made building outlines for India, free to download.","https://sites.research.google/open-buildings/"],
   ["Copernicus Browser","Free Sentinel-2 satellite images. Look first, then download. Needs a free account.","https://browser.dataspace.copernicus.eu/"],
   ["Google Earth Engine","Run satellite analysis in your browser, free for students and research.","https://earthengine.google.com/"],
   ["Esri World Imagery Wayback","Sharp past and present images to check your results by eye.","https://livingatlas.arcgis.com/wayback/"]],
  steps:["Put 5 sites from the data on a map and look at them.","Pull the building outlines inside each plot and add up their area.","Compare that with the plot and built-up area in the data.","Get a cloud-free Sentinel-2 image and turn its bands into an albedo number for each roof.","Give each result a confidence: high, medium or low, and say why."],
  data:["Organisation, zone, village, district","Latitude, longitude","Gross and net plot area (m²)","Net built-up area (m²)"],
  ask:"Stuck? Ask an AI tool to explain a step, then ask it to help you write the code. Never paste the data itself into it."},
 faq:[
  ["Do I have to check thousands of roofs by hand?","No. You write code; the program does the checking. You test it on 20 sites."],
  ["Which state is it?","We don’t name it publicly, because the data is confidential. It’s an Indian state that made cool roofs a rule for government and commercial buildings and for larger housing plots. You’ll know more once you have the data."],
  ["Where does the data come from, and how do I get it?","It’s a confidential list of approved building sites in one Indian city, shared through IVCCE. Each row has a map point, the plot area and the built-up area. At kick-off we give every team member view access to a Google Drive folder, using the email you applied with. The link is on your team page. It only opens for the people on your team, so don’t forward it."],
  ["What exactly is confidential?","The sites, their coordinates, the images, and any results you produce from them. You can’t share or publish them, or say where the data came from."],
  ["Can I use ChatGPT or other AI tools?","Yes, for help with code and ideas. But never paste or upload the coordinates, images or results into an AI tool that keeps your data. If you’re not sure, ask us first."],
  ["Can I put my code on GitHub?","Only in a private repository, shared with the mentor. Never in a public one."],
  ["What can I say about it on my CV or LinkedIn?","Describe the work in general terms, for example: “Built a geospatial pipeline to locate rooftops and estimate roof area and reflectivity from satellite imagery.” Don’t name the data or its source, and don’t show maps or results."],
  ["What if someone breaks the agreement?","That person’s participation ends. Each teammate is responsible for keeping to it."]],
 agree:{id:"P01-CONF-v3",title:"Confidentiality agreement",
  text:"I agree that the building sites, coordinates, images and any results I produce in this project are confidential. I won’t share them, publish them, upload them to public repositories or AI tools that keep data, or name the data’s source. On my CV or portfolio, I’ll describe the work only in general terms, for example: “Built a geospatial pipeline to locate rooftops and estimate roof area and reflectivity from satellite imagery.” I’ll delete the data when the project ends. I understand that breaking this ends my participation. Each teammate agrees to this individually."}},
{slug:"clean-air",code:"CA",no:"02",short:"Clean air",title:"Everyone checks the AQI. Almost no one acts.",cat:"Research",status:"Open",
 deadline:ROUND.deadline,closes:"2026-12-23",commit:"a few hours a week for 4 weeks",
 desc:"Build a WhatsApp bot that tells people what to actually do when the air turns bad.",
 hero:"Build the bot that tells people what to actually do.",
 chips:["4 weeks","Solo or up to 3","Online","Everyone who applies takes part"],visual:"air",poster:"",
 problem:["88% of people surveyed in Delhi-NCR know the AQI.","Only 33% understand PM2.5.","Knowing a number isn’t the same as acting on it."],
 stats:[[88,"know the AQI"],[33,"understand PM2.5"]],
 flow:[["wave","Live outdoor AQI + indoor home data"],["bot","Your bot"],["check","One clear action"]],
 build:"A working WhatsApp or Telegram bot, 3 findings from the data, and test results from 15 to 30 people.",
 handin:["PDF report, 3 to 5 pages: your 3 findings from the data, how the bot turns them into advice, your test results from 15 to 30 people, and what you’d change","A link to try the bot (a Telegram link or a WhatsApp number)","Code in a private GitHub repository shared with the mentor, or a Google Drive folder","Optional: a short demo video of someone using the bot"],
 needsBot:true, privateRepo:true,
 milestone:["Find 3 patterns in the indoor air data and write each as one line.","Get a basic bot running that replies with one of your messages.","Hand in: a 1 to 2 page progress PDF with your 3 findings and a chart for each, a link to try your bot, and a link to your code."],
 learn:["Building a bot","Live data APIs","Data analysis","User testing"],
 need:"Curiosity, a few hours a week, and any AI tool you like. No experience needed.",
 weeks:[["Explore and connect live data",""],["Findings into messages","Milestone"],["Test with people",""],["Improve and write up",""],["Review","Present"]],
 mentor:{name:"Aviruch Bhatia",role:"IVCCE, Plaksha University",line:"Mentors both Winter Research Problems.",photo:""},
 kit:{
  intro:"Hints to get you started. They point the way without giving the answer.",
  ideas:[
   ["wave","AQI","One number from 0 to 500 that sums up air quality. Above 300 is very poor. Indoor sensors in this data often read higher than that.","aqi"],
   ["scan","PM2.5","Tiny particles that reach deep into the lungs. Cooking, incense and smoke push it up indoors within minutes."],
   ["bot","CO₂","Builds up when a room is closed. High CO₂ means stale air, so the window question gets tricky when the air outside is smoggy too."],
   ["check","Indoor vs outdoor","Your bot can compare live outdoor AQI with what happens inside homes, then pick the one action that helps most right now."]],
  tools:[
   ["Telegram BotFather","Make a Telegram bot in minutes; the quickest way to start.","https://core.telegram.org/bots/tutorial"],
   ["World Air Quality Index API","Live outdoor AQI for Indian cities. Free token.","https://aqicn.org/data-platform/token/"],
   ["Google Colab","Free Python in your browser to explore the sensor data.","https://colab.research.google.com/"],
   ["WhatsApp Cloud API","For later: move your bot to WhatsApp once it works on Telegram.","https://developers.facebook.com/docs/whatsapp/cloud-api/"]],
  steps:["Plot a day of PM2.5 and CO₂ for one home. When does it jump?","Compare Delhi and Mohali homes. What’s different?","Write 3 findings in one line each.","Turn each finding into a short, clear message with one action.","Build the bot, connect live outdoor AQI, and test it with friends."],
  data:["Home number and city (Delhi, Mohali)","Time, every 15 minutes","AQI, PM1, PM2.5, PM4, PM10","CO₂, VOC, humidity, temperature"],
  ask:"Stuck? Ask an AI tool to explain a step, then ask it to help you write the code. Never paste the data itself into it."},
 faq:[
  ["What data will I get?","Indoor air sensor readings from homes in Delhi and Mohali, every 15 minutes: AQI, PM2.5 and other particle sizes, CO₂, VOC, humidity and temperature. Names and addresses are removed. It’s confidential. At kick-off every team member gets view access to a Google Drive folder, using the email they applied with. The link is on your team page."],
  ["What exactly is confidential?","The sensor readings, and any tables or charts made from them. Your bot can use what you learn from the data, but you can’t publish or share the data itself."],
  ["Do I need people to test my bot?","Yes, 15 to 30 people. Friends and family are fine. Each person must agree to take part, and can stop at any time."],
  ["Can my bot give health advice?","It should follow official health advice, such as what the government says to do on a very poor air day. It must not give medical advice."],
  ["WhatsApp or Telegram?","Either. Telegram is quicker to start with; WhatsApp reaches more people. Pick what you can get working."],
  ["What can I share publicly?","Your bot, yes. Your code only if it contains none of the data. The survey and sensor data, never. Keep the repository private while the project runs."],
  ["What can I say about it on my CV or LinkedIn?","Describe the work in general terms, for example: “Built a WhatsApp bot that turns live air quality data into simple actions, tested with 25 users.” Don’t share the survey or sensor data."],
  ["What if someone breaks the agreement?","That person’s participation ends. Each teammate is responsible for keeping to it."],
  ["Can I use ChatGPT or other AI tools?","Yes. Just don’t paste the raw survey or sensor data into tools that keep it."]],
 agree:{id:"P02-CONF-v2",title:"Confidentiality and tester consent",
  text:"I agree that IVCCE’s survey answers and sensor readings, and any tables or charts I make from them, are confidential. I’ll use them only for this project, won’t share or publish them, won’t upload them to public repositories or AI tools that keep data, and will delete them when the project ends. Anyone who tests my bot joins with their consent and can stop at any time. The bot will follow official health advice and won’t give medical advice. I understand that breaking this ends my participation. Each teammate agrees to this individually."}}
];
/* EVENTS:    {title:"…",date:"15 Jan 2027",iso:"2027-01-15",loc:"Campus",art:"nodes",desc:"…",past:false}
   INSIGHTS:  {cat:"Explainers" | "Deep dives" | "Project updates",art:"tank",href:"https://…" or "/research/",title:"…",desc:"…"}
   MENTORS:   {name:"…",role:"Mentor",photo:"image URL or data URI",link:"https://…"}
   LEADERS:   {name:"…",role:"…",group:"Chair" | "Research" | …,photo:"…",link:"https://…"}
   While a list is empty, its page shows "Coming soon". Add the first item and everything switches on by itself. */
const EVENTSPAGE={
  lead:"Through institutional partnerships, Clean Energy Forum works with policymakers, industry, researchers and practitioners on a cleaner energy future. These are the conversations we’ve been part of."};
const EVENTS=[
 {slug:"punjab-clean-air",title:"Punjab Clean Air: Unequally Shared",kind:"Policy roundtable",date:"19 November 2026",iso:"2026-11-19",loc:"Plaksha University, Mohali",past:true,art:"nodes",
  hook:"Punjab’s air pollution has no single source and no single fix. Who breathes the worst of it, and what would actually help?",
  desc:"A policy roundtable on how air pollution affects different regions and communities across Punjab.",
  body:"Policymakers, industry representatives, researchers and practitioners sat at one table to look at how air pollution lands differently across Punjab’s regions and communities, and what it would take to change that.",
  organisers:"Global Shapers Chandigarh Hub, under the World Economic Forum’s Equal Air Collaborative, in partnership with Plaksha University",
  role:"Institutional partner",
  topics:["Industrial emissions","Agricultural practices","Transport","Urban development","Scaling cleaner technology","Working across institutions"],
  room:["Policymakers","Industry","Researchers","Practitioners"],
  speakers:[["Khushwant Singh","Moderator; former State Information Commissioner, Punjab"],["Suresh Kumar","IAS (Retd.), former Chief Principal Secretary to the Chief Minister of Punjab"],["Shoikat Roy","Member, Punjab Development Commission"],["Dr Harjinder Singh Cheema","Chairman, Cheema Boilers Ltd"],["Vineet Khurana","CEO, Startup Accelerator Chamber of Commerce"],["Dr Vishal Garg","Plaksha University"],["Dilraj Singh","Director, CCNaP India"],["Dr Gurshagan Kandhola","Senior Good Governance Fellow, Punjab Pollution Control Board"]],
  discussed:["Stubble burning is only part of the story. Industry, vehicles, construction and road dust add to the problem all year round.","The sources change from place to place: farming belts, industrial towns, big cities and small towns each need their own answers.","Exposure is unequal. Farmers, factory workers, traffic police and street vendors breathe very different air for very different lengths of time.","City-wide AQI numbers hide this. Measuring exposure at work and who can protect themselves matters as much.","The technology often exists. The gap is in putting it to use: enforcement, accountability, funding and incentives."],
  actions:["Stronger monitoring and enforcement","Funding and incentives for cleaner alternatives","Cleaner industrial technology and alternative fuels","Better use of crop residue","Startups, research, industry and government working together to scale beyond pilots"],
  framework:"The group set out five areas for coordinated action: government, regulators, industry and startups, academia and research, and communities and youth.",
  outcome:"The Global Shapers Chandigarh Hub is preparing a Punjab Clean Air Outcome Statement with the recommendations and areas for collaboration, to guide work with government departments, industry, research institutions and civil society.",
  link:["Read the coverage","https://www.thenorthnews.in/beyond-stubble-smoke-punjabs-air-pollution-crisis-needs-local-solutions/"],
  photos:[{src:"/img/events/clean-air-roundtable-1",w:1600,h:1200,alt:"Participants around the table at the Punjab Clean Air roundtable, with the event slide on screen"},
          {src:"/img/events/clean-air-roundtable-2",w:1100,h:1467,alt:"The roundtable in session at Plaksha University"}]},
 {slug:"punjab-steel",title:"Punjab Steel Industry: Pathways to Sustainable Growth",kind:"Stakeholder workshop",date:"15 December 2026",iso:"2026-12-15",loc:"Plaksha University, Mohali",past:true,art:"grid",
  hook:"Can Punjab’s steel industry use less energy and pollute less while it keeps growing?",
  desc:"A stakeholder workshop on practical pathways to decarbonise Punjab’s steel industry.",
  body:"Steel manufacturers, government departments, technical experts and financial institutions worked through practical ways to make the sector cleaner and more energy-efficient without slowing its growth, with a focus on support for smaller units so that cleaner practices don’t become an unfair burden.",
  organisers:"Punjab Pollution Control Board, with Artha Global and the Climate and Sustainability Initiative",
  role:"Institutional partner. Venue partner: Indorama Ventures Center for Clean Energy",
  topics:["Energy-efficient induction furnaces","Cleaner fuels","Capturing smoke and dust","Renewable energy","Climate finance","Help for smaller units"],
  room:["Punjab Pollution Control Board","Bureau of Energy Efficiency","World Resources Institute","Clean Air Fund","Tata Steel","Steel manufacturers and associations","Financial institutions"],
  speakers:[["Reena Gupta","Chairperson, Punjab Pollution Control Board"],["Dr Lavneet Kumar Dubey","Member Secretary, Punjab Pollution Control Board"]],
  discussed:["A modern, competitive steel industry also has to be a responsible one, with cleaner air and safer conditions for workers and nearby residents.","Better systems to capture smoke and dust from furnaces, and cleaner technology on the shop floor.","Using electricity and fuel more efficiently, and more renewable energy.","Improved production practices, especially in energy-hungry induction furnaces.","Smaller units need technical guidance, expert help and finance they can actually get, so pollution controls don’t become an unfair burden."],
  quote:["Economic development and environmental protection are not competing goals.","The message from the Punjab Pollution Control Board, as reported"],
  actions:["Bring industry, government, technical institutions and finance together on affordable solutions","Help units upgrade their technology","Develop a practical roadmap for the sector"],
  outcome:"The workshop’s next step is a practical roadmap for cleaner steel in Punjab, built on affordable solutions and support for smaller units, with the Pollution Control Board helping industry adopt cleaner, more efficient technology.",
  link:["Read the coverage","https://jagratilahar.com/english/environment-/141828/Punjab-Pushes-For-A-Cleaner-Greener-And-Modern-Steel-Industry"],
  photos:[{src:"/img/events/steel-workshop-1",w:1600,h:1067,alt:"Participants of the Punjab steel industry workshop on stage at Plaksha University"},
          {src:"/img/events/steel-workshop-2",w:1600,h:1067,alt:"Speakers and organisers of the steel workshop at Plaksha University"}]}
];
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
  sheet:"applications",title:"Apply",submit:"Send application",
  done:"You’re in. Everyone who applies is accepted. We’ve emailed the welcome, your team page link and the rules to you and every teammate. Check your spam folder if it isn’t there in a few minutes.",
  next:["Look out for a confirmation email with your application ID.","We reply to everyone by email.","If accepted: kick-off, the WhatsApp group and your data access."],
  fields:[
   {n:"team",t:"choice",big:1,l:"Are you applying alone or as a team?",req:1,def:"solo",o:[["solo","Just me|I’ll work on it alone."],["team","My team|2 or 3 people. I’ll add my teammates."]]},
   {t:"head",l:"About you"},
   {n:"name",t:"text",l:"Full name",req:1,ac:"name",max:100,half:1},
   {n:"email",t:"email",l:"Email",req:1,ac:"email",max:160,half:1},
   {n:"phone",t:"tel",l:"WhatsApp number",req:1,ac:"tel",max:30,half:1},
   {n:"city",t:"text",l:"City",hint:"Optional",ac:"address-level2",max:80,half:1},
   {n:"org",t:"text",l:"College or organisation",req:1,ac:"organization",max:140,half:1,ph:"Not a student? Write your workplace"},
   {n:"year",t:"text",l:"Year or role",req:1,max:100,half:1,ph:"2nd year, or Product designer"},
   {t:"head",l:"Your team",when:["team","team"]},
   {n:"teamname",t:"text",l:"Team name",hint:"Optional",max:60,when:["team","team"]},
   {n:"mates",t:"people",l:"Your teammates",hint:"1 or 2 people, besides you",req:1,max:2,when:["team","team"]},
   {n:"leader",t:"check",l:"I’m applying for my whole team. Each teammate has read the rules and the agreement on this page and agrees to them, and they’re happy for me to share their names and emails.",req:1,when:["team","team"],note:"Each teammate gets the welcome email with these rules, so please check with them first."},
   {t:"head",l:"Why you"},
   {n:"why",t:"textarea",l:"Why this problem?",max:900,rows:3,hint:"Optional: 2 to 4 lines"},
   {n:"built",t:"textarea",l:"Something you’ve built or done, in any field",hint:"Optional: a link or 2 lines",max:500,rows:2,ph:"A project, an article, a club event, an app…"},
   {n:"python",t:"choice",l:"Have you used Python or AI tools before?",req:1,hint:"Only to plan help, never to reject",o:[["yes","Yes"],["bit","A bit"],["no","Not yet"]]},
   {n:"heard",t:"choice",l:"How did you hear about us?",hint:"Optional",o:[["whatsapp","WhatsApp"],["instagram","Instagram"],["linkedin","LinkedIn"],["friend","A friend"],["other","Somewhere else"]]},
   {t:"head",l:"Commitment and rules"},
   {n:"commit",t:"check",l:"I can give a few hours a week for 4 weeks, hand in the week 2 milestone and attend the week 5 review.",req:1},
   {n:"terms",t:"check",l:"I’ve read the rules on this page.",req:1},
   {n:"agree",t:"agree",l:"Agreement",req:1,from:"agree"},
   {n:"sign",t:"text",l:"Type your full name to sign",req:1,max:100,from:"agree",ph:"Same as your full name above"}]},
 teamedit:{
  sheet:"",title:"Change your team",submit:"Save team",done:"Saved. Everyone on the team, old and new, has been emailed.",
  fields:[
   {n:"teamname",t:"text",l:"Team name",max:60},
   {n:"mates",t:"people",l:"Teammates",hint:"Besides the person who applied. Up to 2.",max:2},
   {n:"leader",t:"check",l:"Anyone I’m adding has read the rules and the agreement on the problem page and agrees to them.",req:1}]},
 checkin:{
  sheet:"Check-ins",title:"Week 2 milestone",submit:"Hand in milestone",done:"Milestone handed in. You’re through to weeks 3 and 4.",
  fields:[
   {n:"did",t:"textarea",l:"What did your team do in the first two weeks?",req:1,max:1500,rows:4,hint:"A few lines: what you tried, what worked, what didn’t"},
   {n:"proof",t:"url",l:"Link to your progress PDF",req:1,max:300,ph:"Google Drive link to the PDF, shared with the mentor",hint:"1 to 2 pages"},
   {n:"table",t:"url",l:"Link to your table of 5 sites",req:1,max:300,from:"needsResults",ph:"Google Sheet link"},
   {n:"bot",t:"text",l:"How to try your bot",req:1,max:200,from:"needsBot",ph:"Telegram link or WhatsApp number"},
   {n:"code",t:"url",l:"Link to your code",req:1,max:300,ph:"Private GitHub repository or Google Drive folder"},
   {n:"stuck",t:"textarea",l:"Anything blocking you?",max:800,rows:2}]},
 submit:{
  sheet:"Submissions",title:"Final submission",submit:"Hand in",
  done:"Handed in. The mentor will look at it before your review. You can hand in again to replace it until the deadline.",
  fields:[
   {n:"repo",t:"url",l:"Link to your code",req:1,max:300,ph:"Private GitHub repository or Google Drive folder"},
   {n:"private",t:"check",l:"My code is private (a private repository or Drive folder) and shared only with the mentor. None of the data is anywhere public.",req:1,from:"privateRepo"},
   {n:"report",t:"url",l:"Link to your PDF report",req:1,max:300,ph:"Google Drive link to the PDF, shared with the mentor",hint:"3 to 5 pages"},
   {n:"results",t:"url",l:"Link to your results table",req:1,max:300,from:"needsResults",ph:"Google Sheet or CSV link"},
   {n:"bot",t:"text",l:"How to try your bot",req:1,max:200,from:"needsBot",ph:"Telegram link or WhatsApp number"},
   {n:"video",t:"url",l:"Link to a short demo video",hint:"Optional",max:300,ph:"YouTube (unlisted), Drive or Loom"},
   {n:"notes",t:"textarea",l:"Anything the mentor should know?",max:1000,rows:3}]},
 teamlink:{
  sheet:"",title:"Get your team page link",submit:"Email me the link",
  done:"If that email is on an application, we’ve sent the team page link to it. Check your inbox and spam folder.",
  fields:[{n:"email",t:"email",l:"The email you or your team applied with",req:1,ac:"email",max:160}]}
};
const JOINPAGE={title:"Join Clean Energy Forum",lead:"There is a place for everyone in clean energy. Pick how you would like to be part of it. Free, and no sign-in."};
/* Ways to take part: shown on Home and Community. href is a page or an email with the subject already written. */
const WAYS={
  title:"Every way to take part.",
  lead:"Clean energy needs everyone, and every contribution counts. Whether you bring funding, time, a problem or a spark of an idea, there is a place for you here.",
  items:[
    ["work","Join a project","Roll up your sleeves with a team on a live clean energy problem.","/join/?wants=projects","Join for projects"],
    ["faculty","Mentor and guide","Share your experience with students and early researchers, one conversation at a time.","/join/?path=mentor&help=mentor","Offer your time"],
    ["researcher","Bring a research problem","Have a hard question in clean energy? Hand it to a motivated team and watch it move.","/join/?path=partner&ways=problem","Share a problem"],
    ["idea","Pitch an idea","Got an idea? We will help you incubate it and connect you to stronger networks in the energy space.","/join/?roles=founder&wants=idea","Pitch it to us"],
    ["connect","Open doors","Introduce us to people, labs, companies and communities across energy and everything around it.","/join/?path=partner","Make an introduction"],
    ["fund","Back the work","Support clean energy research and projects financially, and help good ideas become real results.","/join/?path=support","Write to us"]]
};
/* Home page copy: what CEF does, and the pages that go deeper. */
const WHAT=[["explore","Explore","Discover the questions worth pursuing."],["work","Work","Join research, projects, and problem-solving teams."],["connect","Connect","Meet researchers, founders, industry professionals, faculty, and students."],["build","Build","Turn ideas into useful outputs."]];
const MORE=[["/leadership/","Leadership","The team that runs the forum day to day."],["/mentors/","Mentors","The faculty and researchers who guide the work."],[CONFIG.ivcceUrl,"IVCCE","The center that powers the forum."]];

/* ═════════ SEARCH ENGINE TEXT · the title and description Google shows for each page ═════════
   Titles: aim for 60 characters or fewer. Descriptions: aim for 155 or fewer. Project pages use the project title and desc. */
const SEO={
  home:{title:"Clean Energy Forum | Clean Energy Research Open to Everyone",desc:"A global community of students, academics and practitioners advancing clean energy research. Powered by Indorama Ventures Center for Clean Energy. Join a project, mentor or pitch an idea."},
  team:{title:"Your team page | Clean Energy Forum",desc:"The private page for teams on the Winter Research Problems: your team, the week 2 milestone and the final submission."},
  research:{title:"Clean Energy Research Projects | Clean Energy Forum",desc:"Real clean energy problem statements open to students, faculty, mentors and partners worldwide. See how to join a project or bring a problem of your own."},
  events:{title:"Clean Energy Events and Workshops | Clean Energy Forum",desc:"Workshops, talks, conferences, Build Nights, hackathons and research sprints from Clean Energy Forum. Dates are announced here first."},
  insights:{title:"Dispatches: Clean Energy Explainers and Updates",desc:"Plain English explainers, deep dives and project updates on clean energy research from Clean Energy Forum."},
  community:{title:"Get Involved in Clean Energy | Clean Energy Forum",desc:"Join as a member, mentor, organisation partner or supporter. Every way to take part in Clean Energy Forum, free and open to everyone."},
  about:{title:"About Clean Energy Forum | Vision and Mission",desc:"Our vision is a clean, equitable and resilient energy future. Our mission is to bring students, academics and practitioners together to build solutions."},
  leadership:{title:"Leadership Team | Clean Energy Forum",desc:"Meet the people behind Clean Energy Forum: our mentor, our chair and the leads for research and entrepreneurship, events and socials."},
  mentors:{title:"Clean Energy Mentors | Clean Energy Forum",desc:"Meet the faculty and researchers who mentor Clean Energy Forum, guiding teams from research design through to real, working projects."},
  join:{title:"Join Clean Energy Forum | Members, Mentors, Partners",desc:"Join the community, become a mentor, partner as an organisation or support clean energy work. Free, open to everyone, no sign-in."},
  notfound:{title:"Page not found | Clean Energy Forum",desc:"This page could not be found. Go back to the Clean Energy Forum home page."}
};

/* ═════════ QUESTIONS PEOPLE ASK · shown on the About page and read by search and answer engines ═════════
   Keep each answer a plain, true sentence or two. Add a question by copying a line. */
const FAQ=[
  ["What is Clean Energy Forum?","Clean Energy Forum is a global community of students, academics and practitioners working on clean energy problems. It is powered by the Indorama Ventures Center for Clean Energy (IVCCE)."],
  ["What is the vision of Clean Energy Forum?","To be a leading global community that enables a clean, equitable, and resilient energy future."],
  ["What is the mission of Clean Energy Forum?","To bring together students, academics, and practitioners to exchange ideas, advance research, and build solutions to the energy challenges of today and tomorrow."],
  ["How do I join Clean Energy Forum?","Fill in the one-minute form on the Join page of this website. It is free, needs no account, and is open to anyone, anywhere."],
  ["Does it cost anything to join?","No. Joining Clean Energy Forum is free for everyone. It is a community built on learning from one another."],
  ["Who can take part?","Everyone. Students, mentors, industry leaders, researchers, people with unfinished projects and people who are simply passionate about energy are all welcome. You do not need to be an expert."],
  ["How can I get involved?","You can attend workshops and events, join a project, mentor and guide teams, bring a research problem, pitch an idea for us to help incubate, introduce us to people and organisations in energy, or back the work. Tell us which on the Join page."],
  ["What is IVCCE?","IVCCE is the Indorama Ventures Center for Clean Energy. It powers Clean Energy Forum."],
  ["Where can I find research problems to work on?","Problem statements are listed on the Research page, each with its own page that explains the problem, the objective and how to apply."],
  ["How do I contact Clean Energy Forum?","Write to plakshacef@gmail.com, or use the Join page and tell us what you have in mind."]
];
