import {NextResponse} from 'next/server';
import {createClient} from '@/lib/supabase/server';
export async function GET(){
 const supabase=await createClient();if(!supabase)return NextResponse.json({error:'Supabase is not configured'},{status:503});
 const {data:{user}}=await supabase.auth.getUser();if(!user)return NextResponse.json({error:'Unauthorised'},{status:401});
 const {data,error}=await supabase.from('transactions').select('*').order('occurred_at',{ascending:false}).limit(250);
 if(error)return NextResponse.json({error:'Unable to load transactions'},{status:500});return NextResponse.json({transactions:data});
}
export async function POST(req:Request){
 const supabase=await createClient();if(!supabase)return NextResponse.json({error:'Supabase is not configured'},{status:503});
 const {data:{user}}=await supabase.auth.getUser();if(!user)return NextResponse.json({error:'Unauthorised'},{status:401});
 const body=await req.json();const allowed=['direction','source','amount','currency','merchant','description','category','occurred_at','account_id','household_id','visibility'];
 const payload=Object.fromEntries(Object.entries(body).filter(([k])=>allowed.includes(k)));
 if(typeof payload.amount!=='number'||payload.amount<=0||!['in','out'].includes(String(payload.direction))||typeof payload.merchant!=='string'||!payload.merchant.trim())return NextResponse.json({error:'Invalid transaction'},{status:400});
 const {data,error}=await supabase.from('transactions').insert({...payload,user_id:user.id}).select().single();
 if(error)return NextResponse.json({error:'Unable to save transaction'},{status:400});return NextResponse.json({transaction:data},{status:201});
}
