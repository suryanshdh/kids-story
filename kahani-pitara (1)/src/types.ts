/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum AgeGroup {
  TODDLER = "3-4", // 3 to 4 years old (fidgety, learning words)
  PRE_SCHOOL = "5-6", // 5 to 6 years old (fidgety, talkative, learning rules)
  EARLY_SCHOOL = "7" // 7 years old (learning school discipline)
}

export interface StoryTheme {
  id: string;
  labelHindi: string;
  labelEnglish: string;
  emoji: string;
  descriptionHindi: string;
  descriptionEnglish: string;
}

export const SUPPORTED_THEMES: StoryTheme[] = [
  {
    id: "eating_healthy",
    labelHindi: "हरी सब्ज़ियां और खाना",
    labelEnglish: "Healthy Eating & Green Veggies",
    emoji: "🥦",
    descriptionHindi: "बिना नखरे किए सेहतमंद खाना खाना और भोजन का आदर करना सिखाएं",
    descriptionEnglish: "Teach kids the joy of eating wholesome meals without fussing."
  },
  {
    id: "screen_time",
    labelHindi: "मोबाइल और टीवी की सीमा",
    labelEnglish: "Screen Time Bounds",
    emoji: "📱",
    descriptionHindi: "आँखों के बचाव और खेल-कूद के लिए स्क्रीन टाइम को नियंत्रण में रखना सीखें",
    descriptionEnglish: "Teach gentle boundaries around watching screens vs playing outside."
  },
  {
    id: "listening_parents",
    labelHindi: "मम्मी-पापा की बात सुनना",
    labelEnglish: "Listening to Parents",
    emoji: "💖",
    descriptionHindi: "मम्मी-पापा की बात मानना क्यों ज़रूरी है और इससे सबका भला कैसे होता है",
    descriptionEnglish: "Why listening to elders keeps children safe and happy."
  },
  {
    id: "hygiene",
    labelHindi: "हाथ धोना और सफाई",
    labelEnglish: "Hygiene & Washing Hands",
    emoji: "🧼",
    descriptionHindi: "भोजन से पहले अच्छे से हाथ धोना, दाँत साफ करना और सफाई की अच्छी आदतें",
    descriptionEnglish: "Fun lessons on washing hands, brushing teeth, and clean habits."
  },
  {
    id: "sharing",
    labelHindi: "खिलौने शेयर करना",
    labelEnglish: "Sharing Toys & Kindness",
    emoji: "🧸",
    descriptionHindi: "दोस्तों और भाई-बहनों के साथ मिल-बाँट कर खेलने की मीठी सीख",
    descriptionEnglish: "Teach empathy and the magic of sharing playthings."
  },
  {
    id: "discipline",
    labelHindi: "दिनचर्या और अनुशासन",
    labelEnglish: "Daily Discipline & Routine",
    emoji: "⏰",
    descriptionHindi: "समय पर सोकर उठना, खिलौने समेटना और अपने काम खुद करना",
    descriptionEnglish: "Learning to keep toys back in place, sleeping on time, and early routines."
  }
];

export interface DialogueNode {
  id: number;
  speaker: string; // "Chintu", "Mummy", "Dadi", "Tiku the Rabbit" etc. In English/Roman characters inside code
  speakerHindi: string; // चिंटू, मम्मी, दादी, टीकू खरगोश
  textHindi: string; // देवनागरी हिंदी कहानी की पंक्ति (The speech synthesis reads this!)
  textRoman: string; // Transliteration in Hinglish/Latin characters (such as "Mummy, main aaj aaloo bilkul nahi khaunga!")
  textEnglish: string; // English meaning/subtitles so that mother can explain if needed or read along
  emotionalNote: string; // "हँसते हुए" (Laughing), "प्यार से" (Politely/Gently), "शरारत से" (Mischievously), "सिखाते हुए" (Instructively), "आश्चर्य से" (Exclaimed/Surprised)
  illustrationPrompt: string; // A descriptive prompt to show a visual cartoon card representation
  emoji: string; // An emoji matching the scene tone or character vibe
}

export interface Story {
  id: string;
  titleHindi: string; // Story title in Devanagari Hindi
  titleRoman: string; // Transliterated title (e.g., "Chintu aur Lal Tamatar")
  themeId: string; // theme selected
  ageGroup: AgeGroup; // age group selected
  moralLessonHindi: string; // Moral lesson of the story in Hindi
  moralLessonEnglish: string; // Moral lesson in English
  summary: string; // Short synopsis for parents
  dialogues: DialogueNode[];
  createdAt: string; // ISO String timestamp
}
