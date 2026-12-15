import { useMemo, useState } from 'react';
import { InkwellKit } from 'inkwellkit';
import 'inkwellkit/style.css';
import {
	ChevronRight,
	ChevronsUpDown,
	FilePlus,
	FileText,
	FolderClosed,
	FolderOpen,
	LayoutGrid,
	List,
	PenLine,
	Search,
	Settings,
	Tag as TagIcon,
	Trash2,
} from 'lucide-react';
import {
	excerpt,
	folders,
	notes as seedNotes,
	tags,
	vaultName,
	type DemoNote,
} from './vault';

type Filter = { kind: 'all' } | { kind: 'folder'; id: string } | { kind: 'tag'; id: string };

const tagById = new Map(tags.map((t) => [t.id, t]));

const cx = (...parts: Array<string | false | undefined>) => parts.filter(Boolean).join(' ');

function TagDot({ id }: { id: string }) {
	const t = tagById.get(id);
	return t ? (
		<span className="size-2 shrink-0 rounded-full" style={{ background: t.color }} title={t.label} />
	) : null;
}

export default function InkwellAppDemo() {
	const [notes, setNotes] = useState<DemoNote[]>(seedNotes);
	const [activeId, setActiveId] = useState(seedNotes[0].id);
	const [filter, setFilter] = useState<Filter>({ kind: 'all' });
	const [query, setQuery] = useState('');
	const [open, setOpen] = useState<Record<string, boolean>>({ projects: true });
	const [saved, setSaved] = useState('Saved just now');

	const active = notes.find((n) => n.id === activeId) ?? notes[0];

	const visible = useMemo(() => {
		const q = query.trim().toLowerCase();
		return notes.filter((n) => {
			if (filter.kind === 'folder' && n.folder !== filter.id) return false;
			if (filter.kind === 'tag' && !n.tags.includes(filter.id)) return false;
			if (q && !(n.title + ' ' + n.body).toLowerCase().includes(q)) return false;
			return true;
		});
	}, [notes, filter, query]);

	const heading =
		filter.kind === 'folder'
			? folders.find((f) => f.id === filter.id)?.name
			: filter.kind === 'tag'
				? tagById.get(filter.id)?.label
				: 'All notes';

	const select = (id: string) => {
		setActiveId(id);
		const n = notes.find((x) => x.id === id);
		if (n) setOpen((o) => ({ ...o, [n.folder]: true }));
	};

	const edit = (value: string) => {
		setNotes((all) => all.map((n) => (n.id === active.id ? { ...n, body: value, updated: 'Just now' } : n)));
		setSaved('Saved just now');
	};

	const addNote = () => {
		const id = `note-${Date.now()}`;
		const folder = filter.kind === 'folder' ? filter.id : active.folder;
		setNotes((all) => [
			{ id, title: 'Untitled', folder, tags: [], updated: 'Just now', body: '## Untitled\n\nStart writing…\n' },
			...all,
		]);
		setFilter(filter.kind === 'tag' ? { kind: 'all' } : filter);
		setActiveId(id);
		setOpen((o) => ({ ...o, [folder]: true }));
	};

	const removeNote = (id: string) => {
		if (notes.length <= 1) return;
		const rest = notes.filter((n) => n.id !== id);
		setNotes(rest);
		if (id === activeId) setActiveId(rest[0].id);
	};

	const links = useMemo(
		() => ({
			search: async (q: string) =>
				notes
					.filter((n) => n.title.toLowerCase().includes(q.toLowerCase()))
					.slice(0, 6)
					.map((n) => ({ id: n.id, title: n.title })),
			open: (target: { type: string; id?: string; target?: string }) => {
				const hit =
					target.type === 'note'
						? notes.find((n) => n.id === target.id)
						: notes.find((n) => n.title.toLowerCase() === String(target.target ?? '').toLowerCase());
				if (hit) select(hit.id);
			},
		}),
		// eslint-disable-next-line react-hooks/exhaustive-deps
		[notes],
	);

	const quick = (label: string, Icon: typeof FileText, on = false) => (
		<button
			type="button"
			onClick={() => (label === 'Notes' ? setFilter({ kind: 'all' }) : undefined)}
			className={cx(
				'flex w-full items-center gap-2.5 rounded-md px-2.5 py-1.5 text-left text-[13px] transition-colors focus-visible:outline-2 focus-visible:outline-accent',
				on ? 'bg-active text-foreground' : 'text-muted-foreground hover:bg-active/60 hover:text-foreground',
			)}
		>
			<Icon className={cx('size-3.5 shrink-0', on && 'text-accent')} aria-hidden="true" />
			{label}
		</button>
	);

	return (
		<div
			className="inkwell-app-demo flex h-[34rem] w-full overflow-hidden rounded-xl border border-border bg-background text-left text-foreground shadow-[0_1.5rem_4rem_rgb(0_0_0/0.3)] sm:h-[36rem] lg:h-[40rem]"
			role="group"
			aria-label="Inkwell app demo. Try editing a note."
		>
			{/* ── Sidebar ── */}
			<aside className="hidden w-[15.5rem] shrink-0 flex-col border-r border-border bg-sidebar md:flex" aria-label="Vault">
				<div className="flex items-center gap-2 px-3 pb-3 pt-3">
					<span className="flex gap-1.5" aria-hidden="true">
						<span className="size-3 rounded-full bg-[#ff5f57]" />
						<span className="size-3 rounded-full bg-[#febc2e]" />
						<span className="size-3 rounded-full bg-[#28c840]" />
					</span>
				</div>
				<div className="flex items-center justify-between px-3 pb-3">
					<p className="flex items-center gap-1 text-[15px] font-semibold">
						{vaultName}
						<ChevronsUpDown className="size-3.5 text-muted-foreground" aria-hidden="true" />
					</p>
					<div className="flex gap-1 text-muted-foreground">
						<button type="button" aria-label="New note" onClick={addNote} className="grid size-7 place-items-center rounded-md hover:bg-active hover:text-foreground focus-visible:outline-2 focus-visible:outline-accent">
							<PenLine className="size-4" aria-hidden="true" />
						</button>
					</div>
				</div>
				<div className="px-3 pb-3">
					<label className="flex items-center gap-2 rounded-md border border-border-strong bg-background px-2.5 py-1.5 text-[13px] text-muted-foreground focus-within:border-accent">
						<Search className="size-3.5 shrink-0" aria-hidden="true" />
						<input
							type="search"
							value={query}
							onChange={(e) => setQuery(e.target.value)}
							placeholder="Search"
							aria-label="Search notes"
							className="min-w-0 flex-1 bg-transparent text-foreground outline-none placeholder:text-muted-foreground"
						/>
					</label>
				</div>

				<div className="min-h-0 flex-1 overflow-y-auto px-2 pb-2" data-lenis-prevent>
					<p className="px-2.5 pb-1 pt-1 text-xs text-tertiary">Quick links</p>
					{quick('Notes', FileText, filter.kind === 'all')}
					{quick('Board', LayoutGrid)}
					{quick('Trash', Trash2)}

					<p className="px-2.5 pb-1 pt-4 text-xs text-tertiary">Folders</p>
					{folders.map((f) => {
						const isOpen = open[f.id];
						const inside = notes.filter((n) => n.folder === f.id);
						return (
							<div key={f.id}>
								<button
									type="button"
									aria-expanded={!!isOpen}
									onClick={() => {
										setOpen((o) => ({ ...o, [f.id]: !o[f.id] }));
										setFilter({ kind: 'folder', id: f.id });
									}}
									className={cx(
										'flex w-full items-center gap-1.5 rounded-md px-2 py-1.5 text-left text-[13px] focus-visible:outline-2 focus-visible:outline-accent',
										filter.kind === 'folder' && filter.id === f.id ? 'bg-active' : 'hover:bg-active/60',
									)}
								>
									<ChevronRight className={cx('size-3 shrink-0 text-muted-foreground transition-transform', isOpen && 'rotate-90')} aria-hidden="true" />
									{isOpen ? <FolderOpen className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" /> : <FolderClosed className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />}
									<span className="truncate">{f.name}</span>
								</button>
								{isOpen &&
									inside.map((n) => (
										<button
											key={n.id}
											type="button"
											onClick={() => select(n.id)}
											aria-current={n.id === activeId ? 'true' : undefined}
											className="ml-5 flex w-[calc(100%-1.25rem)] items-center gap-2 rounded-md px-2 py-1.5 text-left text-[13px] text-muted-foreground hover:bg-active/60 hover:text-foreground focus-visible:outline-2 focus-visible:outline-accent aria-[current=true]:bg-active aria-[current=true]:text-foreground"
										>
											<FileText className="size-3.5 shrink-0" aria-hidden="true" />
											<span className="min-w-0 flex-1 truncate">{n.title}</span>
											<span className="flex gap-1">{n.tags.slice(0, 2).map((t) => <TagDot key={t} id={t} />)}</span>
										</button>
									))}
							</div>
						);
					})}

					<p className="flex items-center justify-between px-2.5 pb-1 pt-4 text-xs text-tertiary">Tags</p>
					{tags.map((t) => {
						const count = notes.filter((n) => n.tags.includes(t.id)).length;
						const on = filter.kind === 'tag' && filter.id === t.id;
						return (
							<button
								key={t.id}
								type="button"
								aria-pressed={on}
								onClick={() => setFilter(on ? { kind: 'all' } : { kind: 'tag', id: t.id })}
								className="flex w-full items-center gap-2.5 rounded-md px-2.5 py-1.5 text-left text-[13px] hover:bg-active/60 focus-visible:outline-2 focus-visible:outline-accent aria-pressed:bg-active"
							>
								<span className="size-2.5 shrink-0 rounded-full" style={{ background: t.color }} aria-hidden="true" />
								<span className="flex-1 truncate">{t.label}</span>
								<span className="text-xs text-tertiary">{count}</span>
							</button>
						);
					})}
				</div>

				<div className="border-t border-border px-2 py-2">
					<button type="button" className="flex w-full items-center gap-2.5 rounded-md px-2.5 py-1.5 text-left text-[13px] text-muted-foreground hover:bg-active/60 hover:text-foreground focus-visible:outline-2 focus-visible:outline-accent">
						<Settings className="size-3.5" aria-hidden="true" />
						Settings
					</button>
				</div>
			</aside>

			{/* ── Note list ── */}
			<section className="hidden w-[15rem] shrink-0 flex-col border-r border-border bg-panel lg:flex" aria-label="Notes">
				<div className="flex items-center justify-between px-3 pb-2 pt-3">
					<h2 className="truncate text-sm font-bold">{heading}</h2>
					<div className="flex items-center gap-0.5 rounded-md border border-border-strong bg-muted p-0.5" aria-hidden="true">
						<span className="grid size-6 place-items-center rounded bg-card shadow-sm"><List className="size-3.5" /></span>
						<span className="grid size-6 place-items-center rounded text-muted-foreground"><LayoutGrid className="size-3.5" /></span>
					</div>
				</div>
				<div className="min-h-0 flex-1 space-y-1.5 overflow-y-auto px-2 pb-2" data-lenis-prevent>
					{visible.length === 0 && <p className="px-2 py-6 text-center text-[13px] text-muted-foreground">No notes match.</p>}
					{visible.map((n) => {
						const on = n.id === active.id;
						return (
							<div key={n.id} className="group relative">
								<button
									type="button"
									onClick={() => select(n.id)}
									aria-current={on ? 'true' : undefined}
									className="relative block w-full rounded-lg border border-transparent px-3 py-2.5 text-left transition-colors hover:bg-active/60 focus-visible:outline-2 focus-visible:outline-accent aria-[current=true]:border-border aria-[current=true]:bg-active"
								>
									{on && <span className="absolute bottom-3 left-1 top-3 w-0.5 rounded-full bg-accent" aria-hidden="true" />}
									<span className="block truncate pr-6 text-[13px] font-semibold">{n.title}</span>
									<span className="mb-2 mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">{excerpt(n.body)}</span>
									<span className="flex items-center justify-between gap-2">
										<span className="text-[11px] text-tertiary">{n.updated}</span>
										<span className="flex flex-wrap justify-end gap-1">
											{n.tags.slice(0, 2).map((id) => {
												const t = tagById.get(id)!;
												return (
													<span key={id} className="rounded px-1.5 py-0.5 text-[11px]" style={{ background: `${t.color}22`, color: t.color }}>
														{t.label}
													</span>
												);
											})}
										</span>
									</span>
								</button>
								{notes.length > 1 && (
									<button
										type="button"
										aria-label={`Delete ${n.title}`}
										onClick={() => removeNote(n.id)}
										className="absolute right-2 top-2 grid size-6 place-items-center rounded text-muted-foreground opacity-0 transition-opacity hover:bg-muted hover:text-destructive focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-accent group-hover:opacity-100"
									>
										<Trash2 className="size-3.5" aria-hidden="true" />
									</button>
								)}
							</div>
						);
					})}
				</div>
			</section>

			{/* ── Editor pane ── */}
			<section className="flex min-w-0 flex-1 flex-col bg-background" aria-label="Editor">
				<div className="flex items-center gap-2 border-b border-border px-4 py-2.5 text-[13px] text-muted-foreground">
					<p className="min-w-0 flex-1 truncate">
						{folders.find((f) => f.id === active.folder)?.name}
						<ChevronRight className="mx-1 inline size-3" aria-hidden="true" />
						<span className="text-foreground">{active.title}</span>
					</p>
					<span className="hidden sm:inline" aria-live="polite">{saved}</span>
					<button type="button" onClick={addNote} aria-label="New note" className="grid size-7 place-items-center rounded-md hover:bg-active hover:text-foreground focus-visible:outline-2 focus-visible:outline-accent">
						<FilePlus className="size-4" aria-hidden="true" />
					</button>
				</div>

				{/* small screens: no sidebar or list, so notes become a strip */}
				<div className="flex gap-1 overflow-x-auto border-b border-border px-3 py-2 lg:hidden" role="group" aria-label="Notes">
					{notes.map((n) => (
						<button
							key={n.id}
							type="button"
							onClick={() => select(n.id)}
							aria-current={n.id === active.id ? 'true' : undefined}
							className="shrink-0 rounded-md px-2.5 py-1 text-[13px] text-muted-foreground focus-visible:outline-2 focus-visible:outline-accent aria-[current=true]:bg-active aria-[current=true]:text-foreground"
						>
							{n.title}
						</button>
					))}
				</div>

				<div className="flex flex-wrap items-center gap-2 px-6 pb-1 pt-4">
					{active.tags.map((id) => {
						const t = tagById.get(id)!;
						return (
							<span key={id} className="flex items-center gap-1.5 rounded-md bg-muted px-2.5 py-1 text-[13px]">
								<span className="size-2 rounded-full" style={{ background: t.color }} aria-hidden="true" />
								{t.label}
							</span>
						);
					})}
					<span className="grid size-6 place-items-center text-muted-foreground" aria-hidden="true"><TagIcon className="size-3.5" /></span>
				</div>

				<div className="min-h-0 flex-1">
					<InkwellKit
						key={active.id}
						value={active.body}
						onChange={edit}
						mode="live"
						defaultToolbarPosition="floating"
						links={links}
						theme={{ mode: 'auto', tokens: { accent: 'hsl(var(--accent))', hover: 'hsl(var(--active))', muted: 'hsl(var(--muted))', 'font-size': '16px' } }}
						aria-label={`Editing ${active.title}`}
					/>
				</div>
			</section>
		</div>
	);
}
