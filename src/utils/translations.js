// When to offer Translate under a post (anahita-services
// docs/translation.md): plain functions of what the server translates, the
// post's language and the reader's.

// A language tag without its region: "pt-BR" is "pt".
export const base = (tag) => {
  return (tag || '').split('-')[0].toLowerCase();
};

// Whether a post may be translated for the reader: it says its language,
// one the server translates from, not the reader's own, which the server
// translates into.
export const isOffered = (languages, postLanguage, readerLanguage) => {
  if (!languages || !postLanguage || postLanguage === 'und') {
    return false;
  }
  const from = base(postLanguage);
  const to = base(readerLanguage);
  return from !== to &&
    (languages.from || []).includes(from) &&
    (languages.to || []).includes(to);
};

// A language's name, in the reader's language: "French", "français".
export const languageName = (tag, readerLanguage) => {
  try {
    const names = new Intl.DisplayNames([readerLanguage], { type: 'language' });
    return names.of(base(tag)) || tag;
  } catch (e) {
    return tag;
  }
};

export default { base, isOffered, languageName };
