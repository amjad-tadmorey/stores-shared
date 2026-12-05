// prints SQL to make the db CHECK constraints match enums.json
// run: npm run sql   then paste the output in the supabase sql editor
// NOTE: constraint names are assumed to be postgres defaults (<table>_<column>_check).
// if a drop does nothing, check the real names in supabase and fix them.
const { enums, db } = require("../enums.json");

for (const [table, column, enumName] of db) {
  const vals = enums[enumName];
  if (!vals) throw new Error(`unknown enum ${enumName}`);
  const name = `${table}_${column}_check`;
  const list = vals.map((v) => `'${v}'::text`).join(", ");
  console.log(
    `alter table public."${table}" drop constraint if exists ${name}, add constraint ${name} check (${column}::text = any (array[${list}]));`
  );
}
