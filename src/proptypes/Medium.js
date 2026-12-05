import {
  shape,
  number,
  string,
  arrayOf,
  bool,
  object,
} from 'prop-types';

import ActorType from './Actor';
import PersonType from './Person';
import ImageUrls from './ImageUrls';

export default shape({
  id: number,
  type: string,
  title: string,
  alias: string,
  content: string,
  portraitUrls: ImageUrls,
  // The images of a photo post, in order. The first is the one
  // portraitUrls shows. Not sent for other kinds of post.
  files: arrayOf(shape({
    id: string,
    position: number,
    altText: string,
    width: number,
    height: number,
    urls: object,
    // How it was taken, where it may be shown (roadmap row 192).
    camera: object,
  })),
  coverUrls: ImageUrls,
  commands: arrayOf(string),
  subscriberCount: number,
  isSubscribedByViewer: bool,
  // Put up from the article editor, in its author's library only (row 178).
  libraryOnly: bool,
  owner: ActorType,
  author: PersonType,
  createdAt: string,
  editor: PersonType,
  updatedAt: string,
  likesCount: number,
  dislikesCount: number,
  isLikedByViewer: bool,
  repostCount: number,
  isRepostedByViewer: bool,
  quoteCount: number,
  isQuotedByViewer: bool,
  commentCount: number,
  commentStatus: bool,
  // Who may reply: "anyone", "nobody", or groups joined by commas.
  replyAccess: string,
  // On a reply: the post at the top of its thread, and what it answers.
  rootId: number,
  parentId: number,
  root: object,
  // On a note that quotes a post: that post or why it is not shown, and
  // who may quote this post when its author has said.
  quoteId: number,
  quote: object,
  quotePolicy: string,
});
