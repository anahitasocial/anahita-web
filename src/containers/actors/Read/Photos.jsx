import React, { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { useNavigate } from 'react-router-dom';

import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardActions from '@mui/material/CardActions';

import PhotosIcon from '@mui/icons-material/PhotoLibraryOutlined';
import api from '../../../api';
import PhotoSlides from '../../../components/PhotoSlides';
import PhotoSlideshow from '../../../components/PhotoSlideshow';
import PhotoViewToggle from '../../../components/PhotoViewToggle';
import PictureGrid from '../../../components/PictureGrid';
import { CAROUSEL, GRID } from '../../media/Read/usePhotoView';
import ActorType from '../../../proptypes/Actor';
import i18n from '../../../languages';
import photoFiles from '../../../utils/photoFiles';
import utils from '../../../utils';
import warnings from '../../../utils/warnings';
import GadgetHeader from '../../../components/GadgetHeader';

const { getURL } = utils.node;

// How many: nine, three rows of three in the Grid (the user, 2026-12-13).
const SHOWN = 9;

// Carousel or Grid, the card's own choice, kept in the browser; the
// carousel until one is made. No masonry, which looks odd in a narrow card
// (the user, 2026-12-13).
const VIEWS = [CAROUSEL, GRID];
const KEY = 'profilePhotos.view';

const remembered = () => {
  try {
    const kept = window.localStorage.getItem(KEY);
    return VIEWS.includes(kept) ? kept : CAROUSEL;
  } catch (e) {
    return CAROUSEL;
  }
};

// The profile's latest photos, beside its posts, between About and
// Locations: a photo says at a glance who somebody is and what they care
// about (the user, 2026-10-28). Each post by its first image, and each
// opens its post; See all opens the Photos tab. In its header, as on a
// post of several photos, Carousel and Grid, then Slide show, the nine
// one after another, full screen (the user, 2026-12-13). Only its own, not those it
// is tagged in (Tagged), and nothing at all where it has none.
const ActorPhotos = ({ actor, onSeeAll }) => {
  const navigate = useNavigate();
  const [photos, setPhotos] = useState([]);
  const [view, setView] = useState(remembered);
  const [showing, setShowing] = useState(false);

  const chooseView = (chosen) => {
    setView(chosen);
    try {
      window.localStorage.setItem(KEY, chosen);
    } catch (e) {
      // Not kept, and chosen again next time.
    }
  };

  useEffect(() => {
    let current = true;
    api.photos.browse({ oid: actor.id, start: 0, limit: SHOWN }).then((result) => {
      if (current) {
        const listed = (result.data && result.data.data) || [];
        // A photo behind a content warning (row 122) is left out of a
        // glance: it is on its post, and in the Photos tab, behind it.
        setPhotos(listed.filter((photo) => {
          return photoFiles.filesOf(photo).length > 0 && !warnings.has(warnings.of(photo));
        }));
      }
    }).catch(() => {
      // No card: the Photos tab says what went wrong.
    });
    return () => {
      current = false;
    };
  }, [actor.id]);

  if (photos.length === 0) {
    return null;
  }

  const slides = {
    id: actor.id,
    type: photos[0].type,
    files: photos.map((photo) => { return photoFiles.filesOf(photo)[0]; }),
    // No one title over every slide: they are of several posts.
    title: '',
  };

  return (
    <Card>
      <GadgetHeader
        icon={PhotosIcon}
        title={i18n.t('photos:mTitle')}
        action={
          <PhotoViewToggle
            view={view}
            views={VIEWS}
            onChoose={chooseView}
            onSlideshow={() => { setShowing(true); }}
          />
        }
      />
      {view === GRID ?
        <PictureGrid posts={photos} /> :
        <PhotoSlides
          medium={slides}
          onOpen={(at) => {
            navigate(getURL(photos[at]));
          }}
          albumAt={(at) => { return photoFiles.hasSeveral(photos[at]); }}
        />}
      <CardActions sx={{ justifyContent: 'flex-end' }}>
        <Button fullWidth onClick={onSeeAll}>
          {i18n.t('photos:seeAll')}
        </Button>
      </CardActions>
      {showing &&
        <PhotoSlideshow medium={slides} onClose={() => { setShowing(false); }} />}
    </Card>
  );
};

ActorPhotos.propTypes = {
  actor: ActorType.isRequired,
  // Opens the Photos tab.
  onSeeAll: PropTypes.func.isRequired,
};

export default ActorPhotos;
