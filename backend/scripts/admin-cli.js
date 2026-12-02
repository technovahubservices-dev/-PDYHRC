import readline from 'node:readline/promises';
import {stdin,stdout} from 'node:process';

export async function promptLine(label){
  const rl=readline.createInterface({input:stdin,output:stdout});
  try{return (await rl.question(label)).trim();}finally{rl.close();}
}

export function promptHidden(label){
  if(!stdin.isTTY||!stdout.isTTY||typeof stdin.setRawMode!=='function')return Promise.reject(new Error('Run this command in an interactive terminal so password input can be hidden.'));
  return new Promise((resolve,reject)=>{
    let value='';
    const finish=(error)=>{stdin.removeListener('data',onData);stdin.setRawMode(false);stdin.pause();stdout.write('\n');error?reject(error):resolve(value);};
    const onData=buffer=>{
      for(const char of buffer.toString('utf8')){
        if(char==='\u0003'){finish(new Error('Cancelled.'));return;}
        if(char==='\r'||char==='\n'){finish();return;}
        if(char==='\u0008'||char==='\u007f'){if(value.length){value=value.slice(0,-1);stdout.write('\b \b');}continue;}
        if(char>=' '&&char!=='\u007f'){value+=char;stdout.write('*');}
      }
    };
    stdout.write(label);stdin.resume();stdin.setRawMode(true);stdin.on('data',onData);
  });
}

export function validPassword(password){return typeof password==='string'&&[...password].length>=8&&[...password].length<=128;}

export async function promptConfirmedPassword(){
  const password=await promptHidden('Password (8–128 characters): ');
  const confirmation=await promptHidden('Confirm password: ');
  if(!validPassword(password))throw new Error('Password must be between 8 and 128 characters.');
  if(password!==confirmation)throw new Error('Passwords do not match.');
  return password;
}
