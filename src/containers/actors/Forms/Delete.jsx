import React from 'react';
import { useSelector } from 'react-redux';
import PropTypes from 'prop-types';

import Button from '@mui/material/Button';
import CardContent from '@mui/material/CardContent';
import CardActions from '@mui/material/CardActions';
import Divider from '@mui/material/Divider';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

import ActorType from '../../../proptypes/Actor';
import { Actor as ACTOR } from '../../../constants';
import { graceDays } from '../../../utils/deletion';
import i18n from '../../../languages';

const { ALIAS } = ACTOR.FIELDS;

// Days a deleted profile can be restored before it is erased. Mirrors
// constants.AccountGraceDays in auth-service and GraceDays in the sweeper — if
// that number moves, this text stops being true.

// Delete form.
//
// It used to be a text field and a red button, with no statement of what
// deletion destroys, whether it is reversible, or when it takes effect. A
// thirty-day grace period now exists and the only place it appeared was the
// confirmation email — which is the backstop, not the interface.
const ActorDeleteForm = (props) => {
  const {
    handleOnChange,
    handleOnSubmit,
    handleOnRestore,
    fields: {
      alias,
    },
    actor,
    counts = null,
    namespace,
    isFetching,
    why = null,
    byAdministrators = false,
    onAppeal,
  } = props;
  // The days a deleted profile can be brought back: the site's
  // (ACCOUNT_GRACE_DAYS), from NodeInfo.
  const grace = useSelector((state) => { return graceDays(state.app.nodeInfo); });

  // Namespace-specific, because the two differ in what is true. A person is
  // told to sign in to restore and that their passkeys go; neither applies to a
  // group, which cannot sign in and has none — and it was being told both.
  const copy = (key, options) => {
    return i18n.t(`${namespace}:settings.deletePrompts.${key}`, options);
  };

  // Already scheduled. The form would offer to delete something that is
  // already on its way out; what is wanted here is the way back.
  //
  // GROUPS AND WEBSITES ONLY, and the namespace check is load-bearing rather
  // than tidiness.
  // People restore themselves by signing in, so there is no person restore
  // endpoint and no person restore copy — without this guard an administrator
  // opening a deleted person's settings got a button labelled with the raw
  // i18n key that would have 404ed if pressed.
  // Events too (the user, 2026-10-18): POST /events/:id/restore was there
  // and its strings were, but an event's administrators were never offered
  // it.
  const canRestore = ['groups', 'channels', 'events'].includes(namespace);

  if (actor.deletedAt && canRestore) {
    const purgeDate = new Date(actor.deletedAt);
    purgeDate.setDate(purgeDate.getDate() + grace);

    return (
      <>
        <CardContent>
          <Typography
            variant="body2"
            color="textSecondary"
            sx={{ marginBottom: '16px' }}
          >
            {copy('scheduled', {
              date: purgeDate.toLocaleDateString(undefined, {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              }),
            })}
          </Typography>
          <Typography variant="body2" color="textSecondary">
            {byAdministrators ?
              copy('byAdministrators') :
              copy('reversible', { count: grace })}
          </Typography>
        </CardContent>
        {/* The administrators' deletion is appealed, not restored (row
            158): Appeal opens the Decisions tab, where it is. */}
        {(!byAdministrators || onAppeal) &&
          <CardActions sx={{ justifyContent: 'flex-end' }}>
            <Button
              fullWidth
              onClick={byAdministrators ? onAppeal : handleOnRestore}
              color="primary"
              variant="contained"
              disabled={isFetching}
            >
              {byAdministrators ? i18n.t('appeals:decisions.appeal') : copy('restore')}
            </Button>
          </CardActions>}
      </>
    );
  }

  // Scheduled, but this namespace has no restore route. Say so plainly rather
  // than offering a delete form for something already being deleted.
  if (actor.deletedAt) {
    return (
      <CardContent>
        <Typography variant="body2" color="textSecondary">
          {copy('scheduled', {
            date: (() => {
              const purge = new Date(actor.deletedAt);
              purge.setDate(purge.getDate() + grace);
              return purge.toLocaleDateString(undefined, {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              });
            })(),
          })}
        </Typography>
      </CardContent>
    );
  }

  // Trimmed and case-insensitive.
  //
  // A strict comparison meant a trailing space — trivially picked up copying
  // the alias off the page — left the button disabled with no error and nothing
  // to explain it. This is a typo guard, not an authorisation check: the server
  // decides who may delete, and matching case exactly proves nothing.
  const typed = alias.value.trim().toLowerCase();
  const expected = (actor.alias || '').trim().toLowerCase();
  const enableDelete = typed !== '' && typed === expected;

  return (
    <form onSubmit={handleOnSubmit} noValidate>
      <CardContent>
        {/* What is lost, before the field that lets you lose it. */}
        <Typography
          variant="body2"
          color="textSecondary"
          sx={{ marginBottom: '16px' }}
        >
          {copy('description')}
        </Typography>

        {/* The figures, when we have them. This is the gate that makes
            somebody stop: "your posts will be removed" reads as boilerplate,
            while "4,826 posts" is a number they recognise as theirs.

            Rendered only when the counts arrived. A slow or refused request
            must not stand between somebody and a decision they are entitled
            to make, so its absence costs the emphasis and nothing else. */}
        {counts && (
          <>
            <Typography variant="body2" color="textSecondary">
              {copy('counts.intro')}
            </Typography>
            <ul>
              {[
                ['posts', counts.posts],
                ['replies', counts.replies],
                ['followers', counts.followers],
                // A group has administrators; a person administers groups.
                // Both come back on the same edge read from opposite ends, so
                // whichever is meaningless for this actor arrives absent or
                // zero and is dropped below.
                ['admins', counts.admins],
                ['following', counts.following],
                ['groupsAdministered', counts.groupsAdministered],
              ]
                // Zeroes are dropped rather than listed. "0 replies" is
                // noise in a list whose whole job is weight, and a person
                // with no replies is not reassured by being told so.
                .filter(([, value]) => { return value > 0; })
                .map(([key, value]) => {
                  return (
                    <li key={key}>
                      <Typography variant="body2" color="textSecondary">
                        {copy(`counts.${key}`, { count: value })}
                      </Typography>
                    </li>
                  );
                })}
            </ul>
            {counts.memberSince && (
              <Typography
                variant="body2"
                color="textSecondary"
                sx={{ marginBottom: '16px' }}
              >
                {copy('counts.memberSince', {
                  date: new Date(counts.memberSince).toLocaleDateString(undefined, {
                    year: 'numeric',
                    month: 'long',
                  }),
                })}
              </Typography>
            )}
          </>
        )}

        {/* And what is not. Naming the grace period is the point of this card
            existing at all — without it the recovery path we built is
            invisible to the only person who needs it. An administrator
            deleting a person's is told that signing in offers its owner an
            appeal, not the restore (roadmap row 158). */}
        <Typography
          variant="body2"
          color="textSecondary"
          sx={{ marginBottom: '16px' }}
        >
          {why && i18n.exists(`${namespace}:settings.deletePrompts.reversibleModerated`) ?
            copy('reversibleModerated', { count: grace }) :
            copy('reversible', { count: grace })}
        </Typography>

        <Typography
          variant="body2"
          color="textSecondary"
          sx={{ marginBottom: '16px' }}
        >
          {copy('revoked')}
        </Typography>

        <Typography
          variant="body2"
          color="textSecondary"
          sx={{ marginBottom: '16px' }}
        >
          {copy('handle', { alias: actor.alias })}
        </Typography>
      </CardContent>

      <Divider />

      <CardContent>
        {/* The instruction is the LABEL, matching the archive card.
            It used to be the field's name ("Alias") with the instruction in
            helper text underneath — so the thing telling you what to type sat
            below the box, and floated away the moment you started typing,
            leaving a field labelled "Alias" and no reminder of which one.
            As the label it stays visible above the text for the whole time it
            is being followed. */}
        <TextField
          variant="standard"
          name="alias"
          onChange={handleOnChange}
          label={i18n.t('actor:delete.prompts.challenge', {
            alias: actor.alias,
          })}
          error={alias.error !== ''}
          helperText={alias.error || ' '}
          margin="normal"
          fullWidth
          autoComplete="off"
          autoCapitalize="none"
          spellCheck="false"
          required
          slotProps={{
            htmlInput: {
              maxLength: ALIAS.MAX_LENGTH,
              minLength: ALIAS.MIN_LENGTH,
            },
          }}
        />
        {/* Asked once the handle is typed, when it is about to happen. */}
        {enableDelete && why}
      </CardContent>
      <CardActions sx={{ justifyContent: 'flex-end' }}>
        <Button
          fullWidth
          type="submit"
          variant="contained"
          color="secondary"
          disabled={isFetching || !enableDelete}
        >
          {isFetching ? i18n.t('actor:delete.prompts.inProgress') : i18n.t('actions:delete')}
        </Button>
      </CardActions>
    </form>
  );
};

ActorDeleteForm.propTypes = {
  handleOnChange: PropTypes.func.isRequired,
  handleOnSubmit: PropTypes.func.isRequired,
  handleOnRestore: PropTypes.func.isRequired,
  // The server's administrators deleted it: Appeal, not Restore.
  byAdministrators: PropTypes.bool,
  onAppeal: PropTypes.func,
  fields: PropTypes.objectOf(PropTypes.any).isRequired,
  actor: ActorType.isRequired,
  // null until the counts arrive, and null forever if the request failed —
  // the card renders without them rather than blocking.
  counts: PropTypes.shape({
    posts: PropTypes.number,
    replies: PropTypes.number,
    followers: PropTypes.number,
    following: PropTypes.number,
    admins: PropTypes.number,
    groupsAdministered: PropTypes.number,
    memberSince: PropTypes.string,
  }),
  namespace: PropTypes.string.isRequired,
  isFetching: PropTypes.bool.isRequired,
  // What an administrator deleting a profile not theirs is asked: why
  // (roadmap row 158).
  why: PropTypes.node,
};

export default ActorDeleteForm;
