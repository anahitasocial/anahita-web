import React, { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { useDispatch } from 'react-redux';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import AddIcon from '@mui/icons-material/Add';
import CaptionsIcon from '@mui/icons-material/ClosedCaptionOutlined';
import CloseIcon from '@mui/icons-material/Close';

import api from '../../api/videos';
import { captionLabel } from '../../components/useCaptionTracks';
import i18n from '../../languages';
import MediumType from '../../proptypes/Medium';
import captionFiles from '../../utils/captionFiles';
import { listProps } from '../../utils/lists';
import utils from '../../utils';
import CaptionFiles from './Composer/CaptionFiles';

// A posted video's caption files, from its menu, for whoever may edit it
// (roadmap row 231): the tracks it has, each with a way to take it off,
// and files made elsewhere added with the + in the title, each with its
// language. Nothing is changed until Save, which sends it all at once.
// The copy on Bluesky keeps the captions it was posted with.
const VideoCaptionsDialog = ({ medium, open, onClose }) => {
  const dispatch = useDispatch();
  const tracks = (medium.video && medium.video.captions) || [];
  // The numbers of the tracks kept, from 1, and the files added.
  const [kept, setKept] = useState([]);
  const [added, setAdded] = useState([]);
  const [problem, setProblem] = useState('');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (open) {
      setKept(tracks.map((track, at) => { return at + 1; }));
      setAdded([]);
      setProblem('');
    }
  }, [open]);

  const add = (event) => {
    const chosen = event.target.files && event.target.files[0];
    // eslint-disable-next-line no-param-reassign
    event.target.value = '';
    if (!chosen) {
      return;
    }
    if (!captionFiles.isCaptionFile(chosen)) {
      setProblem(i18n.t('videos:captions.notCaptions'));
      return;
    }
    setProblem('');
    setAdded((before) => {
      return [...before, {
        key: `${Date.now()}-${chosen.name}`,
        file: chosen,
        lang: captionFiles.languageOf(chosen, medium.language || 'en'),
      }];
    });
  };

  const tooLarge = added.some((each) => { return each.file.size > captionFiles.MAX_BYTES; });

  const save = () => {
    setSending(true);
    api.editCaptions(medium.id, kept, added).then((result) => {
      const namespace = utils.node.getNamespace(medium).toUpperCase();
      dispatch({ type: `${namespace}_EDIT_ACCESS_SUCCESS`, node: result.data });
      onClose();
    }).catch((failure) => {
      setProblem(captionFiles.refusalOf(failure, i18n));
    }).finally(() => {
      setSending(false);
    });
  };

  const showing = kept.map((n) => { return { n, track: tracks[n - 1] }; });
  const list = listProps(showing);

  return (
    <Dialog open={open} onClose={sending ? undefined : onClose} fullWidth maxWidth="xs" aria-labelledby="video-captions-title">
      <DialogTitle id="video-captions-title" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <Box component="span" sx={{ flexGrow: 1 }}>{i18n.t('videos:captions.title')}</Box>
        <IconButton
          component="label"
          aria-label={i18n.t('videos:captions.add')}
          title={i18n.t('videos:captions.add')}
          disabled={sending}
        >
          <AddIcon />
          <input type="file" accept={captionFiles.ACCEPT} hidden onChange={add} />
        </IconButton>
      </DialogTitle>
      <DialogContent>
        <DialogContentText variant="body2">
          {i18n.t('videos:captions.explain')}
        </DialogContentText>
        {showing.length > 0 &&
          <Box {...list} sx={{ ...list.sx, mt: 1 }}>
            {showing.map(({ n, track }) => {
              const label = captionLabel(track, i18n.language || 'en');
              return (
                <Box component="li" key={track.url} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <CaptionsIcon fontSize="small" color="action" />
                  <Typography variant="body2" noWrap sx={{ flexGrow: 1, minWidth: 0 }}>
                    {label}
                  </Typography>
                  <IconButton
                    size="small"
                    aria-label={i18n.t('videos:captions.remove', { name: label })}
                    title={i18n.t('videos:captions.remove', { name: label })}
                    disabled={sending}
                    onClick={() => {
                      setKept((before) => {
                        return before.filter((each) => { return each !== n; });
                      });
                    }}
                  >
                    <CloseIcon fontSize="small" />
                  </IconButton>
                </Box>
              );
            })}
          </Box>}
        {added.length > 0 &&
          <CaptionFiles
            captions={added}
            maxBytes={captionFiles.MAX_BYTES}
            onLanguage={(at, lang) => {
              setAdded((before) => {
                return before.map((each, i) => { return i === at ? { ...each, lang } : each; });
              });
            }}
            onRemove={(at) => {
              setAdded((before) => { return before.filter((each, i) => { return i !== at; }); });
            }}
            disabled={sending}
          />}
        {showing.length === 0 && added.length === 0 &&
          <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
            {i18n.t('videos:captions.none')}
          </Typography>}
        <Typography variant="caption" color="error" component="p" role="alert" sx={{ mt: 1 }}>
          {problem || ' '}
        </Typography>
      </DialogContent>
      <DialogActions>
        <Button fullWidth onClick={onClose} disabled={sending}>
          {i18n.t('actions:cancel')}
        </Button>
        <Button fullWidth variant="contained" onClick={save} disabled={sending || tooLarge}>
          {i18n.t('actions:save')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

VideoCaptionsDialog.propTypes = {
  medium: MediumType.isRequired,
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
};

export default VideoCaptionsDialog;
