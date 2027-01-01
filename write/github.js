// GitHub와 주고받는 부분. 키는 이 객체 안에만 있고 어디에도 적지 않습니다.
export const OWNER = 'hyeonseong1', REPO = 'blog', BRANCH = 'main';
const API = 'https://api.github.com';

export class GitHubError extends Error { constructor(kind, text, status) { super(text); this.kind = kind; this.status = status; } }

const b64ToText = b => new TextDecoder().decode(Uint8Array.from(atob(b.replace(/\s/g, '')), c => c.charCodeAt(0)));
export const bytesToB64 = buf => { const a = new Uint8Array(buf); let s = ''; for (let i = 0; i < a.length; i += 0x8000) s += String.fromCharCode(...a.subarray(i, i + 0x8000)); return btoa(s); };

export class GitHub {
  #key;
  constructor(key, cache) { this.#key = key; this.cache = cache; this.repo = `/repos/${OWNER}/${REPO}`; }

  async call(path, { method = 'GET', body, anonymous } = {}) {
    let r;
    try {
      r = await fetch(API + path, {
        method, cache: 'no-store', credentials: 'omit', redirect: 'error', body: body && JSON.stringify(body),
        headers: { Accept: 'application/vnd.github+json', ...(body ? { 'Content-Type': 'application/json' } : {}), ...(anonymous ? {} : { Authorization: 'Bearer ' + this.#key }) },
      });
    } catch { throw new GitHubError('offline', 'GitHub에 연결하지 못했어요. 인터넷 연결을 확인해 주세요.'); }
    if (r.ok) return r.status === 204 ? null : r.json();
    const text = (await r.json().catch(() => ({}))).message || '';
    if (r.status === 401) throw new GitHubError('key', 'GitHub 키가 만료됐거나 지워졌어요.', 401);
    if (r.status === 429 || (r.status === 403 && /rate limit/i.test(text))) throw new GitHubError('limit', 'GitHub에 요청이 너무 많았어요. 잠시 뒤 다시 해 주세요.', r.status);
    if (r.status === 403 || (r.status === 404 && method !== 'GET')) throw new GitHubError('access', '이 키로는 블로그에 글을 올릴 수 없어요. 키를 만들 때 blog 저장소와 Contents 쓰기 권한을 골랐는지 확인해 주세요.', r.status);
    throw new GitHubError('other', `GitHub가 요청을 받지 않았어요 (${r.status}).`, r.status);
  }

  /** 주인의 키인지, 실제로 쓸 수 있는 키인지 확인. 쓰기 확인은 어디에도 이어지지 않는 빈 조각을 하나 만들어 봅니다. */
  async check(deep) {
    const u = await this.call('/user');
    if (u.login.toLowerCase() !== OWNER) throw new GitHubError('owner', '블로그 주인의 키가 아니에요.');
    this.author = { name: u.name || u.login, email: `${u.id}+${u.login}@users.noreply.github.com` };
    if (deep) await this.call(this.repo + '/git/blobs', { method: 'POST', body: { content: '', encoding: 'utf-8' } });
  }

  async head() {
    const ref = await this.call(`${this.repo}/git/ref/heads/${BRANCH}`);
    const commit = await this.call(`${this.repo}/git/commits/${ref.object.sha}`);
    const tree = await this.call(`${this.repo}/git/trees/${commit.tree.sha}?recursive=1`);
    return { commit: ref.object.sha, tree: commit.tree.sha, files: new Map(tree.tree.filter(t => t.type === 'blob').map(t => [t.path.normalize('NFC'), t.sha])) };
  }

  async text(sha) {
    const had = await this.cache?.get(sha);
    if (had !== undefined) return had;
    const t = b64ToText((await this.call(`${this.repo}/git/blobs/${sha}`)).content);
    await this.cache?.set(sha, t);
    return t;
  }

  async blob(buf) { return (await this.call(this.repo + '/git/blobs', { method: 'POST', body: { content: bytesToB64(buf), encoding: 'base64' } })).sha; }

  /** make(head) → [{path, content | sha}] 를 한 번의 커밋으로 올립니다. 그사이 저장소가 바뀌면 새 상태에서 다시 만듭니다. */
  async commit(message, make) {
    for (let i = 0; ; i++) {
      const head = await this.head();
      const entries = (await make(head)).map(e => ({ path: e.path, mode: '100644', type: 'blob', ...('content' in e ? { content: e.content } : { sha: e.sha }) }));
      const tree = await this.call(this.repo + '/git/trees', { method: 'POST', body: { base_tree: head.tree, tree: entries } });
      if (tree.sha === head.tree) return null;
      const c = await this.call(this.repo + '/git/commits', { method: 'POST', body: { message, tree: tree.sha, parents: [head.commit], author: this.author } });
      try { await this.call(`${this.repo}/git/refs/heads/${BRANCH}`, { method: 'PATCH', body: { sha: c.sha, force: false } }); return c.sha; }
      catch (e) { if (i >= 2 || ![409, 422].includes(e.status)) throw e; }
    }
  }

  /** 배포 상태: wait | done | fail */
  async deployed(sha) {
    const runs = (await this.call(`${this.repo}/actions/runs?head_sha=${sha}&per_page=5`, { anonymous: true })).workflow_runs;
    if (!runs.length || runs.some(r => r.status !== 'completed')) return 'wait';
    return runs.some(r => r.conclusion === 'success') ? 'done' : 'fail';
  }
}
