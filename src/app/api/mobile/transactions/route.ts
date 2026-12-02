import {NextResponse} from 'next/server';
import {createClient as createSupabaseClient} from '@supabase/supabase-js';
const categories=['Food & groceries','Transport','Housing','Utilities','Shopping','Health','Education','Giving','Entertainment','Income','Other'];
export async function POST(req:Request){
 const token=req.headers.get('authorization')?.replace(/^Bearer\s+/i,'');
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
 if(!url||!key)return NextResponse.json({error:'Authentication service is not configured'},{status:503});
 if(!token||token.length>4096)return NextResponse.json({error:'Unauthorised'},{status:401});
 const supabase=createSupabaseClient(url,key,{auth:{persistSession:false,autoRefreshToken:false},global:{headers:{Authorization:'Bearer '+token}}});
 const {data:{user},error:authError}=await supabase.auth.getUser(token);
 if(authError||!user)return NextResponse.json({error:'Unauthorised'},{status:401});
 let b:Record<string,unknown>;try{b=await req.json()}catch{return NextResponse.json({error:'Invalid JSON'},{status:400})}
 const amount=Number(b.amount),merchant=typeof b.merchant==='string'?b.merchant.trim().slice(0,120):'',direction=b.direction==='in'?'in':b.direction==='out'?'out':null;
 if(!direction||!merchant||!Number.isFinite(amount)||amount<=0||amount>100000000||typeof b.dedupe_hash!=='string'||b.dedupe_hash.length<16||b.dedupe_hash.length>128)return NextResponse.json({error:'Invalid normalized transaction'},{status:400});
 const row={user_id:user.id,direction,source:['mpesa','bank'].includes(String(b.source))?String(b.source):'mpesa',amount,currency:'KES',merchant,description:String(b.source)==='bank'?'Imported from bank SMS':'Imported from M-Pesa SMS',category:categories.includes(String(b.category))?String(b.category):'Other',occurred_at:typeof b.occurred_at==='string'&&!Number.isNaN(Date.parse(b.occurred_at))?b.occurred_at:new Date().toISOString(),visibility:'private',dedupe_hash:b.dedupe_hash};
 const {data,error}=await supabase.from('transactions').insert(row).select('id').single();
 if(error?.code==='23505')return NextResponse.json({duplicate:true});
 if(error)return NextResponse.json({error:'Transaction could not be saved'},{status:400});
 return NextResponse.json({saved:true,id:data.id},{status:201});
}
