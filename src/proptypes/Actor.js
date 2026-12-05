import {
  shape,
  number,
  string,
  oneOf,
  arrayOf,
  bool,
} from 'prop-types';

import personType from './Person';
import imageUrls from './ImageUrls';

export default shape({
  id: number,
  type: oneOf([
    'node.actor.person-service.person.v1',
    'node.actor.group-service.group.v1',
  ]),
  name: string,
  alias: string,
  body: string,
  features: arrayOf(shape({
    service: string,
    composers: arrayOf(string),
    optional: bool,
    enabled: bool,
    addPermissions: arrayOf(shape({
      entity: string, // The type of entity that can be added (e.g., 'person', 'group')
      access: string, // The access level for the entity (e.g., 'admins', 'followers')
    })),
    ordering: number, // The order in which the feature should be processed
  })),
  commands: arrayOf(string),
  // It proved it holds a domain (anahita-services roadmap row 63), and
  // which, as people read it.
  verified: bool,
  verifiedDomain: string,
  avatarUrls: imageUrls,
  coverUrls: imageUrls,
  administrators: arrayOf(personType),
  followerCount: number,
  // Where somebody from another server moved their account to.
  movedTo: shape({
    id: number,
    alias: string,
    name: string,
  }),
  subscriberCount: number,
  isSubscribedByViewer: bool,
  author: personType,
  createdAt: string,
  editor: personType,
  updatedAt: string,
  isAdministrated: bool,
  // Whether what this actor reposts is also among its profile's posts.
  showRepostsOnProfile: bool,
  searchEngines: bool,
  // On a person: who may quote their posts, when a post does not say.
  quotePolicy: string,
  websiteUrl: string,
  // When the installation featured this actor for onboarding, or absent.
  featuredAt: string,
});
