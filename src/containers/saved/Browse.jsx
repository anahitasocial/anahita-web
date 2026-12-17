import React, { useEffect, useMemo, useState } from 'react';
import InfiniteScroll from 'react-infinite-scroll-component';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import SavedIcon from '@mui/icons-material/Bookmark';
import Typography from '@mui/material/Typography';

import Masonry from '../../components/BreakpointMasonry';
import MediumCard from '../../components/MediumCard';
import Progress from '../../components/Progress';
import LikesStats from '../likes';
import LikeAnywhere from '../likes/controls/LikeAnywhere';
import usePostStepper from '../media/usePostStepper';
import api from '../../api';
import i18n from '../../languages';

const LIMIT = 20;

// Saved: the posts the viewer saved, most recently saved first. Theirs alone
// to see; the server sends this list to nobody else.
//
// Kept here and not in the store: nothing else on the page shows this list,
// and it is read again each time the page is opened. A post that its saver
// can no longer see is not sent, so the list can be shorter than what was
// saved.
const SavedBrowse = () => {
  const [posts, setPosts] = useState([]);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [hasFailed, setHasFailed] = useState(false);
  // The post being unsaved, so that its button cannot be pressed twice.
  const [removing, setRemoving] = useState(null);

  const load = (start) => {
    return api.saved.browse({ start, limit: LIMIT }).then((result) => {
      const page = result.data.data || [];
      setTotal((result.data.pagination && result.data.pagination.total) || 0);
      setPosts((before) => {
        const known = {};
        before.forEach((post) => {
          known[post.id] = true;
        });
        return start === 0 ? page : [...before, ...page.filter((post) => {
          return !known[post.id];
        })];
      });
    }).catch(() => {
      setHasFailed(true);
    }).finally(() => {
      setIsLoading(false);
    });
  };

  useEffect(() => {
    load(0);
  }, []);

  // A saved post opens in the light box over the list, which stays where
  // it was left (usePostStepper). A like there is kept in this list too.
  const items = useMemo(() => {
    return {
      allIds: posts.map((post) => { return post.id; }),
      byId: Object.fromEntries(posts.map((post) => { return [post.id, post]; })),
    };
  }, [posts]);
  const SavedLike = useMemo(() => {
    const patch = (marks) => {
      setPosts((before) => {
        return before.map((post) => {
          return post.id === marks.id ? { ...post, ...marks } : post;
        });
      });
    };
    return (props) => { return <LikeAnywhere {...props} onLiked={patch} />; };
  }, []);
  const { viewerFor, stepper } = usePostStepper(items, { namespace: 'saved', like: SavedLike });

  const handleRemove = (post) => {
    setRemoving(post.id);
    api.saved.set(post, false).then(() => {
      setPosts((before) => {
        return before.filter((each) => {
          return each.id !== post.id;
        });
      });
      setTotal((before) => {
        return Math.max(before - 1, 0);
      });
    }).catch(() => {
      setHasFailed(true);
    }).finally(() => {
      setRemoving(null);
    });
  };

  if (isLoading) {
    return <Progress />;
  }

  if (hasFailed && posts.length === 0) {
    return (
      <Typography variant="body2" color="error" role="alert" sx={{ p: 2 }}>
        {i18n.t('media:saved.loadFailed')}
      </Typography>
    );
  }

  if (posts.length === 0) {
    return (
      <Typography variant="body1" sx={{ p: 2 }}>
        {i18n.t('media:saved.empty')}
      </Typography>
    );
  }

  return (
    <>
      {stepper}
      <InfiniteScroll
        dataLength={posts.length}
        next={() => {
          load(posts.length);
        }}
        hasMore={posts.length < total}
        loader={<Progress key="saved-progress" />}
      >
        <Masonry>
          {posts.map((post) => {
            return (
              <Box key={`saved-${post.id}`} sx={{ mb: { xs: 0, sm: 2 } }}>
                <MediumCard
                  medium={post}
                  handleView={viewerFor(post)}
                  opensInView={Boolean(viewerFor(post))}
                  stats={
                    <LikesStats node={post} />
                }
                // The bookmark, filled since the post is saved: pressed,
                // it unsaves, as the same icon saves elsewhere. A button
                // of the row's own kind, not a label of its own (the user,
                // 2026-12-06).
                  actions={
                    <Button
                      color="inherit"
                      fullWidth
                      startIcon={<SavedIcon />}
                      disabled={removing === post.id}
                      aria-label={i18n.t('media:saved.remove')}
                      title={i18n.t('media:saved.remove')}
                      onClick={() => {
                        handleRemove(post);
                      }}
                    />
                }
                />
              </Box>
            );
          })}
        </Masonry>
      </InfiniteScroll>
    </>
  );
};

export default SavedBrowse;
