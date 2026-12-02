import {sameOriginRequest} from '@/lib/security';
import {NextResponse} from 'next/server';
import {createClient} from '@/lib/supabase/server';
import {parseKenyanTransactionSms} from '@/lib/sms-parser';
export async function POST(req:Request){
 if(!sameOriginRequest(req))return NextResponse.redirect(new URL('/?error=origin',req.url),303);
 const supabase=await createClient();if(!supabase)return NextResponse.redirect(new URL('/login?reason=setup',req.url),303);
 const {data:{user},error}=await supabase.auth.getUser();if(error||!user)return NextResponse.redirect(new URL('/login',req.url),303);
 const form=await req.formData();const raw=String(form.get('text')||form.get('title')||'').trim();
 if(!raw||raw.length>5000)return NextResponse.redirect(new URL('/?share=invalid',req.url),303);
 const parsed=parseKenyanTransactionSms(raw);if(!parsed)return NextResponse.redirect(new URL('/?share=unsupported',req.url),303);
 await supabase.from('sms_import_drafts').delete().lt('expires_at',new Date().toISOString());
 const {data, error:insertError}=await supabase.from('sms_import_drafts').insert({user_id:user.id,amount:parsed.amount,merchant:parsed.merchant,direction:parsed.direction,source:parsed.source,description:parsed.source==='mpesa'?'Imported from M-Pesa SMS':'Imported from bank SMS',category:'Other',occurred_at:parsed.occurred_at,dedupe_hash:parsed.dedupe_hash,expires_at:new Date(Date.now()+15*60*1000).toISOString()}).select('id').single();
 if(insertError||!data)return NextResponse.redirect(new URL('/?share=failed',req.url),303);
 return NextResponse.redirect(new URL('/import/review/'+data.id,req.url),303);
}
