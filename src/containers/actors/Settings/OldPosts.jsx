import React, { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardActions from '@mui/material/CardActions';
import CardContent from '@mui/material/CardContent';
import CardHeader from '@mui/material/CardHeader';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import FormGroup from '@mui/material/FormGroup';
import FormLabel from '@mui/material/FormLabel';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

import Progress from '../../../components/Progress';
import actions from '../../../actions';
import api from '../../../api';
import i18n from '../../../languages';
import oldPosts from '../../../utils/oldPosts';
import dataExports from '../../../utils/exports';

// Delete old posts (roadmap row 132), in the viewer's own Your data: their
// posts older than an age they choose are deleted, but what they keep.
// Off for everybody until they turn it on.
//
// Not saved as soon as it is chosen, as other settings are: deleting
// cannot be undone, so the count of what would go is read first, and Save
// says yes to it. The server waits a day before it starts all the same.
// The choices to keep are there when it is off too, only not to be
// changed, so that the card keeps its height.
const ActorsSettingsOldPosts = () => {
  const dispatch = useDispatch();
  const viewer = useSelector((state) => { return state.session.viewer; });
  const [saved, setSaved] = useState(null);
  const [choice, setChoice] = useState(null);
  const [count, setCount] = useState(0);
  const [isSaving, setIsSaving] = useState(false);
  const asked = useRef(0);

  useEffect(() => {
    api.oldPosts.read(viewer.id).then((result) => {
      const read = oldPosts.fromServer(result.data);
      setSaved(read);
      setChoice(read);
      setCount(result.data.wouldDelete || 0);
    }).catch(() => {
      dispatch(actions.app.alert.error(i18n.t('settings:oldPosts.notRead')));
    });
  }, [viewer.id]);

  // What a choice would take, read again at each change; only the last
  // answer is shown.
  const recount = (next) => {
    asked.current += 1;
    const mine = asked.current;
    if (!next.afterDays) {
      setCount(0);
      return;
    }
    api.oldPosts.read(viewer.id, next).then((result) => {
      if (mine === asked.current) {
        setCount(result.data.wouldDelete || 0);
      }
    }).catch(() => {});
  };

  const change = (next) => {
    setChoice(next);
    recount(next);
  };

  const save = () => {
    setIsSaving(true);
    api.oldPosts.edit(viewer.id, choice).then((result) => {
      const now = oldPosts.fromServer(result.data);
      setSaved(now);
      setChoice(now);
      setCount(result.data.wouldDelete || 0);
      dispatch(actions.app.alert.success(now.afterDays
        ? i18n.t('settings:oldPosts.savedOn', { day: dataExports.day(result.data.startsAt, i18n.language) })
        : i18n.t('settings:oldPosts.savedOff')));
    }).catch(() => {
      dispatch(actions.app.alert.error(i18n.t('settings:oldPosts.notSaved')));
    }).finally(() => {
      setIsSaving(false);
    });
  };

  if (!choice) {
    return (
      <Card>
        <CardHeader title={i18n.t('settings:oldPosts.title')} />
        <CardContent sx={{ pt: 0 }}>
          <Progress />
        </CardContent>
      </Card>
    );
  }

  const isOn = choice.afterDays > 0;
  const isChanged = !oldPosts.isSame(choice, saved);

  return (
    <Card>
      <CardHeader title={i18n.t('settings:oldPosts.title')} />
      <CardContent sx={{ pt: 0 }}>
        <Stack spacing={2}>
          <Typography variant="body2" color="textSecondary">
            {i18n.t('settings:oldPosts.about')}
          </Typography>
          <TextField
            select
            fullWidth
            label={i18n.t('settings:oldPosts.age')}
            value={choice.afterDays}
            disabled={isSaving}
            onChange={(event) => {
              change({ ...choice, afterDays: Number(event.target.value) });
            }}
          >
            {oldPosts.AGES.map((days) => {
              return (
                <MenuItem key={days} value={days}>
                  {i18n.t(`settings:oldPosts.ages.${days}`)}
                </MenuItem>
              );
            })}
          </TextField>
          <FormGroup>
            <FormLabel component="legend" disabled={!isOn}>
              {i18n.t('settings:oldPosts.keep')}
            </FormLabel>
            {oldPosts.KEEPS.map((each) => {
              return (
                <FormControlLabel
                  key={each}
                  disabled={!isOn || isSaving}
                  control={(
                    <Checkbox
                      checked={choice.keep.includes(each)}
                      onChange={(event) => {
                        change(oldPosts.withKeep(choice, each, event.target.checked));
                      }}
                    />
                  )}
                  label={i18n.t(`settings:oldPosts.keeps.${each}`, { count: choice.minInteractions })}
                />
              );
            })}
          </FormGroup>
          {/* Always there, so that nothing moves when it is turned on. */}
          <Typography variant="body2" color="textSecondary">
            {isOn
              ? i18n.t('settings:oldPosts.wouldDelete', {
                count,
                formatted: count.toLocaleString(i18n.language),
              })
              : i18n.t('settings:oldPosts.off')}
          </Typography>
        </Stack>
      </CardContent>
      <CardActions>
        <Button
          fullWidth
          variant="contained"
          disabled={!isChanged || isSaving}
          onClick={save}
        >
          {i18n.t('actions:save')}
        </Button>
      </CardActions>
    </Card>
  );
};

export default ActorsSettingsOldPosts;
