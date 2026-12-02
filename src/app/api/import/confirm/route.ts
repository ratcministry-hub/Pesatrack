import {NextResponse} from 'next/server';
import {createClient} from '@/lib/supabase/server';
import {parseKenyanTransactionSms} from '@/lib/sms-parser';
export async function POST(req:Request){
 const supabase=await createClient();if(!supabase)return NextResponse.redirect(new URL('/login',req.url),303);
 const {data:{user},error:a}=await supabase.auth.getUser();if(a||!user)return NextResponse.redirect(new URL('/login',req.url),303);
 const form=await req.formData(),id=String(form.get('draft_id')||'');
 const {data:draft,error}=await supabase.from('sms_import_drafts').select('id,raw_text,expires_at').eq('id',id).eq('user_id',user.id).single();
 if(error||!draft||new Date(draft.expires_at)<new Date())return NextResponse.redirect(new URL('/?import=expired',req.url),303);
 const parsed=parseKenyanTransactionSms(draft.raw_text);
 if(!parsed)return NextResponse.redirect(new URL('/?import=unparsed',req.url),303);
 const {error:saveError}=await supabase.from('transactions').insert({user_id:user.id,direction:parsed.direction,source:parsed.source,amount:parsed.amount,currency:'KES',merchant:parsed.merchant,description:parsed.description,category:'Other',occurred_at:parsed.occurred_at,visibility:'private',dedupe_hash:parsed.dedupe_hash});
 await supabase.from('sms_import_drafts').delete().eq('id',id).eq('user_id',user.id);
 if(saveError?.code==='23505')return NextResponse.redirect(new URL('/?import=duplicate',req.url),303);
 if(saveError)return NextResponse.redirect(new URL('/?import=failed',req.url),303);
 return NextResponse.redirect(new URL('/?import=saved',req.url),303);
}
