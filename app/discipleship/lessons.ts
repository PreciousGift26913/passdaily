export type Lesson = { title:string; theme:string; refs:string[]; anchor:string; truth:string; card:[string,string]; practice:string; prayer:string; questions:{q:string; options:string[]; correct:number; why:string}[] };

export const lessons: Lesson[] = [
  {
    "title": "The Gospel and Salvation",
    "theme": "Grace, repentance and faith",
    "refs": [
      "John 3:1–21",
      "Romans 3:21–26",
      "Ephesians 2:1–10"
    ],
    "anchor": "The good news begins with what God has done through Jesus Christ, not what we can achieve. Sin separates us from God, but Christ died and rose again so that those who turn to him in faith may receive forgiveness and new life.",
    "truth": "Salvation is God’s gift of grace received through faith; good works are its fruit, not its purchase price.",
    "card": [
      "What is the Gospel?",
      "The good news of Jesus Christ: his death for our sins, resurrection, and the call to repent and believe."
    ],
    "practice": "Read Ephesians 2:8–10 slowly. In your own words, explain why grace comes before good works.",
    "prayer": "Thank God for his grace. Ask him to help you turn away from sin and trust Jesus wholeheartedly.",
    "questions": [
      {
        "q": "According to Ephesians 2:8–10, how are we saved?",
        "options": [
          "By accumulating good deeds",
          "By grace through faith",
          "By knowing every Bible passage"
        ],
        "correct": 1,
        "why": "Paul identifies salvation as God’s gift, received through faith, and describes good works as the result."
      },
      {
        "q": "What is central to the good news of Jesus?",
        "options": [
          "His death for our sins and resurrection",
          "A promise of a trouble-free life",
          "Our ability to earn God’s favour"
        ],
        "correct": 0,
        "why": "Read 1 Corinthians 15:1–4 for Paul’s summary of the gospel."
      }
    ]
  },
  {
    "title": "Your New Life in Christ",
    "theme": "Identity and assurance",
    "refs": [
      "2 Corinthians 5:14–21",
      "Romans 8:1–17",
      "1 John 5:11–13"
    ],
    "anchor": "Following Jesus is more than adopting a set of habits. In Christ we are reconciled to God and invited to live as his children. Our confidence rests in God’s promise, not in how strong our emotions feel on a given day.",
    "truth": "A believer’s identity is rooted in Christ and his work.",
    "card": [
      "Where does assurance come from?",
      "God’s promises and the finished work of Christ, rather than changing feelings."
    ],
    "practice": "Identify one old pattern you need to leave behind and one action that reflects your new life in Christ.",
    "prayer": "Thank God for welcoming you. Ask him to renew your mind and help you live in the freedom of his grace.",
    "questions": [
      {
        "q": "What does 2 Corinthians 5:17 teach about someone who is in Christ?",
        "options": [
          "They will never struggle",
          "They have become a new creation",
          "They have earned the right to boast"
        ],
        "correct": 1,
        "why": "Paul connects life in Christ with new creation and reconciliation."
      },
      {
        "q": "What should anchor our assurance?",
        "options": [
          "The approval of others",
          "A particular emotional experience",
          "God’s testimony concerning his Son"
        ],
        "correct": 2,
        "why": "1 John 5:11–13 points believers to the life God gives in his Son."
      }
    ]
  },
  {
    "title": "Learning to Hear the Word",
    "theme": "Scripture and obedience",
    "refs": [
      "2 Timothy 3:14–17",
      "James 1:19–25",
      "Luke 24:25–27"
    ],
    "anchor": "Scripture teaches, corrects and equips us. Reading well means attending to context, asking what the passage reveals, and answering with obedience rather than merely gathering information.",
    "truth": "We read Scripture to know God and respond faithfully to what it teaches.",
    "card": [
      "What is one mark of a fruitful Bible reader?",
      "Responding to the Word in practice, not merely hearing it."
    ],
    "practice": "Choose a short passage. Write down what it says, what it teaches in context, and one way to apply it.",
    "prayer": "Ask God for understanding, humility and willingness to obey as you read.",
    "questions": [
      {
        "q": "According to James 1, what should a hearer of the Word also be?",
        "options": [
          "A doer of the Word",
          "A collector of quotations only",
          "A judge of other readers"
        ],
        "correct": 0,
        "why": "James contrasts hearing alone with acting on what Scripture teaches."
      },
      {
        "q": "What is Scripture useful for according to 2 Timothy 3?",
        "options": [
          "Predicting every personal decision",
          "Teaching, correction and training in righteousness",
          "Replacing all wise counsel"
        ],
        "correct": 1,
        "why": "The passage identifies how Scripture equips God’s people for good work."
      }
    ]
  },
  {
    "title": "Building a Life of Prayer",
    "theme": "Fellowship with God",
    "refs": [
      "Matthew 6:5–15",
      "Philippians 4:4–9",
      "Luke 11:1–13"
    ],
    "anchor": "Prayer is a relationship with the Father, not a performance. Jesus teaches us to honour God, seek his will, bring our needs to him and practise forgiveness. We can come honestly before him.",
    "truth": "Prayer is an invitation to trust God and align our lives with his will.",
    "card": [
      "What does Jesus teach us to seek in prayer?",
      "God’s name, kingdom and will, along with daily provision, forgiveness and deliverance."
    ],
    "practice": "Set aside ten quiet minutes. Pray through the pattern Jesus gives in Matthew 6, using your own words.",
    "prayer": "Father, teach me to pray sincerely and to trust your wisdom and timing.",
    "questions": [
      {
        "q": "In Matthew 6, how does Jesus describe prayer?",
        "options": [
          "A way to impress an audience",
          "A relationship with our Father",
          "A formula that guarantees every wish"
        ],
        "correct": 1,
        "why": "Jesus warns against performance and teaches dependence on the Father."
      },
      {
        "q": "Philippians 4 invites us to bring our requests with what?",
        "options": [
          "Thanksgiving",
          "A demand for immediate answers",
          "Fear of rejection"
        ],
        "correct": 0,
        "why": "Paul encourages prayer and supplication with thanksgiving."
      }
    ]
  },
  {
    "title": "Walking by the Spirit",
    "theme": "Character and spiritual growth",
    "refs": [
      "Galatians 5:13–26",
      "John 14:15–27",
      "Romans 8:5–14"
    ],
    "anchor": "The Holy Spirit helps believers follow Jesus. Spiritual growth is visible in a life increasingly shaped by love, patience, faithfulness and self-control. We learn to depend on the Spirit rather than living according to selfish desires.",
    "truth": "The fruit of the Spirit is evidence of a life being shaped by God.",
    "card": [
      "Name three aspects of the fruit of the Spirit.",
      "Examples include love, joy, peace, patience, kindness and self-control."
    ],
    "practice": "Choose one quality from Galatians 5:22–23 and practise it intentionally in a conversation or decision today.",
    "prayer": "Ask the Holy Spirit to help you resist selfish desires and grow in Christlike character.",
    "questions": [
      {
        "q": "Which is part of the fruit of the Spirit?",
        "options": [
          "Self-importance",
          "Rivalry",
          "Self-control"
        ],
        "correct": 2,
        "why": "Read Galatians 5:22–23 for the fruit of the Spirit."
      },
      {
        "q": "What is the direction of freedom in Christ in Galatians 5?",
        "options": [
          "Serving one another through love",
          "Doing whatever we desire",
          "Competing for spiritual status"
        ],
        "correct": 0,
        "why": "Paul connects Christian freedom with loving service."
      }
    ]
  },
  {
    "title": "Overcoming Temptation",
    "theme": "Repentance and perseverance",
    "refs": [
      "Matthew 4:1–11",
      "1 Corinthians 10:12–13",
      "1 John 1:5–9"
    ],
    "anchor": "Temptation is a real part of the Christian journey. Jesus models reliance on God’s Word; Scripture encourages us to seek God’s help, take wise steps away from temptation and confess sin when we fall.",
    "truth": "When we stumble, we should turn back to God rather than hide from him.",
    "card": [
      "How should we respond when we sin?",
      "Confess it to God, receive his promised forgiveness, and turn toward faithful obedience."
    ],
    "practice": "Identify one recurring temptation. Choose a practical boundary and identify a trusted person you could ask for support.",
    "prayer": "Ask God for strength to recognise temptation, choose what is right and return to him honestly when you stumble.",
    "questions": [
      {
        "q": "How did Jesus answer temptation in Matthew 4?",
        "options": [
          "By using Scripture faithfully",
          "By seeking applause",
          "By denying that temptation existed"
        ],
        "correct": 0,
        "why": "Jesus answers the temptations with Scripture rather than yielding."
      },
      {
        "q": "What does 1 John 1:9 encourage us to do?",
        "options": [
          "Hide our failures",
          "Confess our sins",
          "Assume forgiveness makes obedience irrelevant"
        ],
        "correct": 1,
        "why": "John points to God’s faithfulness and forgiveness when we confess."
      }
    ]
  },
  {
    "title": "Growing Together in Christ",
    "theme": "Fellowship and service",
    "refs": [
      "Acts 2:42–47",
      "Hebrews 10:19–25",
      "1 Corinthians 12:12–27"
    ],
    "anchor": "God calls believers into fellowship, not isolation. The early Christians devoted themselves to teaching, fellowship, prayer and shared life. We are called to encourage one another and use our gifts to serve.",
    "truth": "Every believer has a place in the body of Christ and can encourage others.",
    "card": [
      "Why does fellowship matter?",
      "We grow together through encouragement, teaching, prayer, service and mutual support."
    ],
    "practice": "Reach out to a trusted believer or local Christian fellowship. Identify one practical way to encourage or serve someone.",
    "prayer": "Thank God for his people and ask for humility to serve, receive encouragement and grow with others.",
    "questions": [
      {
        "q": "What does Hebrews 10 encourage believers to do?",
        "options": [
          "Compete in spiritual achievements",
          "Encourage one another and gather together",
          "Avoid fellowship when life is difficult"
        ],
        "correct": 1,
        "why": "Hebrews calls believers to encourage love and good works and not neglect gathering."
      },
      {
        "q": "What does Paul’s picture of the body teach?",
        "options": [
          "Every part has a place and purpose",
          "Only visible roles matter",
          "Everyone must have the same gift"
        ],
        "correct": 0,
        "why": "1 Corinthians 12 teaches interdependence and the value of each member."
      }
    ]
  },
  {
    "title": "Sharing the Faith",
    "theme": "Witness and making disciples",
    "refs": [
      "Matthew 28:16–20",
      "Acts 1:6–8",
      "1 Peter 3:13–16"
    ],
    "anchor": "Following Jesus includes helping others discover him. We bear witness through our words and conduct, share the hope we have, and help people learn to obey Jesus. This is done with gentleness, respect and dependence on God.",
    "truth": "Disciples of Jesus are called to make disciples, teaching and modelling faithful obedience.",
    "card": [
      "What does Jesus commission his followers to do?",
      "Make disciples, baptize and teach them to obey what he commanded."
    ],
    "practice": "Prepare a short explanation of the gospel and your personal testimony. Pray for one person you can encourage respectfully.",
    "prayer": "Ask God for courage, love and wisdom to share the hope of Christ and walk alongside others.",
    "questions": [
      {
        "q": "What is the focus of Jesus’ commission in Matthew 28?",
        "options": [
          "Building our personal reputation",
          "Making disciples and teaching obedience",
          "Winning arguments at any cost"
        ],
        "correct": 1,
        "why": "Jesus commissions his disciples to make disciples of all nations."
      },
      {
        "q": "How should we explain our hope according to 1 Peter 3?",
        "options": [
          "With gentleness and respect",
          "With pressure",
          "With contempt for other people"
        ],
        "correct": 0,
        "why": "Peter encourages readiness to share our hope with gentleness and respect."
      }
    ]
  }
];
