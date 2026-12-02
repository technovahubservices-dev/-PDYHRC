import 'dotenv/config';
import mongoose from 'mongoose';
import app from './app.js';
import {Event} from './models.js';
const port = process.env.PORT || 5000;
if(!process.env.JWT_SECRET||process.env.JWT_SECRET.length<32||process.env.JWT_SECRET.startsWith('replace-with-'))throw new Error('JWT_SECRET is missing or still a placeholder. Run npm run setup:local in backend first.');
if(process.env.NODE_ENV==='production'&&(!process.env.MONGODB_URI||!process.env.CORS_ORIGIN))throw new Error('Production requires MONGODB_URI and CORS_ORIGIN.');

async function start(){
  if(process.env.MONGODB_URI){
    await mongoose.connect(process.env.MONGODB_URI,{serverSelectionTimeoutMS:10000});
    console.log('MongoDB connected.');
    await Event.updateOne({slug:'10th-annual-convention'},{$setOnInsert:{slug:'10th-annual-convention',title:'10th Annual Convention',subtitle:'Celebrating a Decade of Excellence',description:'A decade of conversations, connections and ideas shaping the future of people at work.',date:new Date('2026-12-20T09:00:00+05:30'),endAt:new Date('2026-12-20T13:00:00+05:30'),venue:'Hotel Accord, Puducherry',chiefGuest:'Mrs. D. Divya, IPS',guestSpeaker:'Dr. Inspiring Ilango',fees:{Member:1350,'Non-Member':2000,Student:750},published:true}});
  }else if(process.env.NODE_ENV==='production')throw new Error('MONGODB_URI is required in production.');
  await new Promise((resolve,reject)=>{const server=app.listen(port,()=>{console.log(`PDYHRC API listening on ${port}`);resolve();});server.once('error',reject);});
}

start().catch(async error=>{const detail=error.code?`${error.code}: ${error.message}`:error.message;console.error(`API startup failed: ${detail}`);await mongoose.disconnect().catch(()=>{});process.exitCode=1;});
