export type PlanDay = {
  day: number;
  week: number;
  reading: string;
  title?: string;
  introduction?: string;
};

const weeklyReadings: string[][] = [
  ["Genesis 1–5","Genesis 6–10","Genesis 11; Job 1–4","Job 5–9","Job 10–14","Job 15–19"],
  ["Job 20–24","Job 25–29","Job 30–34","Job 35–39","Job 40–42; Genesis 12–13","Genesis 14–18"],
  ["Genesis 19–23","Genesis 24–28","Genesis 29–33","Genesis 34–38","Genesis 39–43","Genesis 44–48"],
  ["Genesis 49–50; Exodus 1–3","Exodus 4–8","Exodus 9–13","Exodus 14–18","Exodus 19–23","Exodus 24–28"],
  ["Exodus 29–33","Exodus 34–38","Exodus 39–40; Leviticus 1–3","Leviticus 4–8","Leviticus 9–13","Leviticus 14–18"],
  ["Leviticus 19–23","Leviticus 24–27; Numbers 1","Numbers 2–6","Numbers 7–11","Numbers 12–14; Psalm 90; Numbers 15","Numbers 16–20"],
  ["Numbers 21–25","Numbers 26–30","Numbers 31–35","Numbers 36; Deuteronomy 1–4","Deuteronomy 5–9","Deuteronomy 10–14"],
  ["Deuteronomy 15–19","Deuteronomy 20–24","Deuteronomy 25–29","Deuteronomy 30–34","Joshua 1–5","Joshua 6–10"],
  ["Joshua 11–15","Joshua 16–20","Joshua 21–24; Judges 1","Judges 2–6","Judges 7–11","Judges 12–16"],
  ["Judges 17–21","Ruth 1–4; 1 Samuel 1","1 Samuel 2–6","1 Samuel 7–11","1 Samuel 12–16","1 Samuel 17–20; Psalm 11"],
  ["Psalm 59; 1 Samuel 21–24","Psalms 56, 34, 142, 52, 54","Psalms 57, 63; 1 Samuel 25–27","1 Samuel 28–31; 1 Chronicles 1","1 Chronicles 2–6","1 Chronicles 7–10; 2 Samuel 1"],
  ["2 Samuel 2–5; 1 Chronicles 11","1 Chronicles 12; 2 Samuel 6–7; 1 Chronicles 13–14","1 Chronicles 15–17; Psalms 24, 15","Psalms 2, 110, 132; 2 Samuel 8–9","2 Samuel 10; 1 Chronicles 18–20; Psalm 60","2 Samuel 11–12; Psalms 51, 32; 2 Samuel 13"],
  ["2 Samuel 14–18","Psalms 3, 4, 55, 61–62","2 Samuel 19–23","2 Samuel 24; 1 Chronicles 21–24","1 Chronicles 25–29","Psalms 18, 30, 72, 1, 5"],
  ["Psalms 6–10","Psalms 12–14, 16–17","Psalms 19–23","Psalms 25–29","Psalms 31, 33, 35–37","Psalms 38–42"],
  ["Psalms 43–47","Psalms 48–50, 53, 58","Psalms 64–68","Psalms 69–71, 73–74","Psalms 75–79","Psalms 80–84"],
  ["Psalms 85–89","Psalms 91–95","Psalms 96–100","Psalms 101–105","Psalm 106; 1 Kings 1–4","2 Chronicles 1; Song of Solomon 1–4"],
  ["Song of Solomon 5–8; 1 Kings 5","1 Kings 6–9; 2 Chronicles 2","2 Chronicles 3–7","2 Chronicles 8; Proverbs 1–4","Proverbs 5–9","Proverbs 10–14"],
  ["Proverbs 15–19","Proverbs 20–24","Proverbs 25–29","Proverbs 30–31; 1 Kings 10–11; 2 Chronicles 9","Ecclesiastes 1–5","Ecclesiastes 6–10"],
  ["Ecclesiastes 11–12; 1 Kings 12–14","2 Chronicles 10–12; 1 Kings 15–16","2 Chronicles 13–16; 1 Kings 17","1 Kings 18–22","2 Chronicles 17–20; 2 Kings 1","2 Kings 2–6"],
  ["2 Kings 7–8; 2 Chronicles 21–22; Obadiah","Joel 1–3; 2 Kings 9–10","2 Kings 11–13; 2 Chronicles 23–24","2 Kings 14; 2 Chronicles 25; Jonah 1–3","Jonah 4; Amos 1–4","Amos 5–9"],
  ["2 Kings 15; 2 Chronicles 26–27; Hosea 1–2","Hosea 3–7","Hosea 8–12","Hosea 13–14; Isaiah 1–3","Isaiah 4–8","Isaiah 9–12; Micah 1"],
  ["Micah 2–6","Micah 7; 2 Kings 16–17; 2 Chronicles 28","2 Kings 18–20; 2 Chronicles 29–31","2 Chronicles 32; Isaiah 13–16","Isaiah 17–21","Isaiah 22–26"],
  ["Isaiah 27–31","Isaiah 32–36","Isaiah 37–41","Isaiah 42–46","Isaiah 47–51","Isaiah 52–56"],
  ["Isaiah 57–61","Isaiah 62–66","2 Kings 21; 2 Chronicles 33; Nahum 1–3","2 Kings 22–23; 2 Chronicles 34–35; Zephaniah 1","Zephaniah 2–3; Jeremiah 1–3","Jeremiah 4–8"],
  ["Jeremiah 9–12; Habakkuk 1","Habakkuk 2–3; Jeremiah 13–15","Jeremiah 16–20","Jeremiah 22–23, 25–26, 35","Jeremiah 36, 45–48","2 Kings 24; 2 Chronicles 36:1–10; Daniel 1–3"],
  ["Jeremiah 24, 27–30","Jeremiah 31, 49–51; Ezekiel 1","Ezekiel 2–6","Ezekiel 7–11","Ezekiel 12–16","Ezekiel 17–21"],
  ["Ezekiel 22–24; Jeremiah 21, 32","Jeremiah 33–34, 37–39","2 Kings 25; 2 Chronicles 36:11–21; Jeremiah 40–42","Jeremiah 43–44, 52; Lamentations 1–2","Lamentations 3–5; Ezekiel 25–26","Ezekiel 27–31"],
  ["Ezekiel 32–36","Ezekiel 37–41","Ezekiel 42–46","Ezekiel 47–48; Daniel 4, 7–8","Daniel 5–6, 9–11","Daniel 12; 2 Chronicles 36:22–23; Ezra 1–3"],
  ["Ezra 4; Haggai 1–2; Zechariah 1–2","Zechariah 3–7","Zechariah 8; Ezra 5–6; Zechariah 9–10","Zechariah 11–14; Esther 1","Esther 2–6","Esther 7–10; Ezra 7"],
  ["Ezra 8–10; Nehemiah 1–2","Nehemiah 3–7","Nehemiah 8–12","Nehemiah 13; Psalms 107–109, 111","Psalms 112–116","Psalms 117–118"],
  ["Psalm 119","Psalms 120–124","Psalms 125–129","Psalms 130–131, 133–135","Psalms 136–140","Psalms 141, 143–146"],
  ["Psalms 147–150; Malachi 1","Malachi 2–4"],
];

const introductions: Record<number, { title: string; introduction: string }> = {
  1: { title: "God's Creation and Humanity's Beginning", introduction: "The Bible opens by revealing God as the Creator of all things, bringing order, beauty and life into existence. We also encounter humanity's beginning, the entrance of sin and its early consequences. Pay attention to what these chapters reveal about God's nature and His relationship with humanity." },
  2: { title: "The Flood and God's Covenant", introduction: "Humanity's wickedness grows, but Noah finds favour with God and is instructed to build an ark. Through the flood, God's judgment and mercy are both brought into view, followed by His covenant with Noah. Notice God's response to human wickedness and His faithfulness in preserving life." },
  3: { title: "Human Ambition and Job's Testing", introduction: "The account of Babel shows humanity seeking to make a name for itself, while the opening chapters of Job introduce a man whose integrity is tested through deep suffering. These passages invite us to consider human pride, genuine devotion and the question of how we respond when life becomes difficult." },
  4: { title: "Job's Friends and the Weight of Suffering", introduction: "Job's suffering continues as his friends attempt to explain what has happened to him. Their words raise important questions about suffering, justice and the limits of human understanding. As you read, observe Job's struggle and his desire to bring his case before God." },
  5: { title: "Questions, Pain and Hope", introduction: "Job continues to express his anguish and wrestle with the brevity and difficulty of human life. His conversations with his friends reveal how painful and complicated suffering can be. Look closely at his questions, his longing for understanding and the glimpses of hope within his words." },
  6: { title: "Holding on in the Middle of the Struggle", introduction: "The conversations become more intense as Job's friends continue to challenge him and Job maintains his appeal. Even amid deep distress, Job expresses a remarkable declaration of confidence in his Redeemer. Reflect on what this passage teaches about faith, perseverance and hope." },
  7: { title: "The Limits of Human Wisdom", introduction: "Job's friends continue to insist on their understanding of suffering and justice, while Job maintains that his circumstances cannot be explained so simply. He wrestles with the apparent success of the wicked and the seeming silence of God. Notice the difference between human explanations and the deeper questions Job is bringing before God." },
  8: { title: "Longing for Justice and Understanding", introduction: "The conversations continue as Job reflects on God's greatness and the difficulty of understanding His ways. He also remembers the respect and purpose he once experienced in his life. Consider what these chapters reveal about God's majesty and the way suffering can change a person's circumstances without necessarily changing their integrity." },
  9: { title: "Remembering What Was Lost", introduction: "Job contrasts his former life with the pain and rejection he now experiences. Elihu enters the discussion, offering his own perspective on Job's words and God's justice. As you read, pay attention to the different voices in the conversation and how each attempts to understand suffering." },
  10: { title: "God's Greatness Beyond Human Understanding", introduction: "Elihu continues speaking about God's justice and greatness before God begins to answer Job from the whirlwind. Through questions about creation and the natural world, Job is confronted with the vastness of God's wisdom and power. Reflect on what it means to trust the Creator even when we do not have all the answers." },
  11: { title: "Restoration and the Call of Abraham", introduction: "Job responds to God's words with humility, and the book concludes with God's dealings with Job and his restoration. We then turn to Abram, whom God calls to leave his homeland and journey towards a land He will show him. Notice the movement from Job's encounter with God's sovereignty to Abram's response of faith and obedience." },
  12: { title: "God's Promise and Abraham's Journey of Faith", introduction: "Abram's journey continues through conflict, God's reaffirmation of His covenant, the birth of Ishmael and the promise that Sarah will bear a son. These chapters reveal God's faithfulness and His power to fulfil what He has promised. Pay attention to the covenant, the importance of faith and God's personal dealings with Abraham." },
};

export const planDays: PlanDay[] = weeklyReadings.flatMap((readings, weekIndex) =>
  readings.map((reading, dayIndex) => {
    const day = weeklyReadings.slice(0, weekIndex).reduce((count, week) => count + week.length, 0) + dayIndex + 1;
    const intro = introductions[day];
    return { day, week: weekIndex + 1, reading, ...(intro || {}) };
  }),
);

export const weekThemes: Record<number, string> = {
  1: "In the Beginning",
  2: "From the Depths to a Promise",
  3: "God's Promise and the Family of Abraham",
  4: "From Generations to a People",
  5: "The Journey Through the Wilderness",
  6: "Learning to Live as God's People",
  7: "Preparing to Enter the Promised Land",
  8: "Remembering God's Covenant",
  9: "Entering and Settling the Land",
  10: "The Time of the Judges",
  11: "The Rise of Israel's Kingdom",
  12: "David's Kingdom and Worship",
  13: "David's Later Years",
  14: "Songs of Trust and Worship",
  15: "Psalms of Praise and Prayer",
  16: "Psalms and the Wisdom of God",
  17: "The Kingdom and Songs of Love",
  18: "Wisdom for Everyday Life",
  19: "A Divided Kingdom",
  20: "Prophets and the Divided Kingdom",
  21: "Warnings and the Hope of Return",
  22: "The Prophets Speak",
  23: "The Message of Isaiah",
  24: "Hope, Warning and Renewal",
  25: "The Call to Return to God",
  26: "Exile and the Promise of Restoration",
  27: "The Fall of Jerusalem",
  28: "Hope Beyond Exile",
  29: "The Return and Rebuilding",
  30: "Rebuilding the Community",
  31: "Songs for the Journey",
  32: "Final Praise and Prophetic Hope",
};

export const milestoneAfterDay: Record<number, string> = {
  60: "Generals",
  126: "Veterans",
};
