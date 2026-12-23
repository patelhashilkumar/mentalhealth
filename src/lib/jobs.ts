export type Job = {
  /** Shown when choosing: "Bring food". */
  title: string;
  /** Shown to you when they say yes: "Bringing food". */
  coming: string;
  how: string;
  say: string;
  avoid: string;
};

export const JOBS: Job[] = [
  { title: 'Bring food', coming: 'Bringing food', how: 'Something easy to eat. Leave it at the door if nobody answers.', say: 'Food\u2019s outside. No need to come out.', avoid: 'What\u2019s wrong?' },
  { title: 'Stay on a call', coming: 'Staying on a call with you', how: 'Ring, and message if there\u2019s no answer. You don\u2019t have to fill the silence.', say: 'We don\u2019t have to talk. I\u2019ll just stay on.', avoid: 'You need to cheer up.' },
  { title: 'Come over', coming: 'Coming over', how: 'Just be there. Watching something together counts.', say: 'I\u2019m coming to sit with you. You don\u2019t have to host me.', avoid: 'You should have told me sooner.' },
  { title: 'Tell work or school', coming: 'Letting work or school know', how: 'Say they\u2019re ill today and will be in touch. Don\u2019t say why.', say: 'It\u2019s sorted. Don\u2019t think about it today.', avoid: 'What do I tell them is wrong with you?' },
  { title: 'Help around the house', coming: 'Helping around the house', how: 'Pick one thing, like the dishes or a load of washing, and do it without comment.', say: 'I\u2019m doing the dishes. You stay there.', avoid: 'How did it get this bad?' },
  { title: 'Look after the kids or pets', coming: 'Looking after the little ones', how: 'Take over for a few hours. Bring them back when it suits.', say: 'They\u2019re fine with me. Take all the time you need.', avoid: 'They\u2019ve been asking why you\u2019re sad.' },
  { title: 'Help me see a doctor', coming: 'Helping you see a doctor', how: 'Offer to make the call together, or to go along and sit in the waiting room.', say: 'Shall we call them together? I\u2019ll do the talking if you like.', avoid: 'You just need to get professional help.' },
  { title: 'Send me something small', coming: 'Sending you something small', how: 'A photo, a song, a dog video. Send a few through the day.', say: 'No need to reply to this.', avoid: 'Did you get my message?' },
];
