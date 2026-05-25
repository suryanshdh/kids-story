/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import { 
  Sparkles, 
  Play, 
  Pause, 
  RotateCcw, 
  BookOpen, 
  Save, 
  ChevronRight, 
  ChevronLeft, 
  Volume2, 
  VolumeX, 
  Trash2, 
  Heart,
  Baby,
  Smile,
  ShieldCheck,
  BrainCircuit,
  Bookmark,
  Plus
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { AgeGroup, Story, SUPPORTED_THEMES, DialogueNode } from "./types";
import { DEFAULT_STORY } from "./data";

export default function App() {
  // Navigation tabs: "story" (Active Story), "library" (Saved Stories List)
  const [activeTab, setActiveTab] = useState<"story" | "library">("story");

  // Selected config for new story creation
  const [selectedAge, setSelectedAge] = useState<AgeGroup>(AgeGroup.PRE_SCHOOL);
  const [selectedTheme, setSelectedTheme] = useState<string>("eating_healthy");
  const [customBehavior, setCustomBehavior] = useState<string>("");

  // Loading and Generation State
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [genFeedbackMsg, setGenFeedbackMsg] = useState<string>("");
  const [apiError, setApiError] = useState<string | null>(null);

  // Active Story Player State
  const [activeStory, setActiveStory] = useState<Story>(DEFAULT_STORY);
  const [activeCardIndex, setActiveCardIndex] = useState<number>(0);

  // Speech Settings & Controls
  const [speechRate, setSpeechRate] = useState<number>(0.75); // Slower, polite kids' speed (110-135 WPM)
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [autoplayNext, setAutoplayNext] = useState<boolean>(true);

  // Saved Stories Library State (loaded from localStorage)
  const [savedStories, setSavedStories] = useState<Story[]>([]);

  // List of speech voices available in browser
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const currentUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  // Load saved stories from localStorage and initial voices array
  useEffect(() => {
    const storiesJSON = localStorage.getItem("kahani_pitara_library");
    if (storiesJSON) {
      try {
        setSavedStories(JSON.parse(storiesJSON));
      } catch (e) {
        console.error("Failed to parse saved stories from localStorage", e);
      }
    } else {
      // Seed initial default story to library
      const initialLibrary = [DEFAULT_STORY];
      localStorage.setItem("kahani_pitara_library", JSON.stringify(initialLibrary));
      setSavedStories(initialLibrary);
    }

    const loadVoices = () => {
      if (typeof window !== "undefined" && window.speechSynthesis) {
        try {
          const allVoices = window.speechSynthesis.getVoices() || [];
          setVoices(allVoices);
        } catch (e) {
          console.warn("speechSynthesis.getVoices error:", e);
        }
      }
    };

    loadVoices();
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }

    return () => {
      if (typeof window !== "undefined" && window.speechSynthesis) {
        window.speechSynthesis.onvoiceschanged = null;
        try {
          window.speechSynthesis.cancel();
        } catch {}
      }
    };
  }, []);

  // Sync active reading item to speech when activeCardIndex changes or isPlaying changes
  useEffect(() => {
    if (typeof window !== "undefined" && window.speechSynthesis) {
      if (isPlaying) {
        speakActiveCard();
      } else {
        try {
          if (isPaused) {
            window.speechSynthesis.pause();
          } else {
            window.speechSynthesis.cancel();
          }
        } catch {}
      }
    }
  }, [activeCardIndex, isPlaying]);

  // Handle active speech narration with calming Indian motherly voice selection
  const speakActiveCard = () => {
    if (typeof window === "undefined" || !window.speechSynthesis) return;

    try {
      window.speechSynthesis.cancel(); // Clear any ongoing speech immediately
    } catch {}
    
    if (activeCardIndex < 0 || activeCardIndex >= activeStory.dialogues.length) return;
    const currentDialogue = activeStory.dialogues[activeCardIndex];
    
    // We want the voice synthesis to speak only the Devanagari Hindi text
    const textToSpeak = `${currentDialogue.speakerHindi} बोल रहे हैं: ${currentDialogue.textHindi}`;
    
    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    
    // Order of preferences for a soft, smooth, calming Indian female/motherly voice:
    let selectedVoice: SpeechSynthesisVoice | null = null;
    const voiceList = voices;

    if (voiceList.length > 0) {
      // Step 1: Specific high quality female Indian voices (Hindi or Sanskrit/Indian names)
      const femaleIndianKeywords = ["lekha", "veena", "sangeeta", "kalpana", "heera", "kanishka", "google हिन्दी", "google hi-in", "microsoft kalpana", "microsoft heera"];
      for (const keyword of femaleIndianKeywords) {
        const found = voiceList.find(v => {
          const name = v.name.toLowerCase();
          const lang = v.lang.toLowerCase();
          return (lang.includes("hi") || lang.includes("in")) && name.includes(keyword);
        });
        if (found) {
          selectedVoice = found;
          break;
        }
      }

      // Step 2: Any English-Indian (en-IN) or Hindi-Indian (hi-IN) voice with common female name markers
      if (!selectedVoice) {
        selectedVoice = voiceList.find(v => {
          const name = v.name.toLowerCase();
          const lang = v.lang.toLowerCase();
          const isFemale = name.includes("female") || name.includes("zira") || name.includes("susan") || name.includes("hazel") || name.includes("moira");
          const isIndianLang = lang === "hi-in" || lang === "en-in" || lang.startsWith("hi-") || lang.startsWith("en-");
          return isIndianLang && isFemale;
        });
      }

      // Step 3: Any Hindi voice
      if (!selectedVoice) {
        selectedVoice = voiceList.find(v => v.lang.toLowerCase().startsWith("hi"));
      }

      // Step 4: Any Indian accented voice (contains "in" in language string or name)
      if (!selectedVoice) {
        selectedVoice = voiceList.find(v => {
          const lang = v.lang.toLowerCase();
          const isIndian = lang === "en-in" || lang === "hi-in" || v.name.toLowerCase().includes("india");
          return isIndian;
        });
      }
    }

    if (selectedVoice) {
      utterance.voice = selectedVoice;
      if (selectedVoice.lang) {
        utterance.lang = selectedVoice.lang;
      }
    } else {
      utterance.lang = "hi-IN";
    }
    
    utterance.rate = speechRate; // Slider value between 0.6 and 1.0 (defaults to 0.72)
    utterance.pitch = 1.08; // Sweet, warm, clear, and calming parenting tone perfect for storytelling
    
    utterance.onstart = () => {
      setIsPaused(false);
    };

    utterance.onend = () => {
      // If we are playing and autoplay is on, go to next slide automatically after short delay
      if (autoplayNext && activeCardIndex < activeStory.dialogues.length - 1) {
        setTimeout(() => {
          setActiveCardIndex(prev => prev + 1);
        }, 1200);
      } else {
        setIsPlaying(false);
        setIsPaused(false);
      }
    };

    utterance.onerror = (e) => {
      // If paused manually, this invokes an error event in some browsers
      if (e.error !== "interrupted") {
        console.warn("Speech Synthesis warning:", e.error);
      }
    };

    currentUtteranceRef.current = utterance;
    
    try {
      // If browser speech was paused previously, resume might be needed or simple fresh play
      if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
      }
      window.speechSynthesis.speak(utterance);
    } catch (e) {
      console.warn("Failed to speak utterance:", e);
    }
  };

  // 3 Primary voice control buttons logic
  // 1. Play / Pause toggle
  const handlePlayPause = () => {
    if (isPlaying) {
      // If speaking, pause it
      window.speechSynthesis.pause();
      setIsPlaying(false);
      setIsPaused(true);
    } else {
      // If paused, resume it
      if (isPaused && window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
        setIsPlaying(true);
        setIsPaused(false);
      } else {
        // Start fresh speech for current active card
        setIsPlaying(true);
        setIsPaused(false);
      }
    }
  };

  // 2. Restart story from beginning
  const handleRestartFromBeginning = () => {
    window.speechSynthesis.cancel();
    setIsPlaying(false);
    setIsPaused(false);
    setActiveCardIndex(0);
    // Trigger playback after short timeout to let browser clear queues
    setTimeout(() => {
      setIsPlaying(true);
    }, 150);
  };

  // Navigation handlers
  const handleNextCard = () => {
    if (activeCardIndex < activeStory.dialogues.length - 1) {
      // Turn off playback temporarily to avoid double triggers before index state shifts
      const wasPlaying = isPlaying;
      if (wasPlaying) {
        window.speechSynthesis.cancel();
      }
      setActiveCardIndex(prev => prev + 1);
    }
  };

  const handlePrevCard = () => {
    if (activeCardIndex > 0) {
      const wasPlaying = isPlaying;
      if (wasPlaying) {
        window.speechSynthesis.cancel();
      }
      setActiveCardIndex(prev => prev - 1);
    }
  };

  // Story generation API query logic
  const handleCreateNewStory = async () => {
    setIsGenerating(true);
    setApiError(null);
    setGenFeedbackMsg("दूध पीते बच्चे की तरह सोचने में थोड़ा समय लगता है... (Thinking like a child...)");

    // Cycle friendly Indian messages for parents while Gemini generates
    const messages = [
      "चुलबुली चिड़िया सुंदर शब्दों के मोती चिन रही है... ✨",
      "दादी माँ से कहानी का एक नया पाठ पूछा जा रहा है... 📖",
      "आपके बच्चे के लिए सेहतमंद और मीठे संवाद तैयार हो रहे हैं... 🥦",
      "कहानी में भारतीय नामों का तड़का लगाया जा रहा है... 🧒",
      "कोमल और नटखट विचारों को पिरोया जा रहा है..."
    ];

    let messageIndex = 0;
    const interval = setInterval(() => {
      if (messageIndex < messages.length) {
        setGenFeedbackMsg(messages[messageIndex]);
        messageIndex++;
      }
    }, 3500);

    try {
      const selectedThemeObj = SUPPORTED_THEMES.find(t => t.id === selectedTheme);
      const hostThemeText = selectedThemeObj ? `${selectedThemeObj.labelEnglish}: ${selectedThemeObj.descriptionEnglish}` : "";
      
      const response = await fetch("/api/generate-story", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          ageGroup: selectedAge,
          themeId: selectedTheme,
          customThemeDescription: customBehavior 
            ? `Special child behavior focus requested by mom: ${customBehavior}. Main Theme context: ${hostThemeText}` 
            : `Focussed on theme: ${hostThemeText}`
        })
      });

      clearInterval(interval);

      if (!response.ok) {
        let errorMsg = "Failed to generate story. Please try again.";
        try {
          const errData = await response.json();
          errorMsg = errData.error || errorMsg;
        } catch {
          try {
            const rawText = await response.text();
            if (rawText) {
              errorMsg = rawText.slice(0, 150);
            }
          } catch {}
        }
        throw new Error(errorMsg);
      }

      const responseText = await response.text();
      let generatedStory: Story;
      try {
        generatedStory = JSON.parse(responseText);
      } catch (jsonErr: any) {
        console.error("JSON parse failed client-side on raw response text:", responseText, jsonErr);
        throw new Error("We received an invalid story structure from the storytelling engine. Please try again.");
      }
      
      // Inject details generated client-side
      generatedStory.id = `story_${Date.now()}`;
      generatedStory.themeId = selectedTheme;
      generatedStory.ageGroup = selectedAge;
      generatedStory.createdAt = new Date().toISOString();

      // Set as active story to trigger players
      setActiveStory(generatedStory);
      setActiveCardIndex(0);
      setIsPlaying(false);
      setIsPaused(false);
      setActiveTab("story");

      // Auto save newly generated story to library so it's referenceable
      const updatedLibrary = [generatedStory, ...savedStories.filter(s => s.id !== "default_chintu_veg")];
      localStorage.setItem("kahani_pitara_library", JSON.stringify(updatedLibrary));
      setSavedStories(updatedLibrary);

    } catch (err: any) {
      clearInterval(interval);
      console.error(err);
      setApiError(err.message || "An unexpected error occurred while generating the story.");
    } finally {
      setIsGenerating(false);
    }
  };

  // Keep manual saving logic in case parents want to star or duplicate
  const handleSaveToLibrary = () => {
    // Only save if it doesn't already exist
    if (savedStories.some(s => s.titleHindi === activeStory.titleHindi)) {
      alert("यह कहानी पहले से ही आपके पुस्तकालय में मौजूद है! 📂 (Already saved in Library!)");
      return;
    }
    const updated = [activeStory, ...savedStories];
    localStorage.setItem("kahani_pitara_library", JSON.stringify(updated));
    setSavedStories(updated);
    alert("कहानी पुस्तकालय में सफलतापूर्वक सहेज ली गई है! 🎉 (Story Saved to Library!)");
  };

  const handleDeleteFromLibrary = (id: string, e: React.MouseEvent) => {
    e.stopPropagation(); // Avoid opening the story cards immediately
    if (confirm("क्या आप सचमुच इस कहानी को हटाना चाहते हैं? (Are you sure you want to delete this story?)")) {
      const filtered = savedStories.filter(s => s.id !== id);
      localStorage.setItem("kahani_pitara_library", JSON.stringify(filtered));
      setSavedStories(filtered);
    }
  };

  const handleOpenLibraryStory = (story: Story) => {
    window.speechSynthesis.cancel();
    setActiveStory(story);
    setActiveCardIndex(0);
    setIsPlaying(false);
    setIsPaused(false);
    setActiveTab("story");
  };

  // Map theme colors for lovely child friendly card decorations
  const getThemeColor = (themeId: string) => {
    switch (themeId) {
      case "eating_healthy": return "from-emerald-50 to-teal-100 border-teal-600";
      case "screen_time": return "from-blue-50 to-indigo-100 border-blue-600";
      case "listening_parents": return "from-rose-50 to-pink-100 border-rose-500";
      case "hygiene": return "from-cyan-50 to-sky-100 border-sky-600";
      case "sharing": return "from-purple-50 to-violet-100 border-purple-500";
      case "discipline": return "from-amber-50 to-orange-100 border-orange-500";
      default: return "from-yellow-50 to-orange-100 border-yellow-600";
    }
  };

  return (
    <div className="min-h-screen bg-[#FDFBF7] pb-12 font-sans selection:bg-orange-100">
      {/* Sleek Top Navigation Bar */}
      <header className="flex flex-col md:flex-row items-center justify-between px-10 py-6 bg-white border-b border-stone-100 gap-4">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-orange-500 rounded-full flex items-center justify-center shadow-md">
            <Sparkles className="w-5 h-5 text-white animate-pulse" />
          </div>
          <div>
            <h1 className="text-2xl font-serif italic text-stone-900 tracking-tight flex items-center gap-2">
              Kahani Box <span className="text-xs font-sans font-semibold text-orange-600 bg-orange-50 px-2 py-0.5 rounded-full border border-orange-100">कहानी पिटारा ✨</span>
            </h1>
            <p className="text-stone-400 text-[11px] font-medium leading-none mt-1">
              Indian parent&apos;s moral helper & storyteller for kids (3-7 yrs)
            </p>
          </div>
        </div>
        
        {/* Navigation Tabs */}
        <nav className="flex space-x-1 bg-stone-100 p-1 rounded-full border border-stone-200/50">
          <button
            id="tab-story-btn"
            onClick={() => setActiveTab("story")}
            className={`px-8 py-2 rounded-full text-xs font-semibold uppercase tracking-wider transition-all duration-200 flex items-center gap-1.5 cursor-pointer ${
              activeTab === "story" 
                ? "bg-white shadow-sm text-orange-600 font-bold" 
                : "text-stone-500 hover:text-stone-800"
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            New Story (कहानी घर)
          </button>
          <button
            id="tab-library-btn"
            onClick={() => setActiveTab("library")}
            className={`px-8 py-2 rounded-full text-xs font-semibold uppercase tracking-wider transition-all duration-200 flex items-center gap-1.5 cursor-pointer ${
              activeTab === "library" 
                ? "bg-white shadow-sm text-orange-600 font-bold" 
                : "text-stone-500 hover:text-stone-800"
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" />
            Library (पुस्तकालय)
            <span className="ml-1 px-1.5 py-0.5 text-[10px] bg-orange-500 text-white rounded-full">
              {savedStories.length}
            </span>
          </button>
        </nav>

        <div className="flex items-center space-x-4">
          <div className="text-right hidden sm:block">
            <p className="text-[10px] uppercase tracking-widest text-[#d97706] font-bold">Moral Focus</p>
            <p className="text-sm font-semibold text-stone-700">Good Habits & Manners</p>
          </div>
          <div className="w-10 h-10 rounded-full bg-stone-200 border-2 border-white shadow-sm flex items-center justify-center text-lg">👩‍👦</div>
        </div>
      </header>

      {/* Main Container Grid */}
      <main className="max-w-7xl mx-auto px-6 mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left wizard panel: Always visible to configure and trigger new stories easily */}
        <section className="lg:col-span-4 bg-white rounded-[32px] border border-stone-100 shadow-xl shadow-stone-200/50 p-6 flex flex-col gap-6 self-start">
          <div className="border-b border-stone-100 pb-4">
            <h2 className="text-lg font-serif italic text-stone-900 flex items-center gap-2">
              <Baby className="w-5 h-5 text-orange-500" />
              Story Wizard (कहानी जादू)
            </h2>
            <p className="text-xs text-stone-400 mt-1">
              Select child age, behavior, and create an original lesson.
            </p>
          </div>

          {/* Age Selection */}
          <div className="flex flex-col gap-2">
            <label className="text-xs font-semibold tracking-wider uppercase text-stone-400 flex items-center gap-1.5">
              <span>1. Child&apos;s Age (बच्चे की उम्र):</span>
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { key: AgeGroup.TODDLER, label: "3-4 Years", desc: "चुलबुल" },
                { key: AgeGroup.PRE_SCHOOL, label: "5-6 Years", desc: "नटखट" },
                { key: AgeGroup.EARLY_SCHOOL, label: "7 Years", desc: "समझदार" }
              ].map((item) => (
                <button
                  key={item.key}
                  id={`age-btn-${item.key}`}
                  onClick={() => setSelectedAge(item.key)}
                  className={`p-2.5 rounded-2xl border font-semibold text-xs flex flex-col items-center justify-center transition-all cursor-pointer ${
                    selectedAge === item.key
                      ? "bg-orange-50 border-orange-500 text-orange-600 shadow-sm font-bold"
                      : "bg-[#FDFBF7] border-stone-100 text-stone-500 hover:border-stone-200 hover:text-stone-800"
                  }`}
                >
                  <span>{item.label}</span>
                  <span className="text-[10px] font-normal opacity-70">{item.desc}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Story Theme Choice */}
          <div className="flex flex-col gap-2">
            <label className="text-xs font-semibold tracking-wider uppercase text-stone-400">
              2. Moral & Habit (सीख / आदत):
            </label>
            <div className="grid grid-cols-2 gap-2">
              {SUPPORTED_THEMES.map((theme) => (
                <button
                  key={theme.id}
                  id={`theme-btn-${theme.id}`}
                  onClick={() => setSelectedTheme(theme.id)}
                  className={`p-2.5 rounded-2xl border text-left transition-all flex items-start gap-2 cursor-pointer ${
                    selectedTheme === theme.id
                      ? "bg-orange-50 border-orange-500 text-orange-600 shadow-sm"
                      : "bg-[#FDFBF7] border-stone-100 hover:border-stone-200 text-stone-600 hover:text-stone-800"
                  }`}
                >
                  <span className="text-base leading-none mt-0.5">{theme.emoji}</span>
                  <div className="flex flex-col">
                    <span className="text-xs font-bold leading-tight font-serif">{theme.labelHindi}</span>
                    <span className="text-[10px] leading-none opacity-80 mt-0.5">{theme.labelEnglish}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Custom Parenting behavioral prompts */}
          <div className="flex flex-col gap-2">
            <div className="flex justify-between items-center">
              <label className="text-xs font-semibold tracking-wider uppercase text-stone-400 flex items-center gap-1.5">
                <Smile className="w-3.5 h-3.5 text-orange-500" />
                3. Habit Shift Target (मम्मी की चिंता)
              </label>
            </div>
            <textarea
              id="custom-behavior-input"
              value={customBehavior}
              onChange={(e) => setCustomBehavior(e.target.value)}
              placeholder="e.g. 'Rahul watches mobile while eating', 'Ananya skips brushing...'. Write specific habit focus so story adapts!"
              rows={3}
              className="w-full text-xs p-3 rounded-2xl border border-stone-100 bg-stone-50/50 focus:bg-white focus:border-orange-500 focus:outline-none transition-colors text-stone-700 font-sans"
            />
          </div>

          {/* Create Button with loading and trigger action */}
          <button
            id="generate-story-btn"
            disabled={isGenerating}
            onClick={handleCreateNewStory}
            className="w-full py-4 px-6 rounded-full bg-orange-500 text-white font-medium text-sm tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-orange-100 hover:bg-orange-600 active:scale-95 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isGenerating ? (
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span className="text-sm">Weaving story magic...</span>
              </div>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-white animate-bounce" />
                <span className="font-semibold text-xs tracking-widest uppercase">Generate Story (कहानी बनाएं)</span>
              </>
            )}
          </button>

          {/* User API Key setup advice safety guard */}
          <div className="p-4 bg-orange-50/30 rounded-2xl border border-orange-100/80 text-xs text-orange-900 leading-relaxed flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 text-orange-500 shrink-0 mt-0.5" />
            <div>
              <strong>Mom&apos;s Helper:</strong> Compositions are crafted in polite child-friendly Hindi context to soft-influence good manners automatically.
            </div>
          </div>
        </section>

        {/* Right Tab Content Screen */}
        <section className="lg:col-span-8 flex flex-col gap-6">
          {isGenerating ? (
            /* Visual loading state while story is generating */
            <div className="bg-white p-12 rounded-[32px] border border-stone-100 shadow-xl shadow-stone-200/50 flex flex-col items-center justify-center text-center gap-6 min-h-[480px]">
              <div className="relative">
                <div className="w-20 h-20 rounded-full border-2 border-stone-100 border-t-orange-500 animate-spin" />
                <Sparkles className="w-8 h-8 text-orange-500 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
              </div>
              <div className="max-w-md flex flex-col gap-2">
                <h3 className="text-xl font-serif text-stone-900 font-bold">
                  Weaving story magic... (कहानी बन रही है)
                </h3>
                <p className="text-xs font-semibold text-orange-600 bg-orange-50 px-4 py-2 rounded-full border border-orange-100/50">
                  {genFeedbackMsg}
                </p>
                <p className="text-[11px] text-stone-400 mt-2 leading-relaxed">
                  This takes roughly 15-30 seconds. Gemini is custom-composing dialogue loaded with sweet parent-guided lessons.
                </p>
              </div>
            </div>
          ) : apiError ? (
            /* Display story formulation failure neatly */
            <div className="bg-white p-8 rounded-[32px] border border-red-100 shadow-xl shadow-red-50/50 flex flex-col items-center justify-center text-center gap-4 min-h-[400px]">
              <div className="w-12 h-12 rounded-full bg-red-50 border border-red-200 flex items-center justify-center text-red-500 text-lg font-bold">
                !
              </div>
              <h3 className="text-lg font-serif text-stone-900 font-bold">Storyteller Paused (कथावाचक रुका है)</h3>
              <p className="text-xs text-red-600 max-w-lg bg-red-50 p-4 rounded-xl border border-red-200 leading-relaxed">
                {apiError}
              </p>
              <button
                onClick={handleCreateNewStory}
                className="mt-2 px-6 py-2.5 bg-red-500 text-white font-semibold rounded-full text-xs hover:bg-red-60 transition-all cursor-pointer"
              >
                Retry Magic (दोबारा कोशिश करें)
              </button>
            </div>
          ) : activeTab === "story" ? (
            /* Tab 1: Interactive Story Presenter & Narration controls */
            <div className="bg-white rounded-[32px] border border-stone-100 shadow-xl shadow-stone-200/50 flex flex-col overflow-hidden">
              
              {/* Header inside story layout */}
              <div className="p-6 bg-white border-b border-stone-100 flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="px-3 py-1 bg-orange-50 text-orange-600 text-[10px] font-bold uppercase tracking-widest rounded-full border border-orange-100">
                      Moral: {activeStory.themeId ? SUPPORTED_THEMES.find(t => t.id === activeStory.themeId)?.labelEnglish : "Good Manners"}
                    </span>
                    <span className="px-3 py-1 bg-stone-50 border border-stone-100 text-stone-500 text-[10px] font-bold uppercase tracking-widest rounded-full">
                      👶 {activeStory.ageGroup === AgeGroup.TODDLER ? "3-4 Years" : activeStory.ageGroup === AgeGroup.PRE_SCHOOL ? "5-6 Years" : "7 Years"}
                    </span>
                  </div>
                  <h2 className="text-3xl font-serif mt-2 text-stone-900 font-bold tracking-tight">
                    {activeStory.titleHindi}
                  </h2>
                  <p className="text-xs text-stone-400 font-sans italic mt-0.5">
                    {activeStory.titleRoman}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handleSaveToLibrary}
                    className="px-6 py-2 rounded-full border border-stone-200 text-stone-700 hover:bg-stone-50 transition-all font-semibold text-xs tracking-wide cursor-pointer flex items-center gap-1.5"
                    title="Save Story permanently in your browser"
                  >
                    <Save className="w-3.5 h-3.5 text-stone-500" />
                    <span>Save to Library</span>
                  </button>
                </div>
              </div>

              {/* Story visual body area: Highlights active dialogue card representing story nodes */}
              <div className="p-6 md:p-8 flex flex-col gap-6 bg-white min-h-[380px]">
                
                {/* Progress Indicators */}
                <div className="flex items-center justify-between text-xs text-stone-400 font-bold border-b border-stone-100 pb-3 mb-2">
                  <span className="font-mono text-[10px] uppercase tracking-wider">Scene {activeCardIndex + 1} of {activeStory.dialogues.length}</span>
                  <div className="flex gap-1.5">
                    {activeStory.dialogues.map((_, idx) => (
                      <div
                        key={idx}
                        className={`h-1.5 rounded-full transition-all duration-300 ${
                          idx === activeCardIndex 
                            ? "w-6 bg-orange-500" 
                            : idx < activeCardIndex 
                              ? "w-1.5 bg-orange-200" 
                              : "w-1.5 bg-stone-100"
                        }`}
                      />
                    ))}
                  </div>
                </div>

                {/* Main Interactive Slide Layout */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
                  
                  {/* Decorative Cartoon Illustration Frame */}
                  <div className="md:col-span-5 bg-gradient-to-b from-stone-50 to-orange-50/20 rounded-2xl border border-stone-200/60 p-6 flex flex-col items-center justify-center text-center gap-4 relative overflow-hidden self-stretch min-h-[220px]">
                    
                    {/* Animated background waves */}
                    <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-orange-100/10 via-stone-50/10 to-transparent pointer-events-none" />
                    
                    {/* Central Storyboard Emoji placeholder representing visually what occurs */}
                    <div className="text-7xl md:text-8xl select-none z-10 filter drop-shadow-[0_4px_10px_rgba(120,110,90,0.1)] animate-bounce spin-slow">
                      {activeStory.dialogues[activeCardIndex]?.emoji || "📖"}
                    </div>

                    <div className="z-10 mt-2 bg-white/90 backdrop-blur-xs px-3 py-1 rounded-full border border-stone-200/50 max-w-[190px]">
                      <span className="text-[10px] uppercase tracking-wider font-bold text-stone-500">
                        {activeStory.dialogues[activeCardIndex]?.speakerHindi || "Narrator"}
                      </span>
                    </div>

                    {/* Miniature subtle hint showing emotional style of sound reading */}
                    <span className="text-[10px] text-orange-600 bg-orange-50/60 px-2.5 py-0.5 border border-dashed border-orange-100 rounded-full z-10 italic font-serif">
                      Voice: {activeStory.dialogues[activeCardIndex]?.emotionalNote || "Polite"}
                    </span>
                  </div>

                  {/* Dialogue & Subtitles Dialogue Bubble card */}
                  <div className="md:col-span-7 flex flex-col gap-4 justify-between h-full">
                    <div className="speech-bubble p-6 rounded-2xl flex-1 flex flex-col gap-4 relative">
                      
                      {/* Character label */}
                      <div className="flex items-center justify-between border-b border-stone-100 pb-2 cursor-default">
                        <span className="text-xs font-semibold uppercase tracking-wider text-stone-400 flex items-center gap-1.5">
                          <span className="text-sm bg-orange-50 p-1 rounded-md">
                            {activeStory.dialogues[activeCardIndex]?.emoji}
                          </span>
                          {activeStory.dialogues[activeCardIndex]?.speakerHindi} • {activeStory.dialogues[activeCardIndex]?.speaker}
                        </span>
                        
                        {/* Audio wave indicator if actively speaking standard Hindi */}
                        {isPlaying && (
                          <div className="flex gap-0.5 items-end h-3 pl-2 select-none" title="Reading Aloud...">
                            <span className="w-0.5 h-full bg-orange-500 rounded anim-voice-bar1" />
                            <span className="w-0.5 h-1/2 bg-orange-500 rounded anim-voice-bar2" />
                            <span className="w-0.5 h-3/4 bg-orange-500 rounded anim-voice-bar3" />
                          </div>
                        )}
                      </div>

                      {/* Main Paragraph text in Devanagari Hindi script with Lora Serif */}
                      <p className={`text-2xl font-serif text-stone-850 leading-relaxed mt-1 ${isPaused || isPlaying ? "spoken-highlight" : ""}`}>
                        {activeStory.dialogues[activeCardIndex]?.textHindi}
                      </p>

                      {/* Transliterator Help script */}
                      <div className="border-t border-stone-100 pt-3">
                        <span className="text-[10px] uppercase font-bold tracking-wider text-stone-400 block mb-0.5">Read-Along:</span>
                        <p className="text-sm text-stone-600 font-sans italic leading-relaxed">
                          {activeStory.dialogues[activeCardIndex]?.textRoman}
                        </p>
                      </div>

                      {/* Parent guide Translation translation */}
                      <div className="border-t border-stone-100 pt-3">
                        <span className="text-[10px] uppercase font-bold tracking-wider text-stone-400 block mb-0.5">Translation:</span>
                        <p className="text-xs text-stone-500 italic leading-relaxed">
                          &quot;{activeStory.dialogues[activeCardIndex]?.textEnglish}&quot;
                        </p>
                      </div>
                    </div>

                    {/* Back / Next slide selector bottom line */}
                    <div className="flex justify-between items-center mt-3 gap-2">
                      <button
                        onClick={handlePrevCard}
                        disabled={activeCardIndex === 0}
                        className="px-5 py-2 text-xs font-semibold text-stone-500 bg-stone-50 hover:bg-stone-100 border border-stone-200 rounded-full disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 shrink-0 cursor-pointer"
                      >
                        <ChevronLeft className="w-4 h-4" />
                        Prev (पीछे)
                      </button>

                      <span className="text-xs font-mono font-medium text-stone-400">
                        {activeCardIndex + 1} / {activeStory.dialogues.length}
                      </span>

                      <button
                        onClick={handleNextCard}
                        disabled={activeCardIndex === activeStory.dialogues.length - 1}
                        className="px-5 py-2 text-xs font-semibold text-orange-600 bg-orange-50 hover:bg-orange-100 border border-orange-200 rounded-full disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 shrink-0 cursor-pointer"
                      >
                        Next (आगे)
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>

                  </div>
                </div>
              </div>

              {/* Dictation Controller Bar - 3 required buttons precisely designed */}
              <div className="p-6 bg-stone-50 border-t border-stone-100 flex flex-col md:flex-row items-center justify-between gap-5 animate-fade-in">
                
                {/* 3 Mandatory Buttons styled with polish */}
                <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
                  
                  {/* Button 1: Play / Pause */}
                  <button
                    id="speech-play-pause-btn"
                    onClick={handlePlayPause}
                    className={`px-6 py-3 rounded-full font-sans font-semibold text-xs tracking-wider uppercase transition-all duration-200 flex items-center justify-center gap-2 select-none cursor-pointer ${
                      isPlaying 
                        ? "bg-orange-500 text-white shadow-md shadow-orange-100 hover:bg-orange-600" 
                        : "bg-stone-950 text-white shadow-md hover:bg-stone-850"
                    }`}
                  >
                    {isPlaying ? (
                      <>
                        <Pause className="w-4 h-4" />
                        Pause (पाउज़)
                      </>
                    ) : (
                      <>
                        <Play className="w-4 h-4 fill-white" />
                        {isPaused ? "Resume (सुनें)" : "Play Voice (कहानी सुनें)"}
                      </>
                    )}
                  </button>

                  {/* Button 2: Restart fromBeginning */}
                  <button
                    id="speech-restart-btn"
                    onClick={handleRestartFromBeginning}
                    className="px-5 py-3 bg-white text-stone-700 hover:bg-stone-50 border border-stone-200 rounded-full font-sans font-semibold text-xs tracking-wider uppercase flex items-center justify-center gap-2 cursor-pointer transition-all shadow-xs"
                  >
                    <RotateCcw className="w-3.5 h-3.5 text-stone-500" />
                    Restart (शुरू से सुनें)
                  </button>
                </div>

                {/* Speed adjustment slider and autoplay toggle */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 w-full md:w-auto">
                  
                  {/* Autoplay toggle */}
                  <div className="flex items-center justify-between sm:justify-start gap-3 bg-white p-2 px-3 rounded-2xl border border-stone-200/50">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400">Autoplay next:</span>
                    <button
                      onClick={() => setAutoplayNext(prev => !prev)}
                      className={`w-10 h-5.5 rounded-full transition-colors relative flex items-center p-0.5 cursor-pointer ${
                        autoplayNext ? "bg-orange-500" : "bg-stone-200"
                      }`}
                    >
                      <div className={`w-4.5 h-4.5 bg-white rounded-full shadow-sm transition-transform ${
                        autoplayNext ? "translate-x-4.5" : ""
                      }`} />
                    </button>
                  </div>

                  {/* Reading Speed Slider */}
                  <div className="bg-white p-2.5 px-4 rounded-2xl border border-stone-200/50 flex flex-col gap-1 sm:max-w-[200px]">
                    <div className="flex justify-between items-center text-[9px] font-bold text-stone-400 uppercase tracking-widest pl-1">
                      <span>Reading Speed</span>
                      <span className="text-orange-500 font-mono font-bold">{speechRate.toFixed(2)}x</span>
                    </div>
                    
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-[9px] font-bold text-stone-400">0.6x</span>
                      <input
                        id="speech-speed-slider"
                        type="range"
                        min="0.6"
                        max="1.0"
                        step="0.05"
                        value={speechRate}
                        onChange={(e) => {
                          const val = parseFloat(e.target.value);
                          setSpeechRate(val);
                          // Force restart voice with new speed rate if in-progress
                          if (isPlaying) {
                            setTimeout(() => {
                              speakActiveCard();
                            }, 100);
                          }
                        }}
                        className="w-20 h-1 bg-stone-200 rounded-lg appearance-none cursor-pointer accent-orange-500"
                      />
                      <span className="text-[9px] font-bold text-stone-400">1.0x</span>
                    </div>
                  </div>

                </div>

              </div>

              {/* Informative advice for parents */}
              <div className="p-4 bg-orange-50/20 border-t border-stone-100 text-xs text-stone-500 leading-relaxed flex items-start gap-2.5">
                <div className="bg-orange-50 p-2 rounded-full shrink-0">
                  <Volume2 className="w-4 h-4 text-orange-600 animate-pulse" />
                </div>
                <div>
                  <strong>Story dictation guide:</strong> We have preset the Indian English/Hindi voice synthesis to a <strong>slower kid-friendly pace</strong> of <code className="bg-stone-50 px-1 py-0.5 border rounded border-stone-200 text-orange-600 font-mono text-[10px]">0.75x</code>. This allows children between 3-7 years to effortlessly follow each Hindi dialogue.
                </div>
              </div>

              {/* Active Story Synopsis & Moral */}
              <div className="p-6 bg-stone-50/50 border-t border-stone-100 flex flex-col gap-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-5 bg-white rounded-2xl border border-stone-200/50 shadow-xs">
                    <span className="text-[10px] font-bold text-orange-600 uppercase tracking-widest block font-sans">Moral Lesson (सीख):</span>
                    <p className="text-base font-serif font-bold text-stone-900 mt-1 flex items-start gap-1.5 leading-relaxed">
                      <span className="text-base leading-none">🏆</span>
                      {activeStory.moralLessonHindi}
                    </p>
                    <p className="text-xs text-stone-400 italic mt-0.5 pl-5">{activeStory.moralLessonEnglish}</p>
                  </div>

                  <div className="p-5 bg-white rounded-2xl border border-stone-200/50 shadow-xs">
                    <span className="text-[10px] font-bold text-stone-400 uppercase tracking-widest block font-sans">Parenting Insight (मम्मी के लिए गाइड):</span>
                    <p className="text-xs text-stone-500 mt-1 leading-relaxed italic">
                      {activeStory.summary}
                    </p>
                  </div>
                </div>
              </div>

            </div>
          ) : (
            /* Tab 2: Pustakalay (Saved Stories Library) */
            <div className="bg-white p-6 rounded-[32px] border border-stone-100 shadow-xl shadow-stone-200/50 min-h-[480px] flex flex-col gap-6">
              <div className="border-b border-stone-100 pb-4">
                <h3 className="text-xl font-serif text-stone-900 flex items-center gap-2">
                  <Bookmark className="w-5 h-5 text-orange-550" />
                  Saved Stories Library (पुस्तकालय)
                </h3>
                <p className="text-xs text-stone-400 mt-1">
                  Replay previously created lessons saved locally in your browser cache.
                </p>
              </div>

              {savedStories.length === 0 ? (
                /* Library empty state scenario */
                <div className="flex flex-col items-center justify-center text-center p-12 bg-stone-50/50 rounded-2xl border border-dashed border-stone-200 flex-1 gap-4">
                  <div className="text-5xl select-none">📚</div>
                  <h4 className="text-sm font-semibold text-stone-700">No Stories Saved Yet (पुस्तकालय खाली है)</h4>
                  <p className="text-xs text-stone-400 max-w-sm">
                    Configure your child&apos;s behavior on the left panel and click &apos;Generate Story&apos; to begin creating lessons.
                  </p>
                  <button
                    onClick={() => {
                      setActiveStory(DEFAULT_STORY);
                      setActiveTab("story");
                    }}
                    className="px-5 py-2.5 bg-orange-50 hover:bg-orange-100 text-orange-700 border border-orange-200/50 rounded-full text-xs font-semibold uppercase tracking-wider cursor-pointer"
                  >
                    Load Chintu&apos;s Sample Story (चिंटू की कहानी)
                  </button>
                </div>
              ) : (
                /* Grid of saved stories */
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {savedStories.map((story) => (
                    <div
                      key={story.id}
                      onClick={() => handleOpenLibraryStory(story)}
                      className="bg-white hover:bg-orange-50/10 p-5 rounded-2xl border border-stone-100 relative group transition-all duration-300 cursor-pointer shadow-xs hover:shadow-md hover:-translate-y-0.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        {/* Moral theme emoji indicators */}
                        <div className="text-2xl bg-orange-50/60 p-2 rounded-xl border border-orange-100">
                          {story.dialogues?.[0]?.emoji || "👶"}
                        </div>

                        {/* Story Age indicators */}
                        <span className="text-[9px] font-bold uppercase tracking-wider bg-stone-50 px-2 py-0.5 border border-stone-100 rounded-full text-stone-500">
                          🧒 {story.ageGroup === AgeGroup.TODDLER ? "3-4 Yrs" : story.ageGroup === AgeGroup.PRE_SCHOOL ? "5-6 Yrs" : "7 Yrs"}
                        </span>
                      </div>

                      <h4 className="text-md font-serif font-bold text-stone-900 mt-3 leading-tight group-hover:text-orange-600 transition-colors">
                        {story.titleHindi}
                      </h4>
                      <p className="text-[10px] text-stone-400 font-sans italic mt-0.5">
                        {story.titleRoman}
                      </p>

                      <p className="text-xs text-stone-500 mt-2.5 line-clamp-2 leading-relaxed bg-stone-50/50 p-2.5 rounded-xl border border-stone-100/50 italic">
                        &quot;{story.moralLessonHindi || "खुशी-खुशी अच्छी बातें सीखना।"}&quot;
                      </p>

                      <div className="flex justify-between items-center mt-4 pt-3 border-t border-stone-100">
                        <span className="text-[10px] text-stone-400 font-mono font-medium">
                          📅 {new Date(story.createdAt).toLocaleDateString()}
                        </span>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={(e) => handleDeleteFromLibrary(story.id, e)}
                            className="p-1 px-2.5 text-red-500 hover:bg-red-50 hover:text-red-600 rounded-full text-[10px] font-semibold flex items-center gap-1 transition-all cursor-pointer"
                            title="Delete permanently from device"
                          >
                            <Trash2 className="w-3 h-3" />
                            Delete (हटाएं)
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </section>

      </main>

      {/* Decorative Wave Wave footer pattern */}
      <footer className="max-w-6xl mx-auto px-4 mt-16 border-t border-stone-100 pt-8 pb-12 text-center animate-fade-in">
        <p className="text-xs text-stone-500 font-medium flex items-center justify-center gap-1.5">
          <span>Dedicated to hardworking moms & their wonderful little kids</span>
          <span className="text-orange-500">❤️</span>
          <span>© Kahani Pitara Box</span>
        </p>
        <p className="text-[9px] font-mono tracking-wider uppercase text-stone-400 mt-1">
          Powered securely by Gemini • SpeechSynthesis optimized for iOS, MacOS, Android, and desktop browsers
        </p>
      </footer>
    </div>
  );
}
