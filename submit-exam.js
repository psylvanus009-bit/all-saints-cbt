import {createClient} from "@supabase/supabase-js";
const headers={"Content-Type":"application/json","Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"Content-Type, Authorization","Access-Control-Allow-Methods":"POST, OPTIONS"};
export default async (req)=>{
 if(req.method==="OPTIONS")return new Response("",{status:204,headers});
 if(req.method!=="POST")return new Response(JSON.stringify({error:"Method not allowed"}),{status:405,headers});
 try{
  const token=req.headers.get("authorization")?.replace("Bearer ","");
  if(!token)throw new Error("Please sign in.");
  const admin=createClient(process.env.SUPABASE_URL,process.env.SUPABASE_SERVICE_ROLE_KEY);
  const {data:{user},error:authError}=await admin.auth.getUser(token);
  if(authError||!user)throw new Error("Your session is invalid. Please sign in again.");
  const {examId,answers}=await req.json();
  if(!examId||!answers||typeof answers!=="object")throw new Error("Invalid submission.");
  const {data:exam,error:examError}=await admin.from("exams").select("id,total_questions,is_published").eq("id",examId).single();
  if(examError||!exam?.is_published)throw new Error("This examination is not available.");
  const {data:prior}=await admin.from("attempts").select("id").eq("exam_id",examId).eq("student_id",user.id).maybeSingle();
  if(prior)throw new Error("You have already submitted this examination.");
  const {data:qs,error:qError}=await admin.from("exam_questions").select("id,correct_option").eq("exam_id",examId);
  if(qError||!qs?.length)throw new Error("Could not load the examination marking key.");
  let score=0;
  for(const q of qs){if(Number(answers[q.id])===q.correct_option)score++;}
  const {data:attempt,error:insertError}=await admin.from("attempts").insert({exam_id:examId,student_id:user.id,score,total:qs.length,answers}).select("id").single();
  if(insertError)throw insertError;
  return new Response(JSON.stringify({attemptId:attempt.id,score,total:qs.length,percentage:Math.round(score/qs.length*100)}),{status:200,headers});
 }catch(e){return new Response(JSON.stringify({error:e.message||"Submission failed"}),{status:400,headers});}
};