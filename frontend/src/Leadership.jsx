import React,{useEffect,useState}from'react';
import{motion,useReducedMotion}from'framer-motion';
import{ArrowRight,MapPin}from'lucide-react';
import{Link}from'react-router-dom';
import{assetUrl,request}from'./api';

export const defaultLeaders=[
 {personId:'buvaneswari',name:'Buvaneswari G',position:'President',designation:'Manager Human Resources',organisation:'Sri Aurobindo Society',location:'Pondicherry',image:'/leadership/buvaneswari.jpeg',displayOrder:0,published:true},
 {personId:'krishnaraj',name:'M. Krishnaraj',position:'Vice President',designation:'HR Manager',organisation:'Lebracs Rubber Linings Pvt. Ltd.',location:'',image:'/leadership/krishnaraj.jpeg',displayOrder:1,published:true},
 {personId:'arunkumar',name:'S. ARUNKUMAR @ SAI ARUN',position:'Secretary',designation:'Advocate & HR Practitioner',organisation:'',location:'',image:'/leadership/arunkumar.jpeg',displayOrder:2,published:true},
 {personId:'bharath',name:'Bharath Sathiya Sundaram.T',position:'Joint Secretary',designation:'Sr. HR Executive',organisation:'Hindustan Unilever Limited',location:'',image:'/leadership/bharath..jpeg',displayOrder:3,published:true},
 {personId:'rojy',name:'D ROJY',position:'Treasurer',designation:'Manager HR Operations',organisation:'Lumina Datamatics Ltd.',location:'',image:'/leadership/rojy.jpeg',displayOrder:4,published:true},
 {personId:'jeyanthi',name:'A. Jeyanthi Jansi Rani',position:'Joint Treasurer',designation:'Chief HR Officer',organisation:'Elroister Technologies',location:'',image:'/leadership/jeyanthi.jpeg',displayOrder:5,published:true},
 {personId:'sankaralingam',name:'Mr. Sankaralingam',position:'Legal Advisor – PDYHRC',designation:'Advocate & Sr. Dy. Director, ESIC (Retd.)',organisation:'',location:'Puducherry',image:'/leadership/sankaralingam.jpeg',displayOrder:6,published:true}
];
const enter={hidden:{opacity:0,y:25},show:{opacity:1,y:0,transition:{duration:.68,ease:[.22,1,.36,1]}}};
function Details({person,feature=false}){return <><span className="exec-position">{person.position}</span><h3>{person.name}<i/></h3><p>{person.designation}</p>{person.organisation&&<p>{person.organisation}</p>}{person.location&&<span className="exec-location"><MapPin size={14}/>{person.location}</span>}</>}
export function LeadershipSection(){
 const[leaders,setLeaders]=useState(defaultLeaders);const reduced=useReducedMotion();
 useEffect(()=>{request('/leadership').then(data=>{if(data.configured)setLeaders(data.items.filter(person=>person.published!==false&&!person.deleted).sort((a,b)=>(a.displayOrder??99)-(b.displayOrder??99)));}).catch(()=>{});},[]);
 const president=leaders.find(person=>person.position?.toLowerCase()==='president')||leaders[0];const others=leaders.filter(person=>person.personId!==president?.personId);
 return <section className="exec-leadership" aria-label="Current PDYHRC office bearers"><div className="exec-leadership-inner"><motion.header className="exec-heading" initial={reduced?false:'hidden'} whileInView="show" viewport={{once:true,amount:.2}} variants={reduced?{}:enter}><span className="section-eyebrow">PEOPLE · PURPOSE · PROGRESS</span><h2>Leadership That <em>Inspires</em></h2><p>Meet the professionals driving excellence and shaping the future of PDYHRC.</p></motion.header>
 <motion.div className="exec-roster" initial={reduced?'show':'hidden'} whileInView="show" viewport={{once:true,amount:.06}} variants={{hidden:{},show:{transition:{staggerChildren:reduced?0:.12}}}}>
  {president&&<motion.article className="exec-president" variants={reduced?{}:enter}><div className="exec-president-photo"><img src={assetUrl(president.image)} alt={president.name} loading="lazy"/></div><div className="exec-president-info"><span className="exec-feature-label">PRESIDENT · PDYHRC</span><Details person={president} feature/><span className="exec-gold-rule"/><Link className="editorial-link" to="/office-bearers">Meet the full leadership <ArrowRight size={16}/></Link></div></motion.article>}
  <div className="exec-grid">{others.map((person,index)=><motion.article className="exec-card" key={person.personId} variants={reduced?{}:enter} whileHover={reduced?undefined:{y:-5,transition:{duration:.24,ease:'easeOut'}}}><div className={'exec-card-photo exec-photo-'+person.personId}><img src={assetUrl(person.image)} alt={person.name} loading="lazy"/></div><div className="exec-card-info"><Details person={person}/></div></motion.article>)}</div>
 </motion.div><div className="exec-bottom-link"><Link className="editorial-link" to="/office-bearers">View all office bearers <ArrowRight size={16}/></Link></div></div></section>;
}
export function Leadership(){return <main className="inner-page leadership-page"><section className="page-hero compact"><div className="eyebrow"><span/>CURRENT OFFICE BEARERS</div><h1>Leadership That<br/><em>Inspires.</em></h1><p>Meet the professionals driving excellence and shaping the future of PDYHRC.</p></section><LeadershipSection/></main>}
