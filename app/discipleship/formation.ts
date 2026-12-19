export type FormationModule = {title:string;goal:string;virtue:string;review:string};
export type FormationLesson = {title:string;virtue:string;refs:string[];teach:[string,string][];study:[string,string][];scenario:[string,string];practice:string[];reflect:string[];prayer:string;memory:string;quiz:[string,string[],number,string][]};
export const modules: FormationModule[] = [
  {
    "title": "The Gospel and Salvation",
    "goal": "Understand who God is, why humanity needs salvation, and what it means to respond to Jesus in repentance and faith.",
    "virtue": "Faith and gratitude",
    "review": "Explain the Gospel to a trusted believer in your own words: creation, sin, Christ, grace and response. Ask them to help you clarify anything you misunderstand."
  },
  {
    "title": "New Life and Identity",
    "goal": "Build a secure identity in Christ, understand baptism and communion, and learn the difference between acceptance and ongoing transformation.",
    "virtue": "Assurance and obedience",
    "review": "Share with a mature believer how your understanding of your identity is changing. Discuss baptism and communion with a local Christian fellowship if you have not done so."
  },
  {
    "title": "Knowing God Through Scripture",
    "goal": "Learn to read the Bible in context, recognize the big story of redemption and translate truth into faithful choices.",
    "virtue": "Teachability and discernment",
    "review": "Choose a passage you have not studied before. Apply observation, interpretation and application, then discuss your conclusions with someone who can offer biblical counsel."
  },
  {
    "title": "Prayer and Fellowship with God",
    "goal": "Develop an honest, sustainable rhythm of prayer, worship, gratitude and dependence on God.",
    "virtue": "Dependence and perseverance",
    "review": "Try a prayer rhythm for three days. Review what helped, what distracted you and how you can return to prayer without guilt or performance."
  },
  {
    "title": "The Holy Spirit and Christlike Character",
    "goal": "Understand the Spirit’s work and cultivate the fruit of the Spirit in ordinary relationships and decisions.",
    "virtue": "Love, humility and self-control",
    "review": "Ask a trusted person for gentle feedback about one character quality. Choose a practical way to grow in that area over the coming week."
  },
  {
    "title": "Holiness, Temptation and Resilience",
    "goal": "Develop practical responses to temptation, confession, forgiveness, suffering and setbacks through biblical hope.",
    "virtue": "Integrity, mercy and endurance",
    "review": "Prepare a realistic response plan for temptation and setbacks. Identify the Scripture, healthy boundaries and trusted support you can use."
  },
  {
    "title": "Life Together and Faithful Service",
    "goal": "Grow through Christian fellowship, discover ways to serve, and steward time, abilities and resources responsibly.",
    "virtue": "Generosity and service",
    "review": "Participate in a safe act of service with a Christian fellowship or community. Reflect on whom it helped and what you learned about serving without recognition."
  },
  {
    "title": "Witness and Making Disciples",
    "goal": "Share the Gospel with humility, model a faithful life and help others take their next steps toward Jesus.",
    "virtue": "Courage and compassion",
    "review": "Prepare a simple testimony and Gospel explanation, and identify one willing person you can encourage. Make a realistic plan for continued Scripture, prayer, fellowship and service."
  }
];
export const lessons: FormationLesson[] = [
  {
    "title": "Created to Know God",
    "virtue": "Reverence and gratitude",
    "refs": [
      "Genesis 1:26–31",
      "Psalm 103:8–19",
      "John 1:1–18"
    ],
    "teach": [
      [
        "God is the beginning",
        "The Bible begins with God, not with our needs or achievements. He is the Creator, distinct from creation, and the source of life. Genesis describes people as made in his image: human dignity is received before anything is achieved. God's authority is not disconnected from goodness; Psalm 103 describes his compassion, holiness and enduring mercy."
      ],
      [
        "God makes himself known",
        "John introduces the Word who was with God and was God, becoming flesh in Jesus Christ. Knowing God is not merely collecting ideas about him. Jesus reveals the Father, and his life shows us the character of the One we are learning to trust."
      ],
      [
        "A new centre for life",
        "When God becomes the centre, we begin to see work, relationships, choices and possessions differently. Worship is not limited to a church gathering; it includes how we treat people made in his image. Spiritual growth begins with responding to God's character, not with proving our own importance."
      ]
    ],
    "study": [
      [
        "Genesis 1:26–31",
        "What is shared by all human beings before anyone has achieved success, wealth or social position?"
      ],
      [
        "Psalm 103:8–19",
        "List three qualities of God and compare them with the way people sometimes imagine him."
      ],
      [
        "John 1:1–18",
        "What does John say about Jesus’ relationship to God and creation?"
      ]
    ],
    "scenario": [
      "A person feels worthless after losing a job. How might being made in God's image change the way you speak to them, without minimizing their practical difficulty?",
      "Affirm their God-given dignity, listen to their needs and offer practical support. Identity is not determined by employment or achievement."
    ],
    "practice": [
      "Set aside fifteen minutes to read Psalm 103 aloud or silently. Identify three ways God’s character invites a response of gratitude.",
      "Treat one person with deliberate kindness today, specifically because they are made in God's image rather than because they can benefit you."
    ],
    "reflect": [
      "What picture of God have I carried into my new faith? Which passage challenges or deepens it?",
      "Where have I measured my worth, or another person's worth, by achievement rather than dignity?"
    ],
    "prayer": "Creator and Father, help me know you as you have revealed yourself. Teach me reverence, gratitude and care for the people you created.",
    "memory": "John 1:14",
    "quiz": [
      [
        "What grounds human dignity in Genesis 1?",
        [
          "Social status",
          "Being made in God's image",
          "Personal success"
        ],
        1,
        "Genesis 1:26–27 places dignity in God’s creative act."
      ],
      [
        "How does John 1 describe Jesus?",
        [
          "Only a moral teacher",
          "A created angel",
          "The Word who became flesh"
        ],
        2,
        "John 1:1–18 connects the Word with God, creation and incarnation."
      ],
      [
        "Which response reflects the lesson?",
        [
          "Treating every person with dignity",
          "Honouring only influential people",
          "Basing worth on productivity"
        ],
        0,
        "God’s image gives every person dignity."
      ]
    ]
  },
  {
    "title": "Sin, the Cross and Grace",
    "virtue": "Humility and gratitude",
    "refs": [
      "Genesis 3:1–19",
      "Romans 3:21–26",
      "1 Corinthians 15:1–8",
      "Ephesians 2:1–10"
    ],
    "teach": [
      [
        "Our deepest problem",
        "Sin is more than isolated mistakes. Genesis 3 reveals distrust of God, disobedience, shame, hiding and damaged relationships. Romans explains that all have sinned; it leaves no room for the religious person to boast over others. Recognizing sin is not permission to despise yourself: it is an honest admission of our need for reconciliation."
      ],
      [
        "The death and resurrection of Jesus",
        "The Gospel centres on Jesus Christ dying for our sins and being raised. In Romans 3, God’s righteousness and grace meet in Christ; forgiveness is not God pretending wrongdoing does not matter. Jesus bears the cost of reconciliation. His resurrection affirms the hope of new life and the truth of the Gospel."
      ],
      [
        "Grace and good works",
        "Ephesians 2 describes salvation as grace received through faith, not our achievement. Yet God saves people for a life of good works. Obedience is neither a payment for acceptance nor an optional afterthought. A grateful believer grows in love because God has loved them first."
      ]
    ],
    "study": [
      [
        "Genesis 3:1–19",
        "Where do distrust, shame and blame appear in the story? How do they affect relationships?"
      ],
      [
        "Romans 3:21–26",
        "How does Paul relate God's righteousness, Christ and faith?"
      ],
      [
        "Ephesians 2:1–10",
        "Distinguish how we are saved from what we are saved to do."
      ]
    ],
    "scenario": [
      "A friend says, 'I am too bad for God to accept me; I must improve first.' How would you respond without dismissing the seriousness of sin?",
      "Acknowledge sin honestly and explain Christ’s sufficient death and resurrection. Invite them to receive grace through faith and turn toward a changed life rather than trying to earn forgiveness."
    ],
    "practice": [
      "Draw two columns: 'Trying to earn acceptance' and 'Responding to grace'. Write two everyday examples in each.",
      "Explain the Gospel in four sentences using sin, the cross, resurrection and grace; read 1 Corinthians 15:1–8 again afterward."
    ],
    "reflect": [
      "What am I tempted to rely on for acceptance before God?",
      "How can gratitude for grace change one decision I make today?"
    ],
    "prayer": "Jesus, thank you for dying and rising for us. Give me honesty about sin and confidence in your grace; teach me to respond with obedience.",
    "memory": "Ephesians 2:8–10",
    "quiz": [
      [
        "What is central in Paul’s Gospel summary?",
        [
          "Christ died and rose again",
          "Personal prosperity",
          "Earning salvation through religious work"
        ],
        0,
        "See 1 Corinthians 15:1–4."
      ],
      [
        "What is the relationship of good works to salvation?",
        [
          "They purchase salvation",
          "They are irrelevant to following Jesus",
          "They are the fruit of God’s saving grace"
        ],
        2,
        "Ephesians 2:8–10 distinguishes gift from fruit."
      ],
      [
        "What does Romans 3 teach about human sin?",
        [
          "Only some groups need grace",
          "All have sinned",
          "Good intentions remove guilt automatically"
        ],
        1,
        "Romans 3:23 applies the need for grace to all."
      ]
    ]
  },
  {
    "title": "Repentance, Faith and Lordship",
    "virtue": "Surrender and trust",
    "refs": [
      "Mark 1:14–20",
      "Luke 19:1–10",
      "Romans 10:8–13",
      "Luke 9:23–25"
    ],
    "teach": [
      [
        "Turning toward Jesus",
        "Repentance means a changed direction: turning from sin toward God. It is more than regret over consequences. Jesus announces the Kingdom and calls people to repent and believe. This is personal: we respond to the King himself, not merely to a moral programme."
      ],
      [
        "Faith rests in a person",
        "Biblical faith is trust in Jesus Christ, not confidence that everything will happen according to our wishes. Romans 10 connects confession of Jesus as Lord with belief in his resurrection. Our trust expresses itself in allegiance; we surrender our right to define good and evil entirely on our own terms."
      ],
      [
        "Fruit without perfectionism",
        "Zacchaeus illustrates a response that reaches his possessions and relationships. Jesus’ call to take up the cross reminds us that discipleship may be costly. A new believer will still need to grow; the goal is a truthful, teachable direction, not instantaneous perfection. When you stumble, return to Christ rather than abandon the journey."
      ]
    ],
    "study": [
      [
        "Mark 1:14–20",
        "What does Jesus announce, and what does he ask people to do?"
      ],
      [
        "Luke 19:1–10",
        "Which concrete changes follow Zacchaeus’s encounter with Jesus?"
      ],
      [
        "Luke 9:23–25",
        "What does following Jesus require when personal desires conflict with his teaching?"
      ]
    ],
    "scenario": [
      "You recognize an old dishonest habit but feel tempted to hide it because admitting it might cost you. What might repentance look like?",
      "Name the wrongdoing before God, stop the dishonest action, seek wise support and make appropriate restitution where possible and safe. Do not mistake secrecy or shame for repentance."
    ],
    "practice": [
      "Identify one concrete area where following Jesus requires a change of direction. Choose one step that is realistic and safe.",
      "Talk to a trusted Christian about what repentance and faith mean; ask them to pray with you if you are comfortable."
    ],
    "reflect": [
      "What is the difference between fear of consequences and turning toward God because I trust him?",
      "Where does my understanding of Jesus as Lord need to become practical?"
    ],
    "prayer": "Lord Jesus, I turn toward you. Help me trust you with my decisions and give me courage to obey even when it costs me.",
    "memory": "Romans 10:9",
    "quiz": [
      [
        "What is repentance?",
        [
          "Merely feeling embarrassed",
          "Turning from sin toward God",
          "Never making another mistake"
        ],
        1,
        "Mark 1 connects repentance with believing the good news."
      ],
      [
        "What does Romans 10 emphasize?",
        [
          "Jesus as Lord and his resurrection",
          "Avoiding difficult conversations",
          "Faith in our own determination"
        ],
        0,
        "Romans 10:9 connects confession and belief."
      ],
      [
        "What illustrates Zacchaeus’s response?",
        [
          "Remaining unchanged",
          "Public status alone",
          "Concrete change involving his possessions and others"
        ],
        2,
        "Luke 19:8 shows restitution and generosity."
      ]
    ]
  },
  {
    "title": "Assurance, Adoption and Belonging",
    "virtue": "Security and gratitude",
    "refs": [
      "Romans 8:1–17",
      "John 10:27–30",
      "1 John 5:11–13",
      "Ephesians 1:3–14"
    ],
    "teach": [
      [
        "Accepted in Christ",
        "A new believer may confuse fluctuating feelings with the reality of God's promise. Romans 8 begins with freedom from condemnation for those in Christ and describes the Spirit's work of adoption. Belonging is not grounded in a flawless record or an especially emotional worship experience."
      ],
      [
        "Children rather than strangers",
        "Adoption describes belonging to God's family, with the freedom to approach him as Father. This does not erase the pain of imperfect human families or mean all struggles disappear. It means we learn our identity from God's revealed character rather than from the failures or approval of people."
      ],
      [
        "Walking with assurance",
        "Assurance is a confidence that comes from God’s testimony about his Son. It supports obedience rather than undermining it. When guilt, doubt or a difficult season arrives, return to Scripture, prayer and wise Christian counsel. Questions can be brought to God honestly; a person need not manufacture certainty by suppressing every question."
      ]
    ],
    "study": [
      [
        "Romans 8:1–17",
        "How does Paul compare life under condemnation, slavery and adoption?"
      ],
      [
        "John 10:27–30",
        "What images of care and security does Jesus use?"
      ],
      [
        "1 John 5:11–13",
        "What does John identify as the foundation of assurance?"
      ]
    ],
    "scenario": [
      "You feel spiritually distant after a difficult week and conclude that God must have rejected you. What would you do next?",
      "Return to the promises of Scripture, pray honestly, and distinguish real sin needing confession from feelings of rejection. Seek wise support if distress persists."
    ],
    "practice": [
      "Read Romans 8:1–17 slowly, noting the words that describe your relationship to God in Christ.",
      "Replace one habitual self-condemning statement with a truthful statement drawn from the passage, without denying any responsibility you need to take."
    ],
    "reflect": [
      "What tends to make me doubt God's love? How does the passage address it?",
      "How would security in Christ change my approach to correction and failure?"
    ],
    "prayer": "Father, teach me to rest in your promises and to live as a loved child who responds to you in obedience.",
    "memory": "1 John 5:11–13",
    "quiz": [
      [
        "What is assurance grounded in?",
        [
          "A constant strong feeling",
          "God's testimony concerning his Son",
          "A perfect personal record"
        ],
        1,
        "1 John points to the life God gives in his Son."
      ],
      [
        "What relationship does Romans 8 describe?",
        [
          "Adoption as God's children",
          "A competition for acceptance",
          "Independence from God"
        ],
        0,
        "Romans 8:15–17 describes the Spirit of adoption."
      ],
      [
        "A helpful response to doubt is to:",
        [
          "Hide all questions",
          "Assume spiritual rejection",
          "Return honestly to Scripture and prayer"
        ],
        2,
        "God’s promises and wise support help us process doubt."
      ]
    ]
  },
  {
    "title": "Baptism, Communion and Public Faith",
    "virtue": "Obedience and remembrance",
    "refs": [
      "Matthew 28:18–20",
      "Romans 6:1–11",
      "Acts 2:37–47",
      "1 Corinthians 11:23–29"
    ],
    "teach": [
      [
        "An embodied commitment",
        "Jesus commissions his followers to make disciples, baptize and teach them to obey. Romans 6 connects baptism with Christ's death and resurrection, pointing to the believer’s new life. Baptism is not a badge of superiority; it is an important act of obedience connected to the Gospel."
      ],
      [
        "Remembering Christ together",
        "In 1 Corinthians 11, Paul passes on the meal Jesus instituted and urges the church to remember his death. Communion calls attention to Christ rather than to personal achievement. The context also challenges division and disregard for others; remembering Christ should deepen love within his body."
      ],
      [
        "Taking the next step wisely",
        "Christians have different practices concerning baptism and communion. This course teaches the passages and encourages you to discuss questions with a trustworthy Bible-centred local fellowship. Do not feel pressured to imitate an unfamiliar practice unexplained; seek understanding, guidance and willingness to obey."
      ]
    ],
    "study": [
      [
        "Matthew 28:18–20",
        "What place do baptism and teaching have in the commission?"
      ],
      [
        "Romans 6:1–11",
        "How does Paul connect Christ’s death and resurrection with new life?"
      ],
      [
        "1 Corinthians 11:23–29",
        "What is remembered and proclaimed in the meal?"
      ]
    ],
    "scenario": [
      "A new believer is unsure what baptism means and fears asking because others seem to know already. How can you encourage them?",
      "Invite honest questions, open the relevant Scriptures together, and encourage a conversation with responsible local church leadership."
    ],
    "practice": [
      "If you have not been baptized or do not understand your baptism, arrange a non-pressured conversation with a trusted local Christian leader.",
      "Read 1 Corinthians 11 and note one way remembrance of Christ should influence relationships in the church."
    ],
    "reflect": [
      "What do baptism and communion direct my attention to?",
      "What questions about these practices do I want to ask a mature believer?"
    ],
    "prayer": "Jesus, help me remember your sacrifice and respond openly, thoughtfully and faithfully to your commands.",
    "memory": "Romans 6:4",
    "quiz": [
      [
        "What does Romans 6 connect baptism to?",
        [
          "A contest for spirituality",
          "Christ’s death and resurrection",
          "Financial giving"
        ],
        1,
        "Romans 6:3–4 points to new life in Christ."
      ],
      [
        "What is proclaimed through communion?",
        [
          "Our personal achievements",
          "The leaders’ authority",
          "The Lord’s death until he comes"
        ],
        2,
        "1 Corinthians 11:26 states the focus."
      ],
      [
        "What is a wise response to questions about practice?",
        [
          "Seek Scripture and trustworthy local guidance",
          "Pretend to understand",
          "Pressure others"
        ],
        0,
        "Questions deserve biblical, responsible guidance."
      ]
    ]
  },
  {
    "title": "Transformation and a Renewed Mind",
    "virtue": "Teachability and consistency",
    "refs": [
      "Romans 12:1–2",
      "Ephesians 4:17–32",
      "Colossians 3:1–17",
      "Philippians 1:3–6"
    ],
    "teach": [
      [
        "Grace leads to transformation",
        "The Christian life begins with grace and continues with God’s transforming work. Romans 12 calls believers to offer their lives to God and have their minds renewed. Sanctification describes growth in holiness; it is not a competing method of salvation or a reason to judge how quickly another person grows."
      ],
      [
        "Putting off and putting on",
        "Ephesians 4 makes transformation concrete: replace falsehood with truth, destructive speech with words that build up, and bitterness with kindness. This pattern exposes the weakness of simply saying 'stop doing wrong'. We also need a positive replacement, supported by God's Word and the Spirit."
      ],
      [
        "The long view",
        "Colossians 3 describes virtues that protect relationships and points believers to Christ's peace and Word. Spiritual formation takes practice through real circumstances. Philippians encourages confidence in God's ongoing work. Make specific choices, review them honestly, and seek support rather than expecting a single emotional moment to change every habit."
      ]
    ],
    "study": [
      [
        "Romans 12:1–2",
        "What change takes place in the mind and what is its purpose?"
      ],
      [
        "Ephesians 4:25–32",
        "Identify three pairs of old behaviour and new behaviour."
      ],
      [
        "Colossians 3:12–17",
        "What role do love, gratitude and the Word have in the new life?"
      ]
    ],
    "scenario": [
      "A person wants to stop harsh speech but keeps repeating it when tired. What is a realistic Christian response?",
      "Confess harmful speech and make amends, identify the trigger, plan a pause and replace harsh words with truthful, constructive ones. Seek accountability if needed."
    ],
    "practice": [
      "Choose one 'put off/put on' pair from Ephesians 4. Write the trigger, replacement action and a person who can encourage you.",
      "Practise the replacement at least once before completing your reflection; if you fail, consider what you can adjust rather than pretending success."
    ],
    "reflect": [
      "Which habit is God’s Word confronting?",
      "What support and specific replacement action could make a lasting difference?"
    ],
    "prayer": "Lord, renew my mind and make my everyday choices reflect the new life you give.",
    "memory": "Romans 12:1–2",
    "quiz": [
      [
        "Renewal in Romans 12 involves:",
        [
          "Transformation of the mind",
          "External appearances only",
          "Seeking everyone’s approval"
        ],
        0,
        "Paul calls for transformation rather than conformity."
      ],
      [
        "What does Ephesians 4 teach about speech?",
        [
          "Words never matter",
          "Speak in ways that build up",
          "Never speak about hard things"
        ],
        1,
        "Ephesians 4:29 calls for speech that benefits hearers."
      ],
      [
        "Which represents a healthy approach to growth?",
        [
          "Expecting perfection immediately",
          "Comparing ourselves with others",
          "Practising obedient replacements and receiving grace"
        ],
        2,
        "Growth is lived faithfully over time."
      ]
    ]
  },
  {
    "title": "Scripture as the Story of God's Redemption",
    "virtue": "Wonder and discernment",
    "refs": [
      "Genesis 12:1–3",
      "Luke 24:13–27",
      "2 Timothy 3:14–17",
      "Revelation 21:1–5"
    ],
    "teach": [
      [
        "One story, many books",
        "The Bible is a collection of books of different genres written across history. Its overarching story moves from creation and human rebellion through God's covenant promises, Israel, Jesus' life, death and resurrection, the church and the hope of new creation. Genesis 12 shows God's promise of blessing reaching beyond Abraham's own family."
      ],
      [
        "Reading in light of Christ",
        "On the road to Emmaus Jesus explains how the Scriptures point toward his suffering and glory. This matters because passages belong to their historical and literary settings while contributing to a larger story. We should not force every verse into a private prediction or ignore the people to whom it was originally spoken."
      ],
      [
        "Equipped for faithful living",
        "Second Timothy 3 describes Scripture as useful for teaching, correction and training. Its purpose is not simply to win arguments or gather interesting facts. Read to know God, understand his truth and become equipped for faithful living. Questions about difficult texts are an opportunity for careful study, not a reason to invent easy answers."
      ]
    ],
    "study": [
      [
        "Genesis 12:1–3",
        "Who is promised blessing, and how far is that blessing intended to reach?"
      ],
      [
        "Luke 24:13–27",
        "What did the disciples misunderstand, and what did Jesus explain?"
      ],
      [
        "2 Timothy 3:14–17",
        "What purposes of Scripture are named?"
      ]
    ],
    "scenario": [
      "Someone treats a verse written in a particular historical situation as an automatic guarantee of personal success. How would you help them read wisely?",
      "Read the surrounding passage, identify its audience and purpose, and distinguish the historical promise from the faithful principle that applies today."
    ],
    "practice": [
      "Make a simple timeline of the Bible story: creation, fall, covenant, Israel, Christ, church and new creation.",
      "Read Luke 24 and identify a way the larger story helps you understand the Gospel."
    ],
    "reflect": [
      "Do I tend to read isolated verses or whole passages?",
      "How can I approach unfamiliar biblical books with patience and curiosity?"
    ],
    "prayer": "God, open my understanding as I read your Word. Help me see its truth in context and respond faithfully.",
    "memory": "2 Timothy 3:16–17",
    "quiz": [
      [
        "What does Luke 24 show about Scripture?",
        [
          "It serves only as private prediction",
          "Jesus explains its witness to his suffering and glory",
          "Its context is irrelevant"
        ],
        1,
        "Luke 24:25–27 connects the Scriptures to Christ."
      ],
      [
        "Which is a purpose of Scripture in 2 Timothy 3?",
        [
          "Training in righteousness",
          "Guaranteeing material wealth",
          "Avoiding correction"
        ],
        0,
        "Paul describes Scripture as equipping believers."
      ],
      [
        "What is a sound practice?",
        [
          "Ignore original audiences",
          "Force every verse to mean the same thing",
          "Read passages in their setting and broader biblical story"
        ],
        2,
        "Context protects us from misapplication."
      ]
    ]
  },
  {
    "title": "How to Study a Passage",
    "virtue": "Patience and honesty",
    "refs": [
      "Acts 17:10–12",
      "Nehemiah 8:1–12",
      "James 1:19–25"
    ],
    "teach": [
      [
        "Observe before interpreting",
        "Ask what the passage actually says. Who speaks? Who receives the message? What repeated words, actions, contrasts or connections appear? Observation slows down assumptions. In Acts 17, the Bereans examine Scripture rather than simply accepting even an impressive speaker’s claims."
      ],
      [
        "Interpret responsibly",
        "Ask what the passage means in its literary and historical setting. Compare translations when a phrase is unclear, check the surrounding verses and distinguish narrative description from instruction. Nehemiah 8 depicts the people receiving explanation so that they understand. Seek trustworthy help when the text is difficult, and be willing to say you do not yet know."
      ],
      [
        "Apply without distortion",
        "Only after understanding should you ask how the passage calls you to respond. James urges believers to do what the Word says. An application can be specific to your situation while remaining faithful to the passage's meaning. Choose one response that is concrete, realistic and grounded in the text rather than a desired conclusion."
      ]
    ],
    "study": [
      [
        "Acts 17:10–12",
        "How did the Bereans respond to new teaching?"
      ],
      [
        "Nehemiah 8:1–12",
        "What helped listeners understand the words read to them?"
      ],
      [
        "James 1:19–25",
        "What comparison does James make about hearing without doing?"
      ]
    ],
    "scenario": [
      "A popular teaching is accompanied by one isolated verse. What three questions should you ask before sharing it?",
      "What does the whole passage say? What did it mean in its original setting? Does the proposed application follow from that meaning and the wider teaching of Scripture?"
    ],
    "practice": [
      "Study James 1:19–25 using three headings: Observe, Interpret, Apply. Record at least two observations, one interpretation and one concrete action in your own notebook.",
      "Return to your notes after practising the action; adjust your interpretation if you notice that it was based on an assumption."
    ],
    "reflect": [
      "Which step of studying Scripture do I most often rush?",
      "What did I learn from allowing the passage to correct my initial assumptions?"
    ],
    "prayer": "Lord, give me a teachable heart and the discipline to handle your Word honestly.",
    "memory": "James 1:22",
    "quiz": [
      [
        "What should generally come before interpretation?",
        [
          "Personal application",
          "Observation of the text",
          "Agreement with a speaker"
        ],
        1,
        "Start by seeing what the passage says."
      ],
      [
        "What made the Bereans noteworthy?",
        [
          "They examined the Scriptures",
          "They rejected every teacher",
          "They preferred opinions to evidence"
        ],
        0,
        "Acts 17:11 describes their examination."
      ],
      [
        "A faithful application should:",
        [
          "Ignore the meaning of the passage",
          "Only reflect our preferences",
          "Follow from the passage’s meaning and become concrete"
        ],
        2,
        "James calls for informed, practical obedience."
      ]
    ]
  },
  {
    "title": "Memorizing, Meditating and Obeying",
    "virtue": "Faithfulness",
    "refs": [
      "Psalm 1:1–6",
      "Joshua 1:1–9",
      "Matthew 7:24–27",
      "Colossians 3:16–17"
    ],
    "teach": [
      [
        "Truth carried into life",
        "Psalm 1 pictures a person delighting in God's instruction and reflecting on it consistently. Biblical meditation is attentive reflection on God's Word rather than an attempt to empty the mind or force a particular experience. It helps truth remain present when you face pressures away from your reading space."
      ],
      [
        "Memory with understanding",
        "Joshua is commanded to meditate on the law so that he may act faithfully in the role God has given him. Memorizing verses is useful when the meaning is understood; without context, memorized words can easily become slogans. Read the whole passage, choose a key verse, and learn it slowly in a translation you understand."
      ],
      [
        "A foundation that endures",
        "Jesus compares the one who hears and does his words to a builder on rock. Both houses face storms; the difference is their foundation. A daily Bible routine is valuable, but its purpose is a life that increasingly obeys Jesus. When you miss a reading day, return without shame and resume deliberate practice."
      ]
    ],
    "study": [
      [
        "Psalm 1:1–6",
        "What images describe the difference between a rooted life and an unstable life?"
      ],
      [
        "Joshua 1:1–9",
        "Why is Joshua instructed to meditate? What specific context should we remember?"
      ],
      [
        "Matthew 7:24–27",
        "What do both builders experience, and what distinguishes them?"
      ]
    ],
    "scenario": [
      "You maintained a Bible reading streak but ignored a clear opportunity to reconcile with someone. What is the next faithful step?",
      "Recognize that consistency is a tool, not the goal. Consider a safe, honest step toward reconciliation and seek advice if needed."
    ],
    "practice": [
      "Choose one verse from today’s passages. Read the surrounding paragraph and explain the verse in your own words.",
      "Repeat the verse at three points in your day, then identify a decision where it can guide your response."
    ],
    "reflect": [
      "Where has a Bible reading habit shaped real behaviour?",
      "How can I resume Scripture faithfully after interruptions without treating a streak as my spiritual worth?"
    ],
    "prayer": "Lord, let your Word take root in me and guide my choices even when no one is watching.",
    "memory": "Psalm 1:2–3",
    "quiz": [
      [
        "What is biblical meditation here?",
        [
          "Attentive reflection on God's Word",
          "Avoiding thinking altogether",
          "A guarantee of no difficulties"
        ],
        0,
        "Psalm 1 describes delight and reflection on God’s instruction."
      ],
      [
        "What distinguished the wise builder?",
        [
          "Having no storm",
          "Hearing and doing Jesus’ words",
          "Having a larger house"
        ],
        1,
        "Matthew 7 describes both houses facing storms."
      ],
      [
        "A Bible-reading streak is best viewed as:",
        [
          "The measure of salvation",
          "A reason to judge others",
          "A helpful habit that supports obedience"
        ],
        2,
        "Consistent reading serves growth, not a verdict on faith."
      ]
    ]
  },
  {
    "title": "The Pattern Jesus Gave for Prayer",
    "virtue": "Dependence",
    "refs": [
      "Matthew 6:5–15",
      "Luke 11:1–13",
      "Psalm 145:8–19"
    ],
    "teach": [
      [
        "Prayer is relationship",
        "Jesus contrasts sincere prayer with a performance intended to impress observers. He teaches believers to approach God as Father, not as a machine that responds to the right words or a distant authority who has to be manipulated. Relationship allows both reverence and trust."
      ],
      [
        "Learning the Lord's Prayer",
        "Jesus begins with God's name, kingdom and will, then teaches requests for daily bread, forgiveness and deliverance. This order reorients us: God’s glory before self-interest, dependence rather than self-sufficiency, and reconciliation rather than bitterness. The prayer can be used directly or as a pattern for your own sincere words."
      ],
      [
        "Asking with trust",
        "In Luke 11 Jesus encourages persistence and confidence in the Father’s goodness. This does not give us control over the timing or exact form of an answer. We bring real needs before God while remaining willing to obey him. Prayer becomes a daily place to remember whose kingdom we belong to."
      ]
    ],
    "study": [
      [
        "Matthew 6:5–15",
        "What kinds of prayer does Jesus warn against, and what priorities does he teach?"
      ],
      [
        "Luke 11:1–13",
        "How does Jesus use the picture of a parent to encourage trust?"
      ],
      [
        "Psalm 145:8–19",
        "What aspects of God's character support sincere prayer?"
      ]
    ],
    "scenario": [
      "You feel your prayer is not impressive enough because another Christian uses sophisticated words. What would Jesus' teaching suggest?",
      "Speak to God honestly and reverently. The value of prayer is not determined by eloquence or by who is watching."
    ],
    "practice": [
      "Pray through each petition of the Lord’s Prayer in your own words; take time to pause rather than hurry.",
      "Choose a simple time and place to return to prayer tomorrow. Bring one genuine concern and one reason for gratitude."
    ],
    "reflect": [
      "Which part of the Lord's Prayer most challenges my priorities?",
      "What would honest rather than performative prayer look like in my daily life?"
    ],
    "prayer": "Father, teach me to honour your name, seek your kingdom and trust you for my daily needs.",
    "memory": "Matthew 6:9–13",
    "quiz": [
      [
        "Jesus warns against praying primarily to:",
        [
          "Seek God",
          "Impress people",
          "Bring real needs"
        ],
        1,
        "Matthew 6:5 challenges performative prayer."
      ],
      [
        "What comes first in the prayer’s pattern?",
        [
          "Our personal status",
          "A long list of possessions",
          "God’s name and kingdom"
        ],
        2,
        "Matthew 6:9–10 begins with God’s honour and will."
      ],
      [
        "Trust in prayer means:",
        [
          "Bringing needs while depending on God’s wisdom",
          "Controlling every outcome",
          "Never asking for help"
        ],
        0,
        "Luke 11 encourages trust in the Father."
      ]
    ]
  },
  {
    "title": "Praying Through Gratitude, Lament and Intercession",
    "virtue": "Honesty and compassion",
    "refs": [
      "Psalm 13",
      "Psalm 100",
      "Philippians 4:4–9",
      "1 Timothy 2:1–4"
    ],
    "teach": [
      [
        "Permission to be honest",
        "Psalm 13 begins with unanswered questions and distress, yet the psalmist moves toward trust. Lament is not the absence of faith; it is the practice of bringing suffering and confusion to God instead of hiding them. We need not pretend that grief, disappointment or fear are absent."
      ],
      [
        "Gratitude redirects attention",
        "Psalm 100 calls God's people to thanksgiving. Gratitude does not deny injustice or loss; it remembers God's goodness even while we ask for change. Philippians 4 encourages prayer with thanksgiving and thoughtful attention to what is good. Prayer and practical support can work together when life is difficult."
      ],
      [
        "Standing with others",
        "Intercession means praying for others and not only for ourselves. First Timothy 2 widens the scope of prayer to all kinds of people, including those in authority. Pray for God's wisdom, mercy and justice, and look for a practical response when you have the ability to help. Keep others’ sensitive stories private."
      ]
    ],
    "study": [
      [
        "Psalm 13",
        "Find the psalmist's complaint, request and expression of trust."
      ],
      [
        "Philippians 4:4–9",
        "How are prayer, thanksgiving and the focus of the mind connected?"
      ],
      [
        "1 Timothy 2:1–4",
        "For whom does Paul encourage prayer, and why?"
      ]
    ],
    "scenario": [
      "A grieving person tells you that they cannot find a reason to rejoice today. What might Christlike support look like?",
      "Listen without forcing cheerfulness; acknowledge the pain, pray if they welcome it and offer practical support. Lament can be a faithful response."
    ],
    "practice": [
      "Pray in four movements: worship, honest lament or concern, thanksgiving and intercession for someone else.",
      "Follow up one intercessory prayer with a respectful act of support, such as a message or practical help they welcome."
    ],
    "reflect": [
      "What emotions am I tempted to hide in prayer?",
      "How could prayer for another person change my behaviour toward them?"
    ],
    "prayer": "Father, receive my honest concerns and grow my compassion. Teach me to thank you and pray for others with humility.",
    "memory": "Philippians 4:6–7",
    "quiz": [
      [
        "Psalm 13 shows that prayer can include:",
        [
          "Honest lament and trust",
          "Only happy feelings",
          "Silence about suffering"
        ],
        0,
        "The psalmist brings pain and requests to God."
      ],
      [
        "What accompanies prayer in Philippians 4?",
        [
          "Pressure on others",
          "Thanksgiving",
          "Guarantees of immediate relief"
        ],
        1,
        "Paul connects prayer and thanksgiving."
      ],
      [
        "A healthy expression of intercession is:",
        [
          "Sharing private details publicly",
          "Forcing unwanted help",
          "Praying and offering respectful care"
        ],
        2,
        "Compassion respects privacy and willingness."
      ]
    ]
  },
  {
    "title": "A Sustainable Rhythm of Fellowship",
    "virtue": "Perseverance and attentiveness",
    "refs": [
      "Mark 1:32–39",
      "Luke 5:15–16",
      "John 15:1–11",
      "1 Thessalonians 5:16–24"
    ],
    "teach": [
      [
        "Jesus made room for prayer",
        "The Gospels describe Jesus withdrawing to pray even when ministry demands were substantial. This teaches that fruitful service and fellowship with God are not rivals. We may not have the same circumstances or amount of time, but we can make space for a relationship that shapes the rest of life."
      ],
      [
        "Abiding rather than striving",
        "John 15 uses the vine and branches to describe dependence on Jesus. Fruit grows through abiding in him, not merely through determined self-improvement. His words, love and commands shape the relationship. The lesson is not that every quiet time produces a powerful feeling; abiding involves ongoing trust and obedience."
      ],
      [
        "A rhythm suited to real life",
        "Paul calls for continuing prayer, gratitude and discernment. Begin with a realistic daily rhythm: Scripture, a period of prayer, one practical response and a brief evening review. Adjust for work, school, caregiving and illness. If a day is missed, return. A disciplined rhythm should cultivate love and dependence, not anxiety about a schedule."
      ]
    ],
    "study": [
      [
        "Mark 1:32–39",
        "How did Jesus make room for prayer amid competing needs?"
      ],
      [
        "John 15:1–11",
        "What does the vine illustration teach about fruit and dependence?"
      ],
      [
        "1 Thessalonians 5:16–24",
        "Which practices and promises help believers persist?"
      ]
    ],
    "scenario": [
      "A shift worker struggles to maintain a fixed morning devotional routine. Is the only solution to wake very early regardless of their needs?",
      "Choose a sustainable time connected to an existing routine. The goal is faithful attention to God, not copying another person's schedule or neglecting necessary rest."
    ],
    "practice": [
      "Choose a realistic prayer and Scripture rhythm for the next three days. Attach it to something you already do, such as after breakfast or before a shift.",
      "Review the rhythm after trying it: keep what helped, remove one avoidable distraction and plan how to restart after interruptions."
    ],
    "reflect": [
      "What competes most strongly for my attention?",
      "How can a rhythm of prayer become a place of dependence instead of another source of performance pressure?"
    ],
    "prayer": "Jesus, teach me to abide in you. Help me build faithful habits that nourish love, prayer and obedience.",
    "memory": "John 15:5",
    "quiz": [
      [
        "The vine illustration teaches:",
        [
          "Fruit comes through dependence on Jesus",
          "Fruit is produced by status",
          "Every day must feel emotionally intense"
        ],
        0,
        "John 15 describes branches depending on the vine."
      ],
      [
        "A sustainable daily rhythm should:",
        [
          "Ignore necessary rest",
          "Fit real life and return after interruptions",
          "Prove superiority"
        ],
        1,
        "Habits serve communion with God rather than comparison."
      ],
      [
        "What do the Gospels show Jesus doing amid demands?",
        [
          "Avoiding every responsibility",
          "Seeking applause",
          "Withdrawing to pray"
        ],
        2,
        "Mark 1 and Luke 5 show Jesus making room for prayer."
      ]
    ]
  },
  {
    "title": "Who the Holy Spirit Is and What He Does",
    "virtue": "Dependence and discernment",
    "refs": [
      "John 14:15–27",
      "John 16:5–15",
      "Acts 1:4–8",
      "Romans 8:5–17"
    ],
    "teach": [
      [
        "God present with his people",
        "Jesus promises the Helper who will remain with his followers. The Holy Spirit is not a technique or an impersonal power to possess. Scripture describes him teaching, testifying concerning Christ, convicting, leading and empowering believers. He draws attention to Jesus and helps believers walk in God's truth."
      ],
      [
        "New life and dependence",
        "Romans 8 connects the Spirit with life, adoption and a changed direction. Following Jesus is not simply trying harder through human effort. We depend on God while actively responding in obedience. The Spirit's work does not remove our responsibility for choices or guarantee that every personal impression comes from him."
      ],
      [
        "Discernment with humility",
        "John 16 explains that the Spirit glorifies Christ. Test spiritual claims against Scripture and wise, accountable Christian counsel. Be cautious of claims that demand unquestioning allegiance to a person or promise control over God. Believers may understand particular spiritual experiences differently; we can remain grounded in the explicit teaching of Scripture and the fruit it produces."
      ]
    ],
    "study": [
      [
        "John 14:15–27",
        "What does Jesus promise about the Helper and his relationship to believers?"
      ],
      [
        "John 16:5–15",
        "How does Jesus describe the Spirit's work in relation to truth and himself?"
      ],
      [
        "Acts 1:4–8",
        "For what purpose do the disciples receive power?"
      ]
    ],
    "scenario": [
      "Someone says God told them that you must obey their personal instructions without asking questions. What is a wise response?",
      "Do not accept unquestioned authority. Compare claims with Scripture, seek independent wise counsel, and maintain appropriate boundaries."
    ],
    "practice": [
      "Read John 14 and John 16, listing five actions associated with the Holy Spirit.",
      "Pray before a difficult decision; compare possible actions with Scripture and seek wise counsel where needed."
    ],
    "reflect": [
      "Have I thought of the Holy Spirit mainly in terms of experiences, or in terms of God's presence and work?",
      "How can I remain open to God while testing claims responsibly?"
    ],
    "prayer": "Holy Spirit, guide me in truth, glorify Jesus in my life and help me respond in faithful obedience.",
    "memory": "John 16:13–14",
    "quiz": [
      [
        "According to John 16, whom does the Spirit glorify?",
        [
          "The most impressive speaker",
          "Jesus Christ",
          "The believer’s status"
        ],
        1,
        "John 16:14 centres the Spirit’s work on Christ."
      ],
      [
        "What does Acts 1 connect the Spirit's power to?",
        [
          "Witness to Jesus",
          "Control over others",
          "Guaranteed popularity"
        ],
        0,
        "Acts 1:8 gives the purpose of empowered witness."
      ],
      [
        "What is wise when someone makes a spiritual claim?",
        [
          "Accept every claim without question",
          "Dismiss all claims instantly",
          "Test it with Scripture and wise counsel"
        ],
        2,
        "Discernment protects faithful obedience."
      ]
    ]
  },
  {
    "title": "The Fruit of the Spirit in Relationships",
    "virtue": "Love, kindness and patience",
    "refs": [
      "Galatians 5:13–26",
      "1 Corinthians 13:1–13",
      "John 13:1–17, 34–35"
    ],
    "teach": [
      [
        "Character is not decoration",
        "In Galatians 5 Paul contrasts selfish desires with the fruit of the Spirit. The qualities describe a life shaped by God in relation to other people and ordinary pressures. Spiritual maturity is not established by public confidence, knowledge, platform or gifts if character is neglected."
      ],
      [
        "Love takes a concrete form",
        "First Corinthians 13 describes love as patient and kind, not envious or self-seeking. Jesus washing his disciples’ feet demonstrates humble service and gives them a command to love one another. Love is not merely a feeling or an obligation to accept harm. It seeks another person's good with truth, wisdom and appropriate boundaries."
      ],
      [
        "Cultivating fruit in daily choices",
        "Patience becomes visible when someone inconveniences you; kindness matters when there is no reward; faithfulness appears when you keep your word. Choose one act consistent with the Spirit’s fruit and practise it repeatedly. Notice the triggers that bring out contrary behaviour, confess failures and ask for help rather than defending them."
      ]
    ],
    "study": [
      [
        "Galatians 5:13–26",
        "Contrast three works of selfish desire with three aspects of the fruit of the Spirit."
      ],
      [
        "1 Corinthians 13:1–13",
        "What does Paul say about spiritual gifts or sacrifice without love?"
      ],
      [
        "John 13:1–17, 34–35",
        "How does Jesus demonstrate love rather than merely describe it?"
      ]
    ],
    "scenario": [
      "Someone irritates you repeatedly. You could shame them publicly or ignore the issue until resentment grows. What might patience and love together look like?",
      "Pause, speak privately and respectfully if appropriate, address the real issue without humiliation, and maintain wise boundaries."
    ],
    "practice": [
      "Select one fruit of the Spirit that is needed in a specific relationship. Plan a small action and practise it before your next session.",
      "At the end of the day, review the result: what triggered you, how did you respond, and what could you do differently?"
    ],
    "reflect": [
      "What behaviour in me most often undermines love?",
      "How can I practise patience and kindness without becoming dishonest about problems or accepting harm?"
    ],
    "prayer": "Holy Spirit, cultivate love, patience and kindness in me. Make my conduct reflect Jesus even when I am frustrated.",
    "memory": "Galatians 5:22–23",
    "quiz": [
      [
        "What does Paul identify as fruit of the Spirit?",
        [
          "Rivalry",
          "Kindness",
          "Self-promotion"
        ],
        1,
        "Galatians 5:22 includes kindness."
      ],
      [
        "What does 1 Corinthians 13 teach about gifts without love?",
        [
          "Love is unnecessary",
          "Gifts guarantee maturity",
          "They lack their intended value"
        ],
        2,
        "Paul insists on the centrality of love."
      ],
      [
        "Which is an example of love in conflict?",
        [
          "Addressing the issue respectfully with boundaries",
          "Public humiliation",
          "Ignoring all harmful conduct"
        ],
        0,
        "Love and truth can operate together."
      ]
    ]
  },
  {
    "title": "Humility, Self-Control and Integrity",
    "virtue": "Humility and integrity",
    "refs": [
      "Philippians 2:1–11",
      "Proverbs 16:18–20",
      "Titus 2:11–14",
      "Matthew 6:1–4"
    ],
    "teach": [
      [
        "The mind of Christ",
        "Philippians 2 directs believers to the attitude of Jesus, who humbled himself and served. Humility is accurate dependence on God, not pretending that you have no gifts or accepting mistreatment. It frees you to learn, accept correction, recognize the worth of others and serve without always needing recognition."
      ],
      [
        "Grace trains our choices",
        "Titus 2 describes God's grace as training believers in godly living. Self-control is not suppression of every desire; it is learning to order desires and actions toward what honours God. Practical boundaries, rest, good counsel and accountability can support this growth. We do not become holy by willpower alone or by judging another person's struggle."
      ],
      [
        "Integrity when unseen",
        "In Matthew 6 Jesus warns against doing good merely to be seen. Integrity means the public and private aspects of life increasingly agree. Take responsibility for promises, honesty, financial dealings and words. When receiving praise, thank God, recognize others’ contribution and remain willing to correct mistakes."
      ]
    ],
    "study": [
      [
        "Philippians 2:1–11",
        "How does Jesus’ example challenge the desire for status and for always being right?"
      ],
      [
        "Titus 2:11–14",
        "How does grace relate to self-control and good works?"
      ],
      [
        "Matthew 6:1–4",
        "What motive does Jesus challenge in acts of righteousness?"
      ]
    ],
    "scenario": [
      "You receive credit for work another person largely completed. What would integrity and humility require?",
      "Acknowledge their contribution honestly, correct the impression where possible and resist the temptation to benefit from another's hidden effort."
    ],
    "practice": [
      "Identify one situation in which you tend to seek recognition or avoid correction. Choose a specific humble alternative.",
      "Perform one helpful act without announcing it; reflect privately on your motives, without neglecting necessary accountability."
    ],
    "reflect": [
      "How do I normally react when someone corrects me?",
      "What would integrity look like in a decision that no one else can easily verify?"
    ],
    "prayer": "Jesus, give me your humility, teach me self-control and help me live truthfully in secret as well as in public.",
    "memory": "Philippians 2:3–5",
    "quiz": [
      [
        "Humility means:",
        [
          "Denying every gift",
          "Being teachable and considering others",
          "Accepting mistreatment"
        ],
        1,
        "Philippians 2 points to Christlike concern for others."
      ],
      [
        "What does grace train believers to do in Titus 2?",
        [
          "Live godly, self-controlled lives",
          "Earn God’s love",
          "Avoid responsibility"
        ],
        0,
        "Titus 2:11–14 connects grace and godly living."
      ],
      [
        "What does Matthew 6 challenge?",
        [
          "Helping the needy",
          "Wise accountability",
          "Doing good primarily to be seen"
        ],
        2,
        "Jesus challenges performance as a motive."
      ]
    ]
  },
  {
    "title": "Recognizing and Resisting Temptation",
    "virtue": "Wisdom and self-control",
    "refs": [
      "Matthew 4:1–11",
      "James 1:12–18",
      "1 Corinthians 10:12–13",
      "Ephesians 6:10–18"
    ],
    "teach": [
      [
        "Recognize the process",
        "James distinguishes temptation from God's character: God does not tempt people to evil. Desires can draw us toward wrongdoing when entertained and acted upon. Notice the situations, emotional states and habits that make specific temptations stronger. Recognition is useful because early choices often create room for a different response."
      ],
      [
        "Jesus and the Word",
        "In the wilderness Jesus responds to temptation with Scripture rightly understood. The temptations appeal to appetite, status and control; Jesus refuses to test God or compromise worship. Learn relevant passages in context so that truth can guide a real decision instead of using a verse as a magical formula."
      ],
      [
        "Make room for a faithful choice",
        "First Corinthians 10 encourages humility, dependence on God's faithfulness and attention to a way of escape. Ephesians 6 describes spiritual readiness through truth, righteousness, faith, salvation, the Word and prayer. Use concrete safeguards: change a situation, seek trustworthy support and practise an alternative response. Do not test yourself unnecessarily or mistake repeated exposure for strength."
      ]
    ],
    "study": [
      [
        "James 1:12–18",
        "What distinction does James make between temptation and God’s character?"
      ],
      [
        "Matthew 4:1–11",
        "What kinds of compromise are offered to Jesus and how does he respond?"
      ],
      [
        "1 Corinthians 10:12–13",
        "What warnings and encouragement does Paul give?"
      ]
    ],
    "scenario": [
      "You repeatedly lose self-control when alone and tired in a particular environment. How could you respond before the next crisis?",
      "Anticipate the trigger, make the environment safer, practise a constructive alternative, and reach out to a trustworthy support person. Seek appropriate professional help for harmful or compulsive behaviour."
    ],
    "practice": [
      "Create an if–then plan for one temptation: if this trigger happens, then I will take this concrete alternative action.",
      "Identify one Scripture passage, one practical boundary, and one trusted support resource. Use the plan when the opportunity arises."
    ],
    "reflect": [
      "What patterns make temptation harder for me to resist?",
      "Which practical boundary is realistic, and what support could help me maintain it?"
    ],
    "prayer": "Lord, give me discernment, strength to choose obedience and courage to seek help rather than relying on myself alone.",
    "memory": "1 Corinthians 10:13",
    "quiz": [
      [
        "According to James, God:",
        [
          "Tempts people to evil",
          "Does not tempt anyone to evil",
          "Approves every desire"
        ],
        1,
        "James 1:13 distinguishes God from temptation."
      ],
      [
        "How did Jesus respond to temptation?",
        [
          "With Scripture and faithful allegiance to God",
          "By demonstrating his power for applause",
          "By worshipping another"
        ],
        0,
        "Matthew 4 describes his faithful responses."
      ],
      [
        "A wise practical approach is to:",
        [
          "Seek exposure to prove strength",
          "Hide every struggle",
          "Plan boundaries, alternatives and support"
        ],
        2,
        "Practical safeguards help us take the way of escape."
      ]
    ]
  },
  {
    "title": "Confession, Forgiveness and Reconciliation",
    "virtue": "Mercy and responsibility",
    "refs": [
      "1 John 1:5–2:2",
      "Psalm 51:1–17",
      "Matthew 18:21–35",
      "Romans 12:17–21"
    ],
    "teach": [
      [
        "Walking in the light",
        "First John calls believers to honesty about sin and points to God's forgiveness and Christ's advocacy. Confession is agreeing with the truth rather than excusing harm, blaming someone else or pretending we are flawless. Psalm 51 demonstrates the desire for cleansing and a renewed heart, not merely avoidance of consequences."
      ],
      [
        "Forgiveness is not indifference",
        "Jesus connects receiving mercy with extending mercy to others. Forgiveness rejects personal vengeance, but does not require calling evil good, abandoning justice, overlooking ongoing harm or immediately restoring trust. Reconciliation requires truth, responsibility, safety and willingness; sometimes boundaries remain necessary. Entrust vengeance to God while seeking appropriate protection and support."
      ],
      [
        "Repair what can be repaired",
        "When you have harmed someone, name the specific wrong, apologize without demanding forgiveness, and make appropriate restitution where possible. Respect the other person's boundaries. Where contact would be unsafe, seek wise guidance rather than making direct contact. Forgiveness and repair are processes; avoid coercing another person or demanding instant emotional resolution."
      ]
    ],
    "study": [
      [
        "1 John 1:5–2:2",
        "What does John say about denying sin, confessing sin and Jesus’ advocacy?"
      ],
      [
        "Matthew 18:21–35",
        "How does the parable connect received and extended mercy?"
      ],
      [
        "Romans 12:17–21",
        "What does Paul teach about peace, vengeance and responding to evil?"
      ]
    ],
    "scenario": [
      "Someone who harmed you demands immediate access to you because Christians must forgive. What should you consider?",
      "Forgiveness does not require unsafe access or immediate trust. Maintain appropriate boundaries and seek trusted, independent advice; reconciliation cannot be forced."
    ],
    "practice": [
      "Privately identify one situation requiring confession, mercy or responsible repair. Do not disclose sensitive details to this course.",
      "Choose an appropriate next step: pray, stop a harmful action, make a sincere apology where safe, or seek qualified support for a complex situation."
    ],
    "reflect": [
      "Where do I confuse forgiving someone with denying harm or restoring trust immediately?",
      "Is there a responsibility I can take without controlling another person’s response?"
    ],
    "prayer": "God of mercy, give me honesty about my sin, freedom from vengeance and wisdom to act with truth, compassion and healthy boundaries.",
    "memory": "1 John 1:9",
    "quiz": [
      [
        "What does confession involve?",
        [
          "Denying wrongdoing",
          "Demanding another person’s forgiveness",
          "Acknowledging sin truthfully before God"
        ],
        2,
        "First John calls believers to walk in the light."
      ],
      [
        "Forgiveness necessarily requires:",
        [
          "Giving up appropriate safety boundaries",
          "Abandoning personal vengeance, not abandoning safety",
          "Immediate trust in everyone"
        ],
        1,
        "Romans 12 challenges vengeance while recognizing peace is not always within our control."
      ],
      [
        "A responsible apology should:",
        [
          "Name the wrong without demanding a response",
          "Blame the injured person",
          "Require instant reconciliation"
        ],
        0,
        "Repair respects the other person’s agency and safety."
      ]
    ]
  },
  {
    "title": "Faith in Suffering, Doubt and Setbacks",
    "virtue": "Hope and endurance",
    "refs": [
      "John 16:33",
      "Romans 5:1–5",
      "James 1:2–8",
      "Hebrews 12:1–3",
      "2 Corinthians 1:3–7"
    ],
    "teach": [
      [
        "Faith does not remove hardship",
        "Jesus tells his followers they will face trouble. The Christian hope is not a promise of a life without grief, illness, disappointment or opposition. Some hardship results from human wrongdoing, some from circumstances beyond our control. We should not claim to know the reason for every person's suffering or blame them for insufficient faith."
      ],
      [
        "Hope and endurance",
        "Romans 5 connects suffering, perseverance, character and hope in a passage grounded in peace with God through Christ. James encourages believers to ask God for wisdom during trials. This does not mean we must enjoy pain or remain passively in danger. God can form character through trials while we seek relief, practical assistance and appropriate protection."
      ],
      [
        "Returning to the journey",
        "Hebrews points to Jesus as the focus of endurance. Second Corinthians describes receiving comfort and comforting others. When you struggle, take small faithful steps: pray honestly, seek care, accept support, rest when needed and return to Scripture. Avoid treating a missed day, a question or a difficult emotion as proof that you have failed God."
      ]
    ],
    "study": [
      [
        "John 16:33",
        "What does Jesus acknowledge about life in the world, and what encouragement does he give?"
      ],
      [
        "Romans 5:1–5",
        "How does Paul connect trials and hope to God's love?"
      ],
      [
        "2 Corinthians 1:3–7",
        "What is the relationship between receiving comfort and comforting others?"
      ]
    ],
    "scenario": [
      "A believer faces loss and is told that it must be because they lacked faith. How could you respond with truth and compassion?",
      "Reject unsupported blame, acknowledge their suffering and offer presence, prayer and appropriate practical help. Encourage support without promising a particular outcome."
    ],
    "practice": [
      "Write down a manageable next step for a present struggle, including the support you may need. Keep private details in your own safe space.",
      "Choose one person who might need encouragement and offer a respectful check-in, listening before giving advice."
    ],
    "reflect": [
      "What assumptions do I make about suffering and faith?",
      "What would endurance look like without denying my needs or trying to carry everything alone?"
    ],
    "prayer": "Jesus, anchor my hope in you when life is difficult. Give me wisdom, comfort and the courage to receive and offer help.",
    "memory": "Romans 5:3–5",
    "quiz": [
      [
        "What does John 16:33 acknowledge?",
        [
          "Believers never face trouble",
          "Believers face trouble and have hope in Christ",
          "Every difficulty proves failure"
        ],
        1,
        "Jesus explicitly acknowledges trouble."
      ],
      [
        "What is a faithful response to suffering?",
        [
          "Blame the sufferer",
          "Avoid all assistance",
          "Seek God, wise support and appropriate action"
        ],
        2,
        "Scripture connects endurance with wisdom and comfort."
      ],
      [
        "According to 2 Corinthians 1, receiving comfort helps us:",
        [
          "Comfort others",
          "Control others’ choices",
          "Avoid everyone in pain"
        ],
        0,
        "Paul connects God’s comfort with care for others."
      ]
    ]
  },
  {
    "title": "Belonging to the Body of Christ",
    "virtue": "Fellowship and mutual care",
    "refs": [
      "Acts 2:42–47",
      "Hebrews 10:19–25",
      "1 Corinthians 12:12–27",
      "Acts 17:10–12"
    ],
    "teach": [
      [
        "A shared life",
        "The early Christians devoted themselves to teaching, fellowship, breaking bread and prayer. Christian fellowship involves more than attending a programme. It creates space to know and encourage one another, learn the Word together and respond to practical needs. An individual devotional routine is valuable, but it was never meant to replace relationship with other believers."
      ],
      [
        "Many members, one body",
        "Paul’s picture of a body teaches that different people have different roles and dignity. A person’s visibility is not the measure of their value. Fellowship can challenge selfishness and isolation, helping us learn patience and cooperation. We should not demand that every Christian’s personality, gifts or circumstances look like ours."
      ],
      [
        "Accountability without control",
        "Hebrews encourages gathering and stirring one another toward love and good works. Healthy accountability is voluntary encouragement, honest feedback and responsible care; it is not surveillance, public shaming or unquestioned loyalty to a leader. Look for trustworthy local fellowship that values Scripture, integrity and appropriate boundaries. Test teaching carefully and seek support when you encounter harmful conduct."
      ]
    ],
    "study": [
      [
        "Acts 2:42–47",
        "Which practices characterized the early community?"
      ],
      [
        "Hebrews 10:19–25",
        "What purpose does mutual encouragement serve?"
      ],
      [
        "1 Corinthians 12:12–27",
        "How does Paul address people who think they are unnecessary or more important?"
      ]
    ],
    "scenario": [
      "A group leader asks participants to publicly disclose private struggles before allowing them to belong. What is a healthy alternative?",
      "Encourage voluntary, confidential support with proper boundaries. No one should be pressured into public disclosure or excluded merely for safeguarding privacy."
    ],
    "practice": [
      "Attend or explore a Bible-centred fellowship appropriate to your circumstances. Ask about teaching, accountability and how members support one another.",
      "Reach out to one believer with a genuine encouragement or invitation to read Scripture together."
    ],
    "reflect": [
      "What keeps me from growing in Christian community?",
      "What qualities would help me identify a trustworthy and healthy fellowship?"
    ],
    "prayer": "Father, help me belong, encourage others and receive correction with humility while maintaining wise boundaries.",
    "memory": "Hebrews 10:24–25",
    "quiz": [
      [
        "What characterized the early church in Acts 2?",
        [
          "Teaching, fellowship, prayer and shared life",
          "Isolation from all others",
          "Competition for influence"
        ],
        0,
        "Acts 2:42 names these practices."
      ],
      [
        "What does the body illustration teach?",
        [
          "Only leaders matter",
          "Different members are valuable and interdependent",
          "Everyone must have identical abilities"
        ],
        1,
        "First Corinthians 12 values all members."
      ],
      [
        "Healthy accountability should:",
        [
          "Require public disclosure",
          "Give leaders unquestioned authority",
          "Encourage freely, responsibly and with appropriate boundaries"
        ],
        2,
        "Mutual encouragement is not spiritual control."
      ]
    ]
  },
  {
    "title": "Gifts, Service and the Heart of a Servant",
    "virtue": "Faithful service",
    "refs": [
      "Mark 10:35–45",
      "Romans 12:3–8",
      "1 Peter 4:7–11",
      "1 Corinthians 12:4–11"
    ],
    "teach": [
      [
        "Jesus redefines greatness",
        "When the disciples seek positions of honour, Jesus challenges the desire to dominate and describes greatness through service. He points to his own mission. Service is not a strategy for gaining status or making others dependent on us, but a response to Christ's grace and an expression of love."
      ],
      [
        "Different gifts, shared purpose",
        "Romans 12 and 1 Peter 4 describe varied gifts used to build up others. A gift is not proof that a person is spiritually superior. Christians may differ on how particular gifts operate, but Scripture directs them toward the common good and God's glory. Begin serving in ways that are responsible, needed and within your present abilities while remaining teachable."
      ],
      [
        "Service that honours people",
        "Helpful service considers what the recipient actually needs, not what makes the servant feel important. It respects consent, confidentiality and competence. A first step might be a meal, encouragement, reliable practical help or volunteering through a responsible organisation. Keep commitments, receive supervision where appropriate and remember that serving does not require neglecting all personal responsibilities or rest."
      ]
    ],
    "study": [
      [
        "Mark 10:35–45",
        "How does Jesus contrast worldly greatness and the way of his followers?"
      ],
      [
        "Romans 12:3–8",
        "What attitude does Paul encourage as people use their gifts?"
      ],
      [
        "1 Peter 4:7–11",
        "For whose benefit and glory are gifts to be used?"
      ]
    ],
    "scenario": [
      "You volunteer for a task but are asked to do something that exceeds your training. Does serving faithfully mean saying yes anyway?",
      "Be honest about your limits; seek training or refer the task to someone qualified. Faithful service protects the people being served."
    ],
    "practice": [
      "List three abilities or opportunities you have. Ask a trusted person what needs they observe in your community.",
      "Choose one manageable act of service and follow through. Ask whether it was genuinely helpful rather than seeking praise."
    ],
    "reflect": [
      "Why do I want to serve: recognition, obligation or love?",
      "Which opportunity matches my abilities while allowing me to grow responsibly?"
    ],
    "prayer": "Jesus, teach me to serve as you served, with humility, faithfulness and care for those around me.",
    "memory": "Mark 10:45",
    "quiz": [
      [
        "Jesus defines greatness as:",
        [
          "Dominating others",
          "Serving others",
          "Accumulating recognition"
        ],
        1,
        "Mark 10:43–45 contrasts greatness with domination."
      ],
      [
        "The purpose of gifts is:",
        [
          "The common good and God's glory",
          "Proving superiority",
          "Avoiding responsibility"
        ],
        0,
        "Paul and Peter direct gifts toward service."
      ],
      [
        "When a task exceeds your ability, faithful service means:",
        [
          "Accept regardless of risk",
          "Pretend to be qualified",
          "Be honest and seek appropriate training or help"
        ],
        2,
        "Responsible service protects others."
      ]
    ]
  },
  {
    "title": "Stewardship, Generosity and Everyday Decisions",
    "virtue": "Contentment and generosity",
    "refs": [
      "Matthew 6:19–34",
      "Luke 16:10–13",
      "2 Corinthians 8:9–15",
      "2 Corinthians 9:6–11",
      "Colossians 3:23–24"
    ],
    "teach": [
      [
        "Everything entrusted to us",
        "Stewardship is faithfully caring for what has been entrusted to us: time, abilities, resources and responsibilities. Jesus teaches that possessions are not our ultimate treasure and confronts divided loyalty. This does not mean practical provision or responsible planning are unspiritual; our resources should serve faithful purposes rather than control our hearts."
      ],
      [
        "Generosity rooted in grace",
        "Paul encourages generosity through the example of Christ and considers the needs of others. In 2 Corinthians 8, the gift is according to what someone has, not what they lack. In chapter 9, giving is willing rather than coerced. Never equate the size of a gift with a person's faith, spiritual worth or entitlement to a particular financial return."
      ],
      [
        "Integrity in ordinary life",
        "Colossians calls believers to sincere work. Faithful stewardship includes reliability, truthful dealings, caring for dependants, generosity within one's means and reasonable rest. Choose where to direct your attention rather than letting every desire set the agenda. A small, consistent act of care may be more sustainable than a dramatic promise made under pressure."
      ]
    ],
    "study": [
      [
        "Matthew 6:19–34",
        "What does Jesus teach about treasure, divided loyalty and worry?"
      ],
      [
        "2 Corinthians 8:9–15",
        "How does Paul relate generosity to available resources and the needs of others?"
      ],
      [
        "2 Corinthians 9:6–11",
        "What attitude is encouraged in giving?"
      ]
    ],
    "scenario": [
      "Someone pressures a person with limited resources to give money they need for essentials, promising a guaranteed return from God. What biblical principles are relevant?",
      "Giving should be willing, according to what a person has, without coercion or promises of guaranteed financial return. Caring for responsibilities and seeking wise counsel are appropriate."
    ],
    "practice": [
      "Review one day of your time and attention. Choose one change that directs resources toward a faithful responsibility or act of care.",
      "Practise a voluntary act of generosity within your actual means; it may be time, encouragement, practical help or resources."
    ],
    "reflect": [
      "What often competes with God for my loyalty?",
      "How can I become more generous without ignoring legitimate responsibilities or acting under pressure?"
    ],
    "prayer": "Father, teach me contentment, wisdom and a generous heart. Help me steward faithfully what you have entrusted to me.",
    "memory": "2 Corinthians 9:7",
    "quiz": [
      [
        "What does biblical stewardship include?",
        [
          "Only monetary giving",
          "Only church attendance",
          "Time, abilities, possessions and responsibilities"
        ],
        2,
        "Faithfulness extends to ordinary life."
      ],
      [
        "How should generosity be exercised?",
        [
          "Willingly and according to actual means",
          "Under coercion",
          "To guarantee a financial return"
        ],
        0,
        "Second Corinthians 8–9 teaches willing, proportionate generosity."
      ],
      [
        "What does Jesus challenge in Matthew 6?",
        [
          "Every practical plan",
          "Divided loyalty and worldly treasure as ultimate",
          "Honest work"
        ],
        1,
        "Matthew 6 directs the heart toward God’s kingdom."
      ]
    ]
  },
  {
    "title": "Your Testimony and the Message of Jesus",
    "virtue": "Courage and humility",
    "refs": [
      "John 4:5–30, 39–42",
      "Acts 22:1–21",
      "1 Peter 3:13–16",
      "1 Corinthians 15:1–8"
    ],
    "teach": [
      [
        "Witness begins with Jesus",
        "A Christian testimony tells how God's grace has met a real person, but its centre is Jesus rather than self-improvement. The Samaritan woman directs others toward Jesus after her encounter with him. Your story does not have to be dramatic; truthful accounts of trust, changed priorities and ongoing hope can point beyond you to Christ."
      ],
      [
        "Keep the Gospel clear",
        "Paul recounts his encounter with Jesus in Acts 22. In 1 Corinthians 15 he summarizes the Gospel centred on Christ's death and resurrection. Distinguish the Gospel itself from your personal experience. A listener should understand who Jesus is, why grace matters and the invitation to repent and believe, even if their circumstances are different from yours."
      ],
      [
        "Gentleness and respect",
        "First Peter teaches believers to give a reason for their hope with gentleness and respect. Witness is not manipulation, pressure, or a competition for decisions. Listen carefully, ask if someone wants to hear your story, be honest about what you do not know and respect their freedom to decline. Your conduct should support, not contradict, your words."
      ]
    ],
    "study": [
      [
        "John 4:5–30, 39–42",
        "How does the woman's story lead people toward Jesus rather than toward herself?"
      ],
      [
        "Acts 22:1–21",
        "How does Paul describe his previous life, encounter with Christ and subsequent calling?"
      ],
      [
        "1 Peter 3:13–16",
        "What manner should characterize explaining our hope?"
      ]
    ],
    "scenario": [
      "A colleague tells you they do not want to discuss religion at work. How can you respond faithfully?",
      "Respect their boundary, continue treating them with kindness and integrity, and do not repeatedly pressure them. Be ready to share if they freely ask."
    ],
    "practice": [
      "Prepare a short truthful testimony: before, encountering or coming to trust Jesus, and what you are learning now. Avoid exaggeration and private details about others.",
      "Practise a simple Gospel explanation with a willing Christian friend; invite feedback on clarity, humility and respect."
    ],
    "reflect": [
      "How can my story point to Jesus rather than my achievements?",
      "What fears do I have about sharing my faith, and what does respectful courage look like?"
    ],
    "prayer": "Jesus, give me courage to speak truthfully and humility to listen. Let my words and conduct point toward you.",
    "memory": "1 Peter 3:15–16",
    "quiz": [
      [
        "What is the centre of Christian testimony?",
        [
          "Personal achievements",
          "Jesus and his grace",
          "Dramatic details"
        ],
        1,
        "A testimony points to Christ."
      ],
      [
        "How should we explain our hope?",
        [
          "With gentleness and respect",
          "With pressure",
          "With contempt for disagreement"
        ],
        0,
        "First Peter 3 specifies the manner."
      ],
      [
        "If someone declines a religious conversation, a faithful response is:",
        [
          "Repeat the request until they agree",
          "Treat them differently",
          "Respect the boundary and continue showing kindness"
        ],
        2,
        "Witness does not coerce."
      ]
    ]
  },
  {
    "title": "Sharing the Gospel in Everyday Life",
    "virtue": "Compassion and wisdom",
    "refs": [
      "Luke 10:25–37",
      "Matthew 5:13–16",
      "Colossians 4:2–6",
      "Acts 17:16–34"
    ],
    "teach": [
      [
        "A neighbour before an audience",
        "Jesus' parable of the Samaritan calls us to practical compassion beyond familiar boundaries. People are not projects or statistics. Care is valuable even when a person does not adopt our beliefs. Our witness is weakened when apparent kindness is conditional on a desired response."
      ],
      [
        "A visible and truthful life",
        "In Matthew 5, Jesus teaches that good works should point people toward the Father. Consistency in work, relationships, honesty and conduct gives credibility to the words we speak. No believer is perfect; honest apologies and accountability when we fail also matter. Do not conceal faults to protect an image."
      ],
      [
        "Speak with wisdom for the listener",
        "Colossians 4 connects prayer, wisdom and gracious speech. In Athens, Paul speaks to a specific audience and connects with things they recognize while communicating biblical truth. Learn to listen and explain in language a listener understands. Avoid assuming everyone has the same background; allow questions, and point toward Scripture or trustworthy resources rather than claiming certainty on everything."
      ]
    ],
    "study": [
      [
        "Luke 10:25–37",
        "Which person acts as a neighbour, and what concrete help do they offer?"
      ],
      [
        "Matthew 5:13–16",
        "To whom should good works direct attention?"
      ],
      [
        "Colossians 4:2–6",
        "What does Paul encourage regarding prayer and conversation?"
      ]
    ],
    "scenario": [
      "A person you are helping is not interested in Christian teaching. Should you stop showing kindness?",
      "Continue to offer appropriate kindness without making help conditional on conversion. Respect the person's choices while remaining truthful about your own faith."
    ],
    "practice": [
      "Choose one person you can serve without expecting a response or recognition. Ask what help they would actually welcome.",
      "Pray for opportunities to share hope with wisdom. If a willing conversation occurs, listen first and answer honestly."
    ],
    "reflect": [
      "Do I sometimes treat people primarily as opportunities rather than neighbours?",
      "What part of my ordinary conduct needs to become more consistent with what I say I believe?"
    ],
    "prayer": "Lord, fill me with compassion and wisdom. Help me serve people sincerely and speak graciously when opportunities arise.",
    "memory": "Colossians 4:5–6",
    "quiz": [
      [
        "The Samaritan illustrates:",
        [
          "Practical compassion toward a neighbour",
          "Helping only one's own group",
          "Making help conditional on agreement"
        ],
        0,
        "Luke 10 shows concrete care across boundaries."
      ],
      [
        "What should good works point people toward?",
        [
          "Our reputation",
          "The Father’s glory",
          "A guaranteed response"
        ],
        1,
        "Matthew 5:16 directs attention to the Father."
      ],
      [
        "According to Colossians 4, speech should be:",
        [
          "Hostile",
          "Manipulative",
          "Gracious and wise"
        ],
        2,
        "Paul encourages gracious speech and wisdom."
      ]
    ]
  },
  {
    "title": "Making Disciples and Continuing the Journey",
    "virtue": "Faithfulness and multiplication",
    "refs": [
      "Matthew 28:16–20",
      "2 Timothy 2:1–2",
      "Acts 18:24–28",
      "Philippians 3:12–16"
    ],
    "teach": [
      [
        "The commission is lifelong",
        "Jesus commissions his followers to make disciples, baptize and teach people to obey everything he commanded. This is more than bringing people to a meeting or obtaining a decision. Disciple-making involves helping willing people know Christ, understand Scripture, obey him and grow within a Christian community. We serve under Jesus’ authority, not our own."
      ],
      [
        "Precept upon precept",
        "Paul encourages Timothy to entrust teaching to faithful people who can teach others. Acts 18 shows Priscilla and Aquila helping Apollos understand more accurately; correction can be relational and respectful. Begin with foundations, model what you teach, offer appropriate encouragement and recognize the limit of your experience. Refer complex pastoral or personal needs to qualified, trustworthy support."
      ],
      [
        "Keep growing while helping others",
        "Philippians 3 describes Paul pressing on rather than claiming to have arrived. Completing a course does not confer spiritual maturity, ministry authority or a qualification to counsel people. Commit to a sustainable rhythm of Scripture, prayer, fellowship, character formation and service. Be accountable and willing to learn even as you help another person take their next step."
      ]
    ],
    "study": [
      [
        "Matthew 28:16–20",
        "What does Jesus include in making disciples, and what promise accompanies the commission?"
      ],
      [
        "2 Timothy 2:1–2",
        "Trace the progression of faithful teaching from Paul through Timothy to others."
      ],
      [
        "Acts 18:24–28",
        "How do Priscilla and Aquila help Apollos grow in understanding?"
      ]
    ],
    "scenario": [
      "A newly converted friend asks many questions, some far beyond your experience. How can you help without pretending to know everything?",
      "Keep reading Scripture together, answer what you can honestly, introduce them to mature trustworthy believers, and seek qualified guidance for needs outside your competence."
    ],
    "practice": [
      "Develop a personal next-month growth plan: Scripture, prayer, fellowship, one character practice and service. Keep the pace sustainable.",
      "Invite a willing person to a Scripture conversation or connect them with a trustworthy Christian fellowship. Ask a mature believer to review your own plan."
    ],
    "reflect": [
      "Which lessons from this course require continued attention in my actual life?",
      "How can I help others grow while staying humble, accountable and teachable?"
    ],
    "prayer": "Jesus, make me a faithful disciple. Help me love, teach and encourage others while continuing to learn from you.",
    "memory": "2 Timothy 2:2",
    "quiz": [
      [
        "What is included in the Great Commission?",
        [
          "Building personal influence",
          "Making disciples and teaching obedience",
          "Collecting commitments without follow-up"
        ],
        1,
        "Matthew 28 connects discipleship, baptism and teaching."
      ],
      [
        "What does 2 Timothy 2:2 demonstrate?",
        [
          "Entrusting faithful teaching to others who can teach",
          "Avoiding all responsibility",
          "Depending on one teacher forever"
        ],
        0,
        "Paul describes transmission across generations of learners."
      ],
      [
        "Completing this course means:",
        [
          "You are automatically qualified for all ministry",
          "You no longer need correction",
          "You have completed learning activities and should keep growing"
        ],
        2,
        "Philippians 3 models ongoing growth rather than arrival."
      ]
    ]
  }
];
export const LESSONS_PER_MODULE = 3;
