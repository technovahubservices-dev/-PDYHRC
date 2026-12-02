import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import {Admin} from '../src/models.js';
import {promptConfirmedPassword,promptLine} from './admin-cli.js';

try{
  if(!process.env.MONGODB_URI)throw new Error('Set MONGODB_URI in backend/.env.');
  if(!process.env.JWT_SECRET||process.env.JWT_SECRET.length<32||process.env.JWT_SECRET.startsWith('replace-with-'))throw new Error('Run npm run setup:local to configure JWT_SECRET first.');
  const email=(await promptLine('Super Admin email: ')).toLowerCase();
  if(!/^\S+@\S+\.\S+$/.test(email))throw new Error('Enter a valid email address.');
  const password=await promptConfirmedPassword();
  await mongoose.connect(process.env.MONGODB_URI);
  await Admin.init();
  if(await Admin.exists({role:'superadmin'}))throw new Error('A Super Admin already exists. No account was changed. Use npm run reset:admin to reset an existing account.');
  if(await Admin.exists({email}))throw new Error('That email already has an admin account. No account was changed.');
  await Admin.create({email,passwordHash:await bcrypt.hash(password,12),role:'superadmin',isActive:true,tokenVersion:0});
  console.log('Super Admin created. The password was stored as a bcrypt hash.');
}catch(error){console.error(`Admin seed failed: ${error.message}`);process.exitCode=1;}
finally{await mongoose.disconnect().catch(()=>{});}
