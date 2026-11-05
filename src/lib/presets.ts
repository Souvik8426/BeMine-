import type { Theme } from '../../shared/types';

export interface ThemePreset {
  label: string;
  tagline: string;
  emoji: string;
  question: string;
  noSteps: string[];
  yesMessage: string;
  /** Pools for the 🎲 "give me an idea" buttons. */
  questionIdeas: string[];
  noIdeas: string[];
  yesIdeas: string[];
  /** Label on the yes / no buttons. */
  yesLabel: string;
  noLabel: string;
}

export const PRESETS: Record<Theme, ThemePreset> = {
  romantic: {
    label: 'Romantic',
    tagline: 'Soft lights, slow songs, big feelings',
    emoji: '💖',
    question: 'Will you be mine?',
    noSteps: [
      'Are you sure? Look into my eyes and say that again…',
      'I made this whole page just for you 🥺',
      'Think of all the sunsets we could watch together',
      'My heart is doing that thing again. Please?',
      'Okay. There is only one right answer left 💗',
    ],
    yesMessage: "You just made me the happiest person alive. I can't wait for everything that's coming 💖",
    questionIdeas: [
      'Will you be mine?',
      'Will you be my Valentine?',
      'Will you go on a date with me?',
      'Can I take you out to dinner this weekend?',
      'Will you be my forever person?',
      'Would you let me love you a little louder?',
    ],
    noIdeas: [
      'Are you sure? Look into my eyes and say that again…',
      'I made this whole page just for you 🥺',
      'Think of all the sunsets we could watch together',
      'My heart is doing that thing again. Please?',
      'I already picked our song, you know',
      "I'll share my fries. All of them.",
      'Every love story deserves a second chance. Try again?',
      "Okay. There's only one right answer left 💗",
    ],
    yesIdeas: [
      "You just made me the happiest person alive. I can't wait for everything that's coming 💖",
      'I knew it. I think I always knew it. See you soon, love ❤️',
      'Best. Answer. Ever. Dinner is on me 🌹',
    ],
    yesLabel: 'Yes',
    noLabel: 'No',
  },
  tease: {
    label: 'Tease',
    tagline: 'Chaotic, cheeky, zero chill',
    emoji: '😏',
    question: 'Be honest… you like me, right?',
    noSteps: [
      'Hmm, wrong button. Try again 🙂',
      'Are you suuure? Your cheeks say otherwise 👀',
      'Bold of you to assume No was a real option',
      "I'm telling your mom 😤",
      'Okay the No button is tired now. Just click Yes.',
    ],
    yesMessage: 'HA. I knew it. Screenshot this, you are legally mine now 😌',
    questionIdeas: [
      'Be honest… you like me, right?',
      'Admit it, I am your favourite person',
      'Will you be my Valentine, or are you scared?',
      'Do you think about me before you sleep? 👀',
      'Wanna get food? (You are paying)',
      "Rate me 10/10 or I'm not talking to you",
    ],
    noIdeas: [
      'Hmm, wrong button. Try again 🙂',
      'Are you suuure? Your cheeks say otherwise 👀',
      'Bold of you to assume No was a real option',
      "I'm telling your mom 😤",
      'Wow. I am going to cry. Loudly. In public.',
      'Error 404: your No was not found',
      'Your finger slipped. It happens. Try again.',
      'Okay the No button is tired now. Just click Yes.',
    ],
    yesIdeas: [
      'HA. I knew it. Screenshot this, you are legally mine now 😌',
      'Correct answer. You win… me. No refunds 🏆',
      'Took you long enough. Snacks are on you 🍟',
    ],
    yesLabel: 'Yes',
    noLabel: 'No',
  },
};

export function pickIdea(pool: string[], current: string): string {
  const options = pool.filter((p) => p !== current);
  return options[Math.floor(Math.random() * options.length)] ?? current;
}
