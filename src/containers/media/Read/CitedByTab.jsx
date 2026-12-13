import React, { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import InfiniteScroll from 'react-infinite-scroll-component';
import { useSelector } from 'react-redux';

import Card from '@mui/material/Card';
import List from '@mui/material/List';

import CitedByIcon from '@mui/icons-material/CallMergeOutlined';
import Progress from '../../../components/Progress';
import { PostRow, dividedRowsSx } from '../../../components/Citations';
import api from '../../../api';
import i18n from '../../../languages';
import GadgetHeader from '../../../components/GadgetHeader';
import CitedByRemove, { canTakeOut } from '../../collections/CitedByRemove';

const LIMIT = 20;

// Whether anything here cites a post: null until it is known. Cited by is
// shown only when something does (the user, 2026-12-07), and its count is
// no guide, counting people and not posts. Not asked while not `enabled`.
export const useIsCited = (medium, enabled = true) => {
  const [cited, setCited] = useState(null);

  useEffect(() => {
    let current = true;
    setCited(null);
    if (!enabled) {
      return () => { current = false; };
    }
    api.citations.citedBy(medium, { start: 0, limit: 1 }).then((result) => {
      if (current) {
        setCited(Boolean(result.data && result.data.data && result.data.data.length > 0));
      }
    }).catch(() => {
      if (current) {
        setCited(false);
      }
    });
    return () => { current = false; };
  }, [medium.id, enabled]);

  return cited;
};

// What cites a post here, in a tab of its own beside its replies and its
// places (the user, 2026-10-17: "citations are part of the article, cited
// by are relations"): newest first, as the viewer may see them, more as
// they scroll. What an article cites stays at the end of its text. With
// nothing citing the post, nothing is shown: as a card of its own, not
// even while it is asked, so that it does not appear only to go.
// scrollableTarget is the id of the element that scrolls, where that is not
// the window: the stepper's side panel.
const CitedByTab = ({
  medium, scrollableTarget = undefined, titled = false,
}) => {
  const [posts, setPosts] = useState([]);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const viewer = useSelector((state) => { return state.session.viewer; });

  const load = (start) => {
    return api.citations.citedBy(medium, { start, limit: LIMIT }).then((result) => {
      const page = (result.data && result.data.data) || [];
      setPosts((before) => { return start === 0 ? page : before.concat(page); });
      setTotal((result.data && result.data.pagination && result.data.pagination.total) || 0);
    }).catch(() => {
      setTotal(0);
    }).finally(() => {
      setIsLoading(false);
    });
  };

  useEffect(() => {
    setPosts([]);
    setIsLoading(true);
    load(0);
  }, [medium.id]);

  if (!isLoading && posts.length === 0) {
    return null;
  }
  if (isLoading && titled) {
    return null;
  }

  return (
    <Card sx={{ py: titled ? 0 : 1 }}>
      {/* Its own title where it is a card of its own, and not a tab. */}
      {titled &&
        <GadgetHeader icon={CitedByIcon} title={i18n.t('media:citations.citedBy')} />}
      {isLoading && <Progress />}
      {posts.length > 0 &&
        <InfiniteScroll
          dataLength={posts.length}
          next={() => {
            load(posts.length);
          }}
          hasMore={posts.length < total}
          loader={<Progress key="cited-by-progress" />}
          scrollableTarget={scrollableTarget}
          style={{ overflow: 'visible' }}
        >
          <List sx={dividedRowsSx}>
            {posts.map((post) => {
              // A collection holding the viewer's own post: a ⋮ to
              // take it out (decision 54).
              const menu = canTakeOut(viewer, post, medium) ? (
                <CitedByRemove
                  collection={post}
                  post={medium}
                  onRemoved={(gone) => {
                    setPosts((before) => {
                      return before.filter((each) => { return each.id !== gone.id; });
                    });
                    setTotal((before) => { return Math.max(0, before - 1); });
                  }}
                />
              ) : null;
              return <PostRow key={`cited-by-${post.id}`} post={post} menu={menu} />;
            })}
          </List>
        </InfiniteScroll>}
    </Card>
  );
};

CitedByTab.propTypes = {
  // A card of its own, with a title, beside a post and not in a tab.
  titled: PropTypes.bool,
  medium: PropTypes.object.isRequired,
  scrollableTarget: PropTypes.string,
};

export default CitedByTab;
