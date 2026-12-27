# Setting up the private team area

Until these steps are done, the **Team** page runs on made-up sample data that stays in each
visitor's browser. Nothing real is stored and nothing is sent anywhere.

The steps below are the coach's to do, in your own accounts. They take about 20 minutes.

## 1. Create the Supabase project

1. Sign up at supabase.com (the Free plan is enough for one team).
2. Create a project. Pick a region near you (West US) and save the database password somewhere safe.
   The website never needs that password.

Free projects pause after a week with no activity. Data is kept; open the project in the
Supabase dashboard to wake it. During the season, families using the site keep it awake.

## 2. Create the tables and rules

1. In the project, open **SQL Editor**, paste all of [`schema.sql`](schema.sql) and press **Run**.
2. Add yourself as the coach. In a new query, run this with your own email address:

   ```sql
   insert into members (email, role) values (lower('YOUR-EMAIL@example.com'), 'coach');
   ```

Everyone else is added from the website: **Team > Families** (coach only).

## 3. Let the sign-in link come back to the site

**Authentication > URL Configuration**

- **Site URL:** `https://mmominee.github.io/components-skill/`
- **Redirect URLs:** add `https://mmominee.github.io/components-skill/**` and, for running it on your
  own computer, `http://localhost:5173/**`

## 4. Let Supabase email families

Supabase's built-in email only sends to people on your Supabase account's team, and only 2 emails
an hour. To send sign-in links to families you need your own email sender (SMTP):

**Authentication > Emails > SMTP Settings**, turn on **Custom SMTP**, then enter the host, port,
user name, password and From address of an email service. Any SMTP service works. Two common choices:

- **A Gmail address you use for the team:** host `smtp.gmail.com`, port `465`, your Gmail address
  as the user name, and a Google *app password* (made in your Google Account under Security, which
  needs 2-Step Verification on). Use a team-only Gmail if you can.
- **An email service** such as Brevo, Postmark or Amazon SES, using the SMTP details it gives you.

With custom SMTP on, the limit goes up to 30 emails an hour, which is plenty for one team.

Optional: under **Authentication > Emails > Templates > Magic Link**, change the subject to
something families will recognize, such as "Your Team 625 sign-in link".

## 5. Connect the website

1. In Supabase, open **Project Settings > API** and copy the **Project URL** and the **anon public**
   key. The anon key is meant to be public: the rules from step 2 decide what it can read.
   **Never** put the `service_role` key in the website or the repository.
2. In GitHub, open the repository's **Settings > Secrets and variables > Actions > Variables** and
   add two repository variables:
   - `VITE_SUPABASE_URL` = the Project URL
   - `VITE_SUPABASE_ANON_KEY` = the anon public key
3. Run the **Publish playground to gh-pages** workflow again (Actions tab > the workflow > Run
   workflow), or push any change to `main`.

To run the live version on your own computer, copy `.env.example` to `.env.local` in the `app`
folder and fill in the same two values. `.env.local` is ignored by git.

## 6. Add the team

Sign in on the site's **Team** page with the email from step 2. Then:

1. **Roster:** add each player by first name and jersey number. Use first names only.
2. **Families:** add each parent's email and tick their player. They can sign in right away.
3. **Schedule:** add practices and games. Families RSVP from the schedule.

## What families see

The schedule with RSVPs, teammates' first names and numbers, announcements and snack sign-ups.
They see attendance only for their own player. They never see anyone's email address.

There are no push notifications. When you post an announcement, the **Email families** button
opens your own email app with every family in Bcc, so you can send it as a normal email too.
