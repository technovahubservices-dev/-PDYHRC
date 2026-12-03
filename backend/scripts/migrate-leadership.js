import 'dotenv/config';
import mongoose from 'mongoose';
import {Content} from '../src/models.js';

const image=(file)=>'/leadership/'+file;
const profiles=[
 {personId:'buvaneswari',name:'Buvaneswari G',position:'President',designation:'Manager Human Resources',organisation:'Sri Aurobindo Society',location:'Pondicherry',image:image('buvaneswari.jpeg'),displayOrder:0,published:true},
 {personId:'krishnaraj',name:'M. Krishnaraj',position:'Vice President',designation:'HR Manager',organisation:'Lebracs Rubber Linings Pvt. Ltd.',location:'',image:image('krishnaraj.jpeg'),displayOrder:1,published:true},
 {personId:'arunkumar',name:'S. ARUNKUMAR @ SAI ARUN',position:'Secretary',designation:'Advocate & HR Practitioner',organisation:'',location:'',image:image('arunkumar.jpeg'),displayOrder:2,published:true},
 {personId:'bharath',name:'Bharath Sathiya Sundaram.T',position:'Joint Secretary',designation:'Sr. HR Executive',organisation:'Hindustan Unilever Limited',location:'',image:image('bharath..jpeg'),displayOrder:3,published:true},
 {personId:'rojy',name:'D ROJY',position:'Treasurer',designation:'Manager HR Operations',organisation:'Lumina Datamatics Ltd.',location:'',image:image('rojy.jpeg'),displayOrder:4,published:true},
 {personId:'jeyanthi',name:'A. Jeyanthi Jansi Rani',position:'Joint Treasurer',designation:'Chief HR Officer',organisation:'Elroister Technologies',location:'',image:image('jeyanthi.jpeg'),displayOrder:5,published:true},
 {personId:'sankaralingam',name:'Mr. Sankaralingam',position:'Legal Advisor – PDYHRC',designation:'Advocate & Sr. Dy. Director, ESIC (Retd.)',organisation:'',location:'Puducherry',image:image('sankaralingam.jpeg'),displayOrder:6,published:true}
];
const normalize=value=>String(value||'').toLowerCase().replace(/[^a-z0-9]/g,'');
function belongsTo(doc,profile){
 const id=normalize(doc.personId);const name=normalize(doc.name||doc.title);
 const photo=normalize(String(doc.image||'').split('/').pop());
 const aliases={rojy:['roji','rojy'],buvaneswari:['buvaneswari'],krishnaraj:['krishnaraj'],arunkumar:['arunkumar'],bharath:['bharath'],jeyanthi:['jeyanthi'],sankaralingam:['sankaralingam']}[profile.personId];
 return aliases.some(alias=>id===alias||name.includes(alias)||photo.includes(alias));
}
async function run(){
 if(!process.env.MONGODB_URI)throw new Error('MONGODB_URI is not configured; leadership migration was not run.');
 await mongoose.connect(process.env.MONGODB_URI,{serverSelectionTimeoutMS:10000});
 const existing=await Content.find({type:'leadership-person'}).sort({createdAt:1}).exec();
 let updated=0,created=0,removed=0;
 for(const profile of profiles){
  const matches=existing.filter(doc=>belongsTo(doc,profile));
  const keeper=matches.shift();
  if(keeper){keeper.set({...profile,type:'leadership-person',title:profile.name,deleted:false});await keeper.save();updated++;}
  else {await Content.create({...profile,type:'leadership-person',title:profile.name});created++;}
  for(const duplicate of matches){await duplicate.deleteOne();removed++;}
 }
 await Content.collection.createIndex({personId:1},{name:'leadership_personId_unique',unique:true,partialFilterExpression:{type:'leadership-person'}});
 console.log(JSON.stringify({updated,created,removed,total:profiles.length}));
}
run().catch(error=>{console.error('Leadership migration failed:',error.message);process.exitCode=1;}).finally(()=>mongoose.disconnect());
