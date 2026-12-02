import {sameOriginRequest} from '@/lib/security';
import {NextResponse} from 'next/server';
import {createClient} from '@/lib/supabase/server';
import {parseKenyanTransactionSms} from '@/lib/sms-parser';
export async function POST(req:Request){
 if(!sameOriginRequest(req))return NextResponse.json({error:'Cross-origin request blocked'},{status:403});
 const supabase=await createClient();if(!supabase)return NextResponse.json({error:'Supabase is not configured'},{status:503});
 const {data:{user},error:a}=await supabase.auth.getUser();if(a||!user)return NextResponse.json({error:'Unauthorised'},{status:401});
 let b:Record<string,unknown>;try{b=await req.json()}catch{return NextResponse.json({error:'Invalid JSON'},{status:400})}
 const text=typeof b.text==='string'?b.text.trim():'';if(!text||text.length>5000)return NextResponse.json({error:'Paste one SMS alert, up to 5,000 characters'},{status:400});
 const parsed=parseKenyanTransactionSms(text);if(!parsed)return NextResponse.json({error:'This SMS format is not supported. No message content was saved.'},{status:422});
 await supabase.from('sms_import_drafts').delete().lt('expires_at',new Date().toISOString());
 const {data,error}=await supabase.from('sms_import_drafts').insert({user_id:user.id,amount:parsed.amount,merchant:parsed.merchant,direction:parsed.direction,source:parsed.source,description:parsed.source==='mpesa'?'Imported from M-Pesa SMS':'Imported from bank SMS',category:'Other',occurred_at:parsed.occurred_at,dedupe_hash:parsed.dedupe_hash,expires_at:new Date(Date.now()+15*60*1000).toISOString()}).select('id').single();
 if(error||!data)return NextResponse.json({error:'Could not prepare SMS review'},{status:500});
 return NextResponse.json({id:data.id},{status:201});
}
