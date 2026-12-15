"use client";

// Preview build marker: deploy the current YouVersion reader integration from platform-foundation.

import { YouVersionProvider, BibleReader } from "@youversion/platform-react-ui";

const appKey = process.env.NEXT_PUBLIC_YVP_APP_KEY;

export default function PassDailyBibleReader() {
  if (!appKey) {
    return (
      <div className="reader-setup-message">
        <span className="reader-cross">✦</span>
        <h3>Your Bible reader is being connected.</h3>
        <p>The YouVersion reader is ready to be activated. The site administrator still needs to add the PASS Daily App Key to the website's environment settings.</p>
        <small>English launch · Multilingual-ready foundation</small>
      </div>
    );
  }

  return (
    <YouVersionProvider
      appKey={appKey}
      theme="light"
      includeAuth={false}
      permittedLanguageTags={["en"]}
    >
      <div className="pass-bible-reader">
        <BibleReader.Root
          defaultBook="JHN"
          defaultChapter="3"
          defaultVersionId={3034}
          defaultFontSize={19}
          defaultLineSpacing={1.8}
          showVerseNumbers={true}
          background="light"
        >
          <BibleReader.Toolbar border="bottom" />
          <BibleReader.Content />
        </BibleReader.Root>
      </div>
    </YouVersionProvider>
  );
}
