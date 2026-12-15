"use client";

import { useState } from "react";
import {
  YouVersionProvider,
  BibleReader,
  BibleVersionPicker,
} from "@youversion/platform-react-ui";

const appKey = process.env.NEXT_PUBLIC_YVP_APP_KEY;

export default function PassDailyBibleReader() {
  const [versionId, setVersionId] = useState(3034);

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
        <div className="pass-reader-version-bar">
          <div className="pass-reader-version-copy">
            <span className="eyebrow">CHOOSE YOUR TRANSLATION</span>
            <p>Explore the English Bible versions available to PASS Daily.</p>
          </div>
          <BibleVersionPicker.Root
            versionId={versionId}
            onVersionChange={setVersionId}
            background="light"
            side="bottom"
          >
            <BibleVersionPicker.Trigger />
            <BibleVersionPicker.Content />
          </BibleVersionPicker.Root>
        </div>
        <BibleReader.Root
          defaultBook="JHN"
          defaultChapter="3"
          versionId={versionId}
          onVersionChange={setVersionId}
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
