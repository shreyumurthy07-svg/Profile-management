export function resolveThemePreference(stored, defaultTheme = 'dark') {
  if (stored === 'dark' || stored === 'light') {
    return stored;
  }
  return defaultTheme;
}

export function filterProjects(projects, category) {
  if (category === 'All') {
    return projects;
  }
  return projects.filter((project) => project.category === category);
}

export function filterPosts(posts, options) {
  const normalizedQuery = options.query.trim().toLowerCase();
  const bookmarkSet = new Set(options.bookmarkedIds);

  return posts.filter((post) => {
    if (options.category !== 'All' && post.category !== options.category) {
      return false;
    }
    if (options.bookmarkedOnly && !bookmarkSet.has(post.id)) {
      return false;
    }
    if (normalizedQuery.length > 0) {
      const searchable = [
        post.title,
        post.excerpt,
        post.category,
        post.publishedAt,
        ...post.sections.flatMap((section) => [
          section.heading ?? '',
          ...section.paragraphs,
        ]),
      ]
        .join(' ')
        .toLowerCase();
      return searchable.includes(normalizedQuery);
    }
    return true;
  });
}

export function calculateReadingTimeMinutes(sections) {
  const text = sections
    .flatMap((section) => [
      section.heading ?? '',
      ...section.paragraphs,
      section.callout?.title ?? '',
      section.callout?.body ?? '',
      section.codeSnippet?.code ?? '',
    ])
    .join(' ');

  const words = text
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;

  return Math.max(1, Math.ceil(words / 180));
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateContactForm(values) {
  const errors = {};

  if (values.name.trim().length < 2) {
    errors.name = 'Please enter your name (at least 2 characters).';
  }
  if (!EMAIL_PATTERN.test(values.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }
  if (values.message.trim().length < 12) {
    errors.message = 'Please share a brief note (at least 12 characters).';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateCommentForm(values) {
  const errors = {};

  if (values.author.trim().length < 2) {
    errors.author = 'Please enter your name.';
  }
  if (values.body.trim().length < 5) {
    errors.body = 'Comment must be at least 5 characters.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

export function computeScrollProgress(scrollTop, scrollHeight, clientHeight) {
  const scrollable = scrollHeight - clientHeight;
  if (scrollable <= 0) {
    return 100;
  }
  const ratio = Math.min(1, Math.max(0, scrollTop / scrollable));
  return Math.round(ratio * 100);
}

export function formatResumeMarkdown(params) {
  const lines = [
    `# ${params.name}`,
    `**${params.role}** — ${params.location} · ${params.email}`,
    '',
    params.bio,
    '',
    '## Education',
    '',
  ];

  for (const edu of params.education) {
    lines.push(`### ${edu.degree} — ${edu.institution}`);
    lines.push(`*${edu.period} · ${edu.location}*`);
    lines.push('');
    lines.push(edu.details);
    lines.push('');
  }

  lines.push('## Skills & Capabilities', '');
  for (const group of params.capabilities) {
    lines.push(`- **${group.title}:** ${group.items.join(', ')}`);
  }
  lines.push('');

  lines.push('## Experience & Projects', '');
  for (const exp of params.experience) {
    lines.push(`### ${exp.role} — ${exp.company}`);
    lines.push(`*${exp.period} · ${exp.location}*`);
    lines.push('');
    lines.push(exp.summary);
    lines.push('');
    for (const highlight of exp.highlights) {
      lines.push(`- ${highlight}`);
    }
    lines.push('');
  }

  return lines.join('\n').trim() + '\n';
}
