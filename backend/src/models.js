import mongoose from 'mongoose';
const schema = new mongoose.Schema({}, {strict:false, timestamps:true});
const model = name => mongoose.models[name] || mongoose.model(name, schema, name);
const adminSchema = new mongoose.Schema({
  email:{type:String,required:true,unique:true,lowercase:true,trim:true,index:true},
  passwordHash:{type:String,required:true,select:false},
  role:{type:String,enum:['superadmin','admin'],default:'admin',required:true},
  isActive:{type:Boolean,default:true},
  tokenVersion:{type:Number,default:0},
  resetTokenHash:{type:String,select:false},
  resetTokenExpiresAt:{type:Date,select:false}
},{timestamps:true,collection:'Admins'});
export const Admin = mongoose.models.Admins || mongoose.model('Admins',adminSchema);
export const Event = model('Events');
export const EventRegistration = model('EventRegistrations');
export const Enquiry = model('Enquiries');
export const Content = model('Pages');
export const Media = model('Media');
