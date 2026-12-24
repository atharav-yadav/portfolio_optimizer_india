import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
const db=new DatabaseSync(':memory:');
db.exec(readFileSync(new URL('../drizzle/0000_research_cloud.sql',import.meta.url),'utf8').replaceAll('--> statement-breakpoint',''));
export const localDB={prepare(sql){const statement=db.prepare(sql);const wrap=(args)=>({bind(...next){return wrap(next)},async first(){return statement.get(...args)||null},async all(){return {results:statement.all(...args)}},async run(){const r=statement.run(...args);return {meta:{changes:Number(r.changes)}}}});return wrap([])}};
