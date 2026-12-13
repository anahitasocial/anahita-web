import React, { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';

import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import FilterIcon from '@mui/icons-material/FilterAltOutlined';

import actions from '../../actions';
import api from '../../api';
import i18n from '../../languages';
import wordFilters from '../../utils/wordFilters';

const NEW = 'new';

// Filter this post (anahita-services row 211), for a post's menu: the
// filter chosen then matches the post whatever it says, or a new one is
// made with it. The dialog is drawn apart from the menu, as Report's is.
//
//   const filter = useFilterPost(viewer, post);
//   {filter.canFilter && <MenuItem onClick={() => { close(); filter.open(); }}>
//     <MenuItemLabel icon={filter.icon}>{filter.label}</MenuItemLabel></MenuItem>}
//   {filter.dialog}
//
// Not for the viewer's own posts, which no filter of theirs touches. Once
// filtered, the post folds, blurs or leaves the lists already open.
const useFilterPost = (viewer, post) => {
  const dispatch = useDispatch();
  const [asking, setAsking] = useState(false);
  const [filters, setFilters] = useState(null);
  const [chosen, setChosen] = useState(NEW);
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [waiting, setWaiting] = useState(false);

  const viewerId = viewer && viewer.id;
  const own = [post && post.author, post && post.owner].some((actor) => {
    return Boolean(actor) && actor.id === viewerId;
  });
  const canFilter = Boolean(viewerId && post && post.id) && !own;

  useEffect(() => {
    if (!asking) {
      return undefined;
    }
    let current = true;
    setFilters(null);
    setName('');
    setError('');
    api.wordFilters.browse(viewerId).then(({ data }) => {
      if (current) {
        const open = (data.filters || []).filter((each) => { return !wordFilters.hasEnded(each); });
        setFilters(open);
        setChosen(open.length > 0 ? open[0].id : NEW);
      }
    }).catch(() => {
      if (current) {
        setFilters([]);
        setChosen(NEW);
      }
    });
    return () => {
      current = false;
    };
  }, [asking, viewerId]);

  const close = () => {
    setAsking(false);
  };

  const save = (event) => {
    event.preventDefault();
    setWaiting(true);
    const saving = chosen === NEW ?
      api.wordFilters.add(viewerId, { name: name.trim(), postId: post.id }) :
      api.wordFilters.addPost(viewerId, chosen, post.id);
    saving.then(({ data }) => {
      dispatch({
        type: 'POST_FILTERED',
        id: post.id,
        match: {
          id: data.id, name: data.name, action: data.action, words: [],
        },
      });
      dispatch(actions.app.alert.success(i18n.t('wordFilters:post.added')));
      setAsking(false);
    }).catch((err) => {
      const code = err && err.response && err.response.data && err.response.data.error;
      const full = chosen === NEW ? 'wordFilters:full' : 'wordFilters:post.full';
      setError(i18n.t(code === 'word_filters_full' ? full : 'wordFilters:notSaved'));
    }).finally(() => {
      setWaiting(false);
    });
  };

  const isNew = chosen === NEW;

  const dialog = canFilter && (
    <Dialog
      open={asking}
      onClose={close}
      fullWidth
      maxWidth="xs"
      aria-labelledby={`filter-post-${post.id}-title`}
    >
      <form onSubmit={save} noValidate>
        <DialogTitle id={`filter-post-${post.id}-title`}>
          {i18n.t('wordFilters:post.title')}
        </DialogTitle>
        <DialogContent>
          <DialogContentText variant="body2">
            {i18n.t('wordFilters:post.help')}
          </DialogContentText>
          {filters !== null &&
          <TextField
            select
            name="filter"
            label={i18n.t('wordFilters:post.choose')}
            value={chosen}
            onChange={(event) => {
              setChosen(event.target.value);
              setError('');
            }}
            helperText={!isNew ? error || ' ' : ' '}
            error={!isNew && Boolean(error)}
            fullWidth
            sx={{ mt: 2 }}
          >
            {filters.map((each) => {
              return (
                <MenuItem key={each.id} value={each.id}>
                  {each.name}
                </MenuItem>
              );
            })}
            <MenuItem value={NEW}>
              {i18n.t('wordFilters:post.new')}
            </MenuItem>
          </TextField>}
          {filters !== null && isNew &&
          <TextField
            name="name"
            label={i18n.t('wordFilters:name.label')}
            helperText={error || i18n.t('wordFilters:name.help')}
            error={Boolean(error)}
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              setError('');
            }}
            slotProps={{ htmlInput: { maxLength: wordFilters.LONGEST_NAME } }}
            autoComplete="off"
            autoFocus
            required
            fullWidth
            sx={{ mt: 1 }}
          />}
        </DialogContent>
        <DialogActions>
          <Button fullWidth variant="outlined" onClick={close}>
            {i18n.t('actions:cancel')}
          </Button>
          <Button
            fullWidth
            type="submit"
            variant="contained"
            color="secondary"
            disabled={filters === null || waiting || (isNew && !name.trim())}
          >
            {i18n.t('wordFilters:post.menu')}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );

  return {
    canFilter,
    open: () => { setAsking(true); },
    label: i18n.t('wordFilters:post.menu'),
    icon: <FilterIcon fontSize="small" />,
    dialog,
  };
};

export default useFilterPost;
