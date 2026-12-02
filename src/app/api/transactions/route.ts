import {sameOriginRequest} from '@/lib/security';
import {NextResponse} from 'next/server';
import {createClient} from '@/lib/supabase/server';
const categories=['Food & groceries','Transport','Housing','Utilities','Shopping','Health','Education','Giving','Entertainment','Income','Other'];
export async function GET(){
 const supabase=await createClient(); if(!supabase)return NextResponse.json({error:'Supabase is not configured'},{status:503});
 const {data:{user},error:authError}=await supabase.auth.getUser(); if(authError||!user)return NextResponse.json({error:'Unauthorised'},{status:401});
 const {data,error}=await supabase.from('transactions').select('id,direction,source,amount,currency,merchant,description,category,occurred_at,visibility,household_id,created_at').order('occurred_at',{ascending:false}).limit(250);
 if(error)return NextResponse.json({error:'Unable to load transactions'},{status:500});
 return NextResponse.json({transactions:data});
}
export async function POST(req:Request){
 if(!sameOriginRequest(req))return NextResponse.json({error:'Cross-origin request blocked'},{status:403});
 const supabase=await createClient(); if(!supabase)return NextResponse.json({error:'Supabase is not configured'},{status:503});
 const {data:{user},error:authError}=await supabase.auth.getUser(); if(authError||!user)return NextResponse.json({error:'Unauthorised'},{status:401});
 let b:Record<string,unknown>;try{b=await req.json()}catch{return NextResponse.json({error:'Invalid JSON'},{status:400})}
 const amount=Number(b.amount),merchant=typeof b.merchant==='string'?b.merchant.trim().slice(0,120):'';
 const direction=b.direction==='in'?'in':b.direction==='out'?'out':null;
 const source=['mpesa','bank','cash','manual','import'].includes(String(b.source))?String(b.source):'manual';
 const category=categories.includes(String(b.category))?String(b.category):'Other';
 if(!direction||!merchant||!Number.isFinite(amount)||amount<=0||amount>100000000)return NextResponse.json({error:'Check the transaction details'},{status:400});
 const row={user_id:user.id,direction,source,amount,currency:'KES',merchant,description:typeof b.description==='string'?b.description.slice(0,500):null,category,occurred_at:typeof b.occurred_at==='string'&&!Number.isNaN(Date.parse(b.occurred_at))?b.occurred_at:new Date().toISOString(),visibility:b.visibility==='household'?'household':'private',household_id:typeof b.household_id==='string'?b.household_id:null,dedupe_hash:typeof b.dedupe_hash==='string'?b.dedupe_hash.slice(0,128):null};
 const {data,error}=await supabase.from('transactions').insert(row).select().single();
 if(error?.code==='23505')return NextResponse.json({duplicate:true},{status:200});
 if(error)return NextResponse.json({error:'Transaction could not be saved'},{status:400});
 return NextResponse.json({transaction:data},{status:201});
}
