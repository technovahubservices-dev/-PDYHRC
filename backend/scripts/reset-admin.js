import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import {Admin} from '../src/models.js';
import {promptConfirmedPassword,promptLine} from './admin-cli.js';

try{
  if(!process.env.MONGODB_URI)throw new Error('Set MONGODB_URI in backend/.env.');
  if(!process.env.JWT_SECRET||process.env.JWT_SECRET.length<32||process.env.JWT_SECRET.startsWith('replace-with-'))throw new Error('Run npm run setup:local to configure JWT_SECRET first.');
  const email=(await promptLine('Email of the admin account to reset: ')).toLowerCase();
  if(!/^\S+@\S+\.\S+$/.test(email))throw new Error('Enter a valid email address.');
  const password=await promptConfirmedPassword();
  await mongoose.connect(process.env.MONGODB_URI);
  const admin=await Admin.findOne({email,isActive:{$ne:false}});
  if(!admin)throw new Error('No active admin account was found for that email.');
  admin.passwordHash=await bcrypt.hash(password,12);
  admin.tokenVersion=(Number(admin.tokenVersion)||0)+1;
  admin.resetTokenHash=undefined;
  admin.resetTokenExpiresAt=undefined;
  await admin.save();
  console.log('Admin password reset. Existing sessions have been revoked.');
}catch(error){console.error(`Admin password reset failed: ${error.message}`);process.exitCode=1;}
finally{await mongoose.disconnect().catch(()=>{});}
