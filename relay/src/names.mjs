/* A NAME on a stream: letters, numbers, spaces, - and ', fourteen at the most, and none of the words below in any dress (digits for letters, letters doubled, spaces between).
   The list is kept turned (rot13) so nobody has to read it. It is a net, not a wall: the host can rename or remove anyone. */
const TURN = (s) => s.replace(/[a-z]/g, (c) => String.fromCharCode((c.charCodeAt(0) - 97 + 13) % 26 + 97));
const ANYWHERE = 'shpx fuvg phag avttre avttn snttbg ergneq juber cravf intvan cbea uvgyre anmv ovgpu qvyqb encvfg'.split(' ').map(TURN); // (wherever they stand in the name)
const ALONE = 'snt fcvp xvxr puvax tbbx genaal pbpx qvpx gjng fyhg encr nff phz gvgf wvmm xxx ncr'.split(' ').map(TURN); // (only as a word by itself: Dickens and Cassandra may sit)
const PLAIN = (s) => s.toLowerCase().replace(/[013457@$!]/g, (c) => ({ 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', '@': 'a', $: 's', '!': 'i' })[c]), once = (s) => s.replace(/(.)\1+/g, '$1');
export function named(x) {
  if (typeof x !== 'string') return null;
  const raw = PLAIN(x.normalize('NFKD').replace(/[\u0300-\u036f]/g, '')), run = raw.replace(/[^a-z]/g, ''), words = raw.split(/[^a-z]+/);
  if (ANYWHERE.some((w) => run.includes(w) || once(run).includes(once(w)))) return null;
  if (ALONE.some((w) => run === w || words.includes(w) || words.includes(w + 's'))) return null;
  const t = x.replace(/[^\p{L}\p{N} '\u2019-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 14).trim();
  return /[\p{L}\p{N}]/u.test(t) ? t : null;
}
