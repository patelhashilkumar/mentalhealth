# MindWell: the plan

Status: rejected 2026-12-23. Replaced by 2026-12-23-mindwell-people-plan.md.

## 1. The idea

**Mental illness talks. MindWell helps you answer it.**

Depression says "nothing will help". Anxiety says "something terrible is coming". OCD says "check again". Panic says "you are dying". Addiction says "this craving will never stop".

These are claims, and many can be tested. MindWell takes the sentence the illness is telling you, writes it down, and gives you the right tool to answer it. Then it keeps the score. Over weeks you build your own evidence of how often the illness was wrong.

The front page asks one question: **"What is it telling you?"** It does not ask how you feel out of ten.

**Why this is more than a slogan.** In a study of 29 people being treated for generalised anxiety, 91.4% of their recorded worries did not come true, and people who saw more of their worries fail improved more [1]. Exposure therapy is thought to work largely through the same mismatch between what you expected and what happened [2]. The study is small, so the site will show it as a reason to try, never as a promise.

**Who it is for.** First: someone living with a mental illness, on a bad day, on a phone. Second: people who love them.

**What would make it a failure.** Looking like a meditation app. Treating illness as a bad mood. Pretending to be a doctor. Being too much work for someone who is unwell.

## 2. Ten illnesses, ten different answers

"Test the claim" is wrong for some illnesses and could do harm. Each one gets its own approach.

| Illness | What it says | What you do on MindWell |
|---|---|---|
| **Depression** | "It won't be worth it." | **Forecast.** Pick one tiny thing. Record how good depression says it will be. Do it. Record how it was. The gap is drawn, and grows into a record. |
| **Anxiety** | "It will go wrong." | **The Bet.** Write the worry as a prediction with a date. MindWell asks you on that date. Your anxiety gets an accuracy score. |
| **Panic** | "You are dying." | **Hold On.** One tap, whole screen, almost no words. You press and hold while it stays with you through the peak. |
| **OCD** | "Check again, or else." | **The Gap.** You delay the compulsion and the site times the gap. It never says "it will be fine", because reassurance feeds OCD. |
| **PTSD** | "It is happening now." | **Then / Now.** The screen splits. You fill the Now side with what is around you until it takes over the page. It never asks about the trauma. |
| **Addiction** | "This will never stop." | **The Wave.** You trace the craving with a finger as it climbs and falls. Every wave is kept, so next time you can see that the others ended. |
| **Bipolar** | "I have never felt better." or "It was always like this." | **Letters.** When well, you write to yourself high and yourself low, and list your own early signs. MindWell hands you the right letter when those signs show. |
| **Psychosis** | Voices, or beliefs that frighten you | **Steady.** Never argues with the belief. A personal page of what helps, who to call and early signs, made on a good day. |
| **Eating disorders** | "You don't deserve to eat." | **Two Voices.** You sort sentences into "me" and "the illness". No numbers, weights, calories or food photos anywhere, including what you type into shared cards. |
| **ADHD** | "You are lazy." | **Just the first bit.** Breaks a task into one move at a time and stays on screen as company while you do it. |

Panic, OCD and PTSD tools carry a line saying they support treatment and do not replace it.

## 3. Things for everybody

- **The Record.** All your answers in one place: "Your anxiety made 31 predictions. 3 came true." This is the reason to come back.
- **Say it for me.** For when you cannot find the words. Tap through a few choices and get a message to a parent, partner, teacher or boss. You copy and send it yourself.
- **Ten minutes with the doctor.** Turns what you have recorded into one clear page: what is happening, since when, how it affects you, what you want to ask.
- **From the inside.** Short interactive pieces for people who do not have the illness. A page that makes you re-check a door. A page that gets heavier the more you try. Always skippable, with a warning first. Hallucination simulations have mixed results for stigma [3], so there is none for psychosis; it uses first-person accounts instead.
- **For someone you love.** What to say, what not to say, what to do tonight, for each illness.
- **Safety plan.** Your warning signs, what helps, who to call, how to make the room safer. Based on the Stanley-Brown plan, which with follow-up calls was linked to 45% fewer suicidal behaviours over six months [4]. MindWell has no follow-up calls, so it will not claim that figure for itself.
- **Help now.** On every screen, one tap, works offline.

## 4. How it looks

**The type is the illness.** Its words fill the screen in heavy black letters, and they behave like the condition:

- anxiety multiplies
- depression sinks and slows
- OCD repeats
- panic closes in from the edges
- mania speeds up and overlaps

You answer in your own colour. Each answer physically pushes the illness's words back and makes them smaller. No illustrations of sad people, no pastel blobs, no emoji faces, no clouds.

**Colour.** Taken from the places mental illness is usually treated, then reclaimed.

| Name | Hex | Use |
|---|---|---|
| Ward green | #C9DFD2 | The ground of every page |
| Ink | #14162B | The illness's words |
| Signal | #FF4A1C | You: every answer you give |
| Sheet | #FFFFFF | Where you write and read |
| Night | #14162B ground, #C9DFD2 text | Automatic after dark, and for panic |

Signal is used for large shapes and words only. Small text stays in ink, so everything reads at 4.5:1 or better.

**Type.** One loud family that can stretch, squeeze and gain weight for the illness. One quiet, highly readable family for you.

**Front page**

```
MindWell                                   Help now

NOTHING WILL
EVER HELP YOU
SO WHY BOTHER              <- heavy, fills the screen, sinking

   that's depression talking.              <- signal colour

[ What is it telling you?                         ]
  "I'm dying"  "Check again"  "Everyone hates me"
```

You type or tap a sentence. The giant words change to yours, start to behave like that illness, and one button offers the tool that answers it.

**Motion.** Only the illness's words move. Your side is always still. With reduced motion on, nothing moves and size alone carries the meaning.

**On a bad day.** Every tool opens in one tap, shows one thing at a time, saves by itself and can be left half done without guilt. No streaks to lose.

## 5. Safety rules

1. Never diagnoses. The front page says "this sounds like something anxiety says", never "you have anxiety".
2. Never tells anyone to start, stop or change medication.
3. Words suggesting suicide, self-harm or abuse bring up real helplines at once, without relying on AI.
4. For OCD: no reassurance. For psychosis: no arguing with or agreeing with beliefs. For eating disorders: no numbers.
5. Everything is saved in the person's own browser. Nothing is shared unless they copy or download it.
6. Each fact on the site links to its source and says how strong it is.
7. Before real patients use it, a qualified clinician should review all ten tools. I can't replace that.

## 6. Pages

| Page | What it is |
|---|---|
| `/` | "What is it telling you?" |
| `/depression`, `/anxiety`, `/ocd` and so on | One page per illness: how it feels, what it says, the tool, what treatment works, when to get help |
| `/record` | Your score against the illness |
| `/say-it` | Message maker |
| `/doctor` | One-page summary for an appointment |
| `/inside` | From the inside |
| `/someone-you-love` | For family and friends |
| `/safety-plan` | Your plan, printable |

**Goes away:** the sky, the mood slider, the year calendar, the games, the article feed and the general AI chat.
**Stays:** helplines, danger-word detection, private saving, data download and erase, the security update.
**AI:** optional. It helps match a typed sentence to an illness's pattern and drafts "Say it for me". Everything works without it.

## 7. Build order

| Stage | What you get | You decide |
|---|---|---|
| 1. The look | The real front page, moving, plus The Bet from start to finish | Is this the standard you want? If not, we change direction before anything else is built |
| 2. First four | Depression, panic, OCD and addiction, The Record, safety plan | Do the tools feel different from each other? |
| 3. The other five | PTSD, bipolar, psychosis, eating disorders, ADHD | |
| 4. Other people | Say it for me, Ten minutes with the doctor, From the inside, Someone you love | |
| 5. Finish | Phones, keyboard, screen readers, reduced motion, slow connections, offline help | Ready to publish |

Each stage has automated tests for its rules (scores, dates, danger words, the "no numbers" and "no reassurance" rules) and is checked in a browser at phone and desktop size.

## 8. Other directions considered

- **A calm toolkit of exercises.** Safe, but it is what every other site does. Half of mental health apps lose about 97% of their users within 30 days, and breathing apps do worst [5].
- **A game world where you fight your illness.** Memorable, but winning and losing is a cruel frame for a chronic illness.
- **A peer community.** Peer support keeps people best [5], but it needs round-the-clock moderation to be safe. Not something to launch without staff.

## Sources

1. LaFreniere & Newman, 2020, Behavior Therapy. https://pubmed.ncbi.nlm.nih.gov/32402257/
2. Craske et al., 2014, Behaviour Research and Therapy. https://pmc.ncbi.nlm.nih.gov/articles/PMC4114726/
3. Morgan et al., 2018, Journal of Psychiatric Research, 62 trials. https://doi.org/10.1016/j.jpsychires.2018.05.017
4. Stanley et al., 2018, JAMA Psychiatry, 1,640 patients, not randomised. https://pubmed.ncbi.nlm.nih.gov/29998307/
5. Baumel et al., 2019, JMIR. Median 30-day retention 3.3%. https://pmc.ncbi.nlm.nih.gov/articles/PMC6785720/

Also behind the tools: behavioural activation for depression (Cochrane 2020, moderate certainty, short term, https://pubmed.ncbi.nlm.nih.gov/32628293/) and urge surfing (a trial of 123 student smokers: urges did not drop, but they smoked less, https://pubmed.ncbi.nlm.nih.gov/20025372/). The evidence for self-help early-warning plans in bipolar is still being reviewed by Cochrane. The other tools will be sourced before they are built.
