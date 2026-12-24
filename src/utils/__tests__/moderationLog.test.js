import i18n from '../../languages';
import moderationLog from '../moderationLog';

const limited = {
  id: 3,
  action: 'server-limited',
  kind: 'servers',
  actorId: 42,
  actor: {
    id: 42, type: 'node.actor.person-service.person.v1', name: 'Amos Burton', alias: 'amos',
  },
  target: { type: 'server', name: 'ceres.example' },
  details: { reason: 'Spam from the Belt' },
  createdAt: '2026-12-24T07:30:00Z',
};

describe('moderation log', () => {
  beforeAll(() => {
    return i18n.changeLanguage('en-CA');
  });

  it('says who did what to what', () => {
    expect(moderationLog.i18nKey(limited)).toBe('moderationLog:actions.server-limited');
    expect(moderationLog.actorName(limited)).toBe('Amos Burton');
    expect(moderationLog.targetName(limited)).toBe('ceres.example');
    expect(moderationLog.detailParts(limited)).toEqual(['Spam from the Belt']);
  });

  it('leads to what is there, and nowhere once it is gone', () => {
    expect(moderationLog.targetPath(limited)).toBe('');
    const deleted = {
      ...limited,
      action: 'profile-disabled',
      target: { type: 'node.actor.person-service.person.v1', id: 20, name: 'dax' },
    };
    expect(moderationLog.targetPath(deleted)).toBe('');
    expect(moderationLog.targetPath({
      ...deleted,
      target: { ...deleted.target, node: { id: 20, type: deleted.target.type, alias: 'dax' } },
    })).toBe('/@dax/');
    expect(moderationLog.targetPath({ ...limited, target: { type: 'case', id: 6 } }))
      .toBe('/admin/reports/6');
  });

  it('says which way a switch went', () => {
    expect(moderationLog.i18nKey({ ...limited, action: 'allow-only-changed', details: { only: true } }))
      .toBe('moderationLog:actions.allow-only-on');
    expect(moderationLog.i18nKey({ ...limited, action: 'signing-key-changed', details: { active: false } }))
      .toBe('moderationLog:actions.signing-key-off');
  });

  it('names the server, somebody gone, and an action it does not know', () => {
    expect(moderationLog.actorName({ ...limited, actorId: 0, actor: undefined })).toBe('The server');
    expect(moderationLog.actorName({ ...limited, actor: undefined })).toBe('Somebody');
    expect(moderationLog.i18nKey({ ...limited, action: 'something-new' }))
      .toBe('moderationLog:actions.other');
  });

  it('quotes a post and keeps a decision', () => {
    expect(moderationLog.detailParts({
      ...limited,
      action: 'warning-set',
      kind: 'posts',
      target: { type: 'node.medium.text-service.note.v1', name: 'Last: do not leave at the interval.' },
      details: { warning: 'graphic' },
    })).toEqual(['“Last: do not leave at the interval.”', 'Graphic media']);
    expect(moderationLog.detailParts({
      ...limited,
      action: 'case-decided',
      kind: 'reports',
      details: { status: 'actioned', decision: 'deleted', note: 'Gone' },
    })).toEqual(['Actioned', 'It was deleted', 'Gone']);
  });

  it('says what an appeal answered was of, and the note', () => {
    const entry = {
      ...limited,
      action: 'appeal-rejected',
      kind: 'reports',
      target: { type: 'appeal', id: 4, name: 'dax' },
      subject: {
        id: 20, type: 'node.actor.person-service.person.v1', name: 'Jadzia Dax', alias: 'dax',
      },
      details: { log_id: 566, decision: 'profile-disabled', note: 'The replies were yours.' },
    };
    expect(moderationLog.i18nKey(entry)).toBe('moderationLog:actions.appeal-rejected');
    expect(moderationLog.detailParts(entry)).toEqual(['Of turning off dax', 'The replies were yours.']);
    expect(moderationLog.targetPath(entry)).toBe('');
  });
});
