/** Shared helpers: fetch GitHub pinned repos → atrium project objects. */
const SLOTS = ["btq", "shield-tower", "bynar", "map"];
const SLOT_SHAPE = {
  btq: "btq",
  "shield-tower": "shieldTower",
  bynar: "bynar",
  map: "map",
};

const QUERY = `
  query($login: String!) {
    user(login: $login) {
      pinnedItems(first: 6, types: [REPOSITORY]) {
        nodes {
          ... on Repository {
            name
            description
            url
            homepageUrl
            stargazerCount
            primaryLanguage { name }
            repositoryTopics(first: 6) {
              nodes { topic { name } }
            }
          }
        }
      }
    }
  }
`;

export { SLOTS, SLOT_SHAPE };

export async function fetchPinnedRepos(username, token) {
  const headers = {
    "Content-Type": "application/json",
    "User-Agent": "atrium-portfolio-pins",
    Accept: "application/json",
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers,
    body: JSON.stringify({ query: QUERY, variables: { login: username } }),
  });
  if (!res.ok) {
    throw new Error(`GitHub GraphQL HTTP ${res.status}: ${await res.text()}`);
  }
  const json = await res.json();
  if (json.errors?.length) {
    throw new Error(`GitHub GraphQL: ${json.errors.map((e) => e.message).join("; ")}`);
  }
  const nodes = json.data?.user?.pinnedItems?.nodes?.filter(Boolean) ?? [];
  return nodes.slice(0, 4);
}

export function reposToProjects(repos, previousProjects = []) {
  const prevByUrl = new Map(previousProjects.map((p) => [normalizeUrl(p.url), p]));
  const prevByTitle = new Map(previousProjects.map((p) => [p.title.toLowerCase(), p]));

  return repos.slice(0, 4).map((repo, i) => {
    const slot = SLOTS[i];
    const prev =
      prevByUrl.get(normalizeUrl(repo.url)) ||
      prevByTitle.get(repo.name.toLowerCase()) ||
      previousProjects[i] ||
      {};
    const lang = repo.primaryLanguage?.name;
    const topics = (repo.repositoryTopics?.nodes ?? [])
      .map((n) => n.topic?.name)
      .filter(Boolean);
    const tags = (topics.length ? topics : lang ? [lang] : prev.tags || ["GitHub"]).slice(0, 4);
    const desc = (repo.description || prev.desc || `${repo.name} on GitHub`).trim();
    const headline = truncate(desc, 72);
    return {
      slot,
      title: repo.name,
      kind: lang || prev.kind || "Open source",
      headline,
      desc,
      role: prev.role || "Creator",
      tags,
      captions: prev.captions || ["Overview", "Details"],
      url: repo.homepageUrl || repo.url,
    };
  });
}

export function projectsToBootstrap(projects) {
  const listing = projects.map((p) => ({
    id: p.slot,
    title: p.title,
    kind: p.kind,
    shape: SLOT_SHAPE[p.slot] || p.slot,
  }));
  const details = {};
  for (const p of projects) {
    details[p.slot] = {
      headline: p.headline,
      line: p.desc,
      tags: p.tags || [],
      captions: p.captions || ["Overview", "Details"],
      role: p.role || "Creator",
      year: p.kind,
      client: p.kind,
      what: "Project",
      live: p.url,
    };
  }
  return { listing, details, syncedAt: new Date().toISOString() };
}

function normalizeUrl(url = "") {
  return url.replace(/\/$/, "").toLowerCase();
}

function truncate(s, n) {
  if (s.length <= n) return s;
  return s.slice(0, n - 1).trimEnd() + "…";
}
