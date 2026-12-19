import React from 'react';
import Card from '@mui/material/Card';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemAvatar from '@mui/material/ListItemAvatar';
import ListItemText from '@mui/material/ListItemText';

import AdminsIcon from '@mui/icons-material/AdminPanelSettingsOutlined';
import ActorAvatar from '../../../components/ActorAvatar';
import ActorType from '../../../proptypes/Actor';
import utils from '../../../utils';
import i18n from '../../../languages';
import GadgetHeader from '../../../components/GadgetHeader';
import LinkBehavior from '../../../components/LinkBehavior';

const { getActorName, getURL } = utils.node;
const { displayHandle } = utils.federation;

const ActorBodyAdmins = (props) => {
  const {
    actor,
  } = props;

  const namespace = utils.node.getNamespace(actor);
  // An event's administrators are its hosts, and the card says so; a group
  // putting it on is the first of them.
  const host = actor.event && actor.event.host && actor.event.host.id ? actor.event.host : null;
  // One from another server has its organiser alone.
  const administrators = actor.administrators || [];
  const admins = host ?
    [host, ...administrators.filter((admin) => { return admin.id !== host.id; })] :
    administrators;

  return (
    <Card>
      <GadgetHeader icon={AdminsIcon} title={i18n.t(`${namespace}:settings.admins`)} />
      <List>
        {admins.map((admin) => {
          const key = `admin_${admin.id}`;
          const href = getURL(admin);
          return (
            <ListItemButton
              key={key}
              href={href}
              component={LinkBehavior}
            >
              <ListItemAvatar>
                <ActorAvatar actor={admin} />
              </ListItemAvatar>
              <ListItemText
                primary={getActorName(admin)}
                secondary={displayHandle(admin)}
                slotProps={{
                  primary: { noWrap: true },
                  secondary: { noWrap: true },
                }}
              />
            </ListItemButton>
          );
        })}
      </List>
    </Card>
  );
};

ActorBodyAdmins.propTypes = {
  actor: ActorType.isRequired,
};

export default ActorBodyAdmins;
