export function sameOriginRequest(req:Request):boolean{
 const origin=req.headers.get('origin');
 if(origin){try{if(new URL(origin).origin!==new URL(req.url).origin)return false;}catch{return false;}}
 const site=req.headers.get('sec-fetch-site');
 if(site&&site!=='same-origin'&&site!=='none')return false;
 return true;
}
