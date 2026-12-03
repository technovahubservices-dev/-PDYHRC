import React,{useEffect,useMemo,useState}from'react';
import{AnimatePresence,motion,useReducedMotion}from'framer-motion';
import{assetUrl,request}from'./api';

const localTenures=[
 {tenureId:'2016-2019',years:'2016–2019',title:'2016–2019 Executive Committee',displayOrder:0,published:true},
 {tenureId:'2020-2022',years:'2020–2022',title:'2020–2022 Executive Committee',displayOrder:1,published:true},
 {tenureId:'2023-2025',years:'2023–2025',title:'2023–2025 Executive Committee',displayOrder:2,published:true}
];
const localProfiles=[
 ['2016-2019','R. Duddley Douglas','President','R.Duddley%20Douglas.jpeg'],['2016-2019','M. V. Kannan','Vice President','M.V.Kannan.jpeg'],['2016-2019','D. Raja','Secretary','D.Raja.jpeg'],['2016-2019','M. Arul','Treasurer','M.Arul.jpeg'],['2016-2019','S. Thirupathi','Joint Secretary','S.Thirupath.jpeg'],['2016-2019','D. Rojy','Joint Treasurer','D.Rojy.jpeg'],
 ['2020-2022','M. V. Kannan','President','M.V.Kannan.jpeg'],['2020-2022','P. D. Sekar','Vice President','P.D.Sekar.jpeg'],['2020-2022','Harihapandian','Vice President','Harihapandian.jpeg'],['2020-2022','S. Thirupathi','Secretary','S.Thirupathi.jpeg'],['2020-2022','Varadarassou','Secretary','Varadarassou.jpeg'],['2020-2022','D. Rojy','Treasurer','D.Rojy.jpeg'],['2020-2022','G. Buvaneswari','Joint Secretary','G.Buvaneswari.jpeg'],['2020-2022','S. Balamurali','Joint Treasurer','S.Balamurali.jpeg'],
 ['2023-2025','R. Duddley Douglas','President','R.Duddley%20Douglas.jpeg'],['2023-2025','Zaibunnesa Begum.M.I','President','Zaibunnesa%20begum.M.I.jpeg'],['2023-2025','Harihapandian','Vice President','Harihapandian.jpeg'],['2023-2025','Krishnaraj','Vice President','Krishnaraj.jpeg'],['2023-2025','Dr. Sivaranjini','Secretary','Dr.Sivaranjini.jpeg'],['2023-2025','Gopu','Treasurer','Gopu.jpeg'],['2023-2025','Mahendiran','Joint Secretary','Mahendiran.jpeg'],['2023-2025','Arunkumar @ Sai Arun','Joint Treasurer','Arunkumar%20@%20Sai%20Arun.jpeg']
].map(([tenureId,name,position,file],index)=>({historicalId:`${tenureId}:${index}`,tenureId,name,position,image:`/past-office-bearers/${tenureId}/${file}`,displayOrder:index,published:true}));
const reveal={hidden:{opacity:0,y:18},show:{opacity:1,y:0,transition:{duration:.55,ease:[.22,1,.36,1]}}};

function Member({person,president=false,index=0,reduced=false}){return <motion.article className={president?'past-president':'past-member'} variants={reveal} whileHover={reduced?undefined:{y:-4,transition:{duration:.22}}}>
 <div className="past-photo"><img src={assetUrl(person.image)} alt={person.name} loading="lazy" decoding="async" style={{objectPosition:person.objectPosition||'center'}}/></div><div className="past-person-info"><span className="past-position">{person.position}</span><h3>{person.name}<i/></h3>{person.designation&&<p>{person.designation}</p>}{person.organisation&&<p>{person.organisation}</p>}{person.location&&<small>{person.location}</small>}</div>
 </motion.article>}

export function PastOfficeBearers(){
 const[committees,setCommittees]=useState(localTenures.map(tenure=>({...tenure,members:localProfiles.filter(person=>person.tenureId===tenure.tenureId)})));
 const[active,setActive]=useState('2023-2025');const reduced=useReducedMotion();
 useEffect(()=>{request('/past-leadership').then(data=>{if(data.tenures?.length){setCommittees(data.tenures);if(!data.tenures.some(row=>row.tenureId==='2023-2025'&&row.published!==false))setActive(data.tenures.find(row=>row.published!==false)?.tenureId||data.tenures[0].tenureId);}}).catch(()=>{});},[]);
 const visible=committees.filter(row=>row.published!==false).sort((a,b)=>(a.displayOrder??0)-(b.displayOrder??0));
 const committee=visible.find(row=>row.tenureId===active)||visible.at(-1);
 const members=useMemo(()=>[...(committee?.members||[])].filter(member=>member.published!==false&&!member.deleted).sort((a,b)=>(a.displayOrder??0)-(b.displayOrder??0)),[committee]);
 const presidents=members.filter(member=>member.position?.toLowerCase()==='president');const others=members.filter(member=>member.position?.toLowerCase()!=='president');
 return <main className="past-leadership-page">
  <section className="past-hero"><span className="past-hero-orbit past-hero-orbit-one"/><span className="past-hero-orbit past-hero-orbit-two"/><div className="past-hero-content"><span className="section-eyebrow section-eyebrow-light">PEOPLE · PURPOSE · PROGRESS</span><motion.h1 initial={reduced?false:{opacity:0,y:24}} animate={{opacity:1,y:0}} transition={{duration:reduced?0:.75,ease:[.22,1,.36,1]}}>A Legacy of<br/><em>Leadership</em></motion.h1><p>Honouring the Leaders Who Shaped Our Journey.</p><span className="past-hero-rule"/></div><span className="past-hero-index">PDYHRC&nbsp; / &nbsp;OUR HISTORY</span></section>
  <section className="past-content"><div className="past-timeline-head"><div><span className="section-eyebrow">LEADERSHIP THROUGH THE YEARS</span><h2>Every chapter,<br/><em>a shared legacy.</em></h2></div><p>Recognising the people who have served our professional community and helped shape its journey.</p></div>
   <div className="tenure-selector" role="tablist" aria-label="Select leadership tenure">{visible.map((row,index)=><button key={row.tenureId} type="button" role="tab" aria-selected={active===row.tenureId} className={active===row.tenureId?'active':''} onClick={()=>setActive(row.tenureId)}><span>{row.years}</span><i className="tenure-node"/>{active===row.tenureId&&<motion.i className="tenure-active-indicator" layoutId="past-tenure-indicator" transition={{duration:reduced?0:.3,ease:'easeOut'}}/>}</button>)}</div>
   <AnimatePresence mode="wait" initial={false}><motion.section key={committee?.tenureId||'none'} className="past-committee" role="tabpanel" initial={reduced?false:{opacity:0,y:12}} animate={{opacity:1,y:0}} exit={reduced?{}:{opacity:0,y:-8}} transition={{duration:reduced?0:.3}}>
    <header className="past-committee-heading"><span className="section-eyebrow">EXECUTIVE COMMITTEE</span><h2>{committee?.years||'Leadership'} <em>Tenure</em></h2><span className="past-member-count">{members.length} members</span></header>
    {presidents.length>0&&<motion.div className={'past-presidents past-president-count-'+Math.min(presidents.length,2)} variants={{hidden:{},show:{transition:{staggerChildren:reduced?0:.09}}}} initial={reduced?'show':'hidden'} animate="show">{presidents.map((person,index)=><Member key={person.historicalId||person._id||person.name} person={person} president index={index} reduced={reduced}/>)}</motion.div>}
    {others.length>0&&<motion.div className="past-member-grid" variants={{hidden:{},show:{transition:{staggerChildren:reduced?0:.075}}}} initial={reduced?'show':'hidden'} animate="show">{others.map((person,index)=><Member key={person.historicalId||person._id||person.name} person={person} index={index} reduced={reduced}/>)}</motion.div>}
    {members.length===0&&<p className="past-empty">Historical committee profiles are being prepared.</p>}
   </motion.section></AnimatePresence>
  </section>
 </main>
}
