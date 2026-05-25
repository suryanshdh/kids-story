/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Story, AgeGroup } from "./types";

export const DEFAULT_STORY: Story = {
  id: "default_chintu_veg",
  titleHindi: "चिंटू और चुलबुली गौरैया का राज़",
  titleRoman: "Chintu aur Chulbuli Gauraiya ka Raaz",
  themeId: "eating_healthy",
  ageGroup: AgeGroup.PRE_SCHOOL,
  moralLessonHindi: "जो बच्चे हरी सब्ज़ियां खुशी-खुशी खाते हैं, वे सबसे ताकतवर और फुर्तीले बाहुबली बनते हैं!",
  moralLessonEnglish: "Wholesome food and green veggies give magical energy to grow strong and healthy.",
  summary: "यह कहानी ४-६ साल के चिंटू की है, जो सब्ज़ियां खाने में बहुत नखरे करता था। एक नन्ही चुलबुली गौरैया उससे मिलने आती है और उसे हरी सब्जियों की करामाती शक्ति के बारे में बताती है।",
  createdAt: new Date().toISOString(),
  dialogues: [
    {
      id: 1,
      speaker: "Narrator",
      speakerHindi: "कथावाचक",
      textHindi: "बहुत समय पहले की बात है, एक सुंदर से नीले घर में छोटा सा प्यारा चिंटू रहता था। चिंटू बहुत हँसमुख और चुलबुला बालक था, लेकिन खाने के समय वह हमेशा छिप जाता था!",
      textRoman: "Bahut samay pehle ki baat hai, ek sundar se neele ghar mein chhota sa pyara Chintu rehta tha. Chintu bahut hansmukh aur chulbula baalak tha, lekin khaane ke samay vah hamesha chhip jata tha!",
      textEnglish: "Once upon a time, in a cozy blue house lived a little sweet boy named Chintu. He was very playful, but during lunch time, he always hid under the bed!",
      emotionalNote: "कहानी शुरू करते हुए",
      illustrationPrompt: "A cozy colorful Indian playroom with toys on the floor, soft pastel colors",
      emoji: "🏡"
    },
    {
      id: 2,
      speaker: "Chintu",
      speakerHindi: "चिंटू",
      textHindi: "मम्मी! मुझे यह हरी लौकी और तोरई की सब्ज़ी बिल्कुल नहीं खानी! मुझे तो बस कुरकुरे आलू के चिप्स और मीठे बिस्कुट दे दो!",
      textRoman: "Mummy! Mujhe yeh hari lauki aur torai ki sabzi bilkul nahi khaani! Mujhe toh bas kurkure aaloo ke chips aur meethe biscuit de do!",
      textEnglish: "Mummy! I don't want to eat this green bottle-gourd! Please just give me crunchy potato chips and sweet cookies!",
      emotionalNote: "नखरे दिखाते हुए",
      illustrationPrompt: "A cute round-faced 5-year old Indian boy crossing his arms and throwing a mild playful tantrum over dinner",
      emoji: "🧒"
    },
    {
      id: 3,
      speaker: "Mummy",
      speakerHindi: "मम्मी",
      textHindi: "चिंटू बेटा, देखो कितनी ताज़ा हरी सब्ज़ियां हैं। यह खाने से तुम्हारी आँखों में चमक आएगी और तुम सुपरमैन जैसे ताकतवर बन जाओगे!",
      textRoman: "Chintu beta, dekho kitni taaza hari sabziyan hain. Yeh khaane se tumhari aankhon mein chamak aayegi aur tum Superman jaise taakatvar ban jaoge!",
      textEnglish: "Chintu beta, look how fresh these green vegetables are. Eating them will make your eyes sparkle and give you superpower strength like Superman!",
      emotionalNote: "दुलारते हुए",
      illustrationPrompt: "A loving Indian mother in a light yellow saree offering a small colorful bowl of food with a soft smile",
      emoji: "👩"
    },
    {
      id: 4,
      speaker: "Narrator",
      speakerHindi: "कथावाचक",
      textHindi: "तभी रसोई की खिड़की पर फुर्र-फुर्र करके एक छोटी सी सुनहरी चिड़िया आई। उसका नाम था चुलबुली गौरैया। वह बहुत तेज़ उड़ती थी और खूब ऊँची छलांग मारती थी!",
      textRoman: "Tabhi rasoi ki khidki par phurr-phurr karke ek chhoti se sunehari chidiya aayi. Uska naam tha Chulbuli Gauraiya. Vah bahut tez udati thi aur khoob oonchi chhalaang maarti thi!",
      textEnglish: "Just then, with a flutter of golden wings, a little yellow sparrow chirped onto the window sill. Her name was Chulbuli, and she was the fastest bird in the forest!",
      emotionalNote: "उत्साह के साथ",
      illustrationPrompt: "A beautiful golden-yellow cartoon sparrow with big friendly eyes sitting on a white window frame",
      emoji: "🐦"
    },
    {
      id: 5,
      speaker: "Chulbuli Sparrow",
      speakerHindi: "चुलबुली गौरैया",
      textHindi: "चीं-चीं, चीं-चीं! अरे चिंटू भैया! तुम आलू के चिप्स खाकर इतने सुस्त क्यों बैठे हो? देखो, मेरी तरह ऊँची उड़ान भरना चाहते हो क्या?",
      textRoman: "Chee-chee, chee-chee! Arey Chintu bhaiya! Tum aaloo ke chips khaakar itne sust kyon baithe ho? Dekho, meri tarah oonchi udaan bharna chahte ho kya?",
      textEnglish: "Cheep cheep, cheep cheep! Oh brother Chintu! Why are you sitting so lazy eating chips? Tell me, do you want to fly high in the blue sky like me?",
      emotionalNote: "हैरान और खुशनुमा आवाज़ में",
      illustrationPrompt: "A lively sparrow talking, flapping wings, with colorful music notes around it",
      emoji: "✨"
    },
    {
      id: 6,
      speaker: "Chintu",
      speakerHindi: "चिंटू",
      textHindi: "अरे! तुम इतनी छोटी होकर भी खिड़की से पंखे तक इतनी तेज़ कैसे कूद गई? मुझे तो थोड़ी दूर भागकर ही थकावट होने लगती है!",
      textRoman: "Arey! Tum itni chhoti hokar bhi khidki se pankhe tak itni tez kaise kood gayi? Mujhe toh thodi door bhaagkar hi thakavat hone lagti hai!",
      textEnglish: "Wow! You are so tiny yet you sprinted from the window to the ceiling fan so fast! I run just a little bit and feel so tired!",
      emotionalNote: "आँखें बड़ी करके चौंकते हुए",
      illustrationPrompt: "Little Chintu looking up at the ceiling with big wide eyes in utter amazement",
      emoji: "😮"
    },
    {
      id: 7,
      speaker: "Chulbuli Sparrow",
      speakerHindi: "चुलबुली गौरैया",
      textHindi: "चीं-चीं! इसका राज़ छुपा है मेरे जादुई खाने में! मैं रोज़ सुबह बाग की ताज़ा हरी-हरी कोमल पत्तियां और लाल-लाल दाने पसंद से खाती हूँ! इसी से मेरे पंखों को फौलादी बल मिलता है!",
      textRoman: "Chee-chee! Iska raaz chhupa hai mere jaadui khaane mein! Main roz subah baag ki taaza hari-hari komal pattiyan aur laal-laal daane pasand se khaati hoon! Isi se mere pankhon ko faulaadi bal milta hai!",
      textEnglish: "Cheep cheep! The secret is in my magical meals! Every morning, I love eating fresh green garden leaves and red ripe berries. That's what gives my feather-wings steel strength!",
      emotionalNote: "गर्व से पंख फैलाते हुए",
      illustrationPrompt: "The golden sparrow eating tiny red berries and fresh green leaflets in a lush sunny cartoon garden",
      emoji: "🍃"
    },
    {
      id: 8,
      speaker: "Chintu",
      speakerHindi: "चिंटू",
      textHindi: "सच्ची? क्या हरी सब्ज़ियों में सचमुच जादुई एनर्जी होती है? मुझे लगा ये सब बस कड़वी और बोरिंग होती हैं!",
      textRoman: "Sacchi? Kya hari sabziyon mein sachmuch jaadui energy hoti hai? Mujhe laga yeh sab bas kadvi aur boring hoti hain!",
      textEnglish: "Really? Do green vegetables actually hold magical power inside them? I thought they were just bitter and boring!",
      emotionalNote: "धीमी और सोचते हुए आवाज़ में",
      illustrationPrompt: "Chintu looking thoughtfully at his small plate containing green peas and spinach",
      emoji: "🤔"
    },
    {
      id: 9,
      speaker: "Mummy",
      speakerHindi: "मम्मी",
      textHindi: "हाँ चिंटू बेटा, बिल्कुल! ये हरी तोरई और गाजर खाने से तुम क्रिकेट में खूब सारे रन बना पाओगे, और फिर तुम जल्दी कभी थकोगे भी नहीं!",
      textRoman: "Haan Chintu beta, bilkul! Ye hari torai aur gaajar khaane se tum cricket mein khoob saare run bana paoge, aur phir tum jaldi kabhi thakoge bhi nahi!",
      textEnglish: "Yes Chintu, absolutely! Eating green squash and carrots will help you hit so many runs in cricket, and you won't get tired easily!",
      emotionalNote: "खुशी से सिर हिलाते हुए",
      illustrationPrompt: "Mummy showing a visual illustration of Chintu playing cricket with huge energy",
      emoji: "🏏"
    },
    {
      id: 10,
      speaker: "Chulbuli Sparrow",
      speakerHindi: "चुलबुली गौरैया",
      textHindi: "चीं-चीं! और सुनो चिंटू, बड़ों की बात मानना तो और भी जादुई है! जब हम मम्मी-पापा की बात मानते हैं, तो हमारे दिल में एक चमकीला गुब्बारा सा हँसने लगता है!",
      textRoman: "Chee-chee! Aur suno Chintu, badon ki baat maanna toh aur bhi jaadui hai! Jab hum mummy-papa ki baat maante hain, toh humare dil mein ek chamkeela gubbaara sa hansne lagta hai!",
      textEnglish: "Cheep cheep! And listen Chintu, listening to parents is even more magical! When we listen to mommy and daddy, a shiny pink balloon of happiness dances in our heart!",
      emotionalNote: "कूदते हुए चहकते हुए",
      illustrationPrompt: "A flying sparrow drawing a colorful heart-shaped trail in the kitchen room",
      emoji: "💖"
    },
    {
      id: 11,
      speaker: "Chintu",
      speakerHindi: "चिंटू",
      textHindi: "वाह! मम्मी, लाइए! आज मैं ये कटोरा खाली कर दूंगा। मुझे भी चुलबुली की तरह फुरतीला और शक्तिशाली बाहुबली बनना है! चीं-चीं!",
      textRoman: "Vaah! Mummy, laiye! Aaj main ye katora khaali kar dunga. Mujhe bhi Chulbuli ki tarah phurtila aur shaktishaali Bahubali banna hai! Chee-chee!",
      textEnglish: "Wow! Mummy, give it to me! Today I will finish this bowl. I also want to be super active and strong like Chulbuli! Cheep cheep!",
      emotionalNote: "उत्साह से भरी ऊँची आवाज़ में",
      illustrationPrompt: "Chintu happily eating with his spoon, smiling wide, with the sparrow sitting happily on his shoulder",
      emoji: "🥣"
    },
    {
      id: 12,
      speaker: "Narrator",
      speakerHindi: "कथावाचक",
      textHindi: "उस दिन के बाद चुलबुली चिड़िया रोज़ चिंटू से मिलने आने लगी। चिंटू अब प्यार से हरी सब्ज़ियां खाता है और अपनी प्यारी मम्मी की हर बात हँसकर मानता है। वाह! चिंटू तो बिल्कुल 'अच्छा बच्चा' बन गया!",
      textRoman: "Us din ke baad Chulbuli chidiya roz Chintu se milne aane lagi. Chintu ab pyaar se hari sabziyan khaata hai aur apni pyari mummy ki har baat hanskar maanta hai. Waah! Chintu toh bilkul 'Achha Baccha' ban gaya!",
      textEnglish: "From that day on, Chulbuli visited Chintu every day. Chintu happily ate all green vegetables and always listened to his mommy. Hurrah, Chintu became the absolute best child!",
      emotionalNote: "आशीर्वाद और खुशी के साथ समाप्त करते हुए",
      illustrationPrompt: "Chintu, Mummy and the little sparrow posing together happily, full circular bright warm frame",
      emoji: "🎉"
    }
  ]
};
