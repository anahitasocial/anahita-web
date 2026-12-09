import { rowStyles, slideStyles } from '../../../../components/SlideRow';

// The dense toolbar the stepper puts above us, plus its divider.
const HEADER_HEIGHT = 49;
const PANE_HEIGHT = `calc(100vh - ${HEADER_HEIGHT}px)`;

export default (theme) => {
  return {
    // On the page's own neutral ground, as a post's page is, so that its
    // card stands on it rather than white on white (the user, 2026-12-08).
    root: {
      flex: 1,
      minHeight: 0,
      overflowY: 'auto',
      backgroundColor: theme.palette.background.default,
      // Its scrollbar's room kept, there or not, so that stepping from a
      // long post to a short one moves nothing sideways (the user,
      // 2026-12-08): a scrollbar that takes room, on a Mac with a mouse,
      // moved a centred card by half its width.
      scrollbarGutter: 'stable',
      [theme.breakpoints.up('md')]: {
        overflow: 'hidden',
        // Its columns scroll there, each keeping its own room.
        scrollbarGutter: 'auto',
      },
    },
    mediaPane: {
      position: 'relative',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      overflow: 'hidden',
      userSelect: 'none',
      backgroundColor: '#000',
      height: PANE_HEIGHT,
      [theme.breakpoints.down('md')]: {
        height: '60vh',
        minHeight: 240,
      },
    },
    // The picture alone in the browser's window, on a desktop (row 202).
    mediaPaneAlone: {
      [theme.breakpoints.up('md')]: {
        height: '100vh',
      },
    },
    // What is over the picture alone, faded while the mouse is still; the
    // cursor with it.
    overlayIdle: {
      opacity: 0,
    },
    cursorIdle: {
      cursor: 'none',
      '& *': {
        cursor: 'none',
      },
    },
    // Close, top left, with the picture alone; the image count beside it.
    closeCorner: {
      position: 'absolute',
      top: theme.spacing(1),
      left: theme.spacing(1),
      zIndex: 1,
      transition: theme.transitions.create('opacity'),
    },
    // Doubled, to be over fileCount's own, which comes after it.
    fileCountAlone: {
      '&&': {
        top: theme.spacing(3),
        left: theme.spacing(9),
      },
    },
    // The whole screen, in the lightbox on a mobile (Immersive.jsx).
    mediaPaneImmersive: {
      width: '100%',
      height: '100%',
      [theme.breakpoints.down('md')]: {
        height: '100%',
        minHeight: 0,
      },
    },
    portrait: {
      display: 'block',
      maxWidth: '100%',
      maxHeight: '100%',
      objectFit: 'contain',
      opacity: 0,
      transition: theme.transitions.create('opacity', {
        duration: theme.transitions.duration.short,
      }),
    },
    portraitLoaded: {
      opacity: 1,
    },
    zoomButton: {
      display: 'flex',
      minHeight: 0,
      maxWidth: '100%',
      maxHeight: '100%',
      padding: 0,
      border: 0,
      background: 'none',
      cursor: 'zoom-in',
    },
    // The images of a post with several, side by side in a row the browser
    // scrolls sideways and brings to rest on one, as on the post's card.
    fileRow: {
      ...rowStyles(),
      width: '100%',
      height: '100%',
    },
    fileSlide: {
      ...slideStyles(),
      height: '100%',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    },
    fileImage: {
      display: 'block',
      maxWidth: '100%',
      maxHeight: '100%',
      objectFit: 'contain',
    },
    // Which of a post's images this is, "2 of 4".
    fileCount: {
      position: 'absolute',
      transition: theme.transitions.create('opacity'),
      top: theme.spacing(1),
      left: theme.spacing(1),
      zIndex: 1,
      padding: '2px 8px',
      borderRadius: 12,
      fontSize: 12,
      color: '#fff',
      backgroundColor: 'rgba(0, 0, 0, 0.6)',
    },
    zoomExit: {
      position: 'absolute',
      transition: theme.transitions.create('opacity'),
      top: theme.spacing(1),
      right: theme.spacing(1),
      zIndex: 1,
      display: 'flex',
      gap: theme.spacing(1),
    },
    // A zoomed picture, at full size, scrolling over the whole pane: a
    // layer of its own, so that the buttons in the pane's corners stay
    // where they are as it is panned.
    zoomed: {
      position: 'absolute',
      inset: 0,
      overflow: 'auto',
      cursor: 'grab',
      // In the middle where it is smaller than the pane one way, and from
      // its edge where it is larger, so that none of it is out of reach.
      display: 'flex',
      '& > img': {
        margin: 'auto',
        flexShrink: 0,
      },
    },
    zoomedPanning: {
      cursor: 'grabbing',
    },
    // At natural size inside a scrolling pane, so the browser handles panning
    // on touch and the drag handlers only have to cover the mouse.
    portraitZoomed: {
      maxWidth: 'none',
      maxHeight: 'none',
    },
    spinner: {
      position: 'absolute',
      color: 'rgba(255, 255, 255, 0.7)',
    },
    overlayNav: {
      position: 'absolute',
      transition: theme.transitions.create('opacity'),
      top: '50%',
      transform: 'translateY(-50%)',
      zIndex: 1,
    },
    overlayNavButton: {
      color: '#fff',
      backgroundColor: 'rgba(0, 0, 0, 0.4)',
      '&:hover': {
        backgroundColor: 'rgba(0, 0, 0, 0.65)',
      },
      '&.Mui-disabled': {
        color: 'rgba(255, 255, 255, 0.25)',
        backgroundColor: 'rgba(0, 0, 0, 0.2)',
      },
    },
    overlayNavPrev: {
      left: theme.spacing(1),
    },
    overlayNavNext: {
      right: theme.spacing(1),
    },
    details: {
      height: PANE_HEIGHT,
      overflowY: 'auto',
      // As the root's: the same width, scrolling or not.
      scrollbarGutter: 'stable',
      [theme.breakpoints.down('md')]: {
        height: 'auto',
        overflowY: 'visible',
      },
    },
    // A post with no picture, on a wide screen: the left column, the post
    // in the middle of it with room around.
    postColumn: {
      padding: theme.spacing(3),
    },
    detailsInner: {
      marginLeft: 'auto',
      marginRight: 'auto',
      maxWidth: 720,
    },
    // A post's title beside its picture, as on the post's own page
    // (media/Read/styles.js): semibold, not MUI's light h2.
    title: {
      fontSize: 22,
      fontWeight: 600,
      lineHeight: 1.3,
      marginBottom: theme.spacing(2),
    },
    tabs: {
      position: 'sticky',
      top: 0,
      zIndex: 1,
      backgroundColor: theme.palette.background.paper,
      borderBottom: `1px solid ${theme.palette.divider}`,
      // Three tabs in the side panel, narrower than the theme's 160 pixels
      // a tab on a wide screen: they share it out instead.
      '& .MuiTab-root': {
        minWidth: 0,
      },
    },
    footerNav: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: theme.spacing(2),
    },
  };
};
