const baseURL = window.location.origin.toString();

// Somebody named, as the server reads a name: at the start of the text or
// after a space, so the address in "write to ana@example.org" names nobody.
//
// It links to /@name/, which finds whichever kind of profile the name is,
// a person, a group, an event or a channel (containers/actors/ByHandle.jsx):
// /people/name/ led a channel's or a group's name to a person's page that
// is not there (the user, 2026-11-16).
//
// A name followed by a second @ and a host, @alice@mastodon.social, is
// somebody on another server, and links to /@alice@mastodon.social/: their
// profile as this server knows it, or a search that offers to look them
// up. Left as written, Markdown made the end of it an email address, and
// opened a message to alice@mastodon.social (the user, 2026-12-05). The
// host is the server's own pattern (entities.ParseMentions): a dot in it,
// beginning and ending in a letter or digit, so a sentence's full stop is
// not taken for part of it. A name with a second @ and no host after it
// names nobody, and is left as written. This server's own host is
// somebody here, linked as one.
//
// A name followed by a dot and more of a domain, @ana.bsky.social, is a
// Bluesky handle, whole, and links to /@ana.bsky.social/. Until row 199
// it linked whoever here is called ana. A full stop with nothing after it
// ends the sentence: "thanks @worf." is worf.
const label = '[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?';
const host = `${label}(?:\\.${label})+`;
const regex = new RegExp(`(^|\\s)@([\\w-]+)(?:@(${host})|((?:\\.${label})+))?(?![\\w-]|@)`, 'g');

const contentfilterMention = (text) => {
  const here = window.location.hostname.toLowerCase();
  return text.replace(regex, (match, before, name, server, domain) => {
    const lower = name.toLowerCase();
    if (domain) {
      const handle = `${lower}${domain.toLowerCase()}`;
      return `${before}[@${name}${domain}](${baseURL}/@${handle}/)`;
    }
    if (!server || server.toLowerCase() === here) {
      return `${before}[@${name}](${baseURL}/@${lower}/)`;
    }
    const at = server.toLowerCase();
    return `${before}[@${name}@${server}](${baseURL}/@${lower}@${at}/)`;
  });
};

export default contentfilterMention;
