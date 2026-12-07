import collectionKinds from '../collectionKinds';

describe('the kinds of collection', () => {
  it('are known by their address', () => {
    expect(collectionKinds.isKind('collections')).toBe(true);
    expect(collectionKinds.isKind('albums')).toBe(true);
    expect(collectionKinds.isKind('photos')).toBe(false);
    expect(collectionKinds.byNamespace('albums').name).toBe('album');
    expect(collectionKinds.byNamespace('notes')).toBeNull();
  });

  it('are known by a node’s type', () => {
    expect(collectionKinds.of({ type: 'node.medium.anthology-service.album.v1' }).namespace).toBe('albums');
    expect(collectionKinds.of({ type: 'node.medium.photo-service.photo.v1' })).toBeNull();
    expect(collectionKinds.of(null)).toBeNull();
  });

  it('hold what they may: an album photos alone, a collection any post', () => {
    const album = collectionKinds.byNamespace('albums');
    const collection = collectionKinds.byNamespace('collections');
    const photo = { id: 1, type: 'node.medium.photo-service.photo.v1' };
    const note = { id: 2, type: 'node.medium.text-service.note.v1' };
    const inner = { id: 3, type: 'node.medium.anthology-service.collection.v1' };
    expect(collectionKinds.mayHold(album, photo, 'photos')).toBe(true);
    expect(collectionKinds.mayHold(album, note, 'notes')).toBe(false);
    expect(collectionKinds.mayHold(collection, note, 'notes')).toBe(true);
    expect(collectionKinds.mayHold(collection, inner, 'collections')).toBe(false);
    expect(collectionKinds.mayHold(collection, { ...note, rootId: 9 }, 'notes')).toBe(false);
  });
});
