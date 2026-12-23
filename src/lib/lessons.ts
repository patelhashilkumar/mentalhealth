export const LESSON_IDS = ['depression', 'panic', 'ocd', 'ptsd', 'bipolar', 'psychosis', 'eating', 'addiction'] as const;
export type LessonId = (typeof LESSON_IDS)[number];

export type Lesson = {
  name: string;
  /** What it can be like, in a sentence or two. */
  like: string;
  help: string[];
  say: string;
  avoid: string[];
  /** When friends are not enough. */
  more: string;
  sources: { name: string; url: string }[];
};

const NIMH5 = { name: 'NIMH, 5 action steps to help someone having thoughts of suicide', url: 'https://www.nimh.nih.gov/health/publications/5-action-steps-to-help-someone-having-thoughts-of-suicide' };

/**
 * Every line here is a plain-language summary of the sources listed with it.
 * Change the words only with the source open. Not yet reviewed by a clinician.
 */
export const LESSONS: Record<LessonId, Lesson> = {
  depression: {
    name: 'Depression',
    like: 'Low mood, no energy and little interest in anything, for weeks. It can make a person feel worthless, and like a burden to you.',
    help: [
      'Being with them counts, even in silence. You don\u2019t need the right words.',
      'If talking is hard, do something side by side, like a walk or a cup of tea.',
      'Keep being kind when nothing comes back. It is probably helping more than it looks.',
    ],
    say: 'You matter to me, and you\u2019re not on your own with this.',
    avoid: ['\u201cSnap out of it\u201d or \u201cCheer up\u201d', 'Trying to cure it or answer all their problems', 'Pushing them to talk when they have no energy'],
    more: 'If they talk about death, or about being a burden, ask straight out about suicide and call a crisis line together.',
    sources: [
      { name: 'Mental Health First Aid International, Depression guidelines', url: 'https://www.mhfa.com.au/wp-content/uploads/2023/12/MHFA_Depression-Guidelines.pdf' },
      { name: 'NIMH, Depression', url: 'https://www.nimh.nih.gov/health/publications/depression' }, NIMH5,
    ],
  },
  panic: {
    name: 'Panic and anxiety',
    like: 'A sudden rush of fear with a racing heart and shaking. It can feel like dying. Most attacks last 5 to 20 minutes, and they aren\u2019t dangerous in themselves.',
    help: [
      'Be calm and patient, and stay until it passes.',
      'You can encourage slow, even breathing. Leave out counting or special techniques.',
      'Don\u2019t guess what is happening or why. Ask what would help.',
    ],
    say: 'I\u2019m here, and I\u2019m staying with you.',
    avoid: ['Rushing them', 'Judging it or playing it down', 'Paper bags and other tricks'],
    more: 'The same symptoms can come from other illnesses. If you aren\u2019t sure it\u2019s panic, or it doesn\u2019t pass, get medical help.',
    sources: [
      { name: 'Panic attack first aid guidelines, expert consensus study, 2022', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9145494/' },
      { name: 'NHS, Panic disorder', url: 'https://www.nhs.uk/mental-health/conditions/panic-disorder/' },
    ],
  },
  ocd: {
    name: 'OCD',
    like: 'Unwanted thoughts that keep coming back and cause real distress, and an intense urge to do or repeat something to feel safe.',
    help: [
      'Comfort the person, not the fear. Notice how hard it is without answering the question it keeps asking.',
      'Keep them company while the urge is there.',
      'Agree on a good day what you will and won\u2019t do, so it never feels like a punishment.',
    ],
    say: 'This looks really hard. I\u2019m staying with you while it\u2019s here.',
    avoid: ['\u201cI promise nothing bad will happen\u201d', 'Checking, cleaning or repeating things for them', 'Suddenly refusing everything, or getting angry about it'],
    more: 'Reassurance helps for a minute and feeds OCD over time. A trained therapist can show you both how to step back gradually.',
    sources: [
      { name: 'NHS Cardiff and Vale, OCD: a guide for family, friends and loved ones', url: 'https://cavuhb.nhs.wales/files/mental-health/friends-and-family-booklet-pdf/' },
      { name: 'NHS inform, OCD self-help guide', url: 'https://www.nhsinform.scot/illnesses-and-conditions/mental-health/mental-health-self-help-guides/obsessive-compulsive-disorder-ocd-self-help-guide/' },
      { name: 'Family accommodation in OCD, review, 2012', url: 'https://pubmed.ncbi.nlm.nih.gov/22288678/' },
    ],
  },
  ptsd: {
    name: 'PTSD',
    like: 'After something terrible, the body can keep reacting as if it is still happening. Flashbacks, being on edge and pulling away are part of it.',
    help: [
      'Say you\u2019re willing to listen, and that it\u2019s fine if now isn\u2019t the time.',
      'In a flashback, help them notice where they are. Ask them to look around and describe the room.',
      'Offer to go along to appointments. Do ordinary things together.',
    ],
    say: 'I\u2019ll listen whenever you want, and it\u2019s fine if that isn\u2019t today.',
    avoid: ['Touching them without asking first', 'Pushing for the story', 'Taking it personally when they need space'],
    more: 'If anger turns violent, go somewhere safe and call for help.',
    sources: [
      { name: 'US National Center for PTSD, Helping a family member', url: 'https://www.ptsd.va.gov/family/how_family_member.asp' },
      { name: 'HelpGuide, Helping someone with PTSD', url: 'https://www.helpguide.org/mental-health/ptsd-trauma/helping-someone-with-ptsd' },
    ],
  },
  bipolar: {
    name: 'Bipolar disorder',
    like: 'Moods that swing far further than usual. In a high, a person may feel wonderful, barely sleep and make big decisions fast. In a low, it can look like depression.',
    help: [
      'In a high: keep things quiet, go for a walk together and make sleep easy.',
      'Suggest holding off on big purchases, trips and life changes.',
      'Bring food that\u2019s easy to eat standing up.',
    ],
    say: 'Would you like to go for a walk with me? Let\u2019s leave the big decision for tomorrow.',
    avoid: ['Arguing or debating during a high', 'Loud, crowded or bright places', 'Taking sharp words personally'],
    more: 'If they stop eating, drinking or sleeping, or are putting themselves at risk, get urgent help. In a low, use what helps with depression.',
    sources: [
      { name: 'Government of Alberta, Helping someone during a manic episode', url: 'https://myhealth.alberta.ca/Health/pages/conditions.aspx?hwid=aa167725' },
      { name: 'NAMI, Helping a loved one during a manic episode', url: 'https://helplinefaqs.nami.org/article/285-how-can-i-help-my-loved-one-during-a-manic-episode' },
      { name: 'NIMH, Bipolar disorder', url: 'https://www.nimh.nih.gov/health/publications/bipolar-disorder' },
    ],
  },
  psychosis: {
    name: 'Psychosis',
    like: 'Hearing, seeing or believing things that other people don\u2019t. It is completely real to them, and often frightening.',
    help: [
      'Answer the feeling. You don\u2019t have to agree or disagree with the belief.',
      'Speak quietly in short sentences, and give them plenty of time.',
      'Ask what would help them feel safe, and let them choose.',
    ],
    say: 'That sounds frightening. I\u2019m here, and I want to help you feel safe.',
    avoid: ['Arguing with what they believe, or laughing at it', 'Touching them without permission', 'Threatening them with hospital, or promising what you can\u2019t keep'],
    more: 'If they might hurt themselves or someone else, or can\u2019t be left alone safely, call emergency services and describe what you see.',
    sources: [
      { name: 'Mental Health First Aid Canada, Psychosis guidelines', url: 'https://www.mentalhealthcommission.ca/wp-content/uploads/drupal/KEC_MHFAPsychosisGuidelines_ENG_0_1.pdf' },
      { name: 'NIMH, Schizophrenia', url: 'https://www.nimh.nih.gov/health/publications/schizophrenia' },
    ],
  },
  eating: {
    name: 'Eating disorders',
    like: 'An illness that uses food to cope with feelings and difficult situations. Mealtimes can be the hardest part of the day, for them and for you.',
    help: [
      'Eat together with the television, music or a puzzle on, and chat about anything else.',
      'Stay for a while after the meal. That can be hard too.',
      'Go shopping together, or do it for them. Ask which would help.',
    ],
    say: 'Want to watch something while we eat? I\u2019ll stay a bit afterwards too.',
    avoid: ['Talking about weight, food, diets or looks, including your own', 'Asking how treatment is going during a meal', 'Hiding or tidying away the effects of the illness'],
    more: 'See a doctor as early as you can, and offer to go with them. If you\u2019re worried about their safety right now, call emergency services.',
    sources: [
      { name: 'NHS, Eating disorders', url: 'https://www.nhs.uk/mental-health/feelings-symptoms-behaviours/behaviours/eating-disorders/overview/' },
      { name: 'Beat, Tips for supporting somebody with an eating disorder', url: 'https://www.beateatingdisorders.org.uk/get-information-and-support/support-someone-else/tips-for-supporting-somebody-with-an-eating-disorder/' },
    ],
  },
  addiction: {
    name: 'Addiction',
    like: 'Needing alcohol or a drug even when it is causing harm. It isn\u2019t a choice or a lack of willpower, and changing takes many tries.',
    help: [
      'Keep them company, somewhere away from it.',
      'Ask what kind of help they want, and say what you can offer.',
      'Notice any step in the right direction. Small ones count.',
    ],
    say: 'I\u2019m not here to judge you. What would make tonight easier?',
    avoid: ['Lecturing, or calling them names', '\u201cYou always\u2026\u201d Say \u201cI feel worried when\u2026\u201d instead', 'Expecting them to change right away'],
    more: 'Stopping alcohol suddenly after heavy drinking can be very dangerous. They need medical advice first.',
    sources: [
      { name: 'Mental Health First Aid International, Substance use guidelines', url: 'https://mhfainternational.org/wp-content/uploads/MHFA_Substance-Use-Guidelines.pdf' },
    ],
  },
};

export const isLesson = (v: unknown): v is LessonId => typeof v === 'string' && (LESSON_IDS as readonly string[]).includes(v);
