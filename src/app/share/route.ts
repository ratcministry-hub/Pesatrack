import {NextResponse} from 'next/server';
import {createClient} from '@/lib/supabase/server';
export async function POST(req:Request){
 const supabase=await createClient();if(!supabase)return NextResponse.redirect(new URL('/login?reason=setup',req.url),303);
 const {data:{user},error}=await supabase.auth.getUser();if(error||!user)return NextResponse.redirect(new URL('/login',req.url),303);
 await supabase.from('sms_import_drafts').delete().lt('expires_at',new Date().toISOString());
 const form=await req.formData();const raw=String(form.get('text')||form.get('title')||'').trim();
 if(!raw||raw.length>5000)return NextResponse.redirect(new URL('/?share=invalid',req.url),303);
 const {data, error:insertError}=await supabase.from('sms_import_drafts').insert({user_id:user.id,raw_text:raw,expires_at:new Date(Date.now()+15*60*1000).toISOString()}).select('id').single();
 if(insertError||!data)return NextResponse.redirect(new URL('/?share=failed',req.url),303);
 return NextResponse.redirect(new URL('/import/review/'+data.id,req.url),303);
}
