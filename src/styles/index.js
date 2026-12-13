import { createTheme } from '@mui/material/styles';
import { colors } from '@mui/material';
import IconButton from '@mui/material/IconButton';
import { listItemButtonClasses } from '@mui/material/ListItemButton';
import { listItemSecondaryActionClasses } from '@mui/material/ListItemSecondaryAction';
import assets from '../assets';
import { CORNER_RADII } from '../utils/corners';
import NEUTRALS from './neutrals';

const { red } = colors;
const { styles } = assets;

// Material-UI v5 changed a number of defaults. These put back the v4 values,
// so the app looks the way it did before the upgrade. An asset theme can
// still override any of them.
const v4Look = (prefersDarkMode) => {
  return {
    breakpoints: {
      values: {
        xs: 0,
        sm: 600,
        md: 960,
        lg: 1280,
        xl: 1920,
      },
    },
    palette: {
      background: { ...NEUTRALS[prefersDarkMode ? 'dark' : 'light'] },
    },
    components: {
      MuiAppBar: {
        defaultProps: { enableColorOnDark: true },
      },
      // Content straight after a card's header drops its top padding: the
      // header's own padding below it is the gap, and the two together were
      // twice that. A picture or anything else between them keeps both.
      // On a mobile a card's action row has 16 pixels under it, not 8: the
      // buttons belong to the card above them, not to the next card, which
      // begins at the line just under them (the user, 2026-11-21).
      MuiCardActions: {
        styleOverrides: {
          root: ({ theme }) => {
            return {
              [theme.breakpoints.down('sm')]: {
                paddingBottom: theme.spacing(2),
              },
            };
          },
        },
      },
      // On a mobile a snackbar is the width of the screen, 8 pixels in from
      // each side, and 8 above the bar at the foot when there is one
      // (`--mobile-bar-height`, set by App.jsx; the user, 2026-11-29).
      MuiSnackbar: {
        styleOverrides: {
          root: ({ theme }) => {
            return {
              [theme.breakpoints.down('sm')]: {
                left: theme.spacing(1),
                right: theme.spacing(1),
                bottom: `calc(var(--mobile-bar-height, 0px) + ${theme.spacing(1)} + env(safe-area-inset-bottom))`,
                '& > .MuiPaper-root': {
                  flexGrow: 1,
                },
              },
            };
          },
        },
      },
      MuiCardContent: {
        styleOverrides: {
          root: {
            '.MuiCardHeader-root + &': {
              paddingTop: 0,
            },
          },
        },
      },
      // Choices that are on are ink, not red: red is Anahita's accent, and
      // also means an error, so a list of switches in red would read as a
      // list of warnings.
      MuiCheckbox: {
        defaultProps: { color: 'primary' },
      },
      // A dialog's buttons line up with its text, and sit off its bottom
      // edge (AGENTS.md, "The interface").
      MuiDialogActions: {
        styleOverrides: {
          root: {
            padding: '8px 24px 16px',
          },
        },
      },
      // On a mobile, cards lie flat on the page, edge to edge: square, with
      // no shadow, and a line under each, as Bluesky and Threads have them
      // (the user, 2026-11-21). The page is the cards' own colour, and the
      // line is all there is between two cards.
      // How round corners are is for a wider screen.
      MuiCard: {
        styleOverrides: {
          // Not an outlined card: one inside another, as a post a repost
          // quotes, keeps the site's corners and its own outline (the user,
          // 2026-11-21).
          root: ({ theme, ownerState }) => {
            if (ownerState && ownerState.variant === 'outlined') {
              return {};
            }
            return {
              [theme.breakpoints.down('sm')]: {
                borderRadius: 0,
                boxShadow: 'none',
                borderBottom: `1px solid ${theme.palette.divider}`,
                // No gap under it: the line is the gap, and the gap with the
                // next card's own padding was twice the room above its
                // header (the user, 2026-11-21). Doubled, to outweigh the
                // margins lists give their cards one by one.
                '&&': { marginBottom: 0 },
              },
            };
          },
        },
      },
      MuiCssBaseline: {
        styleOverrides: (theme) => {
          return {
            body: {
              fontSize: '0.875rem',
              lineHeight: 1.43,
              letterSpacing: '0.01071em',
              [theme.breakpoints.down('sm')]: {
                backgroundColor: theme.palette.background.paper,
              },
            },
            // A placeholder takes its direction from its own words. In a box
            // set right to left for a post in Persian or Arabic, an English
            // placeholder then still reads "What's new?" and not "?What's
            // new", with no translation needed.
            'input::placeholder, textarea::placeholder': {
              unicodeBidi: 'plaintext',
            },
          };
        },
      },
      MuiLink: {
        defaultProps: { underline: 'hover' },
      },
      // A list item's action (Follow, Unblock, a switch) in the row's flow,
      // at its end, not over it: MUI places it absolutely and leaves 48
      // pixels for it, room for an icon but not for "Follow", let alone
      // "Request to follow" or its words in another language. In the flow,
      // the name beside it takes what is left and is cut short before it.
      // An icon alone (Delete, Forget) keeps MUI's own place, over the end
      // of the row, so that a row's button, and its hover, reach the edge
      // of the card as MUI's lists do.
      MuiListItem: {
        styleOverrides: {
          root: ({ ownerState, theme }) => {
            const action = ownerState.secondaryAction;
            if (!action || action.type === IconButton) {
              return {};
            }
            const inset = !ownerState.disablePadding && !ownerState.disableGutters;
            return {
              paddingRight: inset ? theme.spacing(2) : 0,
              [`& > .${listItemButtonClasses.root}`]: {
                paddingRight: theme.spacing(2),
              },
              [`& > .${listItemSecondaryActionClasses.root}`]: {
                position: 'static',
                transform: 'none',
                flexShrink: 0,
                alignSelf: 'center',
                marginLeft: ownerState.disablePadding ? 0 : theme.spacing(1),
                marginRight: ownerState.disablePadding && !ownerState.disableGutters ?
                  theme.spacing(2) :
                  0,
              },
            };
          },
        },
      },
      MuiPaper: {
        styleOverrides: { root: { backgroundImage: 'unset' } },
      },
      MuiRadio: {
        defaultProps: { color: 'primary' },
      },
      MuiStepper: {
        styleOverrides: { root: { padding: 24 } },
      },
      MuiSwitch: {
        defaultProps: { color: 'primary' },
      },
      MuiTab: {
        styleOverrides: {
          root: ({ theme }) => {
            return {
              minWidth: 72,
              maxWidth: 264,
              padding: '6px 12px',
              [theme.breakpoints.up('md')]: {
                minWidth: 160,
              },
            };
          },
        },
      },
      MuiTabs: {
        defaultProps: {
          indicatorColor: 'secondary',
          textColor: 'inherit',
        },
      },
      MuiTooltip: {
        defaultProps: { disableInteractive: true },
      },
    },
  };
};

// A palette somebody chose for themselves (components/ColourPicker), over
// the theme's own colours, so that it is theirs on any site, whatever its
// theme says.
const ofChosen = (palette, prefersDarkMode) => {
  const chosen = palette && palette[prefersDarkMode ? 'dark' : 'light'];
  return chosen ?
    { primary: { main: chosen.primary }, secondary: { main: chosen.secondary } } :
    {};
};

// How round the corners are, in pixels: somebody's own choice or the
// site's (roadmap row 168); undefined leaves the theme's, Material UI's 4.
// With it, Material UI's named shape tokens, borderRadiusSm to
// borderRadiusXl, for what is to be as round whatever is chosen.
const ofCorners = (radius, shape = {}) => {
  return {
    shape: {
      ...shape,
      borderRadiusSm: CORNER_RADII.sm,
      borderRadiusMd: CORNER_RADII.md,
      borderRadiusLg: CORNER_RADII.lg,
      borderRadiusXl: CORNER_RADII.xl,
      ...(typeof radius === 'number' && radius >= 0 ? { borderRadius: radius } : {}),
    },
  };
};

export default (prefersDarkMode, palette, corners) => {
  const style = styles.global({
    colors: {
      red,
    },
    prefersDarkMode,
    palette,
  });
  const base = v4Look(prefersDarkMode);
  const components = { ...base.components };
  Object.keys(style.components || {}).forEach((name) => {
    components[name] = { ...components[name], ...style.components[name] };
  });

  return createTheme({
    ...base,
    ...style,
    palette: { ...base.palette, ...style.palette, ...ofChosen(palette, prefersDarkMode) },
    components,
    ...ofCorners(corners, style.shape),
    // What it was made from, for a part of the page that must be dark
    // whatever the reader's mode, to be made again in dark with the same
    // colours (media/Stepper/Lightbox/Immersive.jsx).
    anahita: { palette, corners },
  });
};
