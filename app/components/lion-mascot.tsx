type LionMascotProps = { size?: "small" | "large"; label?: string };

export default function LionMascot({ size = "small", label = "A little encouragement from PASS Daily" }: LionMascotProps) {
  return (
    <div className={size === "large" ? "lion-mascot lion-mascot-large" : "lion-mascot lion-mascot-small"} role="img" aria-label={label}>
      <svg viewBox="0 0 220 220" aria-hidden="true">
        <defs>
          <linearGradient id="lionMane" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#d99b42"/><stop offset=".55" stopColor="#9b5928"/><stop offset="1" stopColor="#704020"/></linearGradient>
          <linearGradient id="lionFace" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f5d59a"/><stop offset="1" stopColor="#d99d56"/></linearGradient>
        </defs>
        <path d="M110 10c-13 0-21 12-32 12-16 0-21 15-31 21-14 9-11 23-22 34-10 11-2 25-10 39-7 13 2 26 0 39-2 15 12 22 15 34 4 15 20 17 28 27 10 12 24 8 37 14 13 6 25-4 38-2 15 2 23-12 36-16 14-4 16-21 26-30 10-10 6-25 12-37 6-13-4-26-1-39 3-15-10-24-14-37-5-14-21-18-30-29-10-12-24-10-37-17-5-3-10-4-15-4z" fill="url(#lionMane)" stroke="#704020" strokeWidth="3"/>
        <path d="M48 67 39 35q24-4 39 22M172 67l9-32q-24-4-39 22" fill="#b87534" stroke="#704020" strokeWidth="5" strokeLinejoin="round"/>
        <path d="M65 69q45-35 90 0l17 47q-3 48-62 70-59-22-62-70z" fill="url(#lionFace)" stroke="#895126" strokeWidth="3"/>
        <path d="M76 104q14-12 29 0M115 104q15-12 29 0" fill="none" stroke="#704020" strokeWidth="5" strokeLinecap="round"/>
        <ellipse cx="91" cy="113" rx="5" ry="7" fill="#39271c"/><ellipse cx="129" cy="113" rx="5" ry="7" fill="#39271c"/>
        <path d="M102 132q8-8 16 0l-8 8z" fill="#704020"/><path d="M110 140q-2 13-15 12m15-12q2 13 15 12" fill="none" stroke="#704020" strokeWidth="3" strokeLinecap="round"/>
        <path d="M77 145q-20 0-24 12m24-5q-19 4-22 17m88-24q20 0 24 12m-24-5q19 4 22 17" fill="none" stroke="#fff0d7" strokeWidth="2" strokeLinecap="round"/><path d="M83 177q27 18 54 0" fill="none" stroke="#8b542b" strokeWidth="3" strokeLinecap="round"/>
      </svg>
    </div>
  );
}
