import React from 'react';
import { makeStyles } from 'tss-react/mui';
import CircularProgress from '@mui/material/CircularProgress';
import Grid from '@mui/material/Grid';

import i18n from '../languages';

const useStyles = makeStyles()((theme) => {
  return {
    progress: {
      margin: theme.spacing(1),
    },
  };
});

const Progress = () => {
  const { classes } = useStyles();
  return (
    <Grid
      container
      sx={{
        // GridLegacy was full width; the Grid that replaced it in v7 is
        // not, and this is shown inside flex rows as well as blocks.
        width: '100%',
        justifyContent: 'center',
        alignItems: 'center',
      }}
    >
      <Grid>
        {/* Said to a screen reader as it appears (row 148): MUI's spinner
            says nothing of itself. */}
        <CircularProgress
          className={classes.progress}
          role="status"
          aria-label={i18n.t('commons:loading')}
        />
      </Grid>
    </Grid>
  );
};

export default Progress;
