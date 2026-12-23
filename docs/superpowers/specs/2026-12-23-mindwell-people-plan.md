# MindWell: the full plan

Status: all five stages are built on the `your-people` branch. Not published. Still needed from people: a Firebase project with Firestore, a clinician's review, the two-week trial with real pairs, and tests on real phones.

## 1. In one paragraph

Mental illness makes asking for help nearly impossible, and the people who care don't know what to do. On a good day you choose your people and give each one a job. MindWell teaches them how to help with your illness. On a bad day you press one button, and each of them gets one clear instruction. Afterwards it keeps them in touch with you for months, and looks after them too.

## 2. What the research says, and what we do about it

| Finding | How strong | What it changes |
|---|---|---|
| Suicidal teenagers in hospital chose about three caring adults each. The adults had one teaching session and weekly calls for three months. 11 to 14 years later: 2 deaths in that group, 13 in the other [1]. | Encouraging, needs repeating. It was a later look back at a trial of 448. The original results at one year were small, with no effect on suicide attempts [2]. | The closest thing to MindWell that has been tested. **Helpers are taught first, and supported afterwards.** |
| People who need help underestimate how willing others are and overestimate the bother [3]. | Good: several studies, 2,118 people | After every bad day, helpers can tap **"Glad you asked"**. You keep them, and see them before your next press. |
| Letters a few times a year to people who refused care: fewer suicides for two years, fading as contact stopped [4]. Text messages to soldiers: mixed results, but fewer attempts [5]. | Moderate | **Contact goes on for a year**, not a week. |
| Criticism, hostility and over-involvement at home predict relapse in schizophrenia, and even more so in mood and eating disorders [6]. | Strong link, across many studies | **Every helper page says what not to say**, not only what to do. |
| In OCD, families who join in with rituals go with worse symptoms, and symptoms improve as they stop [7]. | Consistent link | **Some help makes things worse.** Jobs differ by illness. |
| People with depression value friends' support, but fear stigma and clumsy help, and worry about the effect on their friends [8]. | One study, matches others | You choose what each person knows. The illness is never named without your say. |
| People with depression who feel poorly supported recover less well [9]. | Substantial evidence | The screen shows support arriving, person by person. |
| Teaching and support groups help carers cope [10]. | Low-quality evidence, large effects | **Helpers get asked how they are**, with limits and their own support page. |

**What this does not prove.** No one has tested MindWell. Most of these programmes were run by professionals. The site will say so and will not claim results.

### Has someone built this already?
Partly. **notOK**, made by a teenager with depression, texts up to five friends when you press a button. Its website and store pages did not load when checked on 23 December 2026, so it may no longer be running. It sent an alert and left friends to work out what to do. MindWell's difference is everything around the button: jobs agreed in advance, teaching for each illness, passing the job on, a year of contact, and care for the helpers.

## 3. How it works

### On a good day (about 5 minutes)
1. Choose what you live with. This stays on your phone and only changes the suggestions.
2. Add one to five people. One is enough.
3. Give each a job, from the list or your own words.
4. Send the invitation from your own WhatsApp or messages. It tells them exactly what they are agreeing to, and that they can say no.
5. **They do the two-minute lesson** before they count as one of your people: what it's like, how to do their job, what not to say, and what to do if you might be in danger.
6. Run a practice, clearly marked as one.

### On a bad day (one press)
1. Press. If you have any, a past "Glad you asked" is on screen first.
2. Choose: **Heavy** (I could use some company), **Bad** (I can't do today alone), **Come now** (I'm not safe by myself).
3. Your people light up as they answer. Nothing to type or explain.
4. Later: **It got worse**, or **That's enough, thank you**.

### For your people
1. One screen: the job, what to say, what not to say.
2. **I've got it** or **I can't today**. No reason asked. The job moves to the next person, and you are not told who said no.
3. Next day: "Glad you asked", in one tap.
4. Then a nudge to say hello on days 1, 3 and 7, weekly for two months, and monthly for a year, with a new suggested line each time.
5. Every second week during that time: "And how are you?", with their own limits, a way to step back, and support for carers.

### Getting real treatment
Friends don't replace treatment, so treatment is one of the jobs: find a doctor, make the call with you, sit in the waiting room, look after the kids during the appointment.

## 4. What helps, illness by illness

| You live with | Good jobs | Say | Don't |
|---|---|---|---|
| **Depression** | Come for a short walk. Do one chore side by side. Bring food | "No need to talk. I'm outside." | Cheer them up, criticise, list reasons to be happy |
| **Panic** | Stay on the line until it passes, usually 5 to 20 minutes [11] | "I'm here. I'm staying." | Rush them, or coach breathing techniques |
| **OCD** | Keep them company while the urge passes | "This is hard. I'm with you." | Reassure, check for them or join in the ritual [7] |
| **PTSD** | Be quiet company. Go along to an appointment | "I'll listen if you want, and it's fine if not." [12] | Push for the story. Touch without asking |
| **Bipolar, going high** | Help keep tonight quiet and the routine steady. Drive to the appointment | "Let's sleep on it and decide tomorrow." | Argue about whether they are ill |
| **Psychosis** | Be calm company. Call the care team with them | "That sounds frightening. I'm with you." It feels completely real to them [13] | Argue with the belief, pretend to share it, crowd them |
| **Eating disorder** | Eat together, with a film or a game on. Shop with them [14] | Anything that isn't about food | Mention weight, food, diets or looks, including your own [14] |
| **Addiction** | Stay until the craving passes. Go to the meeting with them | "Let's get through the next hour." | Lecture, or bring any |

This is the outline. The lessons themselves, each with its sources, are in `src/lib/lessons.ts`. **A qualified clinician must review this whole table before it goes public.**

**Come now** follows the five steps from the US National Institute of Mental Health: ask directly about suicide, be there, help keep them safe, help them connect, follow up. Asking does not increase suicidal thoughts [15].

## 5. When things go wrong

| What happens | What MindWell does |
|---|---|
| Nobody answers | Asks the next person after 10 minutes, or 3 for Come now, then shows helplines. Shows only "No answer yet", because showing who opened it would give away who said no. Never pretends help is coming |
| Come now | Emergency number and helplines appear first, while your people are being asked |
| You have nobody yet | Helps you start with one, with words for asking. Points to helplines and real support groups. No pretend friend |
| Someone in the group is unsafe | Remove them silently. "Leave this page" button on every screen |
| Your people get tired | Jobs rotate, everyone has a limit and quiet hours |
| Pressing often | Never blocked or scolded. After several in a month it suggests adding a person and a treatment job |
| Under 18 | Asks for at least one trusted adult |

MindWell is not an emergency service, and says so wherever it matters.

## 6. The look

**Dark until someone answers.** A deep aubergine screen and one enormous button. Press it, and the screen divides into one block per person. Each floods with its own colour when they say yes, and their name fills it. It ends as a wall of colour made of the people who are coming. That is the one big moment. Everything else is quiet.

| Name | Hex | Use |
|---|---|---|
| Aubergine | #2B0F2E | Ground, and text on colour |
| Marigold | #FFB11F | The button, and a person |
| Coral, Mint, Sky, Lilac | #FF8573, #86E5B4, #86CBFF, #D3B0FF | One per person, everywhere they appear |

Type: Darker Grotesque, very large and heavy, for names and the button. Figtree for reading. No clouds, sad figures, brain icons, soft gradients or card grids. Contrast of 4.5:1, large touch targets, keyboard and screen readers, and stillness with reduced motion, in every stage.

## 7. Pages

| Page | What it is |
|---|---|
| `/` | The idea, with the button working as a demo |
| `/setup` | Your people and their jobs |
| `/now` | The button, saved to your home screen |
| `/h/[code]` | A helper's page: invitation, lesson, job, hello, how are you |
| `/learn/[illness]` | How to help, open to anyone |
| `/help` | Helplines, works offline |

Removed: sky, calendar, games, articles, AI chat. Kept: helplines, download, erase.
No AI anywhere in version one. Every word people see on a bad day is written and checked in advance.

## 8. Underneath

- Next.js on Firebase, as now, plus Firestore for the shared part, reached only through the site's own server.
- No accounts. Each person has a private link with a long random code, stored scrambled, which can be cancelled.
- Your illness stays on your phone. A helper's lesson link does reveal it, so you see that and agree first, person by person, or send a general lesson instead.
- Presses are deleted after 30 days, hellos after a year. Erase removes everything at once.
- Limits on invitations, so it can't be used to harass people.

**Getting the message through is the biggest risk.**

| Way | Cost | Catch |
|---|---|---|
| Share from your own WhatsApp or messages | Free | One extra tap. Friends already read these |
| Notification from the website | Free | On iPhone, only if they add MindWell to the home screen [16] |
| Automatic text | Paid per message | The most dependable |

Launch with the first two. Add automatic texts as soon as there is a budget, because that is what makes it truly one press.

## 9. Build order

| Stage | What you get | You decide |
|---|---|---|
| **1. The heart** | Setup, the button, a helper's page and "Glad you asked", working between two real phones | Would you give this to a friend? |
| **2. Dependable** | Passing jobs on, practice, limits, removal, Come now | |
| **3. The teaching** | Two-minute lessons and jobs for all eight, fully sourced | A clinician reviews |
| **4. Staying** | A year of hellos, "How are you?", carers' page | |
| **5. Open the doors** | Front page, offline help, accessibility, slow phones | Publish |

**Tested automatically:** who is asked next and when, two people answering at once, cancelled links, limits, deletion, and that nobody can see who said no.
**Tested by people before publishing:** five pairs use it for two weeks. We ask one question: did somebody show up?

**Needed from you:** nothing for stage 1 on this computer. To go online, a Firebase project with Firestore. Before publishing, a clinician.

## Sources

1. King 2019, JAMA Psychiatry. https://pubmed.ncbi.nlm.nih.gov/30725077/
2. King 2009. https://pubmed.ncbi.nlm.nih.gov/19803568/
3. Zhao & Epley 2022, Psychological Science. https://pubmed.ncbi.nlm.nih.gov/36067802/
4. Motto & Bostrom 2001. https://pubmed.ncbi.nlm.nih.gov/11376235/
5. Comtois 2019, JAMA Psychiatry. https://pubmed.ncbi.nlm.nih.gov/30758491/
6. Butzlaff & Hooley 1998. https://pubmed.ncbi.nlm.nih.gov/9633674/
7. Lebowitz 2012. https://pubmed.ncbi.nlm.nih.gov/22288678/
8. Griffiths 2011. https://pubmed.ncbi.nlm.nih.gov/22171567/
9. Wang 2018. https://pubmed.ncbi.nlm.nih.gov/29843662/
10. Interventions for carers 2015, 21 trials. https://pubmed.ncbi.nlm.nih.gov/25833867/
11. NHS, panic disorder. https://www.nhs.uk/mental-health/conditions/panic-disorder/
12. US National Center for PTSD. https://www.ptsd.va.gov/family/how_family_member.asp
13. NIMH, schizophrenia. https://www.nimh.nih.gov/health/publications/schizophrenia
14. Beat. https://www.beateatingdisorders.org.uk/get-information-and-support/support-someone-else/tips-for-supporting-somebody-with-an-eating-disorder/
15. NIMH, five action steps. https://www.nimh.nih.gov/health/publications/5-action-steps-to-help-someone-having-thoughts-of-suicide
16. WebKit, web push on iPhone. https://webkit.org/blog/13878/web-push-for-web-apps-on-ios-and-ipados/
