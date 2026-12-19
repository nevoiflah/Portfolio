import { useState, useEffect, useCallback } from 'react';
import {
    motion, AnimatePresence,
    useReducedMotion, useMotionValue, useMotionTemplate,
} from 'framer-motion';
import { Github, Globe, ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react';
import { SiAppstore, SiGoogleplay } from 'react-icons/si';
import useIsMobile from '../hooks/useIsMobile';
import { projects, FOCUS_PROJECT_EVENT } from '../data/projects';

/* -- Store registry -- key = project field holding the store URL -------- */
const STORES = {
    appStore:   { label: 'App Store',   Icon: SiAppstore,   qrField: 'qr' },
    googlePlay: { label: 'Google Play', Icon: SiGoogleplay, qrField: 'qrPlay' },
};
const getStores = (project) => Object.keys(STORES).filter((key) => project[key]);

/* -- IconAction -- round icon button with accent hover + label tooltip --
   Renders a link when given href, a button when given onClick.
   Hover colour comes from the card's own accent via --action-accent. */
const IconAction = ({ icon, label, ariaLabel, accent, href, onClick }) => {
    const Icon = icon;
    const className = "group/action relative flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/5 text-text/80 cursor-pointer outline-none transition-all duration-300 ease-out hover:text-[var(--action-accent)] hover:border-[var(--action-accent)] hover:bg-white/[0.08] hover:shadow-[0_0_20px_-4px_var(--action-accent)] focus-visible:text-[var(--action-accent)] focus-visible:border-[var(--action-accent)] focus-visible:shadow-[0_0_20px_-4px_var(--action-accent)] motion-safe:hover:-translate-y-0.5 motion-safe:active:scale-90 active:opacity-80";
    const content = (
        <>
            <Icon size={17} aria-hidden="true" className="transition-transform duration-300 motion-safe:group-hover/action:scale-110" />
            {/* Label tooltip - hover / keyboard focus */}
            <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-full left-1/2 mb-2 -translate-x-1/2 translate-y-1 whitespace-nowrap rounded-md border border-white/10 bg-background/95 px-2 py-1 text-[11px] font-medium text-text opacity-0 shadow-lg transition-all duration-200 group-hover/action:translate-y-0 group-hover/action:opacity-100 group-focus-visible/action:translate-y-0 group-focus-visible/action:opacity-100"
            >
                {label}
            </span>
        </>
    );
    const style = { '--action-accent': accent };

    return href ? (
        <a href={href} target="_blank" rel="noopener noreferrer" aria-label={ariaLabel} className={className} style={style}>
            {content}
        </a>
    ) : (
        <button type="button" onClick={onClick} aria-label={ariaLabel} className={className} style={style}>
            {content}
        </button>
    );
};

/* -- Store action -- mobile: direct link · desktop: flip to QR ---------- */
const StoreAction = ({ project, storeKey, onFlip }) => {
    const isMobile = useIsMobile();
    const { label, Icon } = STORES[storeKey];
    const shared = { icon: Icon, label, accent: project.accent };

    /* Mobile - already on the device, deep-link straight to the store */
    if (isMobile) {
        return <IconAction {...shared} href={project[storeKey]} ariaLabel={`Download ${project.title} on ${label} (opens in new tab)`} />;
    }

    /* Desktop - flip the card to reveal a scannable QR */
    return <IconAction {...shared} onClick={() => onFlip(storeKey)} ariaLabel={`Show ${label} download options for ${project.title}`} />;
};


/* Honeycomb for the HIVE card: one centre cell ringed by six */
const HEX_RADIUS = 15;
const honeycomb = [[0, 0], ...Array.from({ length: 6 }, (_, i) => {
    const angle = (Math.PI / 3) * i;
    const spacing = HEX_RADIUS * Math.sqrt(3);
    return [spacing * Math.cos(angle), spacing * Math.sin(angle)];
})].map(([cx, cy]) => Array.from({ length: 6 }, (_, i) => {
    const angle = (Math.PI / 3) * i - Math.PI / 2;
    const r = HEX_RADIUS - 1.5;
    return `${(58 + cx + r * Math.cos(angle)).toFixed(1)},${(69 + cy + r * Math.sin(angle)).toFixed(1)}`;
}).join(' '));

/* -- Browser mockup ---------------------------------------------------- */
const ProjectVisual = ({ project }) => {
    const line = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round', strokeLinejoin: 'round' };
    const artwork = {
        hive: <>{honeycomb.map((points, i) => <polygon key={points} points={points} {...line} stroke={i === 0 ? project.accent : 'currentColor'} fill={i === 0 ? project.accent : 'none'} fillOpacity=".18" />)}<path d="M114 28h44v82l-7-5-7 5-8-5-8 5-7-5-7 5z" {...line} /><path d="M123 43h16M123 56h26M123 66h26M123 76h18" {...line} opacity=".55" /><path d="M123 90h26" {...line} stroke={project.accent} strokeWidth="2.5" /></>,
        wellness: <><g transform="rotate(-18 54 69)"><ellipse cx="54" cy="69" rx="27" ry="18" {...line} strokeWidth="7" /><ellipse cx="54" cy="69" rx="18" ry="10" {...line} opacity=".55" /><path d="M31 60c5-9 14-14 25-14 10 0 18 3 23 9" {...line} stroke={project.accent} strokeWidth="2.5" /><circle cx="43" cy="76" r="2" fill={project.accent} /><circle cx="54" cy="79" r="2" fill={project.accent} /><circle cx="65" cy="76" r="2" fill={project.accent} /></g><rect x="112" y="22" width="48" height="94" rx="10" {...line} /><circle cx="136" cy="53" r="13" {...line} /><path d="M123 53a13 13 0 0 1 20-11" {...line} stroke={project.accent} strokeWidth="3" /><path d="M121 78h30M121 87l7-4 7 3 8-8 8 3M121 99h18" {...line} /></>,
        commerce: <><path d="M54 40h74l-7 54H61zM70 40c0-15 9-23 21-23s21 8 21 23" {...line} /><path d="M72 61h43M68 75h20M96 75h19" {...line} opacity=".55" /><circle cx="69" cy="106" r="5" fill={project.accent} /><circle cx="116" cy="106" r="5" fill={project.accent} /><path d="M143 47v43M135 56l8-9 8 9M135 81l8 9 8-9" {...line} opacity=".65" /></>,
        radar: <><circle cx="90" cy="69" r="47" {...line} opacity=".3" /><circle cx="90" cy="69" r="31" {...line} opacity=".55" /><circle cx="90" cy="69" r="15" {...line} /><path d="M90 69l33-31" {...line} stroke={project.accent} strokeWidth="2" /><circle cx="90" cy="69" r="4" fill={project.accent} /><circle cx="114" cy="54" r="3" fill="currentColor" /><circle cx="66" cy="87" r="3" fill="currentColor" /><circle cx="124" cy="91" r="3" fill="currentColor" /></>,
        journal: <><rect x="51" y="20" width="78" height="98" rx="8" {...line} /><path d="M68 20v98M80 46h32M80 58h25M80 88c8-14 15 10 24-5 5-9 9-8 13-4" {...line} /><rect x="99" y="94" width="29" height="23" rx="6" fill="#101216" stroke="currentColor" strokeWidth="1.5" /><path d="M106 94v-5a7.5 7.5 0 0 1 15 0v5" {...line} stroke={project.accent} /></>,
        advisor: <><rect x="31" y="29" width="118" height="76" rx="6" {...line} /><path d="M20 113h140M48 48h33M48 58h46M48 68h27" {...line} opacity=".55" /><circle cx="119" cy="63" r="4" fill={project.accent} /><circle cx="104" cy="82" r="3" fill="currentColor" /><circle cx="133" cy="87" r="3" fill="currentColor" /><path d="M81 92l23-10 15-19 14 24M42 87v-5m7 10V77m7 12V72m7 14V78m7 7v-3" {...line} /></>,
    };

    return (
        <div className="project-visual relative h-44 overflow-hidden">
            <div className="project-visual-grid absolute inset-0" aria-hidden="true" />
            <div className="absolute left-5 top-4 text-[10px] font-semibold tracking-[0.2em] text-white/45">{project.category}</div>
            <div className="absolute right-5 top-4 flex items-center gap-2 text-[9px] tracking-[0.16em] text-white/30" aria-hidden="true"><span className="h-px w-7 bg-white/20" />0{projects.indexOf(project) + 1}</div>
            <svg viewBox="0 0 180 138" className="absolute inset-x-0 bottom-0 mx-auto h-[138px] w-[180px] text-white/75 transition-all duration-500 group-hover:text-white" role="img" aria-label={`${project.title} product silhouette`}>
                {artwork[project.visual]}
            </svg>
        </div>
    );
};

/* -- ProjectCard -- glow + optional 3D flip to an App Store QR --------- */
const ProjectCard = ({ project, variants, shouldReduceMotion }) => {
    const mouseX = useMotionValue(0);
    const mouseY = useMotionValue(0);
    const background = useMotionTemplate`radial-gradient(500px circle at ${mouseX}px ${mouseY}px, color-mix(in srgb, ${project.accent} 12%, transparent), transparent 40%)`;
    const [flipped, setFlipped] = useState(false);
    const stores = getStores(project);
    const [activeStore, setActiveStore] = useState(stores[0]);
    const active = activeStore && STORES[activeStore];
    const openStore = (storeKey) => { setActiveStore(storeKey); setFlipped(true); };

    const handleMouseMove = (e) => {
        const { left, top } = e.currentTarget.getBoundingClientRect();
        mouseX.set(e.clientX - left);
        mouseY.set(e.clientY - top);
    };

    return (
        <motion.div
            variants={variants}
            whileHover={shouldReduceMotion ? {} : { y: -6 }}
            onMouseMove={handleMouseMove}
            className="group relative h-full flip-3d"
            style={{ '--project-accent': project.accent }}
        >
            <motion.div
                className="flip-inner h-full"
                style={{ transformStyle: 'preserve-3d' }}
                animate={{ rotateY: flipped ? 180 : 0 }}
                transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            >
                {/* -- FRONT -- */}
                <div
                    inert={flipped}
                    className="flip-face project-card relative flex flex-col h-full rounded-2xl overflow-hidden bg-surface/50 backdrop-blur-sm border border-white/5 transition-[border-color,box-shadow] duration-300"
                >
                    {/* Motion-value glow - pointer-events-none so links beneath are always clickable */}
                    <motion.div
                        className="pointer-events-none absolute inset-0 z-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                        style={{ background }}
                    />

                    {/* Per-project color identity - thin gradient accent at the top edge */}
                    <div className={`relative z-10 h-1 w-full shrink-0 bg-gradient-to-r ${project.color}`} aria-hidden="true" />

                    {/* Screenshot preview */}
                    <div className="relative z-10 shrink-0">
                        <ProjectVisual project={project} />
                    </div>

                    {/* Content */}
                    <div className="relative z-10 p-6 flex flex-col flex-grow">
                        <h3 className="text-xl font-bold mb-2 text-text group-hover:text-[var(--project-accent)] transition-colors duration-300">
                            {project.title}
                        </h3>
                        {project.metric && (
                            <p className="flex items-center gap-2 mb-3 text-xs font-medium text-muted">
                                <span className={`w-1.5 h-1.5 rounded-full bg-gradient-to-r ${project.color}`} aria-hidden="true" />
                                {project.metric}
                            </p>
                        )}
                        <p className="text-muted mb-5 leading-relaxed text-sm">{project.description}</p>
                        <div className="flex flex-wrap gap-2 mb-6">
                            {project.tags.map((tag, i) => (
                                <span key={i} className="px-3 py-1 text-xs font-medium bg-white/5 text-muted rounded-full border border-white/5">
                                    {tag}
                                </span>
                            ))}
                        </div>
                        <div className="flex items-center justify-center gap-3 mt-auto pt-2">
                            {project.github && (
                                <IconAction
                                    icon={Github}
                                    label="View Code"
                                    ariaLabel={`View ${project.title} source code on GitHub (opens in new tab)`}
                                    accent={project.accent}
                                    href={project.github}
                                />
                            )}
                            {project.live && (
                                <IconAction
                                    icon={Globe}
                                    label="Website"
                                    ariaLabel={`Visit ${project.title} live website (opens in new tab)`}
                                    accent={project.accent}
                                    href={project.live}
                                />
                            )}
                            {stores.map((storeKey) => (
                                <StoreAction key={storeKey} project={project} storeKey={storeKey} onFlip={openStore} />
                            ))}
                        </div>
                    </div>
                </div>

                {/* -- BACK -- store QR (desktop flip target) -- */}
                {active && (
                    <div
                        inert={!flipped}
                        className="flip-face flip-rear flex flex-col items-center justify-center gap-3 h-full rounded-2xl overflow-hidden bg-surface border border-[var(--project-accent)] p-6 text-center"
                    >
                        {stores.length > 1 && (
                            <div role="group" aria-label="Choose app store" className="flex p-1 rounded-full bg-white/5 border border-white/10">
                                {stores.map((storeKey) => {
                                    const { label, Icon } = STORES[storeKey];
                                    const selected = storeKey === activeStore;
                                    return (
                                        <button
                                            key={storeKey}
                                            type="button"
                                            onClick={() => setActiveStore(storeKey)}
                                            aria-pressed={selected}
                                            className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer ${selected ? 'bg-primary text-white' : 'text-muted hover:text-text'}`}
                                        >
                                            <Icon size={12} aria-hidden="true" />
                                            {label}
                                        </button>
                                    );
                                })}
                            </div>
                        )}
                        <div className="rounded-xl bg-white p-3 shadow-lg">
                            <img
                                key={activeStore}
                                src={project[active.qrField]}
                                alt={`QR code to download ${project.title} on ${active.label}`}
                                width={150}
                                height={150}
                                className="w-[150px] h-[150px]"
                                loading="lazy"
                            />
                        </div>
                        <div>
                            <p className="text-sm font-semibold text-text">Scan to download</p>
                            <p className="text-xs text-muted mt-0.5">Point your phone camera at the code</p>
                        </div>
                        <a
                            href={project[activeStore]}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Open ${project.title} on ${active.label} (opens in new tab)`}
                            className="flex items-center justify-center gap-2 w-full max-w-[210px] px-4 py-2 rounded-full bg-primary text-white text-sm font-medium hover:bg-primary/90 active:scale-95 transition-all"
                        >
                            <active.Icon size={16} aria-hidden="true" />
                            Open {active.label}
                        </a>
                        <button
                            type="button"
                            onClick={() => setFlipped(false)}
                            className="flex items-center gap-1.5 text-xs font-medium text-muted hover:text-text transition-colors cursor-pointer"
                        >
                            <ArrowLeft size={14} aria-hidden="true" />
                            Back
                        </button>
                    </div>
                )}
            </motion.div>
        </motion.div>
    );
};

/* -- Mobile carousel - AnimatePresence single-card with swipe -------- */
const slideVariants = {
    enter: (dir) => ({ x: dir > 0 ? '70%' : '-70%', opacity: 0 }),
    center: {
        x: 0,
        opacity: 1,
        transition: { type: 'spring', stiffness: 280, damping: 28 },
    },
    exit: (dir) => ({
        x: dir < 0 ? '70%' : '-70%',
        opacity: 0,
        transition: { duration: 0.18 },
    }),
};

/* Skills chips ask the carousel to surface a given project - see Skills.jsx */
const useFocusProject = (onFocus) => {
    useEffect(() => {
        const handler = (e) => {
            const index = e.detail?.index;
            if (Number.isInteger(index)) onFocus(index);
        };
        window.addEventListener(FOCUS_PROJECT_EVENT, handler);
        return () => window.removeEventListener(FOCUS_PROJECT_EVENT, handler);
    }, [onFocus]);
};

const MobileCarousel = ({ projects, shouldReduceMotion }) => {
    const [[page, dir], setPage] = useState([0, 0]);

    useFocusProject(useCallback((index) => {
        setPage(([p]) => [index, index > p ? 1 : -1]);
    }, []));

    const paginate = (newDir) => {
        setPage(([p]) => {
            const next = p + newDir;
            if (next < 0 || next >= projects.length) return [p, 0];
            return [next, newDir];
        });
    };

    return (
        <div>
            <div className="relative overflow-hidden">
                <AnimatePresence initial={false} custom={dir} mode="wait">
                    <motion.div
                        key={page}
                        custom={dir}
                        variants={shouldReduceMotion ? {} : slideVariants}
                        initial="enter"
                        animate="center"
                        exit="exit"
                        drag="x"
                        dragConstraints={{ left: 0, right: 0 }}
                        dragElastic={0.08}
                        onDragEnd={(_, { offset, velocity }) => {
                            if (offset.x < -40 || velocity.x < -400) paginate(1);
                            else if (offset.x > 40 || velocity.x > 400) paginate(-1);
                        }}
                        className="cursor-grab active:cursor-grabbing"
                    >
                        <ProjectCard
                            project={projects[page]}
                            variants={{}}
                            shouldReduceMotion={shouldReduceMotion}
                        />
                    </motion.div>
                </AnimatePresence>
            </div>

            {/* Pagination dots */}
            <div className="flex justify-center items-center gap-2 mt-6" role="tablist" aria-label="Project navigation">
                {projects.map((_, i) => (
                    <button
                        key={i}
                        role="tab"
                        aria-selected={i === page}
                        aria-label={`View project ${i + 1}`}
                        onClick={() => setPage([i, i > page ? 1 : -1])}
                        className={`h-1.5 rounded-full transition-all duration-300 ${
                            i === page ? 'w-6 bg-primary' : 'w-1.5 bg-white/30 hover:bg-white/60'
                        }`}
                    />
                ))}
            </div>
        </div>
    );
};

/* -- Desktop carousel - sliding track, 3-up on lg / 2-up on md --------- */
const usePerView = () => {
    const [perView, setPerView] = useState(3);

    useEffect(() => {
        const measure = () => setPerView(window.innerWidth >= 1024 ? 3 : 2);
        measure();
        window.addEventListener('resize', measure);
        return () => window.removeEventListener('resize', measure);
    }, []);

    return perView;
};

const DesktopCarousel = ({ projects, shouldReduceMotion }) => {
    const perView = usePerView();
    const [page, setPage] = useState(0);

    /* Slides advance one card at a time, so the last page is the last full window */
    const maxPage = Math.max(0, projects.length - perView);
    const clamped = Math.min(page, maxPage);
    const goTo = (p) => setPage(Math.min(Math.max(p, 0), maxPage));

    /* Scroll the requested card into the visible window without moving it further than needed */
    useFocusProject(useCallback((index) => {
        setPage((p) => {
            const limit = Math.max(0, projects.length - perView);
            const current = Math.min(p, limit);
            if (index < current) return index;
            if (index >= current + perView) return Math.min(index - perView + 1, limit);
            return current;
        });
    }, [perView, projects.length]));

    return (
        <div
            role="region"
            aria-roledescription="carousel"
            aria-label="Featured projects"
            onKeyDown={(e) => {
                if (e.key === 'ArrowRight') { e.preventDefault(); goTo(clamped + 1); }
                if (e.key === 'ArrowLeft')  { e.preventDefault(); goTo(clamped - 1); }
            }}
        >
            {/* py-4 keeps the card's hover lift + glow from being clipped by overflow-hidden */}
            <div className="overflow-hidden py-4">
                <motion.div
                    className="flex -mx-4"
                    animate={{ x: `-${clamped * (100 / perView)}%` }}
                    transition={shouldReduceMotion
                        ? { duration: 0 }
                        : { type: 'spring', stiffness: 260, damping: 32 }}
                >
                    {projects.map((project, index) => {
                        const visible = index >= clamped && index < clamped + perView;
                        return (
                            <div
                                key={index}
                                className="shrink-0 px-4"
                                style={{ flexBasis: `${100 / perView}%` }}
                                inert={!visible}
                                aria-hidden={!visible}
                            >
                                <ProjectCard
                                    project={project}
                                    variants={{}}
                                    shouldReduceMotion={shouldReduceMotion}
                                />
                            </div>
                        );
                    })}
                </motion.div>
            </div>

            {/* Arrows + pagination dots */}
            <div className="flex justify-center items-center gap-6 mt-5">
                <button
                    type="button"
                    onClick={() => goTo(clamped - 1)}
                    disabled={clamped === 0}
                    aria-label="Previous projects"
                    className="flex items-center justify-center w-10 h-10 rounded-full border border-white/10 text-muted hover:text-text hover:border-primary/40 active:scale-95 disabled:opacity-30 disabled:pointer-events-none transition-all cursor-pointer"
                >
                    <ChevronLeft size={18} aria-hidden="true" />
                </button>

                <div className="flex items-center gap-2" role="tablist" aria-label="Project pages">
                    {Array.from({ length: maxPage + 1 }, (_, i) => (
                        <button
                            key={i}
                            role="tab"
                            aria-selected={i === clamped}
                            aria-label={`Show projects starting at ${projects[i].title}`}
                            onClick={() => goTo(i)}
                            className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                                i === clamped ? 'w-6 bg-primary' : 'w-1.5 bg-white/30 hover:bg-white/60'
                            }`}
                        />
                    ))}
                </div>

                <button
                    type="button"
                    onClick={() => goTo(clamped + 1)}
                    disabled={clamped === maxPage}
                    aria-label="Next projects"
                    className="flex items-center justify-center w-10 h-10 rounded-full border border-white/10 text-muted hover:text-text hover:border-primary/40 active:scale-95 disabled:opacity-30 disabled:pointer-events-none transition-all cursor-pointer"
                >
                    <ChevronRight size={18} aria-hidden="true" />
                </button>
            </div>
        </div>
    );
};

/* -- Projects section -------------------------------------------------- */
const Projects = () => {
    const shouldReduceMotion = useReducedMotion();
    const isMobile = useIsMobile();

    const containerVariants = {
        hidden:  { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: shouldReduceMotion ? 0 : 0.08,
                delayChildren:   shouldReduceMotion ? 0 : 0.05,
            },
        },
    };

    const itemVariants = {
        hidden:   { opacity: shouldReduceMotion ? 1 : 0, y: shouldReduceMotion ? 0 : 30 },
        visible:  { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 100 } },
    };

    /* Desktop sections are vertically centred in a fixed 100vh ZSection, so the
       outer padding only needs to earn its keep on the mobile stack */
    return (
        <section id="projects" className="py-20 md:py-8">
            <div className="container mx-auto px-6">
                <motion.div
                    variants={containerVariants}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, amount: 0.1 }}
                >
                    <motion.div variants={itemVariants} className="text-center mb-16 md:mb-8">
                        <h2 className="text-3xl md:text-4xl font-bold mb-4">Featured Projects</h2>
                        <p className="text-muted max-w-2xl mx-auto">
                            A selection of my recent work in full-stack development and cloud solutions.
                        </p>
                    </motion.div>

                    <motion.div variants={itemVariants}>
                        {isMobile ? (
                            /* Mobile: swipeable single-card carousel */
                            <MobileCarousel projects={projects} shouldReduceMotion={shouldReduceMotion} />
                        ) : (
                            /* Desktop: sliding multi-card carousel */
                            <DesktopCarousel projects={projects} shouldReduceMotion={shouldReduceMotion} />
                        )}
                    </motion.div>
                </motion.div>
            </div>
        </section>
    );
};

export default Projects;
