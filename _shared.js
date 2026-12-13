import {createClient} from '@supabase/supabase-js';
export const cors={"Content-Type":"application/json","Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"Content-Type, Authorization","Access-Control-Allow-Methods":"POST, OPTIONS"};
export function reply(data,status=200){return new Response(JSON.stringify(data),{status,headers:cors});}
export function body(req){return req.json();}
export function clients(){const url=process.env.SUPABASE_URL,key=process.env.SUPABASE_SERVICE_ROLE_KEY,anon=process.env.SUPABASE_ANON_KEY;if(!url||!key)throw Error('Server database configuration is missing');return {admin:createClient(url,key),anon:createClient(url,anon||key)};}
export async function requireUser(req,allowed=['student','teacher','admin']){const token=req.headers.get('authorization')?.replace(/^Bearer /,'');if(!token)throw Error('Sign in is required');const {admin}=clients();const {data:{user},error}=await admin.auth.getUser(token);if(error||!user)throw Error('Your session has expired');const {data:profile}=await admin.from('profiles').select('*').eq('id',user.id).single();if(!profile||!allowed.includes(profile.role))throw Error('You are not permitted to perform this action');return {admin,user,profile,token};}
export function fail(e){return reply({error:e.message||'Request failed'},400);}
