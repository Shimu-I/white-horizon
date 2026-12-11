// Where the optional online features live. Both values are PUBLIC on purpose: the key can only do
// what the row level security rules in database/schema.sql allow (see docs/DATABASE.md).
// Never put the database password or a key starting with sb_secret_ here.
(function (root) {
  const WH = root.WH || (root.WH = {});
  WH.ONLINE_CONFIG = Object.freeze({
    url: 'https://zeavxfazglbkoqgqfyak.supabase.co',
    key: 'sb_publishable_MWiSigsVPg9JdRMGjW1NEw_MUoaaxXJ',
    version: 'update-021'
  });
})(typeof globalThis !== 'undefined' ? globalThis : this);
