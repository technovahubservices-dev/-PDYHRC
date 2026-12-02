import 'dotenv/config';
import {randomBytes} from 'node:crypto';
import {chmod,readFile,writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {dirname,join} from 'node:path';

const folder=dirname(fileURLToPath(import.meta.url));
const envPath=join(folder,'..','.env');
const examplePath=join(folder,'..','.env.example');
try{
  let content;
  try{content=await readFile(envPath,'utf8');}catch(error){if(error.code!=='ENOENT')throw error;content=await readFile(examplePath,'utf8');}
  const match=content.match(/^\s*JWT_SECRET\s*=\s*(.*?)\s*$/m);
  const current=match?.[1]?.replace(/^['"]|['"]$/g,'').trim();
  if(current&&current.length>=32&&!current.startsWith('replace-with-')){
    if(process.platform!=='win32')await chmod(envPath,0o600).catch(()=>{});
    console.log('JWT_SECRET is already configured; keeping the existing secret.');
  }else{
    const secret=randomBytes(48).toString('base64url');
    const updated=match?content.replace(/^\s*JWT_SECRET\s*=.*$/m,`JWT_SECRET=${secret}`):`${content.trimEnd()}\nJWT_SECRET=${secret}\n`;
    await writeFile(envPath,updated,{encoding:'utf8',mode:0o600});
    if(process.platform!=='win32')await chmod(envPath,0o600);
    console.log('Generated a JWT_SECRET and saved it to backend/.env. It will be kept on future setup runs.');
  }
}catch(error){console.error(`Local setup failed: ${error.message}`);process.exitCode=1;}
