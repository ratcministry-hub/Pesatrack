import {NextResponse} from 'next/server';
import {createClient} from '@/lib/supabase/server';

type Tx = {id:string; user_id:string; household_id?:string|null; account_id?:string|null; direction:'in'|'out'; source:string; amount:number; currency:string; merchant:string; description?:string|null; category:string; occurred_at:string; external_ref?:string|null; dedupe_hash?:string|null; visibility:'private'|'household'; created_at:string};
const DB='https://api.cloudflare.com/client/v4/accounts/'+process.env.CLOUDFLARE_ACCOUNT_ID+'/d1/database/'+process.env.PESATRACK_D1_DATABASE_ID+'/query';
async function d1(sql:string, params:unknown[]=[]){
 const token=process.env.CLOUDFLARE_API_TOKEN;
 if(!token||!process.env.CLOUDFLARE_ACCOUNT_ID||!process.env.PESATRACK_D1_DATABASE_ID) throw new Error('Database environment is not configured');
 const response=await fetch(DB,{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({sql,params})});
 if(!response.ok) throw new Error('Database query failed');
 const payload=await response.json() as {success:boolean;result?:Array<{results:unknown[]}>};
 if(!payload.success) throw new Error('Database query failed');
 return payload.result?.[0]?.results??[];
}
async function currentUser(){
 const supabase=await createClient();
 if(!supabase) return null;
 const {data:{user}}=await supabase.auth.getUser();
 return user;
}
export async function GET(){
 const user=await currentUser(); if(!user)return NextResponse.json({error:'Unauthorised'},{status:401});
 try{
  const rows=await d1("SELECT * FROM transactions WHERE user_id=? OR (visibility='household' AND household_id IN (SELECT household_id FROM household_members WHERE user_id=?)) ORDER BY occurred_at DESC LIMIT 250",[user.id,user.id]);
  return NextResponse.json({transactions:rows});
 }catch{return NextResponse.json({error:'Unable to load transactions'},{status:503});}
}
export async function POST(req:Request){
 const user=await currentUser(); if(!user)return NextResponse.json({error:'Unauthorised'},{status:401});
 let body:Record<string,unknown>; try{body=await req.json() as Record<string,unknown>}catch{return NextResponse.json({error:'Invalid JSON'},{status:400})}
 const amount=Number(body.amount), merchant=typeof body.merchant==='string'?body.merchant.trim():'';
 if(!Number.isFinite(amount)||amount<=0||!merchant||!['in','out'].includes(String(body.direction)))return NextResponse.json({error:'Invalid transaction'},{status:400});
 const id=crypto.randomUUID(), now=new Date().toISOString(), visibility=body.visibility==='household'?'household':'private';
 const category=typeof body.category==='string'?body.category:'Other';
 const source=['mpesa','bank','cash','manual','import'].includes(String(body.source))?String(body.source):'manual';
 const occurred=typeof body.occurred_at==='string'?body.occurred_at:now;
 const householdId=typeof body.household_id==='string'?body.household_id:null;
 try{
  await d1("INSERT INTO transactions(id,user_id,household_id,direction,source,amount,currency,merchant,description,category,occurred_at,visibility,created_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)",[id,user.id,householdId,String(body.direction),source,amount,'KES',merchant,typeof body.description==='string'?body.description:null,category,occurred,visibility,now]);
  return NextResponse.json({transaction:{id,user_id:user.id,household_id:householdId,direction:body.direction,source,amount,currency:'KES',merchant,category,occurred_at:occurred,visibility,created_at:now}},{status:201});
 }catch{return NextResponse.json({error:'Unable to save transaction'},{status:400});}
}
