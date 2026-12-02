import {cookies} from 'next/headers';
import {createServerClient} from '@supabase/ssr';
export async function createClient(){
 const store=await cookies(),url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
 if(!url||!key)return null;
 return createServerClient(url,key,{cookies:{
  getAll(){return store.getAll()},
  setAll(values:Array<{name:string;value:string;options?:Parameters<typeof store.set>[2]}>){try{values.forEach(({name,value,options})=>store.set(name,value,options))}catch{/* Server Components cannot write cookies; API routes and the browser client refresh sessions. */}}
 }});
}
