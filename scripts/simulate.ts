// Prints daily difficulty. Run: npm run simulate
import { caseForDay, judge } from '../src/shared/content';

const start = Number(process.argv[2] ?? 1);
for (let d = start; d < start + 16; d++) {
  const c = caseForDay(d);
  let total = 0;
  let ok = 0;
  const rec = (i: number, keys: string[]) => {
    if (i === c.questions.length) {
      total++;
      if (judge(c, keys)?.approved) ok++;
      return;
    }
    for (const a of c.questions[i]!.answers) rec(i + 1, [...keys, a.key]);
  };
  rec(0, []);
  const naive = c.questions.map((q) => [...q.answers].sort((x, y) => x.sus - y.sus)[0]!.key);
  const v = judge(c, naive)!;
  console.log(
    `day ${String(d).padStart(2)} ${c.visa.code.padEnd(8)} ${c.officer.name.padEnd(15)} ` +
      `random approve ${((100 * ok) / total).toFixed(1).padStart(4)}%  ` +
      `always-boring: ${v.approved ? 'APPROVED (fine if officer likes boring)' : `denied §${v.section}`}`
  );
}
