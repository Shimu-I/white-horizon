// Where the optional online features live. Both values are PUBLIC on purpose: the key can only do
// what the row level security rules in database/schema.sql allow (see docs/DATABASE.md).
// Never put the database password or a key starting with sb_secret_ here.
(function (root) {
  const WH = root.WH || (root.WH = {});
  WH.ONLINE_CONFIG = Object.freeze({
    url: 'https://qmyfbcpzqvysoijaxfrj.supabase.co',
    key: 'sb_publishable_rbogL7OjpnqT9FfkGbF63g_wGiGucyF',
    version: 'update-023'
  });
})(typeof globalThis !== 'undefined' ? globalThis : this);
