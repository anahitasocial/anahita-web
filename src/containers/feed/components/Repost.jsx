import React from 'react';
import PropTypes from 'prop-types';
import { makeStyles } from 'tss-react/mui';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardHeader from '@mui/material/CardHeader';
import CardContent from '@mui/material/CardContent';
import RepostIcon from '@mui/icons-material/Repeat';

import PostActionsRow from '../../../components/PostActionsRow';
import MediumCard from '../../../components/MediumCard';
import ActorAvatar from '../../../components/ActorAvatar';
import PostedOn from '../../../components/PostedOn';
import utils from '../../../utils';
import NodeType from '../../../proptypes/Node';
import timeAgo from '../../../utils/timeAgo';
import i18n from '../../../languages';
import PostDate from '../../../components/PostDate';

const {
  getURL,
} = utils.node;

const useStyles = makeStyles()((theme) => {
  return {
    card: {
      marginBottom: theme.spacing(2),
    },
    cover: {
      height: 0,
      paddingTop: '30%',
    },
    title: {
      textTransform: 'capitalize',
      marginBottom: theme.spacing(2),
    },
    authorName: {
      fontSize: 16,
    },
    ownerName: {
      fontSize: 14,
    },
    content: {},
  };
});

const FeedCardRepost = ({
  node,
  stats = null,
  actions = null,
  menu = null,
  showOwner = false,
  onOpen = null,
}) => {
  const { classes } = useStyles();
  const url = getURL(node.parent);
  const creationTimeFromNow = timeAgo(node.createdAt);

  return (
    <Card
      className={classes.card}
      component="section"
    >
      <CardHeader
        avatar={
          <ActorAvatar
            actor={node.author}
            linked={node.author.id > 0}
          />
        }
        title={
          <Box
            component="span"
            sx={{
              display: 'flex', alignItems: 'baseline', columnGap: 1, flexWrap: 'wrap', minWidth: 0,
            }}
          >
            {node.author.name}
            {showOwner && <PostedOn owner={node.owner} author={node.author} />}
          </Box>
        }
        // Said in words that it is a repost, and when it was reposted: a
        // repost of one's own post read as posting it again (banu.io,
        // 2026-11-07).
        subheader={
          <PostDate
            to={url}
            date={node.createdAt}
            words={i18n.t('feed:reposted', { when: creationTimeFromNow })}
            icon={<RepostIcon sx={{ fontSize: 'inherit' }} aria-hidden />}
          />
        }
        action={menu}
      />
      <CardContent className={classes.content}>
        <MediumCard
          medium={node.parent}
          cardProps={{ variant: 'outlined' }}
          // The post reposted opens in the feed's light box, as any other.
          handleView={onOpen ? () => { onOpen(); } : null}
          opensInView={Boolean(onOpen)}
        />
      </CardContent>
      <PostActionsRow actions={actions} stats={stats} />
    </Card>
  );
};

FeedCardRepost.propTypes = {
  menu: PropTypes.node,
  stats: PropTypes.node,
  actions: PropTypes.node,
  node: NodeType.isRequired,
  showOwner: PropTypes.bool,
  // Opens the post reposted in the feed's light box (useFeedStepper).
  onOpen: PropTypes.func,
};

export default FeedCardRepost;
