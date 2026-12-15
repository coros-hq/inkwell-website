/** Example vault for the hero demo: folders, tags and notes. All copy is original. */

export interface DemoTag {
	id: string;
	label: string;
	color: string;
}

export interface DemoFolder {
	id: string;
	name: string;
}

export interface DemoNote {
	id: string;
	title: string;
	folder: string;
	tags: string[];
	/** Shown in the list card, e.g. "Today at 9:18 AM". */
	updated: string;
	body: string;
}

export const vaultName = 'side-projects';

export const tags: DemoTag[] = [
	{ id: 'writing', label: 'Writing', color: '#8b5cf6' },
	{ id: 'desktop', label: 'Desktop', color: '#4a90e2' },
	{ id: 'ideas', label: 'Ideas', color: '#e8a33d' },
	{ id: 'reading', label: 'Reading', color: '#d1584a' },
	{ id: 'team', label: 'Team', color: '#3fae9a' },
];

export const folders: DemoFolder[] = [
	{ id: 'projects', name: 'Projects' },
	{ id: 'reading', name: 'Reading' },
	{ id: 'meetings', name: 'Meetings' },
];

export const notes: DemoNote[] = [
	{
		id: 'welcome',
		title: 'Welcome to Inkwell',
		folder: 'projects',
		tags: ['writing', 'desktop'],
		updated: 'Today at 9:18 AM',
		body: `## Start here

This is the real editor, running in your browser. Click anywhere and type.

- Marks like **bold**, *italic* and \`code\` hide when you move away from them
- Press \`/\` on an empty line to insert a heading, table, chart or task
- Select text to format it, or use the toolbar at the bottom
- Your notes are plain \`.md\` files in a folder you own

> [!TIP]
> Try the theme button in the top bar. The whole app changes with it.

## Try a task list

- [x] Open the vault
- [ ] Edit this note
- [ ] Link to another note with [[Reading list]]
`,
	},
	{
		id: 'launch-plan',
		title: 'Launch plan',
		folder: 'projects',
		tags: ['desktop', 'team'],
		updated: 'Yesterday',
		body: `## Where it stands

| | |
|---|---|
| What it is | A local-first markdown notes app for macOS, Windows and Linux |
| Stored as | Plain files in a folder you choose |
| Works with | Claude and ChatGPT through MCP |
| Biggest gap | Signed installers on every platform |

## Positioning

Your notes are plain files, and an assistant can work on them. This is more distinctive than a long feature list.

## Before the launch

- [x] Write the README
- [x] Add a license
- [ ] Record a short demo
- [ ] Post on the forums
`,
	},
	{
		id: 'ideas',
		title: 'Ideas',
		folder: 'projects',
		tags: ['ideas', 'writing'],
		updated: 'Mon',
		body: `## This week

- [x] Sketch the landing page
- [ ] Write the release notes
- [ ] Try the canvas for the roadmap

## Someday

1. A reading list that links to my notes
2. A board for side projects
3. Sync everything to a private repo

## A small formula

Notes get better when they link. If every note links to two others, the vault grows like $2^n$.

$$
\\sum_{i=1}^{n} i = \\frac{n(n+1)}{2}
$$
`,
	},
	{
		id: 'reading-list',
		title: 'Reading list',
		folder: 'reading',
		tags: ['reading'],
		updated: 'Sun',
		body: `## Reading list

> The best way to remember a book is to write about it.

## Now

- *The Mythical Man-Month*
- *A Pattern Language*

## Next

- [ ] Something about typography
- [ ] A good novel

Notes on these live in [[Ideas]].
`,
	},
	{
		id: 'snippets',
		title: 'Code snippets',
		folder: 'reading',
		tags: ['desktop', 'ideas'],
		updated: 'Last week',
		body: `## Code blocks

Fenced blocks get syntax highlighting.

\`\`\`ts
function slug(title: string) {
  return title.toLowerCase().trim().replace(/\\s+/g, '-')
}
\`\`\`

\`\`\`sh
git commit -am "write more notes"
\`\`\`

Inline code like \`pnpm dev\` stays inline.
`,
	},
	{
		id: 'standup',
		title: 'Weekly sync',
		folder: 'meetings',
		tags: ['team'],
		updated: 'Last week',
		body: `## Agenda

1. Review the plan
2. Decide what ships first
3. Assign owners

## Decisions

- Ship the small thing **first**
- Keep the notes in the repo, as \`.md\`

> [!NOTE]
> Alerts like this one are plain blockquotes with a label, so they still read well anywhere.

---

Follow up on Friday.
`,
	},
];

/** First heading-less plain text of a note, for the list card. */
export function excerpt(body: string, max = 110): string {
	const plain = body
		.replace(/```[\s\S]*?```/g, ' ')
		.replace(/^[|:\-\s]+$/gm, '')
		.replace(/^#+\s+/gm, '')
		.replace(/^>\s?\[!\w+\]\s*/gm, '')
		.replace(/^[>\-*\d.)\[\]xX ]+/gm, '')
		.replace(/[*_`|$\\]/g, '')
		.replace(/\s+/g, ' ')
		.trim();
	return plain.length > max ? plain.slice(0, max).trimEnd() + '…' : plain;
}
