import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { useDispatch } from 'react-redux';

import Button from '@mui/material/Button';
import CardActions from '@mui/material/CardActions';
import Chip from '@mui/material/Chip';
import Typography from '@mui/material/Typography';

import actions from '../../actions';
import apis from '../../api';
import i18n from '../../languages';
import utils from '../../utils';

// "Draft", beside a draft collection's time, on its page (roadmap row 66,
// decision 50).
export const DraftChip = ({ medium }) => {
  if (!medium.draft) {
    return null;
  }
  const ns = utils.node.getNamespace(medium);
  // Amber, as a draft is commonly marked: seen at a glance, and not red,
  // which is Anahita's accent and an error's (the user, 2026-12-09).
  return <Chip size="small" color="warning" label={i18n.t(`${ns}:draft.chip`)} />;
};

DraftChip.propTypes = {
  medium: PropTypes.shape({ draft: PropTypes.bool }).isRequired,
};

// A draft collection's main action, at the foot of its card, in place of
// what a post's has (nobody else sees it to like or share it): what a
// draft is, in a line, and Publish, which sends it to whoever its audience
// is, and to other servers when it is public (decisions 50, 51). Then the
// page reads it again, published.
const PublishDraft = ({ medium }) => {
  const dispatch = useDispatch();
  const [waiting, setWaiting] = useState(false);
  const ns = utils.node.getNamespace(medium);

  const publish = () => {
    setWaiting(true);
    apis[ns].publish(medium).then(() => {
      dispatch(actions.app.alert.success(i18n.t(`${ns}:draft.published`)));
      return dispatch(actions[ns].read(medium.id));
    }).catch(() => {
      dispatch(actions.app.alert.error(i18n.t(`${ns}:draft.failed`)));
    }).finally(() => {
      setWaiting(false);
    });
  };

  return (
    <>
      <Typography variant="body2" color="textSecondary" sx={{ px: 2, pb: 1 }}>
        {i18n.t(`${ns}:draft.explain`)}
      </Typography>
      <CardActions>
        <Button fullWidth variant="contained" disabled={waiting} onClick={publish}>
          {i18n.t(`${ns}:draft.publish`)}
        </Button>
      </CardActions>
    </>
  );
};

PublishDraft.propTypes = {
  medium: PropTypes.shape({
    id: PropTypes.number.isRequired,
    type: PropTypes.string,
    draft: PropTypes.bool,
  }).isRequired,
};

export default PublishDraft;
