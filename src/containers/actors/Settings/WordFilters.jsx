import React, { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';

import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardHeader from '@mui/material/CardHeader';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/DeleteOutlined';

import Progress from '../../../components/Progress';
import FilterDialog, { dateOf } from '../../wordFilters/FilterDialog';
import actions from '../../../actions';
import api from '../../../api';
import i18n from '../../../languages';
import wordFilters from '../../../utils/wordFilters';
import PersonType from '../../../proptypes/Person';

// What a filter does, said in one line: its words, its action, its places
// when not all, its posts, and when it ends.
const describe = (filter) => {
  const parts = [];
  const words = (filter.words || []).map((word) => { return word.text; });
  if (words.length > 0) {
    parts.push(words.join(', '));
  }
  const posts = (filter.posts || []).length;
  if (posts > 0) {
    parts.push(i18n.t('wordFilters:posts', { count: posts }));
  }
  parts.push(i18n.t(`wordFilters:actions.${filter.action}`));
  if ((filter.places || []).length < wordFilters.PLACES.length) {
    parts.push(filter.places.map((place) => {
      return i18n.t(`wordFilters:places.${place}`);
    }).join(', '));
  }
  if (filter.endsAt && !wordFilters.hasEnded(filter)) {
    parts.push(i18n.t('wordFilters:until', { date: dateOf(filter.endsAt) }));
  }
  return parts.join(' · ');
};

// The viewer's word filters (anahita-services row 211): posts with words
// they would rather not see, folded, blurred or left out, where they choose
// and until they choose. A list, added to with the header's +, as the other
// long lists are; each opens its form, and is deleted beside it. Their own,
// on their own settings only.
const ActorsSettingsWordFilters = ({ viewer, alertSuccess, alertError }) => {
  const [filters, setFilters] = useState(null);
  const [editing, setEditing] = useState(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let current = true;
    api.wordFilters.browse(viewer.id).then(({ data }) => {
      if (current) {
        setFilters(data.filters || []);
      }
    }).catch(() => {
      if (current) {
        setFilters([]);
        alertError(i18n.t('wordFilters:notRead'));
      }
    });
    return () => {
      current = false;
    };
  }, [viewer.id]);

  if (filters === null) {
    return <Progress />;
  }

  const full = filters.length >= wordFilters.MOST_FILTERS;

  const save = (sent) => {
    const saving = editing ?
      api.wordFilters.edit(viewer.id, editing.id, sent) :
      api.wordFilters.add(viewer.id, sent);
    return saving.then(({ data }) => {
      setFilters((was) => {
        return editing ?
          was.map((each) => { return each.id === data.id ? data : each; }) :
          [...was, data];
      });
      alertSuccess(i18n.t('wordFilters:saved'));
    }).catch((err) => {
      alertError(i18n.t('wordFilters:notSaved'));
      throw err;
    });
  };

  const remove = (filter) => {
    api.wordFilters.deleteItem(viewer.id, filter.id).then(() => {
      setFilters((was) => { return was.filter((each) => { return each.id !== filter.id; }); });
      alertSuccess(i18n.t('wordFilters:deleted'));
    }).catch(() => {
      alertError(i18n.t('wordFilters:notDeleted'));
    });
  };

  const addLabel = i18n.t(full ? 'wordFilters:full' : 'wordFilters:add');

  return (
    <Card>
      <CardHeader
        title={i18n.t('wordFilters:title')}
        subheader={i18n.t('wordFilters:help')}
        action={
          <Tooltip title={addLabel}>
            {/* A span, so that the tooltip still shows on a + that is off. */}
            <span>
              <IconButton
                color="primary"
                aria-label={addLabel}
                disabled={full}
                onClick={() => {
                  setEditing(null);
                  setOpen(true);
                }}
              >
                <AddIcon />
              </IconButton>
            </span>
          </Tooltip>
        }
      />
      {filters.length === 0 &&
      <CardContent sx={{ pt: 0 }}>
        <Typography variant="body2" color="text.secondary">
          {i18n.t('wordFilters:none')}
        </Typography>
      </CardContent>}
      {filters.length > 0 &&
      <List disablePadding>
        {filters.map((filter) => {
          const ended = wordFilters.hasEnded(filter);
          return (
            <ListItem
              key={filter.id}
              divider
              disablePadding
              secondaryAction={
                <IconButton
                  edge="end"
                  aria-label={i18n.t('wordFilters:delete', { name: filter.name })}
                  title={i18n.t('wordFilters:delete', { name: filter.name })}
                  onClick={() => { remove(filter); }}
                >
                  <DeleteIcon />
                </IconButton>
              }
            >
              <ListItemButton
                onClick={() => {
                  setEditing(filter);
                  setOpen(true);
                }}
              >
                <ListItemText
                  primary={
                    <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                      <Typography variant="subtitle1" sx={{ minWidth: 0, overflowWrap: 'anywhere' }}>
                        {filter.name}
                      </Typography>
                      {ended && <Chip size="small" label={i18n.t('wordFilters:ended')} />}
                    </Stack>
                  }
                  secondary={describe(filter)}
                  slotProps={{
                    secondary: { sx: { overflowWrap: 'anywhere' } },
                  }}
                />
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>}
      <FilterDialog
        open={open}
        filter={editing}
        onClose={() => { setOpen(false); }}
        onSave={save}
      />
    </Card>
  );
};

ActorsSettingsWordFilters.propTypes = {
  viewer: PersonType.isRequired,
  alertSuccess: PropTypes.func.isRequired,
  alertError: PropTypes.func.isRequired,
};

const mapStateToProps = (state) => {
  return {
    viewer: state.session.viewer,
  };
};

const mapDispatchToProps = (dispatch) => {
  return {
    alertSuccess: (message) => {
      return dispatch(actions.app.alert.success(message));
    },
    alertError: (message) => {
      return dispatch(actions.app.alert.error(message));
    },
  };
};

export default connect(mapStateToProps, mapDispatchToProps)(ActorsSettingsWordFilters);
