const configuredApiUrl=(import.meta.env.VITE_API_URL||'').trim().replace(/\/+$/,'');
export const API_ORIGIN=configuredApiUrl.replace(/(?:\/api)+$/i,'');
export const API_BASE_URL=`${API_ORIGIN}/api`;
const TEST_MOUNT='/test_pdyhrc';

export const routerBasename=typeof window!=='undefined'&&(window.location.pathname===TEST_MOUNT||window.location.pathname.startsWith(`${TEST_MOUNT}/`))?TEST_MOUNT:undefined;

export function assetUrl(path){
 if(!path)return '';
 if(/^(?:[a-z]+:)?\/\//i.test(path)||/^(?:data|blob):/i.test(path))return path;
 const normalized=path.startsWith('/')?path:`/${path}`;
 if(normalized===TEST_MOUNT||normalized.startsWith(`${TEST_MOUNT}/`))return normalized;
 if(normalized.startsWith('/api/')&&API_ORIGIN)return `${API_ORIGIN}${normalized}`;
 return routerBasename?`${routerBasename}${normalized}`:normalized;
}

function normalizeApiPath(path){
 const normalized=`/${String(path||'').replace(/^\/+/, '')}`;
 return normalized.replace(/^(?:\/api)+(\/|$)/i,(_,slash)=>slash==='/'?'/':'')||'/';
}

export function apiUrl(path){return `${API_BASE_URL}${normalizeApiPath(path)}`;}

export async function request(path,options={}){const endpoint=normalizeApiPath(path);const token=localStorage.getItem('pdyhrc-admin-token');const headers={...(options.body instanceof FormData?{}:{'Content-Type':'application/json'}),...(token?{Authorization:`Bearer ${token}`} :{}),...options.headers};const response=await fetch(`${API_BASE_URL}${endpoint}`,{...options,headers});const data=await response.json().catch(()=>({}));if(response.status===401&&token&&endpoint!=='/admin/login'&&endpoint!=='/admin/forgot-password'&&endpoint!=='/admin/reset-password'){localStorage.removeItem('pdyhrc-admin-token');if(window.location.pathname.startsWith(`${routerBasename||''}/admin/`))window.location.assign(`${routerBasename||''}/admin/login?expired=1`);}if(!response.ok)throw new Error(data.error||'Request failed.');return data;}
