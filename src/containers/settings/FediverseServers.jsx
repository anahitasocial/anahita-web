import React, {
  useCallback, useEffect, useRef, useState,
} from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import InfiniteScroll from 'react-infinite-scroll-component';

import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import CardContent from '@mui/material/CardContent';
import CardHeader from '@mui/material/CardHeader';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import LinearProgress from '@mui/material/LinearProgress';
import List from '@mui/material/List';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';
import TextField from '@mui/material/TextField';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';

import AddIcon from '@mui/icons-material/Add';
import FediverseIcon from '@mui/icons-material/Hub';
import RemoveIcon from '@mui/icons-material/Delete';
import DownloadIcon from '@mui/icons-material/Download';
import ImportIcon from '@mui/icons-material/UploadFile';
import MoreIcon from '@mui/icons-material/MoreVert';

import MenuItemLabel from '../../components/MenuItemLabel';

import Progress from '../../components/Progress';
import actions from '../../actions';
import api from '../../api';
import TitleWithInfo from '../../components/TitleWithInfo';
import i18n from '../../languages';
import federation from '../../utils/federation';

const LIMIT = 50;

// How long after the last key the list is asked for again.
const SEARCH_WAIT = 300;

// The columns of Mastodon's CSV that are read, and a file that uses them;
// the rest are passed over. Not translated: they are the file's own words.
const FILE_COLUMNS = ['domain', 'severity', 'public_comment'];
const FILE_EXAMPLE = [
  '#domain,#severity,#public_comment',
  'spam.example,suspend,Spam',
  'loud.example,silence,Too loud',
  'bots.example,,',
].join('\n');

// What is done to a server on the list.
const SEVERITIES = ['refuse', 'limit'];

// What a server on the list is, a refusal unless it says otherwise.
const severityOf = (block) => {
  return block.severity === 'limit' ? 'limit' : 'refuse';
};

// What the import's main button says: Refuse, Limit, or Add when it does
// both.
const applyLabel = (summary) => {
  if (summary.limit.count === 0) {
    return 'refuse';
  }
  return summary.new.count === 0 ? 'limitAll' : 'apply';
};

// The servers this installation refuses or limits, the Federated tab's
// Servers (Fediverse.jsx). A refused one: nothing is taken from it, nothing
// is sent to it, and nobody on it can be looked up. A limited one (roadmap
// row 210): its posts reach only those who follow its profiles, and a
// follow from it waits for approval. One list, each with a chip saying
// which, and one dialog that asks which (the user, 2026-12-20).
//
// Here, with the other settings that are the whole installation's, and
// not with the reports: refusing a server is a choice made for everybody
// on the site. The server holds it to super administrators as well.
//
// The list is read a page at a time and searched on the server. Most
// installations refuse a few dozen servers, but one that takes up a list
// somebody else keeps has thousands, and nobody finds a name in that by
// scrolling. Refusing one is done in a dialog, opened from the +
// in the card's header: a form there would be a long way to read past.
//
// Many at once come from a file, Mastodon's CSV or one name a line, as
// communities share them (roadmap row 108): in the ⋮ of the card's header,
// with Download, the list as the same CSV. Import says first what a file
// may hold, for somebody making their own (the user, 2026-12-05); a file
// chosen is looked at, the dialog says what it would do, and nothing
// changes until Refuse.
//
// Refusing a server does not reach back. People from it who are already
// kept here stay, with their posts; that is said where one is refused,
// since the opposite is what most would expect.
const FediverseServers = ({
  alertSuccess,
  alertError,
}) => {
  const [blocks, setBlocks] = useState([]);
  const [total, setTotal] = useState(0);
  const [isFetching, setIsFetching] = useState(true);
  // An installation may not run the service at all.
  const [absent, setAbsent] = useState(false);
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [domain, setDomain] = useState('');
  const [reason, setReason] = useState('');
  const [severity, setSeverity] = useState('refuse');
  const [submitting, setSubmitting] = useState(false);
  const [menuAt, setMenuAt] = useState(null);
  // What a file may hold, said before one is chosen.
  const [explaining, setExplaining] = useState(false);
  // The file chosen, and what it would do, while its dialog is open.
  const [file, setFile] = useState(null);
  const [summary, setSummary] = useState(null);
  const chooser = useRef(null);

  // Answers come back in the order the server sends them, not the order
  // they were asked in: only the latest is kept.
  const asked = useRef(0);

  const load = useCallback((q, offset) => {
    asked.current += 1;
    const mine = asked.current;

    setIsFetching(true);

    return api.federation.blocks({ q, limit: LIMIT, offset })
      .then(({ data }) => {
        if (mine !== asked.current) {
          return;
        }

        const page = data.data || [];

        setBlocks((kept) => {
          return offset === 0 ? page : kept.concat(page);
        });
        setTotal((data.pagination && data.pagination.total) || 0);
      })
      .catch((err) => {
        if (federation.isAbsent(err)) {
          setAbsent(true);
          return;
        }
        alertError(i18n.t('settings:fediverse.errors.load'));
      })
      .finally(() => {
        if (mine === asked.current) {
          setIsFetching(false);
        }
      });
  }, [alertError]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setQuery(search.trim());
    }, SEARCH_WAIT);

    return () => {
      clearTimeout(timer);
    };
  }, [search]);

  useEffect(() => {
    load(query, 0);
  }, [load, query]);

  const close = () => {
    setOpen(false);
    setDomain('');
    setReason('');
    setSeverity('refuse');
  };

  const add = (event) => {
    event.preventDefault();
    setSubmitting(true);

    return api.federation.addBlock({ domain: domain.trim(), reason: reason.trim(), severity })
      .then(({ data }) => {
        alertSuccess(i18n.t(`settings:fediverse.added.${severity}`, { domain: data.domain }));
        close();
        return load(query, 0);
      })
      .catch((err) => {
        alertError(i18n.t(`settings:fediverse.errors.${federation.reasonOf(err)}`, {
          defaultValue: i18n.t('settings:fediverse.errors.generic'),
        }));
      })
      .finally(() => {
        setSubmitting(false);
      });
  };

  // Taken out of what is shown and not read again: reading again would
  // lose the reader's place in a long list.
  const remove = (block) => {
    return api.federation.deleteBlock(block.domain)
      .then(() => {
        alertSuccess(i18n.t(`settings:fediverse.removed.${severityOf(block)}`, { domain: block.domain }));
        setBlocks((kept) => {
          return kept.filter((other) => {
            return other.domain !== block.domain;
          });
        });
        setTotal((count) => {
          return Math.max(count - 1, 0);
        });
      })
      .catch(() => {
        alertError(i18n.t('settings:fediverse.errors.generic'));
      });
  };

  const choose = (event) => {
    const chosen = event.target.files && event.target.files[0];
    // The same file may be chosen again.
    chooser.current.value = '';
    if (!chosen) {
      return null;
    }
    setSubmitting(true);
    return api.federation.importBlocks(chosen)
      .then(({ data }) => {
        setFile(chosen);
        setSummary(data);
      })
      .catch((err) => {
        alertError(i18n.t(`settings:fediverse.errors.${federation.reasonOf(err)}`, {
          defaultValue: i18n.t('settings:fediverse.errors.generic'),
        }));
      })
      .finally(() => {
        setSubmitting(false);
      });
  };

  const closeImport = () => {
    setFile(null);
    setSummary(null);
  };

  const applyImport = () => {
    setSubmitting(true);
    return api.federation.importBlocks(file, true)
      .then(({ data }) => {
        alertSuccess(i18n.t('settings:fediverse.file.done', { count: data.new.count + data.limit.count }));
        closeImport();
        return load(query, 0);
      })
      .catch((err) => {
        alertError(i18n.t(`settings:fediverse.errors.${federation.reasonOf(err)}`, {
          defaultValue: i18n.t('settings:fediverse.errors.generic'),
        }));
      })
      .finally(() => {
        setSubmitting(false);
      });
  };

  const download = () => {
    setMenuAt(null);
    return api.federation.exportBlocks()
      .then((result) => {
        const url = URL.createObjectURL(result.data);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'refused-servers.csv';
        link.click();
        URL.revokeObjectURL(url);
      })
      .catch(() => {
        alertError(i18n.t('settings:fediverse.errors.generic'));
      });
  };

  // What the file would do, a sentence for each kind there is: the new
  // ones first, with a few of their names; then those to limit.
  const adding = summary ? summary.new.count + summary.limit.count : 0;
  const said = summary ? [
    ...(adding > 0 ? [] : [i18n.t('settings:fediverse.file.none')]),
    ...['new', 'limit', 'already', 'severity', 'unreadable'].filter((kind) => {
      return summary[kind].count > 0;
    }).map((kind) => {
      return i18n.t(`settings:fediverse.file.${kind}`, { count: summary[kind].count });
    }),
  ] : [];

  const searching = query !== '';
  // Nothing to search until there is something refused.
  const showSearch = searching || total > 0;

  // In the card of the Fediverse tab, under its tabs.
  return (
    <>
      <CardHeader
        avatar={
          <Avatar>
            <FediverseIcon />
          </Avatar>
          }
        title={
          <TitleWithInfo
            title={i18n.t('settings:fediverse.cTitle')}
            points={i18n.t('settings:fediverse.about', { returnObjects: true })}
          />
          }
        subheader={i18n.t('settings:fediverse.cDescription')}
        // Adding is the header's +, beside the file's menu, so it is there
        // without scrolling past a long list (the user, 2026-12-05).
        action={!absent &&
          <Box sx={{ display: 'flex' }}>
            <Tooltip title={i18n.t('settings:fediverse.open')}>
              <IconButton
                color="primary"
                aria-label={i18n.t('settings:fediverse.open')}
                onClick={() => {
                  setOpen(true);
                }}
              >
                <AddIcon />
              </IconButton>
            </Tooltip>
            <IconButton
              aria-label={i18n.t('settings:fediverse.file.more')}
              aria-haspopup="menu"
              onClick={(event) => {
                setMenuAt(event.currentTarget);
              }}
            >
              <MoreIcon />
            </IconButton>
          </Box>}
      />
      <Menu
        anchorEl={menuAt}
        open={Boolean(menuAt)}
        onClose={() => {
          setMenuAt(null);
        }}
      >
        <MenuItem
          onClick={() => {
            setMenuAt(null);
            setExplaining(true);
          }}
        >
          <MenuItemLabel icon={<ImportIcon fontSize="small" />}>
            {i18n.t('settings:fediverse.file.import')}
          </MenuItemLabel>
        </MenuItem>
        <MenuItem onClick={download} disabled={total === 0 && !searching}>
          <MenuItemLabel icon={<DownloadIcon fontSize="small" />}>
            {i18n.t('settings:fediverse.file.download')}
          </MenuItemLabel>
        </MenuItem>
      </Menu>
      <input
        ref={chooser}
        type="file"
        accept=".csv,.txt,text/csv,text/plain"
        onChange={choose}
        hidden
      />
      <Divider />
      {(isFetching || (submitting && !open)) && <LinearProgress />}

      {absent &&
      <CardContent>
        <Typography variant="body2" color="textSecondary">
          {i18n.t('settings:fediverse.absent')}
        </Typography>
      </CardContent>}

      {!absent &&
      <>
        {showSearch &&
        <CardContent sx={{ pb: 0 }}>
          <TextField
            name="search"
            type="search"
            label={i18n.t('settings:fediverse.search')}
            helperText={i18n.t('settings:fediverse.count', { count: total })}
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
            }}
            autoComplete="off"
            size="small"
            fullWidth
          />
        </CardContent>}

        {!isFetching && blocks.length === 0 &&
        <CardContent>
          <Typography variant="body2">
            {searching ?
              i18n.t('settings:fediverse.noneFound') :
              i18n.t('settings:fediverse.none')}
          </Typography>
        </CardContent>}

        {blocks.length > 0 &&
        <InfiniteScroll
          dataLength={blocks.length}
          next={() => {
            load(query, blocks.length);
          }}
          hasMore={blocks.length < total}
          loader={<Progress key="blocks-progress" />}
        >
          <List>
            {blocks.map((block) => {
              return (
                <ListItem
                  key={block.domain}
                  divider
                  secondaryAction={
                    <IconButton
                      edge="end"
                      aria-label={i18n.t(`settings:fediverse.remove.${severityOf(block)}`, { domain: block.domain })}
                      title={i18n.t(`settings:fediverse.remove.${severityOf(block)}`, { domain: block.domain })}
                      onClick={() => {
                        remove(block);
                      }}
                    >
                      <RemoveIcon />
                    </IconButton>
                        }
                >
                  <ListItemText
                    primary={
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Box component="span" sx={{ minWidth: 0, overflowWrap: 'anywhere' }}>
                          {block.domain}
                        </Box>
                        <Chip
                          size="small"
                          variant="outlined"
                          color={severityOf(block) === 'refuse' ? 'error' : 'default'}
                          label={i18n.t(`settings:fediverse.severity.${severityOf(block)}`)}
                        />
                      </Box>
                    }
                    secondary={block.reason || i18n.t('settings:fediverse.noReason')}
                    slotProps={{
                      primary: { component: 'div' },
                      secondary: { sx: { overflowWrap: 'anywhere' } },
                    }}
                  />
                </ListItem>
              );
            })}
          </List>
        </InfiniteScroll>}

      </>}

      <Dialog
        open={open}
        onClose={close}
        aria-labelledby="refuse-server-title"
        fullWidth
      >
        <form onSubmit={add}>
          <DialogTitle id="refuse-server-title">
            {i18n.t('settings:fediverse.open')}
          </DialogTitle>
          <DialogContent>
            <TextField
              name="severity"
              label={i18n.t('settings:fediverse.choose')}
              value={severity}
              onChange={(event) => {
                setSeverity(event.target.value);
              }}
              margin="normal"
              select
              fullWidth
            >
              {SEVERITIES.map((each) => {
                return (
                  <MenuItem key={each} value={each}>
                    {i18n.t(`settings:fediverse.severity.${each}`)}
                  </MenuItem>
                );
              })}
            </TextField>
            <DialogContentText variant="body2">
              {i18n.t(`settings:fediverse.means.${severity}`)}
            </DialogContentText>
            <TextField
              name="domain"
              label={i18n.t('settings:fediverse.domain.label')}
              helperText={i18n.t('settings:fediverse.domain.help')}
              value={domain}
              onChange={(event) => {
                setDomain(event.target.value);
              }}
              autoComplete="off"
              margin="normal"
              autoFocus
              required
              fullWidth
            />
            <TextField
              name="reason"
              label={i18n.t('settings:fediverse.reason.label')}
              helperText={i18n.t('settings:fediverse.reason.help')}
              value={reason}
              onChange={(event) => {
                setReason(event.target.value);
              }}
              slotProps={{ htmlInput: { maxLength: 500 } }}
              autoComplete="off"
              margin="normal"
              fullWidth
            />
          </DialogContent>
          <DialogActions>
            <Button fullWidth onClick={close} variant="outlined">
              {i18n.t('settings:fediverse.cancel')}
            </Button>
            <Button
              fullWidth
              type="submit"
              color="secondary"
              variant="contained"
              disabled={!domain.trim() || submitting}
            >
              {i18n.t(`settings:fediverse.add.${severity}`)}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      <Dialog
        open={explaining}
        onClose={() => {
          setExplaining(false);
        }}
        aria-labelledby="refuse-servers-format-title"
        fullWidth
      >
        <DialogTitle id="refuse-servers-format-title">
          {i18n.t('settings:fediverse.file.title')}
        </DialogTitle>
        <DialogContent>
          <DialogContentText variant="body2">
            {i18n.t('settings:fediverse.file.format.intro')}
          </DialogContentText>
          <List dense disablePadding>
            {FILE_COLUMNS.map((column) => {
              return (
                <ListItem key={column} disableGutters>
                  <ListItemText
                    primary={`#${column}`}
                    secondary={i18n.t(`settings:fediverse.file.format.${column}`)}
                    slotProps={{ primary: { sx: { fontFamily: 'monospace' } } }}
                  />
                </ListItem>
              );
            })}
          </List>
          <Typography
            component="pre"
            variant="caption"
            sx={{
              display: 'block',
              fontFamily: 'monospace',
              bgcolor: 'action.hover',
              borderRadius: 1,
              p: 1,
              my: 1,
              overflowX: 'auto',
            }}
          >
            {FILE_EXAMPLE}
          </Typography>
          <DialogContentText variant="body2">
            {i18n.t('settings:fediverse.file.format.after')}
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button
            fullWidth
            variant="outlined"
            onClick={() => {
              setExplaining(false);
            }}
          >
            {i18n.t('settings:fediverse.cancel')}
          </Button>
          <Button
            fullWidth
            color="secondary"
            variant="contained"
            onClick={() => {
              setExplaining(false);
              chooser.current.click();
            }}
          >
            {i18n.t('settings:fediverse.file.import')}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={Boolean(summary)}
        onClose={closeImport}
        aria-labelledby="refuse-servers-file-title"
        fullWidth
      >
        <DialogTitle id="refuse-servers-file-title">
          {i18n.t('settings:fediverse.file.title')}
        </DialogTitle>
        {summary &&
        <DialogContent>
          {said.map((line, index) => {
            return (
              <DialogContentText key={line} sx={{ mb: 1 }}>
                {line}
                {index === 0 && summary.new.count > 0 &&
                  ` ${i18n.t('settings:fediverse.file.some', { names: summary.new.some.join(', ') })}`}
              </DialogContentText>
            );
          })}
          {adding > 0 &&
          <Typography variant="body2" color="textSecondary">
            {i18n.t('settings:fediverse.file.reason')}
          </Typography>}
        </DialogContent>}
        {summary && adding > 0 ?
          <DialogActions>
            <Button fullWidth onClick={closeImport} variant="outlined">
              {i18n.t('settings:fediverse.cancel')}
            </Button>
            <Button
              fullWidth
              color="secondary"
              variant="contained"
              onClick={applyImport}
              disabled={submitting}
            >
              {i18n.t(`settings:fediverse.file.${applyLabel(summary)}`, { count: adding })}
            </Button>
          </DialogActions> :
          <DialogActions>
            <Button onClick={closeImport}>
              {i18n.t('settings:fediverse.file.close')}
            </Button>
          </DialogActions>}
      </Dialog>
    </>
  );
};

FediverseServers.propTypes = {

  alertSuccess: PropTypes.func.isRequired,
  alertError: PropTypes.func.isRequired,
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

export default connect(null, mapDispatchToProps)(FediverseServers);
