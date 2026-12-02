import {NextResponse} from 'next/server';
import {createClient} from '@/lib/supabase/server';
export async function GET(req:Request){const url=new URL(req.url),code=url.searchParams.get('code');if(code){const supabase=await createClient();if(supabase)await supabase.auth.exchangeCodeForSession(code);}return NextResponse.redirect(new URL('/',req.url));}
