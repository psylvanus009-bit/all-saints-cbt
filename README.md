# All Saints College CBT — Green & White Edition

A React/Vite examination portal for JSS 1–3 and SSS 1–3, hosted on Netlify with Supabase authentication, PostgreSQL and serverless functions.

## Included in this version
- Username/password sign-in (accounts are provisioned by the school; no public self-registration).
- Student, teacher and administrator roles.
- Class-based exam availability for JSS 1–3 and SSS 1–3.
- Staff exam creation with multiple-choice question JSON, publication toggle and optional opening/closing times.
- Administrator account creation for students, teachers and administrators.
- Server-created exam attempts and server-authoritative deadlines.
- Answer keys are not returned to the student browser.
- Server-side grading through a database function; immediate score and percentage.
- One attempt per student per exam enforced by a database unique constraint.
- Student result history and staff result visibility.

## Important deployment requirements
This is a strong deployment starter, but it has not undergone an independent penetration test, load test, school policy review or formal exam-security audit. Do not use it for a high-stakes examination until the school has tested it thoroughly. The browser timer is display-only; the server deadline is authoritative. Network interruption, device power loss and support/re-entry policies should be tested before real exams.

## 1. Create Supabase project
1. Create a new project at https://supabase.com. A fresh project is recommended; this schema is not an automatic migration for the earlier starter database.
2. Open SQL Editor and run the complete `supabase/schema.sql` script.
3. In Authentication settings, turn off public sign-ups if the school wants only administrator-provisioned accounts. This application creates accounts through a protected server function.
4. Copy the Project URL, anon/public key and service-role key from Project Settings > API.

## 2. Create the first administrator
The first administrator must be provisioned once by a trusted project owner. In Supabase SQL Editor, create the auth user using the Supabase Dashboard's Authentication > Users > Add user interface, using an email address in the format `chosenusername@login.allsaints.invalid` and a strong temporary password. Confirm the user. Then run the following SQL, replacing the values:

```sql
insert into public.profiles(id, username, full_name, role)
select id, 'adminusername', 'School Administrator', 'admin'
from auth.users
where email = 'adminusername@login.allsaints.invalid';
```

After signing in, the administrator can create staff and student accounts from User Accounts. Do not share the service-role key or give it to staff/students.

## 3. Configure local development
1. Install Node.js 20 or later.
2. Copy `.env.example` to `.env`.
3. Fill in all five values. The `SUPABASE_SERVICE_ROLE_KEY` must never be prefixed with `VITE_`, placed in frontend code, or committed to Git.
4. Run:

```bash
npm install
npm run dev
```

## 4. Deploy to Netlify
1. Push the project folder to a private GitHub repository.
2. In Netlify, choose Add new site > Import an existing project and connect the repository.
3. Build command: `npm run build`
4. Publish directory: `dist`
5. Add these environment variables in Netlify Site configuration > Environment variables:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `SUPABASE_URL`
   - `SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
6. Deploy. Redeploy after changing environment variables.

## 5. Create an examination
Sign in as administrator or teacher, open Exam Management and enter the title, subject, class, duration, optional opening/closing times and questions. The JSON question format is:

```json
[
  {
    "question": "What is 2 + 2?",
    "options": ["2", "3", "4", "5"],
    "answer": 2
  }
]
```

Answer indexes start at zero: A=0, B=1, C=2, D=3. The function validates the questions and writes the answer key to the database. Students receive only question text and options.

## 6. Account and exam security notes
- Student usernames are normalized to lowercase and mapped server-side to internal synthetic email addresses for Supabase password authentication. The synthetic addresses are not displayed to students.
- Admin and teacher privileges are checked on the server from the database profile, not accepted from the browser.
- The service-role key is used only inside Netlify Functions.
- Students cannot directly insert/update exams, questions, profiles or attempts through the browser because RLS policies do not grant those writes.
- The grading RPC verifies the authenticated student owns the attempt, checks the server deadline, locks the attempt row, prevents repeat submission and calculates the score on the database server.
- A unique constraint prevents a second attempt for the same student and exam.
- The sample interface displays results immediately. Confirm the school's grading and result-release policy before live use.

## 7. Before real examinations
Test with dummy accounts for every role and every class. Test wrong passwords, duplicate usernames, wrong-class access, unpublished exams, exams before/after their window, late submission, double submission, browser refresh, weak connectivity, mobile layout, concurrent students, backup/restore and administrator account recovery. Add institutional privacy notice, data retention schedule, audit logging, monitoring, rate limiting and incident response procedures. Arrange an independent security review before high-stakes use.
