import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';

import Box from '@mui/material/Box';

import PeopleIcon from '@mui/icons-material/People';

import ActorsBrowse from '../../actors/Browse';
import BrowseHeader from '../../../components/BrowseHeader';

import i18n from '../../../languages';
import permissions from '../../../permissions';
import PersonType from '../../../proptypes/Person';

// People browse.
//
// The + goes to /invites rather than to an add form, because people are not
// created here — they arrive by invitation or by signing up. Sending somebody
// to the invite screen is the nearest true thing the button can do.
//
// Gated on the same question the left menu and the invites page ask: whether
// this site is issuing invitations at all, and whether the viewer's role
// clears the level it requires. Both are server settings arriving through
// NodeInfo, so the viewer alone cannot answer it.
//
// One list of the people who chose to be discovered, here and on other
// servers, those here first; one from elsewhere says so in its handle
// (the user, 2026-12-12). No line under the title.
const Browse = ActorsBrowse('people');
const FROM_ALL = { from: 'all' };

const People = ({ viewer, inviteSettings }) => {
  const canInvite = permissions.invite.canAdd(viewer, inviteSettings);

  return (
    <>
      <Box sx={{ mb: { xs: 0, sm: 2 } }}>
        <BrowseHeader
          icon={<PeopleIcon />}
          title={i18n.t('people:browse.title')}
          actionTo={canInvite ? '/invites' : ''}
          actionState={{ invite: true }}
          actionLabel={i18n.t('invites:form.cTitle')}
        />
      </Box>
      <Browse queryFilters={FROM_ALL} />
    </>
  );
};

People.propTypes = {
  viewer: PersonType.isRequired,
  inviteSettings: PropTypes.object,
};

const mapStateToProps = (state) => {
  const { viewer } = state.session;
  const { nodeInfo } = state.app;

  return {
    viewer,
    // Empty until NodeInfo answers, which the permission treats as the closed
    // answer — the + appears once the document arrives, rather than flashing
    // for viewers who turn out not to qualify.
    inviteSettings: (nodeInfo && nodeInfo.metadata) || {},
  };
};

export default connect(
  mapStateToProps,
)(People);
