import {sameOriginRequest} from '@/lib/security';
import {NextResponse} from 'next/server';
import {createClient} from '@/lib/supabase/server';
const periods=['weekly','monthly','annual'];
export async function GET(){
 const supabase=await createClient();if(!supabase)return NextResponse.json({error:'Supabase is not configured'},{status:503});
 const {data:{user},error:a}=await supabase.auth.getUser();if(a||!user)return NextResponse.json({error:'Unauthorised'},{status:401});
 const {data,error}=await supabase.from('budgets').select('id,owner_id,household_id,name,category,amount,currency,period,starts_on,created_at').order('created_at',{ascending:false});
 if(error)return NextResponse.json({error:'Unable to load budgets'},{status:500});
 return NextResponse.json({budgets:data});
}
export async function POST(req:Request){
 if(!sameOriginRequest(req))return NextResponse.json({error:'Cross-origin request blocked'},{status:403});
 const supabase=await createClient();if(!supabase)return NextResponse.json({error:'Supabase is not configured'},{status:503});
 const {data:{user},error:a}=await supabase.auth.getUser();if(a||!user)return NextResponse.json({error:'Unauthorised'},{status:401});
 let b:Record<string,unknown>;try{b=await req.json()}catch{return NextResponse.json({error:'Invalid JSON'},{status:400})}
 const name=typeof b.name==='string'?b.name.trim().slice(0,80):'',amount=Number(b.amount),period=periods.includes(String(b.period))?String(b.period):'monthly',startsOn=typeof b.starts_on==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(b.starts_on)?b.starts_on:new Date().toISOString().slice(0,10);
 if(!name||!Number.isFinite(amount)||amount<=0||amount>100000000)return NextResponse.json({error:'Check the budget details'},{status:400});
 const {data,error}=await supabase.from('budgets').insert({owner_id:user.id,name,amount,currency:'KES',period,starts_on:startsOn,category:typeof b.category==='string'?b.category:null,household_id:typeof b.household_id==='string'?b.household_id:null}).select().single();
 if(error)return NextResponse.json({error:'Budget could not be saved'},{status:400});
 return NextResponse.json({budget:data},{status:201});
}
