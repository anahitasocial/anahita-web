import {
  beforeEach, describe, expect, it, vi,
} from 'vitest';

import publicClient from '../publicClient';
import nodeInfo from '../nodeInfo';

vi.mock('../publicClient', () => {
  return { default: { get: vi.fn() } };
});

const DOCUMENT = { version: '2.1', metadata: { readAccess: 'public' } };
const LINKS = {
  links: [{
    rel: 'http://nodeinfo.diaspora.software/ns/schema/2.1',
    href: 'https://auth.social.example/nodeinfo/2.1',
  }],
};

// The document is asked of this server's API first, in one request; the two
// hops of the protocol only when it is not there (api/nodeInfo.js).
describe('nodeInfo.read', () => {
  beforeEach(() => {
    publicClient.get.mockReset();
  });

  it('reads the document from the API in one request', async () => {
    publicClient.get.mockResolvedValueOnce({ data: DOCUMENT });

    const response = await nodeInfo.read();

    expect(response.data).toEqual(DOCUMENT);
    expect(publicClient.get.mock.calls).toEqual([['/nodeinfo/2.1']]);
  });

  it('follows the two hops when the API does not have it', async () => {
    publicClient.get
      .mockRejectedValueOnce(new Error('404'))
      .mockResolvedValueOnce({ data: LINKS })
      .mockResolvedValueOnce({ data: DOCUMENT });

    const response = await nodeInfo.read();

    expect(response.data).toEqual(DOCUMENT);
    expect(publicClient.get.mock.calls).toEqual([
      ['/nodeinfo/2.1'],
      ['/.well-known/nodeinfo'],
      ['https://auth.social.example/nodeinfo/2.1'],
    ]);
  });

  it('follows the two hops when the API answers with something else', async () => {
    publicClient.get
      .mockResolvedValueOnce({ data: '<html>' })
      .mockResolvedValueOnce({ data: LINKS })
      .mockResolvedValueOnce({ data: DOCUMENT });

    const response = await nodeInfo.read();

    expect(response.data).toEqual(DOCUMENT);
    expect(publicClient.get).toHaveBeenCalledTimes(3);
  });

  it('fails when neither has it', async () => {
    publicClient.get
      .mockRejectedValueOnce(new Error('404'))
      .mockResolvedValueOnce({ data: { links: [] } });

    await expect(nodeInfo.read()).rejects.toThrow('no NodeInfo 2.1 document');
  });
});
