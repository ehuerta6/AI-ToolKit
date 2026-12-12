import {
  Children,
  isValidElement,
  lazy,
  Suspense,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import remarkGfm from "remark-gfm";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Boxes,
  Check,
  ChevronRight,
  CircleHelp,
  Command,
  Compass,
  Copy,
  FileCode2,
  FileText,
  Github,
  Layers3,
  Menu,
  PackagePlus,
  Route,
  Search,
  Sparkles,
  Terminal,
  Workflow,
  X,
} from "lucide-react";
import {
  catalog,
  categoryCounts,
  categoryTitles,
  describeMarkdown,
  loadGuide,
  loadMarkdown,
  skillProfiles,
  toolkitRepoSlug,
  type CatalogItem,
  type CategoryId,
  type GuidePath,
} from "./content";
import {
  playbookCategoryLabels,
  playbooks,
  type PlaybookCategory,
} from "./playbooks";
import RunbookFlowDiagram from "./RunbookFlowDiagram";

type View =
  | "overview"
  | "search"
  | "playbooks"
  | "bundle"
  | "readme"
  | "workflows"
  | "agents-guide"
  | CategoryId;

const repository = "https://github.com/ehuerta6/AI-ToolKit";
const ReactMarkdown = lazy(() => import("react-markdown"));
const categoryIcons = {
  skills: Sparkles,
  agents: Boxes,
  rules: Layers3,
  templates: FileText,
  "project-instructions": BookOpen,
};
const categories = Object.keys(categoryTitles) as CategoryId[];

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-");
}

function headingText(value: string) {
  return value
    .replace(/`([^`]*)`/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/<[^>]+>/g, "")
    .replace(/\\(.)/g, "$1");
}

function nodeText(node: React.ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(nodeText).join("");
  if (isValidElement<{ children?: React.ReactNode }>(node))
    return nodeText(node.props.children);
  return "";
}

function extractHeadings(content: string) {
  const markdown = content.replace(/```[\s\S]*?```/g, "");
  return [...markdown.matchAll(/^##\s+(.+)$/gm)].map((match) => {
    const title = match[1].trim();
    return { title, id: slugify(headingText(title)) };
  });
}

function githubUrl(path: string) {
  return `${repository}/blob/main/${path}`;
}

function Markdown({
  content,
  path,
  onOpen,
  onOpenGuide,
  onJumpCategory,
  onOpenPlaybooks,
}: {
  content: string;
  path: string;
  onOpen: (item: CatalogItem) => void;
  onOpenGuide: (path: GuidePath, hash: string) => void;
  onJumpCategory?: (category: CategoryId) => void;
  onOpenPlaybooks?: () => void;
}) {
  const linkBase = githubUrl(path);
  const preview = content
    .replace(/^---\s*\r?\n[\s\S]*?\r?\n---\s*(?:\r?\n|$)/, "")
    .replace(/^\s*# [^\r\n]+\r?\n+/, "");
  return (
    <div className="markdown-body">
      <Suspense fallback={<p role="status">Rendering Markdown…</p>}>
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          components={{
            h1: ({ children, ...props }) => (
              <h1 id={slugify(nodeText(children))} {...props}>
                {children}
              </h1>
            ),
            h2: ({ children, ...props }) => (
              <h2 id={slugify(nodeText(children))} {...props}>
                {children}
              </h2>
            ),
            h3: ({ children, ...props }) => (
              <h3 id={slugify(nodeText(children))} {...props}>
                {children}
              </h3>
            ),
            a: ({ href = "", children, ...props }) => {
              if (href.startsWith("#"))
                return (
                  <a href={href} {...props}>
                    {children}
                  </a>
                );
              let destination = href;
              try {
                destination = new URL(href, linkBase).href;
              } catch {
                /* keep the original href */
              }
              const linkedPath = destination.match(
                /github\.com\/ehuerta6\/AI-ToolKit\/blob\/main\/(.+?)(?:#.*)?$/i,
              )?.[1];
              const linkedItem =
                linkedPath &&
                catalog.find(
                  (item) => item.path === decodeURIComponent(linkedPath),
                );
              const guidePath: GuidePath | null =
                linkedPath === "README.md" ||
                linkedPath === "WORKFLOWS.md" ||
                linkedPath === "AGENTS.md"
                  ? linkedPath
                  : null;
              if (guidePath && guidePath !== path)
                return (
                  <a
                    href={`#${new URL(destination).hash.slice(1)}`}
                    {...props}
                    onClick={(event) => {
                      event.preventDefault();
                      onOpenGuide(guidePath, new URL(destination).hash.slice(1));
                    }}
                  >
                    {children}
                  </a>
                );
              if (linkedPath === path && new URL(destination).hash) {
                return (
                  <a href={new URL(destination).hash} {...props}>
                    {children}
                  </a>
                );
              }
              if (linkedItem)
                return (
                  <a
                    href="#"
                    {...props}
                    onClick={(event) => {
                      event.preventDefault();
                      onOpen(linkedItem);
                    }}
                  >
                    {children}
                  </a>
                );
              const external = /^https?:/.test(destination);
              return (
                <a
                  href={destination}
                  {...props}
                  {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
                >
                  {children}
                </a>
              );
            },
            table: ({ children }) => (
              <div className="table-scroll">
                <table>{children}</table>
              </div>
            ),
            pre: ({ children }) => {
              const child = Children.only(children);
              if (
                isValidElement<{
                  className?: string;
                  children?: React.ReactNode;
                }>(child) &&
                child.props.className?.split(" ").includes("language-mermaid")
              ) {
                return (
                  <RunbookFlowDiagram
                    kind={path === "README.md" ? "readme" : "workflows"}
                    onJumpCategory={onJumpCategory}
                    onJumpAnchor={(anchor) => {
                      document.getElementById(anchor)?.scrollIntoView({
                        behavior: "smooth",
                        block: "start",
                      });
                    }}
                    onOpenPlaybooks={onOpenPlaybooks}
                  />
                );
              }
              return <pre className="code-block">{children}</pre>;
            },
          }}
        >
          {preview}
        </ReactMarkdown>
      </Suspense>
    </div>
  );
}

function MarkdownDocument({
  content,
  path,
  onOpen,
  onOpenGuide,
  onJumpCategory,
  onOpenPlaybooks,
}: {
  content: string;
  path: string;
  onOpen: (item: CatalogItem) => void;
  onOpenGuide: (path: GuidePath, hash: string) => void;
  onJumpCategory?: (category: CategoryId) => void;
  onOpenPlaybooks?: () => void;
}) {
  const headings = useMemo(() => extractHeadings(content), [content]);
  const articleRef = useRef<HTMLElement>(null);
  const [activeHeading, setActiveHeading] = useState(headings[0]?.id ?? "");

  useEffect(() => {
    const article = articleRef.current;
    if (!article || !headings.length) return;
    let observer: IntersectionObserver | undefined;
    const observeHeadings = () => {
      observer?.disconnect();
      observer = new IntersectionObserver(
        (entries) => {
          const visible = entries
            .filter((entry) => entry.isIntersecting)
            .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
          if (visible[0]) setActiveHeading(visible[0].target.id);
        },
        { rootMargin: "0px 0px -78% 0px", threshold: 0 },
      );
      article
        .querySelectorAll("h2[id]")
        .forEach((heading) => observer?.observe(heading));
    };
    observeHeadings();
    const mutations = new MutationObserver(observeHeadings);
    mutations.observe(article, { childList: true, subtree: true });
    return () => {
      mutations.disconnect();
      observer?.disconnect();
    };
  }, [content, headings]);

  useEffect(() => {
    function restoreAnchor() {
      const id = decodeURIComponent(window.location.hash.slice(1));
      if (!id) return;
      setActiveHeading(id);
      document.getElementById(id)?.scrollIntoView({
        behavior: "instant",
        block: "start",
      });
    }
    window.addEventListener("popstate", restoreAnchor);
    return () => window.removeEventListener("popstate", restoreAnchor);
  }, []);

  const links = (
    <nav aria-label="Document sections">
      {headings.map((heading) => (
        <a
          key={heading.id}
          href={`#${heading.id}`}
          aria-current={activeHeading === heading.id ? "location" : undefined}
          onClick={(event) => {
            event.preventDefault();
            setActiveHeading(heading.id);
            if (window.location.hash !== `#${heading.id}`)
              window.history.pushState(null, "", `#${heading.id}`);
            document.getElementById(heading.id)?.scrollIntoView({
              behavior: "instant",
              block: "start",
            });
          }}
        >
          {heading.title}
        </a>
      ))}
    </nav>
  );

  return (
    <div className="document-layout">
      <article className="document-article" ref={articleRef}>
        <Markdown
          content={content}
          path={path}
          onOpen={onOpen}
          onOpenGuide={onOpenGuide}
          onJumpCategory={onJumpCategory}
          onOpenPlaybooks={onOpenPlaybooks}
        />
      </article>
      {headings.length > 0 && (
        <>
          <aside className="document-toc" aria-label="On this page">
            <p>On this page</p>
            {links}
          </aside>
          <details className="document-toc-mobile">
            <summary>
              On this page <span>{headings.length} sections</span>
            </summary>
            {links}
          </details>
        </>
      )}
    </div>
  );
}

function App() {
  const [view, setView] = useState<View>("overview");
  const [selected, setSelected] = useState<CatalogItem | null>(null);
  const [query, setQuery] = useState("");
  const [searchCategoryFilter, setSearchCategoryFilter] = useState<CategoryId | "all">("all");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [copyMessage, setCopyMessage] = useState("");
  const [selectedContent, setSelectedContent] = useState<string | null>(null);
  const [contentError, setContentError] = useState("");
  const [workflowsContent, setWorkflowsContent] = useState<string | null>(null);
  const [workflowsError, setWorkflowsError] = useState("");
  const [readmeContent, setReadmeContent] = useState<string | null>(null);
  const [readmeError, setReadmeError] = useState("");
  const [agentsGuideContent, setAgentsGuideContent] = useState<string | null>(null);
  const [agentsGuideError, setAgentsGuideError] = useState("");
  const selectionRequest = useRef(0);
  const mobileMenuButton = useRef<HTMLButtonElement>(null);
  const mobileSidebar = useRef<HTMLElement>(null);
  const mainContent = useRef<HTMLElement>(null);
  const pendingGuideAnchor = useRef("");

  const currentCatalogView = categories.includes(view as CategoryId);
  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return catalog.filter((item) => {
      const matchesCategory =
        view === "search"
          ? searchCategoryFilter === "all" || item.category === searchCategoryFilter
          : !currentCatalogView || item.category === view;
      const matchesQuery =
        !normalized ||
        `${item.title} ${item.description} ${item.path} ${item.category}`
          .toLowerCase()
          .includes(normalized);
      return matchesCategory && matchesQuery;
    });
  }, [query, view, currentCatalogView, searchCategoryFilter]);

  useEffect(() => {
    function handleShortcut(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      const typing =
        target?.isContentEditable ||
        ["INPUT", "TEXTAREA", "SELECT"].includes(target?.tagName ?? "");
      if (event.key === "Escape" && mobileNavOpen) {
        setMobileNavOpen(false);
        mobileMenuButton.current?.focus();
      }
      if (
        event.key === "/" &&
        !mobileNavOpen &&
        !typing &&
        !event.metaKey &&
        !event.ctrlKey &&
        !event.altKey
      ) {
        event.preventDefault();
        focusGlobalSearch();
      }
    }
    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, [mobileNavOpen]);

  useEffect(() => {
    function restoreGuide(event: PopStateEvent) {
      const previousView = (event.state as { portalView?: View } | null)
        ?.portalView;
      if (
        previousView !== "readme" &&
        previousView !== "workflows" &&
        previousView !== "agents-guide"
      )
        return;
      selectionRequest.current += 1;
      setView(previousView);
      setSelected(null);
      setSelectedContent(null);
      setContentError("");
      setQuery("");
      setMobileNavOpen(false);
    }
    window.addEventListener("popstate", restoreGuide);
    return () => window.removeEventListener("popstate", restoreGuide);
  }, []);

  useEffect(() => {
    const main = mainContent.current;
    if (main) main.inert = mobileNavOpen;
    if (!mobileNavOpen) return;

    const sidebar = mobileSidebar.current;
    if (!sidebar) return;
    const getFocusable = () =>
      Array.from(
        sidebar.querySelectorAll<HTMLElement>(
          "a[href], button:not([disabled]), input:not([disabled])",
        ),
      );
    getFocusable()[0]?.focus();

    function containFocus(event: KeyboardEvent) {
      if (event.key !== "Tab") return;
      const focusable = getFocusable();
      const first = focusable[0];
      const last = focusable.at(-1);
      if (!first || !last) {
        event.preventDefault();
        return;
      }
      const active = document.activeElement;
      if (!sidebar?.contains(active)) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      } else if (event.shiftKey && active === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    }
    document.addEventListener("keydown", containFocus);
    return () => document.removeEventListener("keydown", containFocus);
  }, [mobileNavOpen]);

  useEffect(() => {
    if (!mobileNavOpen) return;
    const desktop = window.matchMedia("(min-width: 901px)");
    function closeOnDesktop(event: MediaQueryListEvent) {
      if (!event.matches) return;
      const closeButton = mobileSidebar.current?.querySelector(
        ".mobile-drawer-close",
      );
      if (document.activeElement === closeButton) {
        mobileSidebar.current
          ?.querySelector<HTMLElement>(".sidebar-brand .brand-button")
          ?.focus();
      }
      setMobileNavOpen(false);
    }
    if (desktop.matches) {
      setMobileNavOpen(false);
      return;
    }
    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, [mobileNavOpen]);

  useEffect(() => {
    if (view !== "workflows") return;
    let active = true;
    setWorkflowsContent(null);
    setWorkflowsError("");
    loadGuide("WORKFLOWS.md")
      .then((content) => {
        if (active) setWorkflowsContent(content);
      })
      .catch(() => {
        if (active)
          setWorkflowsError(
            "The workflow guide could not be loaded. Open its canonical source on GitHub.",
          );
      });
    return () => {
      active = false;
    };
  }, [view]);

  useEffect(() => {
    if (view !== "readme") return;
    let active = true;
    setReadmeContent(null);
    setReadmeError("");
    loadGuide("README.md")
      .then((content) => {
        if (active) setReadmeContent(content);
      })
      .catch(() => {
        if (active)
          setReadmeError(
            "The repository guide could not be loaded. Open its canonical source on GitHub.",
          );
      });
    return () => {
      active = false;
    };
  }, [view]);

  useEffect(() => {
    if (view !== "agents-guide") return;
    let active = true;
    setAgentsGuideContent(null);
    setAgentsGuideError("");
    loadGuide("AGENTS.md")
      .then((content) => {
        if (active) setAgentsGuideContent(content);
      })
      .catch(() => {
        if (active)
          setAgentsGuideError(
            "AGENTS.md could not be loaded. Open its canonical source on GitHub.",
          );
      });
    return () => {
      active = false;
    };
  }, [view]);

  useEffect(() => {
    const content =
      view === "readme"
        ? readmeContent
        : view === "workflows"
          ? workflowsContent
          : view === "agents-guide"
            ? agentsGuideContent
            : null;
    if (!content || !pendingGuideAnchor.current) return;
    const anchor = pendingGuideAnchor.current;
    pendingGuideAnchor.current = "";
    requestAnimationFrame(() => {
      document.getElementById(decodeURIComponent(anchor))?.scrollIntoView({
        behavior: "instant",
        block: "start",
      });
    });
  }, [readmeContent, view, workflowsContent, agentsGuideContent]);

  function navigate(next: View) {
    if (window.location.hash)
      window.history.replaceState(
        window.history.state,
        "",
        `${window.location.pathname}${window.location.search}`,
      );
    selectionRequest.current += 1;
    setView(next);
    setSelected(null);
    setSelectedContent(null);
    setContentError("");
    if (next !== "search") setQuery("");
    setCopyMessage("");
    setMobileNavOpen(false);
    if (mobileNavOpen) mobileMenuButton.current?.focus();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function focusGlobalSearch() {
    navigate("search");
    window.setTimeout(
      () =>
        document
          .querySelector<HTMLInputElement>("#catalog-search")
          ?.focus(),
      0,
    );
  }

  function openGuide(path: GuidePath, hash: string) {
    window.history.replaceState(
      { ...(window.history.state ?? {}), portalView: view },
      "",
      `${window.location.pathname}${window.location.search}${window.location.hash}`,
    );
    pendingGuideAnchor.current = hash;
    const nextView: View =
      path === "README.md"
        ? "readme"
        : path === "AGENTS.md"
          ? "agents-guide"
          : "workflows";
    navigate(nextView);
    window.history.pushState(
      { portalView: nextView },
      "",
      hash ? `#${hash}` : window.location.pathname + window.location.search,
    );
  }

  async function openItem(item: CatalogItem) {
    const requestId = ++selectionRequest.current;
    setView(item.category);
    setSelected(item);
    setSelectedContent(null);
    setContentError("");
    setCopyMessage("");
    setMobileNavOpen(false);
    if (mobileNavOpen) mobileMenuButton.current?.focus();
    window.scrollTo({ top: 0, behavior: "smooth" });
    try {
      const content = await loadMarkdown(item);
      if (selectionRequest.current !== requestId) return;
      setSelected({ ...item, ...describeMarkdown(content, item) });
      setSelectedContent(content);
    } catch {
      if (selectionRequest.current === requestId)
        setContentError(
          "This canonical file could not be loaded. Use the GitHub link to read its source.",
        );
    }
  }

  function openByPath(path: string) {
    const match = catalog.find((item) => item.path === path);
    if (match) void openItem(match);
  }

  async function copyMarkdown(item: CatalogItem) {
    try {
      await navigator.clipboard.writeText(await loadMarkdown(item));
      setCopyMessage("Markdown copied to clipboard.");
    } catch {
      setCopyMessage("Copy failed. Check clipboard access and try again.");
    }
  }

  async function copyInstallCommand(slug: string) {
    const command = `npx skills add ${toolkitRepoSlug} -g -s ${slug}`;
    try {
      await navigator.clipboard.writeText(command);
      setCopyMessage(`Copied: ${command}`);
    } catch {
      setCopyMessage("Copy failed. Check clipboard access and try again.");
    }
  }

  const pageTitle =
    selected?.title ??
    (view === "overview"
      ? "Overview"
      : view === "search"
        ? "Global search"
        : view === "playbooks"
          ? "Workflow Playbooks"
          : view === "bundle"
            ? "Bundle Builder"
            : view === "readme"
              ? "Repository guide"
              : view === "workflows"
                ? "Workflows"
                : view === "agents-guide"
                  ? "AGENTS.md"
                  : categoryTitles[view as CategoryId]);

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <header className="mobile-header">
        <button
          ref={mobileMenuButton}
          className="icon-button"
          aria-label={mobileNavOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={mobileNavOpen}
          aria-controls="main-navigation"
          onClick={() => setMobileNavOpen(!mobileNavOpen)}
        >
          {mobileNavOpen ? <X size={19} /> : <Menu size={19} />}
        </button>
        <Brand onClick={() => navigate("overview")} />
        <a
          className="icon-button"
          aria-label="View repository on GitHub"
          href={repository}
          target="_blank"
          rel="noreferrer"
        >
          <Github size={18} />
        </a>
      </header>

      <aside
        ref={mobileSidebar}
        id="main-navigation"
        className={`sidebar ${mobileNavOpen ? "sidebar-open" : ""}`}
        aria-label="Main navigation"
        role={mobileNavOpen ? "dialog" : undefined}
        aria-modal={mobileNavOpen ? true : undefined}
      >
        <div className="sidebar-brand">
          <Brand onClick={() => navigate("overview")} />
          <button
            className="mobile-drawer-close icon-button"
            aria-label="Close navigation"
            onClick={() => {
              setMobileNavOpen(false);
              mobileMenuButton.current?.focus();
            }}
          >
            <X size={19} />
          </button>
        </div>
        <button className="search-trigger" onClick={focusGlobalSearch}>
          <Search size={15} />
          <span>Search all ({catalog.length})</span>
          <kbd>/</kbd>
        </button>
        <nav className="nav-groups">
          <div className="nav-group-label">EXPLORE</div>
          <NavButton
            active={view === "overview" && !selected}
            icon={<Compass size={17} />}
            label="Overview"
            onClick={() => navigate("overview")}
          />
          <NavButton
            active={view === "playbooks"}
            icon={<Route size={17} />}
            label="Playbooks"
            count={playbooks.length}
            onClick={() => navigate("playbooks")}
          />
          <NavButton
            active={view === "bundle"}
            icon={<PackagePlus size={17} />}
            label="Bundle builder"
            onClick={() => navigate("bundle")}
          />
          <NavButton
            active={view === "workflows"}
            icon={<Workflow size={17} />}
            label="Workflows guide"
            onClick={() => navigate("workflows")}
          />
          <NavButton
            active={view === "readme"}
            icon={<FileText size={17} />}
            label="Repository guide"
            onClick={() => navigate("readme")}
          />
          <NavButton
            active={view === "agents-guide"}
            icon={<Terminal size={17} />}
            label="AGENTS.md"
            onClick={() => navigate("agents-guide")}
          />
          <div className="nav-group-label catalog-label">
            THE CATALOG <span>·</span>
          </div>
          {categories.map((id) => {
            const Icon = categoryIcons[id];
            return (
              <NavButton
                key={id}
                active={view === id}
                icon={<Icon size={17} />}
                label={categoryTitles[id]}
                count={categoryCounts[id]}
                onClick={() => navigate(id)}
              />
            );
          })}
        </nav>
        <div className="sidebar-bottom">
          <a
            className="github-link"
            href={repository}
            target="_blank"
            rel="noreferrer"
          >
            <Github size={16} /> <span>Source on GitHub</span>
            <ArrowRight size={14} />
          </a>
        </div>
      </aside>
      {mobileNavOpen && (
        <button
          className="nav-backdrop"
          aria-label="Close navigation"
          onClick={() => {
            setMobileNavOpen(false);
            mobileMenuButton.current?.focus();
          }}
        />
      )}

      <main ref={mainContent} id="main-content" className="main-content">
        <div className="topbar">
          <div className="breadcrumbs">
            <span>AI Toolkit</span>
            <ChevronRight size={13} />
            <span>
              {selected ? categoryTitles[selected.category] : pageTitle}
            </span>
          </div>
          <a
            className="topbar-github"
            href={repository}
            target="_blank"
            rel="noreferrer"
          >
            <Github size={15} /> <span>GitHub</span>
          </a>
        </div>
        {view === "overview" && !selected && <Overview onNavigate={navigate} />}
        {view === "search" && !selected && (
          <GlobalSearchPage
            items={filtered}
            query={query}
            onQuery={setQuery}
            categoryFilter={searchCategoryFilter}
            onCategoryFilter={setSearchCategoryFilter}
            onOpen={openItem}
          />
        )}
        {view === "playbooks" && !selected && (
          <PlaybooksPage onOpenPath={openByPath} onOpenWorkflows={() => navigate("workflows")} />
        )}
        {view === "bundle" && !selected && <BundleBuilderPage />}
        {view === "workflows" && !selected && (
          <WorkflowPage
            content={workflowsContent}
            error={workflowsError}
            onOpen={openItem}
            onOpenGuide={openGuide}
            onJumpCategory={(cat) => navigate(cat)}
            onOpenPlaybooks={() => navigate("playbooks")}
          />
        )}
        {view === "readme" && !selected && (
          <GuideDocumentPage
            eyebrow="REPOSITORY GUIDE"
            title="How this repository fits together."
            subtitle="Read the canonical README as it is maintained in the repository."
            path="README.md"
            content={readmeContent}
            error={readmeError}
            onOpen={openItem}
            onOpenGuide={openGuide}
            onJumpCategory={(cat) => navigate(cat)}
            onOpenPlaybooks={() => navigate("playbooks")}
          />
        )}
        {view === "agents-guide" && !selected && (
          <GuideDocumentPage
            eyebrow="REPOSITORY INSTRUCTIONS"
            title="AGENTS.md"
            subtitle="Canonical operating rules for agents working inside AI Toolkit."
            path="AGENTS.md"
            content={agentsGuideContent}
            error={agentsGuideError}
            onOpen={openItem}
            onOpenGuide={openGuide}
            onJumpCategory={(cat) => navigate(cat)}
            onOpenPlaybooks={() => navigate("playbooks")}
          />
        )}
        {currentCatalogView && (
          <CatalogPage
            category={view as CategoryId}
            items={filtered}
            query={query}
            onQuery={setQuery}
            selected={selected}
            selectedContent={selectedContent}
            contentError={contentError}
            onOpen={openItem}
            onOpenGuide={openGuide}
            onBack={() => setSelected(null)}
            onCopy={copyMarkdown}
            onCopyCli={copyInstallCommand}
            copyMessage={copyMessage}
          />
        )}
        <footer className="page-footer">
          <span>Canonical content lives in the repository.</span>
          <a href={`${repository}/tree/main`} target="_blank" rel="noreferrer">
            Browse source <ArrowRight size={13} />
          </a>
        </footer>
      </main>
    </div>
  );
}

function Brand({ onClick }: { onClick: () => void }) {
  return (
    <button className="brand-button" onClick={onClick}>
      <span className="brand-mark">
        <Command size={17} strokeWidth={2.5} />
      </span>
      <span className="brand-name">AI Toolkit</span>
    </button>
  );
}

function NavButton({
  active,
  icon,
  label,
  count,
  onClick,
}: {
  active: boolean;
  icon: React.ReactNode;
  label: string;
  count?: number;
  onClick: () => void;
}) {
  return (
    <button
      className={`nav-item ${active ? "nav-active" : ""}`}
      aria-current={active ? "page" : undefined}
      onClick={onClick}
    >
      {icon}
      <span>{label}</span>
      {count !== undefined && <span className="nav-count">{count}</span>}
    </button>
  );
}

function Overview({ onNavigate }: { onNavigate: (view: View) => void }) {
  const types = [
    {
      id: "skills" as const,
      label: "Skills",
      icon: Sparkles,
      note: "Repeatable workflows for focused tasks",
    },
    {
      id: "agents" as const,
      label: "Agents",
      icon: Boxes,
      note: "Focused roles for specialized work",
    },
    {
      id: "rules" as const,
      label: "Rules",
      icon: Layers3,
      note: "Stable constraints across tasks",
    },
    {
      id: "templates" as const,
      label: "Templates",
      icon: FileText,
      note: "Starting points for recurring artifacts",
    },
    {
      id: "project-instructions" as const,
      label: "Project instructions",
      icon: BookOpen,
      note: "Context for long-running workspaces",
    },
  ];
  return (
    <div className="page-wrap overview-page">
      <section className="overview-intro">
        <p className="eyebrow">AI TOOLKIT / CANONICAL CONFIGURATION</p>
        <h1>A field guide to reusable engineering.</h1>
        <p className="intro-description">
          Browse focused workflows, interactive playbooks, and reusable
          artifacts. Each project adopts only what fits its needs.
        </p>
        <div className="hero-actions">
          <button
            className="primary-button"
            onClick={() => onNavigate("playbooks")}
          >
            Explore Playbooks <Route size={16} />
          </button>
          <button
            className="text-button"
            onClick={() => onNavigate("bundle")}
          >
            Build CLI bundle <PackagePlus size={15} />
          </button>
          <button
            className="text-button"
            onClick={() => onNavigate("skills")}
          >
            Browse catalog <ArrowRight size={15} />
          </button>
        </div>
      </section>

      <section className="overview-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">THE CATALOG</p>
            <h2>Find the right kind of guidance.</h2>
          </div>
        </div>
        <div className="category-list">
          {types.map(({ id, label, icon: Icon, note }) => (
            <button
              className="category-row"
              key={id}
              onClick={() => onNavigate(id)}
            >
              <Icon size={18} aria-hidden="true" />
              <span className="category-copy">
                <strong>{label}</strong>
                <span>{note}</span>
              </span>
              <span className="category-count">{categoryCounts[id]}</span>
              <ChevronRight size={16} aria-hidden="true" />
            </button>
          ))}
        </div>
      </section>

      <section className="guide-links" aria-label="Repository guides">
        <button className="guide-link" onClick={() => onNavigate("playbooks")}>
          <Route size={18} aria-hidden="true" />
          <span>
            <strong>Workflow Playbooks</strong>
            <small>Interactive end-to-end recipes combining skills, agents, and rules</small>
          </span>
          <ArrowRight size={16} aria-hidden="true" />
        </button>
        <button className="guide-link" onClick={() => onNavigate("bundle")}>
          <PackagePlus size={18} aria-hidden="true" />
          <span>
            <strong>CLI Bundle Builder</strong>
            <small>Pick a profile or skills and copy the npx skills install command</small>
          </span>
          <ArrowRight size={16} aria-hidden="true" />
        </button>
      </section>
    </div>
  );
}

function GlobalSearchPage({
  items,
  query,
  onQuery,
  categoryFilter,
  onCategoryFilter,
  onOpen,
}: {
  items: CatalogItem[];
  query: string;
  onQuery: (value: string) => void;
  categoryFilter: CategoryId | "all";
  onCategoryFilter: (cat: CategoryId | "all") => void;
  onOpen: (item: CatalogItem) => void;
}) {
  return (
    <div className="page-wrap catalog-page">
      <div className="catalog-header">
        <div className="eyebrow">GLOBAL SEARCH</div>
        <div className="catalog-title-row">
          <div>
            <h1>Search the entire catalog.</h1>
            <p>Filter across skills, agents, rules, templates, and project instructions.</p>
          </div>
          <span className="catalog-total">
            {String(items.length).padStart(2, "0")} <small>matches</small>
          </span>
        </div>
        <div className="search-field" role="search">
          <Search size={17} aria-hidden="true" />
          <input
            id="catalog-search"
            value={query}
            onChange={(event) => onQuery(event.target.value)}
            placeholder="Search by name, topic, path, or workflow..."
            aria-label="Search entire catalog"
          />
          {query && (
            <button aria-label="Clear search" onClick={() => onQuery("")}>
              <X size={15} />
            </button>
          )}
        </div>
        <div className="filter-pills" role="group" aria-label="Filter by category">
          <button
            className={`filter-pill ${categoryFilter === "all" ? "filter-pill-active" : ""}`}
            onClick={() => onCategoryFilter("all")}
          >
            All ({catalog.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              className={`filter-pill ${categoryFilter === cat ? "filter-pill-active" : ""}`}
              onClick={() => onCategoryFilter(cat)}
            >
              {categoryTitles[cat]} ({categoryCounts[cat]})
            </button>
          ))}
        </div>
      </div>
      {items.length ? (
        <div className="catalog-grid">
          {items.map((item) => {
            const Icon = categoryIcons[item.category];
            return (
              <button
                className="catalog-card"
                key={item.id}
                onClick={() => onOpen(item)}
              >
                <span className="catalog-card-top">
                  <span className="type-icon">
                    <Icon size={17} />
                  </span>
                  <span className="card-path">{item.path}</span>
                </span>
                <strong>{item.title}</strong>
                <span className="card-description">{item.description}</span>
                <span className="card-open">
                  {categoryTitles[item.category]} <ArrowRight size={14} />
                </span>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="empty-state">
          <Search size={22} />
          <h2>No matches found</h2>
          <p>Try a different keyword or reset the category filter.</p>
          <button
            className="text-button"
            onClick={() => {
              onQuery("");
              onCategoryFilter("all");
            }}
          >
            Reset search
          </button>
        </div>
      )}
    </div>
  );
}

function PlaybooksPage({
  onOpenPath,
  onOpenWorkflows,
}: {
  onOpenPath: (path: string) => void;
  onOpenWorkflows: () => void;
}) {
  const [filter, setFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<PlaybookCategory | "all">("all");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const categoryList = Object.keys(playbookCategoryLabels) as PlaybookCategory[];
  const countsByCategory = useMemo(() => {
    const counts: Record<PlaybookCategory, number> = {
      adversarial: 0,
      research: 0,
      engineering: 0,
      "audit-ops": 0,
      "learning-career": 0,
    };
    for (const pb of playbooks) counts[pb.category] += 1;
    return counts;
  }, []);

  const visible = useMemo(() => {
    const q = filter.trim().toLowerCase();
    return playbooks.filter((pb) => {
      const matchesCategory =
        categoryFilter === "all" || pb.category === categoryFilter;
      const matchesQuery =
        !q ||
        `${pb.title} ${pb.signal} ${pb.summary} ${pb.decisionGate} ${playbookCategoryLabels[pb.category]} ${pb.steps.map((s) => s.label).join(" ")}`
          .toLowerCase()
          .includes(q);
      return matchesCategory && matchesQuery;
    });
  }, [filter, categoryFilter]);

  async function copyKickoff(id: string, prompt: string) {
    try {
      await navigator.clipboard.writeText(prompt);
      setCopiedId(id);
      window.setTimeout(() => {
        setCopiedId((current) => (current === id ? null : current));
      }, 2200);
    } catch {
      setCopiedId(null);
    }
  }

  return (
    <div className="page-wrap catalog-page">
      <div className="catalog-header">
        <div className="eyebrow">WORKFLOW PLAYBOOKS & RUNBOOKS / ISSUE #115</div>
        <div className="catalog-title-row">
          <div>
            <h1>End-to-end recipes.</h1>
            <p>
              Click any step or rule to inspect its canonical file, or copy a
              kickoff prompt to run the full loop.
            </p>
          </div>
          <button className="source-button" onClick={onOpenWorkflows}>
            <Workflow size={15} /> Full WORKFLOWS.md
          </button>
        </div>
        <div className="search-field" role="search">
          <Search size={17} aria-hidden="true" />
          <input
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            placeholder="Filter runbooks (e.g., debate, roast, research, security, bug, resume)..."
            aria-label="Filter playbooks"
          />
          {filter && (
            <button aria-label="Clear filter" onClick={() => setFilter("")}>
              <X size={15} />
            </button>
          )}
        </div>
        <div className="filter-pills" role="group" aria-label="Filter runbooks by category">
          <button
            className={`filter-pill ${categoryFilter === "all" ? "filter-pill-active" : ""}`}
            onClick={() => setCategoryFilter("all")}
          >
            All ({playbooks.length})
          </button>
          {categoryList.map((cat) => (
            <button
              key={cat}
              className={`filter-pill ${categoryFilter === cat ? "filter-pill-active" : ""}`}
              onClick={() => setCategoryFilter(cat)}
            >
              {playbookCategoryLabels[cat]} ({countsByCategory[cat]})
            </button>
          ))}
        </div>
      </div>

      {visible.length ? (
        <div className="playbook-list">
          {visible.map((pb) => (
            <section className="playbook-card" key={pb.id}>
              <div className="playbook-header">
                <div className="playbook-header-top">
                  <span className="playbook-signal">
                    {playbookCategoryLabels[pb.category]} · {pb.signal}
                  </span>
                  <button
                    className="copy-button"
                    onClick={() => copyKickoff(pb.id, pb.kickoffPrompt)}
                    title="Copy ready-to-paste kickoff prompt for this runbook"
                  >
                    {copiedId === pb.id ? <Check size={14} /> : <Copy size={14} />}
                    {copiedId === pb.id ? "Kickoff copied" : "Copy kickoff prompt"}
                  </button>
                </div>
                <h2>{pb.title}</h2>
                <p>{pb.summary}</p>
              </div>
              <div className="playbook-steps" aria-label={`${pb.title} steps`}>
                {pb.steps.map((step, index) => (
                  <span className="playbook-step-wrap" key={`${pb.id}-${step.label}-${index}`}>
                    <button
                      className={`step-chip step-${step.kind} ${step.optional ? "step-optional" : ""}`}
                      onClick={() => step.path && onOpenPath(step.path)}
                      disabled={!step.path}
                      title={step.optional ? "Optional step — click to open" : "Click to open"}
                    >
                      <span className="step-kind">{step.kind}</span>
                      <span>{step.label}</span>
                      {step.optional && <span className="step-opt-tag">opt</span>}
                    </button>
                    {index < pb.steps.length - 1 && (
                      <ArrowRight size={13} className="step-arrow" aria-hidden="true" />
                    )}
                  </span>
                ))}
              </div>
              <div className="playbook-gate">
                <strong>Decision gate:</strong> {pb.decisionGate}
              </div>
              <div className="playbook-meta">
                <div className="playbook-rules">
                  <span>Rules:</span>
                  {pb.rules.map((rulePath) => (
                    <button
                      key={rulePath}
                      className="rule-link-chip"
                      onClick={() => onOpenPath(rulePath)}
                    >
                      {rulePath.replace("rules/", "").replace(".md", "")}
                    </button>
                  ))}
                </div>
                <p className="playbook-budget">
                  <strong>Model budget:</strong> {pb.modelBudget}
                </p>
              </div>
            </section>
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <Search size={22} />
          <h2>No runbooks match</h2>
          <p>Try a different keyword or reset the category filter.</p>
          <button
            className="text-button"
            onClick={() => {
              setFilter("");
              setCategoryFilter("all");
            }}
          >
            Reset filters
          </button>
        </div>
      )}
    </div>
  );
}

function BundleBuilderPage() {
  const allSkills = useMemo(
    () => catalog.filter((item) => item.category === "skills" && item.skillSlug),
    [],
  );
  const [selectedSkills, setSelectedSkills] = useState<string[]>(
    skillProfiles.core?.skills ?? [],
  );
  const [agent, setAgent] = useState<"codex" | "claude-code" | "cursor" | "gemini">("codex");
  const [scope, setScope] = useState<"global" | "project">("global");
  const [copied, setCopied] = useState(false);

  function toggleSkill(slug: string) {
    setCopied(false);
    setSelectedSkills((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug],
    );
  }

  function applyProfile(name: string) {
    setCopied(false);
    setSelectedSkills([...(skillProfiles[name]?.skills ?? [])]);
  }

  const command = useMemo(() => {
    if (!selectedSkills.length) return "# Select at least one skill below";
    const flags = selectedSkills.map((s) => `-s ${s}`).join(" ");
    const scopeFlag = scope === "global" ? " -g" : "";
    return `npx skills add ${toolkitRepoSlug}${scopeFlag} -a ${agent} ${flags} -y`;
  }, [selectedSkills, agent, scope]);

  async function copyCommand() {
    if (!selectedSkills.length) return;
    try {
      await navigator.clipboard.writeText(command);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="page-wrap catalog-page">
      <div className="catalog-header">
        <div className="eyebrow">SETUP & DISTRIBUTION CLI</div>
        <div className="catalog-title-row">
          <div>
            <h1>CLI Bundle Builder.</h1>
            <p>
              Start from a curated profile or pick individual skills, then copy
              the exact <code>npx skills add</code> command.
            </p>
          </div>
          <span className="catalog-total">
            {String(selectedSkills.length).padStart(2, "0")} <small>selected</small>
          </span>
        </div>
      </div>

      <div className="bundle-controls">
        <div className="bundle-row">
          <span className="bundle-label">Profiles</span>
          <div className="filter-pills">
            {Object.entries(skillProfiles).map(([name, info]) => (
              <button
                key={name}
                className="filter-pill"
                title={info.description}
                onClick={() => applyProfile(name)}
              >
                {name} ({info.skills.length})
              </button>
            ))}
            <button
              className="filter-pill"
              onClick={() => {
                setCopied(false);
                setSelectedSkills([]);
              }}
            >
              Clear
            </button>
          </div>
        </div>

        <div className="bundle-row">
          <span className="bundle-label">Target agent</span>
          <div className="filter-pills">
            {(["codex", "claude-code", "cursor", "gemini"] as const).map((a) => (
              <button
                key={a}
                className={`filter-pill ${agent === a ? "filter-pill-active" : ""}`}
                onClick={() => {
                  setCopied(false);
                  setAgent(a);
                }}
              >
                {a}
              </button>
            ))}
          </div>
          <span className="bundle-label">Scope</span>
          <div className="filter-pills">
            {(["global", "project"] as const).map((sc) => (
              <button
                key={sc}
                className={`filter-pill ${scope === sc ? "filter-pill-active" : ""}`}
                onClick={() => {
                  setCopied(false);
                  setScope(sc);
                }}
              >
                {sc}
              </button>
            ))}
          </div>
        </div>

        <div className="bundle-command-box">
          <pre className="code-block bundle-code">{command}</pre>
          <button
            className="primary-button"
            onClick={copyCommand}
            disabled={!selectedSkills.length}
          >
            {copied ? <Check size={15} /> : <Copy size={15} />}
            {copied ? "Copied!" : "Copy command"}
          </button>
        </div>
      </div>

      <div className="bundle-grid">
        {allSkills.map((item) => {
          const slug = item.skillSlug!;
          const checked = selectedSkills.includes(slug);
          return (
            <button
              key={slug}
              className={`bundle-skill-card ${checked ? "bundle-skill-selected" : ""}`}
              onClick={() => toggleSkill(slug)}
              aria-pressed={checked}
            >
              <span className="bundle-skill-top">
                <strong>{slug}</strong>
                {checked && <Check size={15} />}
              </span>
              <span className="card-description">{item.description}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function CatalogPage({
  category,
  items,
  query,
  onQuery,
  selected,
  selectedContent,
  contentError,
  onOpen,
  onOpenGuide,
  onBack,
  onCopy,
  onCopyCli,
  copyMessage,
}: {
  category: CategoryId;
  items: CatalogItem[];
  query: string;
  onQuery: (value: string) => void;
  selected: CatalogItem | null;
  selectedContent: string | null;
  contentError: string;
  onOpen: (item: CatalogItem) => void;
  onOpenGuide: (path: GuidePath, hash: string) => void;
  onBack: () => void;
  onCopy: (item: CatalogItem) => void;
  onCopyCli: (slug: string) => void;
  copyMessage: string;
}) {
  const Icon = categoryIcons[category];
  if (selected)
    return (
      <div className="page-wrap reading-page">
        <button className="back-link" onClick={onBack}>
          <ArrowLeft size={15} /> Back to {categoryTitles[category]}
        </button>
        <div className="reading-heading">
          <div className="reading-title-line">
            <span className="type-icon reading-icon">
              <Icon size={18} />
            </span>
            <span className="eyebrow">
              {categoryTitles[category].toUpperCase()}
            </span>
          </div>
          <h1>{selected.title}</h1>
          <p>{selected.description}</p>
          <div className="reading-actions">
            <button className="copy-button" onClick={() => onCopy(selected)}>
              <Copy size={15} /> Copy Markdown
            </button>
            {selected.skillSlug && (
              <button
                className="copy-button"
                onClick={() => onCopyCli(selected.skillSlug!)}
              >
                <Terminal size={15} /> Copy npx skills add
              </button>
            )}
            <a
              className="source-button"
              href={githubUrl(selected.path)}
              target="_blank"
              rel="noreferrer"
            >
              <Github size={15} /> View on GitHub <ArrowRight size={13} />
            </a>
          </div>
          {copyMessage && (
            <div
              className={`copy-feedback ${copyMessage.startsWith("Copy failed") ? "feedback-error" : "feedback-success"}`}
              role={copyMessage.startsWith("Copy failed") ? "alert" : "status"}
              aria-live={copyMessage.startsWith("Copy failed") ? "assertive" : "polite"}
            >
              {copyMessage.startsWith("Copy failed") ? (
                <CircleHelp size={15} />
              ) : (
                <Check size={15} />
              )}
              <span>{copyMessage}</span>
            </div>
          )}
        </div>
        <div className="reading-content">
          {selectedContent ? (
            <MarkdownDocument
              content={selectedContent}
              path={selected.path}
              onOpen={onOpen}
              onOpenGuide={onOpenGuide}
            />
          ) : contentError ? (
            <div className="content-state" role="alert">
              <CircleHelp size={18} />
              <p>{contentError}</p>
            </div>
          ) : (
            <div className="content-state" role="status">
              <span className="loading-indicator" />
              <p>Loading canonical Markdown…</p>
            </div>
          )}
        </div>
      </div>
    );
  return (
    <div className="page-wrap catalog-page">
      <div className="catalog-header">
        <div className="eyebrow">
          <span className="eyebrow-line" /> BROWSE BY TYPE
        </div>
        <div className="catalog-title-row">
          <div>
            <h1>{categoryTitles[category]}</h1>
            <p>
              {category === "skills"
                ? "Repeatable workflows for focused, high quality work."
                : category === "agents"
                  ? "Specialized roles for work that benefits from isolation."
                  : category === "rules"
                    ? "Stable guidance for how work gets done."
                    : category === "templates"
                      ? "Reusable starting points for recurring artifacts."
                      : "Long-running context for focused project workspaces."}
            </p>
          </div>
          <span className="catalog-total">
            {String(items.length).padStart(2, "0")} <small>items</small>
          </span>
        </div>
        <div className="search-field" role="search">
          <Search size={17} aria-hidden="true" />
          <input
            id="catalog-search"
            value={query}
            onChange={(event) => onQuery(event.target.value)}
            placeholder={`Search ${categoryTitles[category].toLowerCase()}...`}
            aria-label={`Search ${categoryTitles[category]}`}
          />
          {query && (
            <button aria-label="Clear search" onClick={() => onQuery("")}>
              <X size={15} />
            </button>
          )}
          <kbd>/</kbd>
        </div>
      </div>
      {items.length ? (
        <div className="catalog-grid">
          {items.map((item) => (
            <button
              className="catalog-card"
              key={item.id}
              onClick={() => onOpen(item)}
            >
              <span className="catalog-card-top">
                <span className="type-icon">
                  <Icon size={17} />
                </span>
                <span className="card-path">{item.path}</span>
              </span>
              <strong>{item.title}</strong>
              <span className="card-description">{item.description}</span>
              <span className="card-open">
                Read item <ArrowRight size={14} />
              </span>
            </button>
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <Search size={22} />
          <h2>No matches found</h2>
          <p>Try a different search term or clear the filter.</p>
          <button className="text-button" onClick={() => onQuery("")}>
            Clear search
          </button>
        </div>
      )}
      <div className="catalog-footnote">
        <FileCode2 size={15} />
        <span>
          Entries are read directly from canonical repository files at build
          time.
        </span>
      </div>
    </div>
  );
}

function WorkflowPage({
  content,
  error,
  onOpen,
  onOpenGuide,
  onJumpCategory,
  onOpenPlaybooks,
}: {
  content: string | null;
  error: string;
  onOpen: (item: CatalogItem) => void;
  onOpenGuide: (path: GuidePath, hash: string) => void;
  onJumpCategory?: (category: CategoryId) => void;
  onOpenPlaybooks?: () => void;
}) {
  return (
    <div className="page-wrap workflow-page">
      <div className="eyebrow">
        <span className="eyebrow-line" /> SCENARIO-BASED GUIDE
      </div>
      <div className="workflow-heading">
        <div>
          <h1>Find your route.</h1>
          <p>
            Start with the task in front of you. The workflows are suggestions,
            not required stages.
          </p>
        </div>
        <a
          className="source-button"
          href={githubUrl("WORKFLOWS.md")}
          target="_blank"
          rel="noreferrer"
        >
          <Github size={15} /> View source <ArrowRight size={13} />
        </a>
      </div>
      <div className="workflow-content">
        {content ? (
          <MarkdownDocument
            content={content}
            path="WORKFLOWS.md"
            onOpen={onOpen}
            onOpenGuide={onOpenGuide}
            onJumpCategory={onJumpCategory}
            onOpenPlaybooks={onOpenPlaybooks}
          />
        ) : error ? (
          <div className="content-state" role="alert">
            <CircleHelp size={18} />
            <p>{error}</p>
            <a
              href={githubUrl("WORKFLOWS.md")}
              target="_blank"
              rel="noreferrer"
            >
              View on GitHub
            </a>
          </div>
        ) : (
          <div className="content-state" role="status">
            <span className="loading-indicator" />
            <p>Loading workflow guide…</p>
          </div>
        )}
      </div>
    </div>
  );
}

function GuideDocumentPage({
  eyebrow,
  title,
  subtitle,
  path,
  content,
  error,
  onOpen,
  onOpenGuide,
  onJumpCategory,
  onOpenPlaybooks,
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
  path: GuidePath;
  content: string | null;
  error: string;
  onOpen: (item: CatalogItem) => void;
  onOpenGuide: (path: GuidePath, hash: string) => void;
  onJumpCategory?: (category: CategoryId) => void;
  onOpenPlaybooks?: () => void;
}) {
  return (
    <div className="page-wrap reading-page guide-page">
      <div className="reading-heading">
        <p className="eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        <p>{subtitle}</p>
        <div className="reading-actions">
          <a
            className="source-button"
            href={githubUrl(path)}
            target="_blank"
            rel="noreferrer"
          >
            <Github size={15} /> View source <ArrowRight size={13} />
          </a>
        </div>
      </div>
      <div className="reading-content">
        {content ? (
          <MarkdownDocument
            content={content}
            path={path}
            onOpen={onOpen}
            onOpenGuide={onOpenGuide}
            onJumpCategory={onJumpCategory}
            onOpenPlaybooks={onOpenPlaybooks}
          />
        ) : error ? (
          <div className="content-state" role="alert">
            <CircleHelp size={18} />
            <p>{error}</p>
            <a href={githubUrl(path)} target="_blank" rel="noreferrer">
              View on GitHub
            </a>
          </div>
        ) : (
          <div className="content-state" role="status">
            <span className="loading-indicator" />
            <p>Loading guide…</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
