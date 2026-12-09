import React, { useMemo, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import { useNavigate } from 'react-router-dom';

import Badge from '@mui/material/Badge';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import IconButton from '@mui/material/IconButton';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';

import CloseIcon from '@mui/icons-material/Close';
import NarrowIcon from '@mui/icons-material/FilterListOutlined';
import LocationIcon from '@mui/icons-material/LocationOnOutlined';
import PersonIcon from '@mui/icons-material/PersonOutlineOutlined';
import HashtagIcon from '@mui/icons-material/TagOutlined';

import i18n from '../../languages';
import MenuItemLabel from '../../components/MenuItemLabel';
import { AnahitaMap } from '../../components/Maps';
import {
  KINDS,
  keyOf,
  pinsOf,
  urlOf,
} from './narrowing';

// The map's shape, as every map's: wider than tall by the golden ratio.
const MAP_RATIO = '1.618 / 1';

// How many chips of a part show before More.
export const FIRST = 12;

// How long a touch is held to open a chip's menu.
const LONG_PRESS = 500;

// Each kind's icon: before a location's and a person's chip, whose names
// alone could be anything, and before View in a chip's menu. A hashtag's
// chip has its # already.
const iconOf = {
  locations: LocationIcon,
  hashtags: HashtagIcon,
  mentions: PersonIcon,
};

const labelOf = (kind, tag) => {
  return kind === 'hashtags' ? `#${tag.name}` : tag.name;
};

// One tag as a chip: a tap chooses it or lets it go; its menu, a long
// press on a touch screen or the context menu elsewhere, has View, to the
// tag's own page. A tap never leaves the collection.
const TagChip = ({
  kind,
  tag,
  selected,
  onToggle,
  onMenu,
}) => {
  const timer = useRef(null);
  const pressed = useRef(false);

  const cancel = () => {
    clearTimeout(timer.current);
    timer.current = null;
  };

  return (
    <Chip
      icon={kind === 'hashtags' ? undefined : React.createElement(iconOf[kind])}
      label={labelOf(kind, tag)}
      color={selected ? 'primary' : 'default'}
      variant={selected ? 'filled' : 'outlined'}
      aria-pressed={selected}
      onClick={() => {
        // The tap that ends a long press opened the menu; it chooses nothing.
        if (pressed.current) {
          pressed.current = false;
          return;
        }
        onToggle();
      }}
      onContextMenu={(event) => {
        event.preventDefault();
        onMenu(event.currentTarget);
      }}
      onTouchStart={(event) => {
        const target = event.currentTarget;
        pressed.current = false;
        cancel();
        timer.current = setTimeout(() => {
          pressed.current = true;
          onMenu(target);
        }, LONG_PRESS);
      }}
      onTouchEnd={(event) => {
        cancel();
        // A press long enough to open the menu taps nothing as it ends,
        // or the tap would land on the menu's backdrop and close it.
        if (pressed.current) {
          event.preventDefault();
          pressed.current = false;
        }
      }}
      onTouchMove={cancel}
      sx={{ maxWidth: '100%', WebkitTouchCallout: 'none', userSelect: 'none' }}
    />
  );
};

TagChip.propTypes = {
  kind: PropTypes.oneOf(KINDS).isRequired,
  tag: PropTypes.shape({
    id: PropTypes.number.isRequired,
    name: PropTypes.string,
  }).isRequired,
  selected: PropTypes.bool.isRequired,
  onToggle: PropTypes.func.isRequired,
  onMenu: PropTypes.func.isRequired,
};

// How many posts stay, of how many; with none chosen, nothing, its room
// kept so that nothing moves when the first is chosen.
const lineOf = (chosen, shown, total) => {
  if (chosen.size === 0) {
    return '\u00a0';
  }
  return shown === 0 ?
    i18n.t('collections:narrow.none') :
    i18n.t('collections:narrow.stay', { shown, count: total });
};

// What narrows a collection (roadmap row 204): its posts' locations, on a
// map of their own when there are two or more, then its hashtags and the
// profiles its posts name, each part only when it has something. Several
// may be chosen; a post stays only if it carries every one. A line says
// how many stay. Nothing is kept: leaving the page lets the choice go.
const Narrow = ({
  tags,
  chosen,
  onChange,
  shown,
  total,
  posts,
}) => {
  const navigate = useNavigate();
  const [more, setMore] = useState({});
  const [menu, setMenu] = useState(null);

  const toggle = (key) => {
    const next = new Set(chosen);
    if (next.has(key)) {
      next.delete(key);
    } else {
      next.add(key);
    }
    onChange(next);
  };

  // The map follows: narrowed by a hashtag or a person, it pins only the
  // places of the posts that stay.
  const pins = useMemo(() => {
    return pinsOf(posts, chosen, tags.locations);
  }, [posts, chosen, tags.locations]);
  const chosenPlaces = tags.locations
    .filter((tag) => { return chosen.has(keyOf('locations', tag)); })
    .map((tag) => { return tag.id; });

  return (
    <Stack spacing={2}>
      {tags.locations.length > 1 &&
        <Box sx={{ aspectRatio: MAP_RATIO, borderRadius: 1, overflow: 'hidden' }}>
          <AnahitaMap
            locations={pins}
            height="100%"
            chosen={chosenPlaces}
            onChoose={(location) => { toggle(keyOf('locations', location)); }}
          />
        </Box>}
      {KINDS.filter((kind) => { return tags[kind].length > 0; }).map((kind) => {
        const all = tags[kind];
        const showing = more[kind] ? all : all.slice(0, FIRST);
        return (
          <Box
            key={kind}
            role="group"
            aria-label={i18n.t(`collections:narrow.${kind}`)}
            sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}
          >
            {showing.map((tag) => {
              const key = keyOf(kind, tag);
              return (
                <TagChip
                  key={key}
                  kind={kind}
                  tag={tag}
                  selected={chosen.has(key)}
                  onToggle={() => { toggle(key); }}
                  onMenu={(anchor) => { setMenu({ anchor, kind, tag }); }}
                />
              );
            })}
            {all.length > FIRST && !more[kind] &&
              <Chip
                label={i18n.t('collections:narrow.more')}
                variant="outlined"
                onClick={() => { setMore({ ...more, [kind]: true }); }}
              />}
          </Box>
        );
      })}
      <Typography variant="body2" color="text.secondary" aria-live="polite">
        {lineOf(chosen, shown, total)}
      </Typography>
      <Menu
        anchorEl={menu ? menu.anchor : null}
        open={Boolean(menu)}
        onClose={() => { setMenu(null); }}
      >
        {menu &&
          <MenuItem
            onClick={() => {
              const to = urlOf(menu.kind, menu.tag);
              setMenu(null);
              navigate(to);
            }}
          >
            <MenuItemLabel icon={React.createElement(iconOf[menu.kind], { fontSize: 'small' })}>
              {i18n.t('actions:view')}
            </MenuItemLabel>
          </MenuItem>}
      </Menu>
    </Stack>
  );
};

// The choices in a dialog of their own, opened from the collection's card,
// so the posts keep the page (the user, 2026-12-08): full screen on a
// mobile. Under its title, in fine print that stays as the chips scroll,
// where the tags come from; the title says what they are for. The posts narrow as each
// is chosen; Clear lets them all go, Done closes it.
export const NarrowDialog = ({ open, onClose, ...props }) => {
  const mobile = useMediaQuery((theme) => { return theme.breakpoints.down('sm'); });
  const { chosen, onChange } = props;
  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullScreen={mobile}
      fullWidth
      maxWidth="sm"
      aria-labelledby="narrow-title"
      aria-describedby="narrow-about"
    >
      <DialogTitle sx={{
        display: 'flex', alignItems: 'center', gap: 1, pb: 1,
      }}
      >
        <span id="narrow-title" style={{ flexGrow: 1 }}>
          {i18n.t('collections:narrow.title')}
        </span>
        {/* A way out at the top as well, as every dialog has (the user,
            2026-12-08): Done is at the foot, past the chips. */}
        <IconButton
          onClick={onClose}
          aria-label={i18n.t('actions:close')}
          edge="end"
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <Typography
        id="narrow-about"
        variant="body2"
        color="text.secondary"
        sx={{ px: 3, pb: 2 }}
      >
        {i18n.t('collections:narrow.about')}
      </Typography>
      <DialogContent dividers>
        <Narrow {...props} />
      </DialogContent>
      <DialogActions>
        <Button
          fullWidth
          disabled={chosen.size === 0}
          onClick={() => { onChange(new Set()); }}
        >
          {i18n.t('collections:narrow.clear')}
        </Button>
        <Button fullWidth variant="contained" onClick={onClose}>
          {i18n.t('actions:done')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

NarrowDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  chosen: PropTypes.instanceOf(Set).isRequired,
  onChange: PropTypes.func.isRequired,
};

// The button that opens it, at the foot of the collection's card beside
// its views; how many tags are chosen on it.
export const NarrowButton = ({ count, onClick }) => {
  const label = i18n.t('collections:narrow.title');
  return (
    <IconButton size="small" aria-label={label} title={label} onClick={onClick}>
      <Badge badgeContent={count} color="primary">
        <NarrowIcon fontSize="small" />
      </Badge>
    </IconButton>
  );
};

NarrowButton.propTypes = {
  count: PropTypes.number.isRequired,
  onClick: PropTypes.func.isRequired,
};

// Above the posts while they are narrowed: the tags chosen, each let go by
// its ✕, and how many posts stay. Nothing is hidden without a word.
export const Narrowed = ({
  tags,
  chosen,
  onChange,
  shown,
  total,
}) => {
  if (chosen.size === 0) {
    return null;
  }
  const picked = [];
  KINDS.forEach((kind) => {
    tags[kind].forEach((tag) => {
      const key = keyOf(kind, tag);
      if (chosen.has(key)) {
        picked.push({ key, kind, tag });
      }
    });
  });
  return (
    <Box
      aria-label={i18n.t('collections:narrow.title')}
      sx={{
        display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1, px: { xs: 2, sm: 0 }, py: { xs: 2, sm: 0 },
      }}
    >
      {picked.map(({ key, kind, tag }) => {
        return (
          <Chip
            key={key}
            icon={kind === 'hashtags' ? undefined : React.createElement(iconOf[kind])}
            label={labelOf(kind, tag)}
            color="primary"
            onDelete={() => {
              const next = new Set(chosen);
              next.delete(key);
              onChange(next);
            }}
            sx={{ maxWidth: '100%' }}
          />
        );
      })}
      <Typography variant="body2" color="text.secondary" aria-live="polite">
        {lineOf(chosen, shown, total)}
      </Typography>
    </Box>
  );
};

const tagShape = PropTypes.shape({
  id: PropTypes.number.isRequired,
  name: PropTypes.string,
});

Narrow.propTypes = {
  // Each kind's tags, the most carried first (narrowing.tagsOf).
  tags: PropTypes.shape({
    locations: PropTypes.arrayOf(tagShape).isRequired,
    hashtags: PropTypes.arrayOf(tagShape).isRequired,
    mentions: PropTypes.arrayOf(tagShape).isRequired,
  }).isRequired,
  // The keys chosen (narrowing.keyOf).
  chosen: PropTypes.instanceOf(Set).isRequired,
  onChange: PropTypes.func.isRequired,
  // How many posts stay, of how many.
  shown: PropTypes.number.isRequired,
  total: PropTypes.number.isRequired,
  // The posts that stay.
  posts: PropTypes.arrayOf(PropTypes.object).isRequired,
};

Narrowed.propTypes = {
  tags: Narrow.propTypes.tags,
  chosen: PropTypes.instanceOf(Set).isRequired,
  onChange: PropTypes.func.isRequired,
  shown: PropTypes.number.isRequired,
  total: PropTypes.number.isRequired,
};

export default Narrow;
