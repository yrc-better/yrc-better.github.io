import copy from "./copy.json" with { type: "json" };

export const COPY = copy;

export const profileBreaks = { focus: "、", bio: /(?<=[，。])/u };

export const SITE = {
  origin: "https://yrc-better.github.io",
  basePath: "/",
  name: "synn's space",
  handle: "synn",
  tagline: copy.tagline,
  signal: [copy.paperTitle, copy.projectTitle, copy.postTitle].join(" // "),
  description: copy.description,
  author: {
    name: copy.author,
    role: copy.identity,
    profile: [
      { label: "身份", value: copy.identity, key: "identity" },
      { label: "年级", value: copy.grade, key: "grade" },
    ],
    bio: copy.bio,
    email: copy.email,
    scholar: "https://scholar.google.com/citations?user=VC9IyakAAAAJ&hl=zh-CN",
    github: copy.github,
  },
  repo: "https://github.com/yrc-better/yrc-better.github.io",
} as const;
