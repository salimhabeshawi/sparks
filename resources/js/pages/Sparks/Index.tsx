import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Head, router, useForm, usePage } from '@inertiajs/react';
import {
    ArrowUpRight,
    Heart,
    HelpCircle,
    Lightbulb,
    Loader2,
    Plus,
    Quote,
    Search,
    Sparkles,
    Trophy,
    type LucideIcon,
} from 'lucide-react';
import { toast } from 'sonner';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Toaster } from '@/components/ui/sonner';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';

type SparkKind = 'idea' | 'question' | 'win';

interface Spark {
    id: number;
    author: string;
    title: string;
    body: string;
    kind: SparkKind;
    likes: number;
    created_at: string;
    updated_at: string;
}

interface Props {
    sparks: Spark[];
    liked_ids: number[];
}

type Filter = 'all' | SparkKind;

const kinds: Array<{ value: SparkKind; label: string; icon: LucideIcon; badge: string; glow: string }> = [
    {
        value: 'idea',
        label: 'Idea',
        icon: Lightbulb,
        badge: 'border-emerald-400/30 bg-emerald-400/10 text-emerald-200',
        glow: 'from-emerald-500/25',
    },
    {
        value: 'question',
        label: 'Question',
        icon: HelpCircle,
        badge: 'border-cyan-400/30 bg-cyan-400/10 text-cyan-200',
        glow: 'from-cyan-500/25',
    },
    {
        value: 'win',
        label: 'Win',
        icon: Trophy,
        badge: 'border-amber-400/30 bg-amber-400/10 text-amber-200',
        glow: 'from-amber-500/25',
    },
];

const filters: Array<{ value: Filter; label: string }> = [
    { value: 'all', label: 'Everything' },
    { value: 'idea', label: 'Ideas' },
    { value: 'question', label: 'Questions' },
    { value: 'win', label: 'Wins' },
];

export default function Index({ sparks, liked_ids }: Props) {
    const [query, setQuery] = useState('');
    const [filter, setFilter] = useState<Filter>('all');
    const [composerOpen, setComposerOpen] = useState(false);
    const { flash } = usePage();

    useEffect(() => {
        if (typeof flash?.toast === 'string') {
            toast.success(flash.toast);
        }
    }, [flash]);

    const liked = useMemo(() => new Set(liked_ids), [liked_ids]);
    const resonance = sparks.reduce((total, spark) => total + spark.likes, 0);
    const authors = new Set(sparks.map((spark) => spark.author)).size;

    const search = query.trim().toLowerCase();
    const filtered = useMemo(() => {
        return sparks.filter((spark) => {
            const matchesKind = filter === 'all' || spark.kind === filter;
            const matchesSearch =
                search.length === 0 ||
                spark.title.toLowerCase().includes(search) ||
                spark.body.toLowerCase().includes(search) ||
                spark.author.toLowerCase().includes(search);

            return matchesKind && matchesSearch;
        });
    }, [sparks, filter, search]);

    const topSpark =
        sparks.length > 0 ? sparks.reduce((best, spark) => (spark.likes > best.likes ? spark : best), sparks[0]) : null;
    const spotlight = !search && filter === 'all' && topSpark && topSpark.likes > 0 ? topSpark : null;

    const wall = spotlight ? filtered.filter((spark) => spark.id !== spotlight.id) : filtered;

    function isLiked(spark: Spark) {
        return liked.has(spark.id);
    }

    function resonate(spark: Spark) {
        router.post(`/sparks/${spark.id}/likes`, {}, { preserveScroll: true, preserveState: true });
    }

    return (
        <>
            <Head title="Sparks — A tiny wall for bright ideas">
                <meta
                    name="description"
                    content="A tiny wall for bright ideas, honest questions, and small wins, built with Laravel for Rust, Inertia, React, and shadcn/ui."
                />
            </Head>

            <div className="relative min-h-screen overflow-hidden">
                <Aurora />

                <div className="relative mx-auto flex min-h-screen w-full max-w-6xl flex-col px-4 sm:px-6 lg:px-8">
                    <Header sparks={sparks.length} resonance={resonance} onShare={() => setComposerOpen(true)} />

                    <main className="flex-1 pb-24">
                        <section className="pt-10 sm:pt-16">
                            <Badge
                                variant="outline"
                                className="mb-5 gap-2 border-white/10 bg-white/[0.03] px-3 py-1 text-[11px] uppercase tracking-[0.18em] text-muted-foreground"
                            >
                                <span className="relative flex size-1.5">
                                    <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                                    <span className="relative inline-flex size-1.5 rounded-full bg-emerald-400" />
                                </span>
                                Laravel for Rust · Inertia · shadcn/ui
                            </Badge>

                            <h1 className="max-w-3xl text-balance font-serif text-5xl leading-[0.95] tracking-tight text-white sm:text-6xl lg:text-7xl">
                                Drop a spark.
                                <span className="block bg-gradient-to-r from-emerald-300 via-teal-200 to-cyan-200 bg-clip-text text-transparent">
                                    Watch the wall light up.
                                </span>
                            </h1>

                            <p className="mt-5 max-w-xl text-pretty text-base leading-relaxed text-zinc-400">
                                No accounts, no noise. Just one-line ideas, honest questions, and small wins from people
                                building things in the open.
                            </p>

                            <div className="mt-8 flex flex-wrap items-center gap-3">
                                <Button size="lg" onClick={() => setComposerOpen(true)}>
                                    <Plus />
                                    Share a spark
                                </Button>
                                <Button
                                    size="lg"
                                    variant="outline"
                                    onClick={() =>
                                        document.getElementById('wall')?.scrollIntoView({ behavior: 'smooth' })
                                    }
                                >
                                    Explore the wall
                                    <ArrowUpRight />
                                </Button>
                            </div>

                            <div className="mt-10 grid max-w-lg grid-cols-3 gap-3">
                                <Stat value={sparks.length} label="sparks" />
                                <Stat value={resonance} label="resonance" />
                                <Stat value={authors} label="voices" />
                            </div>
                        </section>

                        <section id="wall" className="mt-16 scroll-mt-8">
                            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                                <div className="relative w-full sm:max-w-sm">
                                    <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                                    <Input
                                        value={query}
                                        onChange={(event) => setQuery(event.target.value)}
                                        placeholder="Search sparks, people, ideas..."
                                        aria-label="Search sparks"
                                        className="pl-9"
                                    />
                                </div>

                                <div className="flex flex-wrap gap-1.5">
                                    {filters.map(({ value, label }) => (
                                        <Button
                                            key={value}
                                            type="button"
                                            size="sm"
                                            variant={filter === value ? 'secondary' : 'ghost'}
                                            onClick={() => setFilter(value)}
                                            className={cn(
                                                'rounded-full text-xs',
                                                filter === value && 'ring-1 ring-white/10',
                                            )}
                                        >
                                            {label}
                                        </Button>
                                    ))}
                                </div>
                            </div>

                            {spotlight && (
                                <Spotlight
                                    spark={spotlight}
                                    liked={isLiked(spotlight)}
                                    onResonate={() => resonate(spotlight)}
                                />
                            )}

                            {wall.length > 0 ? (
                                <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                                    {wall.map((spark) => (
                                        <SparkCard
                                            key={spark.id}
                                            spark={spark}
                                            liked={isLiked(spark)}
                                            onResonate={() => resonate(spark)}
                                        />
                                    ))}
                                </div>
                            ) : (
                                <EmptyState
                                    hasQuery={search.length > 0 || filter !== 'all'}
                                    onClear={() => {
                                        setQuery('');
                                        setFilter('all');
                                    }}
                                    onShare={() => setComposerOpen(true)}
                                />
                            )}
                        </section>
                    </main>

                    <footer className="border-t border-white/5 py-6 text-xs text-muted-foreground">
                        Built with <span className="text-zinc-300">Laravel for Rust</span>, Inertia, React, Tailwind,
                        and shadcn/ui.
                    </footer>
                </div>
            </div>

            <Composer open={composerOpen} onOpenChange={setComposerOpen} />

            <Toaster position="bottom-right" />
        </>
    );
}

function Aurora() {
    return (
        <div aria-hidden className="pointer-events-none fixed inset-0 overflow-hidden">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_-20%,rgba(16,185,129,0.25),transparent_55%)]" />
            <div className="absolute -left-40 top-0 size-[38rem] animate-aurora rounded-full bg-emerald-600/20 blur-[120px]" />
            <div className="absolute -right-32 top-52 size-[32rem] animate-aurora rounded-full bg-cyan-500/15 blur-[120px] [animation-delay:-6s]" />
            <div className="absolute -bottom-40 left-1/3 size-[30rem] animate-aurora rounded-full bg-teal-500/10 blur-[120px] [animation-delay:-12s]" />
            <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.035)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.035)_1px,transparent_1px)] [background-size:64px_64px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" />
        </div>
    );
}

function Header({ sparks, resonance, onShare }: { sparks: number; resonance: number; onShare: () => void }) {
    return (
        <header className="flex items-center justify-between gap-4 py-6">
            <div className="flex items-center gap-3">
                <div className="grid size-10 place-items-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500">
                    <Sparkles className="size-5 text-white" />
                </div>
                <div>
                    <p className="font-serif text-xl leading-none tracking-tight text-white">Sparks</p>
                    <p className="text-[11px] uppercase tracking-[0.22em] text-muted-foreground">idea wall</p>
                </div>
            </div>

            <div className="flex items-center gap-3">
                <div className="hidden items-center gap-6 pr-3 sm:flex">
                    <HeaderStat value={sparks} label="sparks" />
                    <HeaderStat value={resonance} label="resonance" />
                </div>
                <Button size="sm" onClick={onShare}>
                    <Plus />
                    <span className="hidden sm:inline">Share a spark</span>
                    <span className="sm:hidden">Share</span>
                </Button>
            </div>
        </header>
    );
}

function HeaderStat({ value, label }: { value: number; label: string }) {
    return (
        <div className="text-right">
            <p className="text-sm font-semibold tabular-nums text-white">{value}</p>
            <p className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground">{label}</p>
        </div>
    );
}

function Stat({ value, label }: { value: number; label: string }) {
    return (
        <div className="rounded-xl border border-white/8 bg-white/[0.03] px-4 py-3 backdrop-blur">
            <p className="text-2xl font-semibold tabular-nums text-white">{value}</p>
            <p className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">{label}</p>
        </div>
    );
}

function SparkCard({ spark, liked, onResonate }: { spark: Spark; liked: boolean; onResonate: () => void }) {
    const meta = kinds.find((kind) => kind.value === spark.kind) ?? kinds[0];
    const Icon = meta.icon;

    return (
        <Card className="group relative gap-4 overflow-hidden border-white/8 bg-white/[0.03] pb-5 pt-5 backdrop-blur-xl transition duration-300 hover:-translate-y-1 hover:border-white/15 hover:shadow-2xl hover:shadow-emerald-500/10">
            <div
                className={cn(
                    'pointer-events-none absolute -right-16 -top-20 size-44 rounded-full bg-gradient-to-br to-transparent opacity-50 blur-3xl transition-opacity duration-300 group-hover:opacity-90',
                    meta.glow,
                )}
            />

            <CardHeader className="relative gap-3 px-5">
                <div className="flex items-center justify-between gap-3">
                    <Badge variant="outline" className={cn('gap-1.5', meta.badge)}>
                        <Icon />
                        {meta.label}
                    </Badge>
                    <span className="text-[11px] text-muted-foreground">{timeAgo(spark.created_at)}</span>
                </div>

                <CardTitle className="pt-1 text-lg leading-snug tracking-tight text-white">{spark.title}</CardTitle>

                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span className="grid size-6 place-items-center rounded-full bg-white/8 text-[10px] font-semibold text-white">
                        {initials(spark.author)}
                    </span>
                    {spark.author}
                </div>
            </CardHeader>

            <CardContent className="relative px-5">
                <p className="text-sm leading-relaxed text-zinc-300/90">{spark.body}</p>
            </CardContent>

            <CardFooter className="relative mt-auto border-t border-white/5 px-5 pt-4">
                <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={onResonate}
                    aria-pressed={liked}
                    className={cn(
                        '-ml-2 gap-2 text-muted-foreground hover:text-white',
                        liked && 'text-rose-300 hover:text-rose-200',
                    )}
                >
                    <Heart
                        className={cn('size-4 transition-transform group-hover:scale-110', liked && 'fill-current')}
                    />
                    <span className="tabular-nums">{spark.likes}</span>
                    <span className="hidden text-xs sm:inline">{liked ? 'Resonated' : 'Resonate'}</span>
                </Button>
            </CardFooter>
        </Card>
    );
}

function Spotlight({ spark, liked, onResonate }: { spark: Spark; liked: boolean; onResonate: () => void }) {
    const meta = kinds.find((kind) => kind.value === spark.kind) ?? kinds[0];
    const Icon = meta.icon;

    return (
        <Card className="relative mt-6 overflow-hidden border-white/10 bg-white/[0.04] p-0 backdrop-blur-xl">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_0%,rgba(16,185,129,0.22),transparent_45%),radial-gradient(circle_at_85%_10%,rgba(34,211,238,0.14),transparent_40%)]" />
            <div className="relative grid gap-6 p-6 sm:grid-cols-[1fr_auto] sm:items-end sm:p-8">
                <div>
                    <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="outline" className="gap-1.5 border-white/10 bg-white/5 text-white">
                            <Sparkles />
                            Most resonated
                        </Badge>
                        <Badge variant="outline" className={cn('gap-1.5', meta.badge)}>
                            <Icon />
                            {meta.label}
                        </Badge>
                    </div>

                    <Quote className="mt-6 size-7 text-emerald-300/40" />

                    <h2 className="mt-2 max-w-2xl text-balance font-serif text-3xl leading-tight tracking-tight text-white sm:text-4xl">
                        {spark.title}
                    </h2>

                    <p className="mt-3 max-w-2xl text-pretty leading-relaxed text-zinc-300/90">{spark.body}</p>

                    <div className="mt-5 flex items-center gap-3 text-sm text-muted-foreground">
                        <span className="grid size-8 place-items-center rounded-full bg-white/8 font-semibold text-white">
                            {initials(spark.author)}
                        </span>
                        <span>
                            <span className="text-zinc-200">{spark.author}</span>
                            <span className="mx-2 text-zinc-600">/</span>
                            {timeAgo(spark.created_at)}
                        </span>
                    </div>
                </div>

                <Button
                    type="button"
                    onClick={onResonate}
                    aria-pressed={liked}
                    variant={liked ? 'secondary' : 'default'}
                    className={cn('justify-self-start gap-2 sm:justify-self-end', liked && 'text-rose-200')}
                >
                    <Heart className={cn(liked && 'fill-current')} />
                    <span className="tabular-nums">{spark.likes}</span>
                    {liked ? 'Resonated' : 'Resonate'}
                </Button>
            </div>
        </Card>
    );
}

function EmptyState({ hasQuery, onClear, onShare }: { hasQuery: boolean; onClear: () => void; onShare: () => void }) {
    return (
        <div className="mt-10 flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 bg-white/[0.02] px-6 py-16 text-center">
            <div className="grid size-12 place-items-center rounded-full bg-white/5 text-emerald-300">
                <Sparkles className="size-5" />
            </div>
            <h3 className="mt-4 font-serif text-2xl text-white">
                {hasQuery ? 'No sparks match that yet' : 'The wall is waiting'}
            </h3>
            <p className="mt-2 max-w-sm text-sm text-muted-foreground">
                {hasQuery
                    ? 'Try a different word or clear the filters to see everything.'
                    : 'Be the first to leave a bright idea, an honest question, or a small win.'}
            </p>
            <div className="mt-6 flex gap-2">
                {hasQuery && (
                    <Button variant="outline" onClick={onClear}>
                        Clear filters
                    </Button>
                )}
                <Button onClick={onShare}>
                    <Plus />
                    Share a spark
                </Button>
            </div>
        </div>
    );
}

function Composer({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
    const { data, setData, post, processing, errors, reset } = useForm<{
        author: string;
        title: string;
        body: string;
        kind: SparkKind;
    }>({
        author: '',
        title: '',
        body: '',
        kind: 'idea',
    });

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        post('/sparks', {
            preserveScroll: true,
            onSuccess: () => {
                reset();
                onOpenChange(false);
            },
        });
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle className="font-serif text-2xl tracking-tight">Share a spark</DialogTitle>
                    <DialogDescription>
                        A thought, a question, or a win. Keep it short enough to carry.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={submit} className="space-y-5">
                    <div>
                        <Label htmlFor="kind">Kind of spark</Label>
                        <div className="mt-2 grid grid-cols-3 gap-2">
                            {kinds.map(({ value, label, icon: Icon }) => {
                                const active = data.kind === value;

                                return (
                                    <button
                                        key={value}
                                        type="button"
                                        onClick={() => setData('kind', value)}
                                        aria-pressed={active}
                                        className={cn(
                                            'flex items-center justify-center gap-2 rounded-md border px-2 py-2.5 text-xs font-medium transition',
                                            active
                                                ? 'border-primary/50 bg-primary/15 text-white shadow-[0_0_0_1px_rgba(16,185,129,0.25)]'
                                                : 'border-white/10 bg-black/20 text-muted-foreground hover:border-white/20 hover:text-white',
                                        )}
                                    >
                                        <Icon className="size-4" />
                                        {label}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <div className="space-y-2">
                            <Label htmlFor="author">Your name</Label>
                            <Input
                                id="author"
                                value={data.author}
                                onChange={(event) => setData('author', event.target.value)}
                                placeholder="Ada Lovelace"
                                autoComplete="name"
                                maxLength={80}
                                aria-invalid={Boolean(errors.author)}
                            />
                            <FieldError message={errors.author} />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="title">Title</Label>
                            <Input
                                id="title"
                                value={data.title}
                                onChange={(event) => setData('title', event.target.value)}
                                placeholder="Ship the smallest version"
                                maxLength={140}
                                aria-invalid={Boolean(errors.title)}
                            />
                            <FieldError message={errors.title} />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <div className="flex items-center justify-between">
                            <Label htmlFor="body">The spark</Label>
                            <span className="text-[11px] tabular-nums text-muted-foreground">
                                {data.body.length}/2000
                            </span>
                        </div>
                        <Textarea
                            id="body"
                            value={data.body}
                            onChange={(event) => setData('body', event.target.value)}
                            placeholder="What is the idea, question, or win worth sharing?"
                            rows={5}
                            maxLength={2000}
                            aria-invalid={Boolean(errors.body)}
                        />
                        <FieldError message={errors.body} />
                    </div>

                    <DialogFooter>
                        <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
                            Cancel
                        </Button>
                        <Button type="submit" disabled={processing}>
                            {processing ? <Loader2 className="animate-spin" /> : <Sparkles />}
                            {processing ? 'Sharing...' : 'Share spark'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

function FieldError({ message }: { message?: string }) {
    if (!message) {
        return null;
    }

    return <p className="text-xs text-rose-400">{message}</p>;
}

function initials(name: string) {
    return name
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase())
        .join('');
}

function timeAgo(iso: string) {
    const seconds = Math.max(1, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
    const units: Array<[number, string]> = [
        [31_536_000, 'y'],
        [2_592_000, 'mo'],
        [86_400, 'd'],
        [3_600, 'h'],
        [60, 'm'],
    ];

    for (const [size, label] of units) {
        if (seconds >= size) {
            return `${Math.floor(seconds / size)}${label} ago`;
        }
    }

    return `${seconds}s ago`;
}
