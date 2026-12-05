import React, {
  useCallback, useEffect, useRef, useState,
} from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';

import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';

import HeaderMeta from '../../../components/HeaderMeta';
import actions from '../../../actions';
import api from '../../../api';
import i18n from '../../../languages';
import permissions from '../../../permissions';
import PersonType from '../../../proptypes/Person';

import SignupRequests from './SignupRequests';
import DecisionDialog from './DecisionDialog';

const SITE_NAME = process.env.REACT_APP_NAME;

const LIMIT = 50;

// How many requests one call answers, as the server takes them.
const BULK_MAX = 200;

const DONE = {
  approve: 'signupRequests:alerts.approved',
  reject: 'signupRequests:alerts.rejected',
};

// Every refusal here has a cause worth naming, because each one means
// something different about what to do next.
const errorMessage = (err, fallbackKey) => {
  const response = err && err.response;
  const data = (response && response.data) || {};

  switch (data.error) {
    // Somebody registered the name while the request sat in the queue.
    // The applicant has to choose another, so the way forward is to
    // reject with a note rather than to retry.
    case 'username_taken':
      return i18n.t('signupRequests:errors.usernameTaken');
    // Another administrator answered it first. The list is stale, not
    // wrong, so it is refreshed underneath this message.
    case 'already_decided':
      return i18n.t('signupRequests:errors.alreadyDecided');
    // They never confirmed their address. Approving would create an
    // account on an address nobody has shown they can receive mail at,
    // which is the whole point of the confirmation step.
    case 'not_verified':
      return i18n.t('signupRequests:errors.notVerified');
    default:
      return data.description || i18n.t(fallbackKey);
  }
};

// The approval queue behind REGISTRATION_MODE=approval.
//
// Its own page, not a tab in settings. Deciding who joins is ordinary
// moderation and auth-service gates it on IsAdminOrSuperAdmin, while
// settings is super-admin-only — putting this behind that door would
// have left administrators holding a permission with no screen to use
// it on.
//
// Only pending requests are listed. A decided one is kept in the table
// for the record and never returned here, so the queue is the work
// outstanding rather than a history to page through.
//
// Read a page at a time, narrowed to a network or a domain when one is
// tapped, and answered many at once (roadmap row 190): a flood is turned
// down in a few taps.
const SignupRequestsPage = ({
  alertError,
  alertSuccess,
  readAdminCounts,
  viewer,
  embedded = false,
}) => {
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [isFetching, setIsFetching] = useState(true);
  // What the queue is narrowed to: one network, or one email domain.
  const [filter, setFilter] = useState(null);
  const [selected, setSelected] = useState([]);
  const [deciding, setDeciding] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  // Answers come back in the order the server sends them: only the
  // latest is kept.
  const asked = useRef(0);

  const canBrowse = permissions.signupRequest.canBrowse(viewer);
  const canApprove = permissions.signupRequest.canApprove(viewer);
  const canReject = permissions.signupRequest.canReject(viewer);

  const fetchList = useCallback((offset = 0) => {
    if (!canBrowse) {
      return Promise.resolve();
    }

    asked.current += 1;
    const mine = asked.current;
    setIsFetching(true);

    return api.signupRequests.browse({
      limit: LIMIT,
      offset,
      ...(filter && { [filter.kind]: filter.value }),
    })
      .then(({ data }) => {
        if (mine !== asked.current) {
          return;
        }
        const page = data.data || [];
        setItems((kept) => {
          return offset === 0 ? page : kept.concat(page);
        });
        setTotal((data.pagination && data.pagination.total) || 0);
      })
      .catch((err) => {
        alertError(errorMessage(err, 'signupRequests:errors.browse'));
      })
      .finally(() => {
        if (mine === asked.current) {
          setIsFetching(false);
        }
      });
  }, [alertError, canBrowse, filter]);

  useEffect(() => {
    setSelected([]);
    fetchList(0);
  }, [fetchList]);

  // Answered a call's worth at a time, 200 at most each.
  const decideAll = (call, ids, note) => {
    const done = [];
    const refused = [];
    const chunks = [];
    for (let at = 0; at < ids.length; at += BULK_MAX) {
      chunks.push(ids.slice(at, at + BULK_MAX));
    }
    return chunks.reduce((previous, chunk) => {
      return previous.then(() => {
        return call(chunk, note).then(({ data }) => {
          done.push(...(data.done || []));
          refused.push(...(data.refused || []));
        });
      });
    }, Promise.resolve()).then(() => {
      return { done, refused };
    });
  };

  const handleDecision = (note) => {
    const { requests, decision } = deciding;
    const call = decision === 'approve' ?
      api.signupRequests.approveMany :
      api.signupRequests.rejectMany;
    const ids = requests.map((request) => {
      return request.id;
    });

    setSubmitting(true);

    return decideAll(call, ids, note)
      .then(({ done, refused }) => {
        // Dropped from the list rather than read again, so that the
        // reader keeps their place.
        setItems((previous) => {
          return previous.filter((item) => {
            return !done.includes(item.id);
          });
        });
        setTotal((count) => {
          return Math.max(count - done.length, 0);
        });
        setSelected([]);
        setDeciding(null);
        // Fewer waiting: the number on the menu and on the tab.
        readAdminCounts();
        if (done.length > 0) {
          alertSuccess(i18n.t(DONE[decision], { count: done.length }));
        }
        if (refused.length > 0) {
          alertError(i18n.t('signupRequests:alerts.refused', { count: refused.length }));
          // Those left may have changed underneath: read them again.
          fetchList(0);
        }
      })
      .catch((err) => {
        alertError(errorMessage(err, `signupRequests:errors.${decision}`));
        setDeciding(null);
        fetchList(0);
      })
      .finally(() => {
        setSubmitting(false);
      });
  };

  // After the hooks, so every render runs the same ones.
  if (!canBrowse) {
    return (
      <Container maxWidth="sm">
        <HeaderMeta title={`${i18n.t('signupRequests:cTitle')} - ${SITE_NAME}`} />
        <Typography variant="h6" gutterBottom>
          {i18n.t('signupRequests:restricted.cTitle')}
        </Typography>
        <Typography variant="body2" color="textSecondary">
          {i18n.t('signupRequests:restricted.cDescription')}
        </Typography>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" disableGutters={embedded}>
      <HeaderMeta title={`${i18n.t('signupRequests:cTitle')} - ${SITE_NAME}`} />
      <SignupRequests
        items={items}
        total={total}
        isFetching={isFetching}
        hasMore={items.length < total}
        onMore={() => {
          fetchList(items.length);
        }}
        filter={filter}
        onFilter={setFilter}
        selected={selected}
        onSelect={(id) => {
          setSelected((kept) => {
            return kept.includes(id) ?
              kept.filter((other) => {
                return other !== id;
              }) :
              kept.concat(id);
          });
        }}
        onSelectAll={(all) => {
          setSelected(all ? items.map((item) => {
            return item.id;
          }) : []);
        }}
        canApprove={canApprove}
        canReject={canReject}
        onDecide={(requests, decision) => {
          setDeciding({ requests, decision });
        }}
      />
      <DecisionDialog
        deciding={deciding}
        submitting={submitting}
        onClose={() => {
          setDeciding(null);
        }}
        onConfirm={handleDecision}
      />
    </Container>
  );
};

SignupRequestsPage.propTypes = {
  alertError: PropTypes.func.isRequired,
  alertSuccess: PropTypes.func.isRequired,
  readAdminCounts: PropTypes.func.isRequired,
  viewer: PersonType.isRequired,
  // Set by the administration area, where this is a tab: the page then
  // sits under the area's header card and must be as wide as it. The
  // side padding is for when this is a page of its own.
  embedded: PropTypes.bool,
};

const mapStateToProps = (state) => {
  const { viewer } = state.session;
  return { viewer };
};

const mapDispatchToProps = (dispatch) => {
  return {
    alertError: (message) => {
      return dispatch(actions.app.alert.error(message));
    },
    alertSuccess: (message) => {
      return dispatch(actions.app.alert.success(message));
    },
    readAdminCounts: () => {
      return dispatch(actions.admin.readCounts());
    },
  };
};

export default connect(
  mapStateToProps,
  mapDispatchToProps,
)(SignupRequestsPage);
