import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Clock,
  Edit3,
  ExternalLink,
  Eye,
  FileCheck2,
  Globe,
  History,
  Layers,
  Lock,
  Newspaper,
  Plus,
  Scale,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import {
  detectWireSyndicationDuplicates,
  EDITORIAL_ARTICLE_TEMPLATES,
  EDITORIAL_AUTHOR_ACCOUNTS,
  EDITORIAL_ROLE_PERMISSIONS,
  EDITORIAL_WORKFLOW_STAGES,
  EditorialArticleRecord,
  EditorialArticleTemplate,
  EditorialAuditLogEntry,
  EditorialAuthorAccount,
  EditorialCorrectionEntry,
  EditorialDeskSection,
  EditorialRole,
  EditorialWorkflowStage,
  EIOS_EDITORIAL_ETHICS_CHARTER,
  filterMediaPublishers,
  hasEditorialPermission,
  isArticlePubliclyVisible,
  MediaPublisherRecord,
  MultiSourceStoryComparison,
} from '../domain/editorialNewsroomEngine';
import {
  ARTICLE_LENGTH_STANDARDS,
  buildStructuredNewsroomDossier,
  classifyArticleToNewsroomCategories,
  evaluateArticleDepthCompliance,
  NEWSROOM_18_CATEGORIES,
  NewsroomCategoryId,
} from '../domain/deepPlatformStandards';

export type EditorialNewsroomSubTab =
  | 'PUBLISHED_DESK'
  | 'ARTICLE_EDITOR'
  | 'STORY_COMPARISON'
  | 'STORY_INTELLIGENCE'
  | 'PUBLISHER_REGISTER'
  | 'ETHICS_AUDIT';

interface EiosEditorialNewsroomViewProps {
  articles: EditorialArticleRecord[];
  storyComparisons: MultiSourceStoryComparison[];
  mediaPublishers: MediaPublisherRecord[];
  editorialAuditLogs: EditorialAuditLogEntry[];
  initialSubTab?: EditorialNewsroomSubTab;
  initialSelectedArticleId?: string | null;
  onRefreshWorkspace: () => Promise<void>;
  onOpenStateCode?: (stateCode: string) => void;
  onOpenConstituencyCode?: (constituencyCode: string) => void;
}

const STORY_BRIEF_PROMPTS: {
  id:
    | 'CONSTITUENCY_3_ELECTION_CHANGE'
    | 'STATE_OFFICIAL_ANNOUNCEMENTS'
    | 'INDIA_WEEKLY_ELECTION_DEVELOPMENTS'
    | 'PUBLISHER_COVERAGE_COMPARISON'
    | 'UNVERIFIED_CLAIMS_AUDIT'
    | 'OFFICIAL_DATA_ESTABLISHES'
    | 'MISSING_HISTORICAL_CONTEXT';
  label: string;
  description: string;
  defaultTopic: string;
}[] = [
  {
    id: 'CONSTITUENCY_3_ELECTION_CHANGE',
    label: 'What changed in a constituency over the last three elections?',
    description: 'Compares 2014, 2019, and 2024 statutory Form 20/21E turnout, margins, and roll dynamics.',
    defaultTopic: 'Machhlishahr (PC-74) & Varanasi (PC-77)',
  },
  {
    id: 'STATE_OFFICIAL_ANNOUNCEMENTS',
    label: 'Which official announcements affect a particular state?',
    description: 'Synthesizes verified ECI, CEO, PIB, and Cabinet notifications for a selected state.',
    defaultTopic: 'Uttar Pradesh 2027 Assembly Readiness',
  },
  {
    id: 'INDIA_WEEKLY_ELECTION_DEVELOPMENTS',
    label: 'What are the major election developments across India this week?',
    description: 'Compiles statutory calendar milestones, court hearings, and verified press reports.',
    defaultTopic: 'India Election Calendar & Delimitation Week',
  },
  {
    id: 'PUBLISHER_COVERAGE_COMPARISON',
    label: 'How are different publishers reporting the same event?',
    description: 'Highlights independent corroboration vs. duplicated wire syndication across outlets.',
    defaultTopic: 'Post-2026 Delimitation & 106th Amendment',
  },
  {
    id: 'UNVERIFIED_CLAIMS_AUDIT',
    label: 'Which claims remain unverified?',
    description: 'Catalogues viral political claims lacking statutory Form 20, SSR Format-8, or official proof.',
    defaultTopic: 'Electoral Roll Revision Claims Audit',
  },
  {
    id: 'OFFICIAL_DATA_ESTABLISHES',
    label: 'What does the official election data actually establish?',
    description: 'Separates certified Form 21E/20 facts from campaign narratives and speculative projections.',
    defaultTopic: 'Lok Sabha 2024 Turnout & Margin Distribution',
  },
  {
    id: 'MISSING_HISTORICAL_CONTEXT',
    label: 'What historical context is missing from current coverage?',
    description: 'Connects breaking political debates to constitutional amendments and archival precedents.',
    defaultTopic: '42nd & 84th Constitutional Amendments Seat Freeze',
  },
];

export const EiosEditorialNewsroomView: React.FC<EiosEditorialNewsroomViewProps> = ({
  articles,
  storyComparisons,
  mediaPublishers,
  editorialAuditLogs,
  initialSubTab = 'PUBLISHED_DESK',
  initialSelectedArticleId = null,
  onRefreshWorkspace,
  onOpenStateCode,
  onOpenConstituencyCode,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<EditorialNewsroomSubTab>(initialSubTab);
  const [activeAccountId, setActiveAccountId] = useState<string>(EDITORIAL_AUTHOR_ACCOUNTS[0].accountId);
  const activeAccount: EditorialAuthorAccount =
    EDITORIAL_AUTHOR_ACCOUNTS.find((a) => a.accountId === activeAccountId) ||
    EDITORIAL_AUTHOR_ACCOUNTS[0];

  // Published desk filter & reader state
  const [deskFilter, setDeskFilter] = useState<'ALL' | EditorialDeskSection>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<'ALL' | NewsroomCategoryId>('ALL');
  const [showLengthStandards, setShowLengthStandards] = useState<boolean>(false);
  const [selectedArticleId, setSelectedArticleId] = useState<string>(
    initialSelectedArticleId || articles.find(isArticlePubliclyVisible)?.id || articles[0]?.id || ''
  );

  // Editor state
  const [editingArticleId, setEditingArticleId] = useState<string>('');
  const [editorTemplate, setEditorTemplate] = useState<EditorialArticleTemplate>('ELECTION_REPORT');
  const [editorDesk, setEditorDesk] = useState<EditorialDeskSection>('INDIA_POLITICAL_NEWSROOM');
  const [editorHeadline, setEditorHeadline] = useState<string>('');
  const [editorSubtitle, setEditorSubtitle] = useState<string>('');
  const [editorBody, setEditorBody] = useState<string>(
    EDITORIAL_ARTICLE_TEMPLATES[1].starterBody
  );
  const [editorImageUrl, setEditorImageUrl] = useState<string>('');
  const [editorImageCaption, setEditorImageCaption] = useState<string>('');
  const [editorVideoUrl, setEditorVideoUrl] = useState<string>('');
  const [editorStatesInput, setEditorStatesInput] = useState<string>('Uttar Pradesh (S24)');
  const [editorDistrictsInput, setEditorDistrictsInput] = useState<string>('Varanasi, Jaunpur');
  const [editorConstituenciesInput, setEditorConstituenciesInput] = useState<string>('S24-PC74, S24-PC77');
  const [editorPartiesInput, setEditorPartiesInput] = useState<string>('BJP, SP');
  const [editorSeoTitle, setEditorSeoTitle] = useState<string>('');
  const [editorSeoDescription, setEditorSeoDescription] = useState<string>('');
  const [editorScheduledAt, setEditorScheduledAt] = useState<string>('');
  const [editorRequiresLegal, setEditorRequiresLegal] = useState<boolean>(false);
  const [editorIsPick, setEditorIsPick] = useState<boolean>(false);
  const [editorPreviewMode, setEditorPreviewMode] = useState<boolean>(false);
  const [autosaveStatus, setAutosaveStatus] = useState<string>('Autosave ready');
  const [actionMessage, setActionMessage] = useState<{ type: 'ok' | 'error'; text: string } | null>(
    null
  );
  const [isBusy, setIsBusy] = useState<boolean>(false);

  // Source attachment form
  const [newSourceTitle, setNewSourceTitle] = useState<string>('');
  const [newSourcePublisher, setNewSourcePublisher] = useState<string>('');
  const [newSourceUrl, setNewSourceUrl] = useState<string>('');
  const [newSourceVerified, setNewSourceVerified] = useState<boolean>(false);

  // Correction logger form
  const [corrType, setCorrType] = useState<EditorialCorrectionEntry['correctionType']>('FACTUAL_CORRECTION');
  const [corrPrev, setCorrPrev] = useState<string>('');
  const [corrNext, setCorrNext] = useState<string>('');
  const [corrEvidence, setCorrEvidence] = useState<string>('');

  // Multi-Source comparison selection
  const [selectedComparisonId, setSelectedComparisonId] = useState<string>(
    storyComparisons[0]?.id || ''
  );

  // Story Intelligence state
  const [briefPromptId, setBriefPromptId] = useState(STORY_BRIEF_PROMPTS[0].id);
  const [briefFocusTopic, setBriefFocusTopic] = useState(STORY_BRIEF_PROMPTS[0].defaultTopic);

  // Publisher register filters
  const [pubSearch, setPubSearch] = useState<string>('');
  const [pubCountryFilter, setPubCountryFilter] = useState<string>('ALL');
  const [pubLanguageFilter, setPubLanguageFilter] = useState<string>('ALL');
  const [pubCategoryFilter, setPubCategoryFilter] = useState<string>('ALL');

  useEffect(() => {
    if (initialSubTab) setActiveSubTab(initialSubTab);
  }, [initialSubTab]);

  useEffect(() => {
    if (initialSelectedArticleId) {
      setSelectedArticleId(initialSelectedArticleId);
      setActiveSubTab('PUBLISHED_DESK');
    }
  }, [initialSelectedArticleId]);

  const publicArticles = useMemo(() => articles.filter(isArticlePubliclyVisible), [articles]);
  const draftAndReviewArticles = useMemo(
    () => articles.filter((a) => !isArticlePubliclyVisible(a)),
    [articles]
  );

  const filteredPublicArticles = useMemo(() => {
    return publicArticles.filter((a) => {
      if (deskFilter !== 'ALL') {
        if (deskFilter === 'EDITORIAL_PICKS') {
          if (!a.isEditorialPick && a.deskSection !== 'EDITORIAL_PICKS') return false;
        } else if (a.deskSection !== deskFilter) {
          return false;
        }
      }
      if (categoryFilter !== 'ALL') {
        const cats = classifyArticleToNewsroomCategories(a);
        if (!cats.includes(categoryFilter)) return false;
      }
      return true;
    });
  }, [publicArticles, deskFilter, categoryFilter]);

  const activeReaderArticle = useMemo(
    () =>
      filteredPublicArticles.find((a) => a.id === selectedArticleId) ||
      filteredPublicArticles[0] ||
      publicArticles[0] ||
      null,
    [publicArticles, filteredPublicArticles, selectedArticleId]
  );

  const activeReaderDossier = useMemo(
    () => (activeReaderArticle ? buildStructuredNewsroomDossier(activeReaderArticle) : null),
    [activeReaderArticle]
  );

  const activeReaderDepth = useMemo(
    () =>
      activeReaderArticle && activeReaderDossier
        ? evaluateArticleDepthCompliance({
            bodyMarkdown: activeReaderArticle.bodyMarkdown,
            structuredExtraWords: activeReaderDossier.structuredWordBonus,
            contentKind: activeReaderArticle.contentKind,
            template: activeReaderArticle.template,
          })
        : null,
    [activeReaderArticle, activeReaderDossier]
  );

  const editorDepth = useMemo(
    () =>
      evaluateArticleDepthCompliance({
        bodyMarkdown: editorBody,
        contentKind:
          editorDesk === 'OPINION_SEPARATED'
            ? 'OPINION'
            : editorTemplate === 'INVESTIGATIVE_JOURNALISM'
            ? 'INVESTIGATION'
            : editorTemplate === 'FACT_CHECK'
            ? 'FACT_CHECK'
            : editorTemplate === 'HISTORICAL_EXPLAINER'
            ? 'EXPLAINER'
            : 'NEWS_REPORT',
        template: editorTemplate,
      }),
    [editorBody, editorDesk, editorTemplate]
  );

  const activeEditingArticle = useMemo(
    () => articles.find((a) => a.id === editingArticleId) || null,
    [articles, editingArticleId]
  );

  const activeComparison = useMemo(
    () => storyComparisons.find((c) => c.id === selectedComparisonId) || storyComparisons[0] || null,
    [storyComparisons, selectedComparisonId]
  );

  const activeWireAnalysis = useMemo(
    () => (activeComparison ? detectWireSyndicationDuplicates(activeComparison.reports) : null),
    [activeComparison]
  );

  const filteredPublishers = useMemo(
    () =>
      filterMediaPublishers(mediaPublishers, {
        query: pubSearch,
        country: pubCountryFilter,
        language: pubLanguageFilter,
        category: pubCategoryFilter,
      }),
    [mediaPublishers, pubSearch, pubCountryFilter, pubLanguageFilter, pubCategoryFilter]
  );

  // Local draft autosave snapshot in localStorage while typing
  useEffect(() => {
    if (!editorHeadline.trim() && !editorBody.trim()) return;
    const timer = window.setTimeout(() => {
      try {
        window.localStorage.setItem(
          'eios_editorial_draft_autosave_v1',
          JSON.stringify({
            headline: editorHeadline,
            subtitle: editorSubtitle,
            bodyMarkdown: editorBody,
            template: editorTemplate,
            savedAt: new Date().toISOString(),
          })
        );
        setAutosaveStatus(`Autosaved ${new Date().toISOString().slice(11, 19)}Z`);
      } catch {
        // Ignore storage quota errors
      }
    }, 500);
    return () => window.clearTimeout(timer);
  }, [editorHeadline, editorSubtitle, editorBody, editorTemplate]);

  const loadArticleIntoEditor = (art: EditorialArticleRecord) => {
    setEditingArticleId(art.id);
    setEditorTemplate(art.template);
    setEditorDesk(art.deskSection);
    setEditorHeadline(art.headline);
    setEditorSubtitle(art.subtitle);
    setEditorBody(art.bodyMarkdown);
    setEditorImageUrl(art.leadImageUrl || '');
    setEditorImageCaption(art.leadImageCaption || '');
    setEditorVideoUrl(art.videoEmbedUrl || '');
    setEditorStatesInput(art.stateNames.join(', '));
    setEditorDistrictsInput(art.districts.join(', '));
    setEditorConstituenciesInput(art.constituencyCodes.join(', '));
    setEditorPartiesInput(art.partyCodes.join(', '));
    setEditorSeoTitle(art.seoTitle);
    setEditorSeoDescription(art.seoDescription);
    setEditorScheduledAt(art.scheduledPublishAt || '');
    setEditorRequiresLegal(art.requiresLegalReview);
    setEditorIsPick(art.isEditorialPick);
    setActionMessage(null);
    setActiveSubTab('ARTICLE_EDITOR');
  };

  const resetNewDraft = (templateId: EditorialArticleTemplate = 'ELECTION_REPORT') => {
    const tpl =
      EDITORIAL_ARTICLE_TEMPLATES.find((t) => t.id === templateId) ||
      EDITORIAL_ARTICLE_TEMPLATES[1];
    setEditingArticleId('');
    setEditorTemplate(tpl.id);
    setEditorDesk(tpl.defaultDesk);
    setEditorHeadline('');
    setEditorSubtitle('');
    setEditorBody(tpl.starterBody);
    setEditorImageUrl('');
    setEditorImageCaption('');
    setEditorVideoUrl('');
    setEditorStatesInput('Uttar Pradesh');
    setEditorDistrictsInput('Varanasi');
    setEditorConstituenciesInput('S24-PC77');
    setEditorPartiesInput('');
    setEditorSeoTitle('');
    setEditorSeoDescription('');
    setEditorScheduledAt('');
    setEditorRequiresLegal(templateId === 'INVESTIGATIVE_JOURNALISM' || templateId === 'FACT_CHECK');
    setEditorIsPick(false);
    setActionMessage(null);
  };

  const applyRichFormat = (prefix: string, suffix = '') => {
    setEditorBody((prev) => `${prev}\n${prefix}Text${suffix}`);
  };

  const handleSaveDraft = async () => {
    setIsBusy(true);
    setActionMessage(null);
    try {
      const response = await fetch('/api/v1/editorial/articles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: editingArticleId || undefined,
          template: editorTemplate,
          deskSection: editorDesk,
          isEditorialPick: editorIsPick,
          headline: editorHeadline,
          subtitle: editorSubtitle,
          bodyMarkdown: editorBody,
          leadImageUrl: editorImageUrl || undefined,
          leadImageCaption: editorImageCaption || undefined,
          videoEmbedUrl: editorVideoUrl || undefined,
          stateNames: editorStatesInput
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
          stateCodes: editorStatesInput.toLowerCase().includes('uttar pradesh')
            ? ['S24']
            : editorStatesInput.toLowerCase().includes('maharashtra')
            ? ['S13']
            : ['S24'],
          districts: editorDistrictsInput
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
          constituencyCodes: editorConstituenciesInput
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
          partyCodes: editorPartiesInput
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
          seoTitle: editorSeoTitle || editorHeadline,
          seoDescription: editorSeoDescription || editorSubtitle,
          scheduledPublishAt: editorScheduledAt || null,
          requiresLegalReview: editorRequiresLegal,
          authorAccountId: activeAccount.accountId,
          authorName: activeAccount.name,
          authorRole: activeAccount.role,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setActionMessage({ type: 'error', text: data.error || 'Could not save draft.' });
      } else {
        if (data.article?.id) setEditingArticleId(data.article.id);
        setActionMessage({
          type: 'ok',
          text: `Saved draft "${data.article?.headline}" (v${data.article?.versions?.length ?? 1}) in ${data.article?.workflowStage} stage.`,
        });
        await onRefreshWorkspace();
      }
    } catch {
      setActionMessage({ type: 'error', text: 'Network error while saving draft.' });
    } finally {
      setIsBusy(false);
    }
  };

  const handleAttachSource = async () => {
    if (!editingArticleId) {
      setActionMessage({ type: 'error', text: 'Save the draft first before attaching verified sources.' });
      return;
    }
    setIsBusy(true);
    setActionMessage(null);
    try {
      const response = await fetch(`/api/v1/editorial/articles/${editingArticleId}/sources`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newSourceTitle,
          publisher: newSourcePublisher,
          url: newSourceUrl,
          verified: newSourceVerified,
          actorName: activeAccount.name,
          actorRole: activeAccount.role,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setActionMessage({ type: 'error', text: data.error || 'Could not attach source.' });
      } else {
        setNewSourceTitle('');
        setNewSourcePublisher('');
        setNewSourceUrl('');
        setNewSourceVerified(false);
        setActionMessage({ type: 'ok', text: 'Traceable source citation attached to article.' });
        await onRefreshWorkspace();
      }
    } finally {
      setIsBusy(false);
    }
  };

  const handleStageTransition = async (
    articleId: string,
    targetStage: EditorialWorkflowStage,
    markHumanReviewed = false
  ) => {
    setIsBusy(true);
    setActionMessage(null);
    try {
      const response = await fetch(`/api/v1/editorial/articles/${articleId}/transition`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetStage,
          markHumanReviewed,
          actorName: activeAccount.name,
          actorRole: activeAccount.role,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setActionMessage({ type: 'error', text: data.error || 'Stage transition blocked.' });
      } else {
        setActionMessage({
          type: 'ok',
          text: `Workflow updated to ${data.article?.workflowStage} by ${activeAccount.name} (${activeAccount.role}).`,
        });
        await onRefreshWorkspace();
      }
    } finally {
      setIsBusy(false);
    }
  };

  const handleLogCorrection = async (articleId: string) => {
    setIsBusy(true);
    setActionMessage(null);
    try {
      const response = await fetch(`/api/v1/editorial/articles/${articleId}/corrections`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          correctionType: corrType,
          previousText: corrPrev,
          correctedText: corrNext,
          evidenceNote: corrEvidence,
          editorName: activeAccount.name,
          editorRole: activeAccount.role,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setActionMessage({ type: 'error', text: data.error || 'Could not log correction.' });
      } else {
        setCorrPrev('');
        setCorrNext('');
        setCorrEvidence('');
        setActionMessage({
          type: 'ok',
          text: 'Permanent correction logged visibly in article history.',
        });
        await onRefreshWorkspace();
      }
    } finally {
      setIsBusy(false);
    }
  };

  const handleGenerateStoryBrief = async () => {
    setIsBusy(true);
    setActionMessage(null);
    try {
      const response = await fetch('/api/v1/editorial/story-brief', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          promptType: briefPromptId,
          focusTopic: briefFocusTopic,
          authorAccountId: activeAccount.accountId,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setActionMessage({ type: 'error', text: data.error || 'Could not generate research brief.' });
      } else if (data.article) {
        await onRefreshWorkspace();
        loadArticleIntoEditor(data.article);
        setActionMessage({
          type: 'ok',
          text: 'Generated AI-assisted research brief in DRAFT stage. Human verification & editor approval are mandatory before publication.',
        });
      }
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <div className="space-y-6" data-testid="eios-editorial-newsroom">
      {/* Masthead & Active Editor Account Switcher */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
        <div className="flex flex-col xl:flex-row xl:items-start justify-between gap-4">
          <div className="space-y-1.5 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono uppercase tracking-wider text-blue-800 dark:text-blue-400 font-semibold">
              <Newspaper className="w-3.5 h-3.5" />
              <span>EIOS INDEPENDENT NEWSROOM · ORIGINAL JOURNALISM &amp; GLOBAL MEDIA INTELLIGENCE</span>
            </div>
            <h1 className="font-serif-editorial text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-50 tracking-tight">
              EIOS Editorial Desk &amp; Multi-Source Media Intelligence
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Independent evidence-first reporting, investigative journalism, fact-checks, and
              cross-media story verification across Indian national, regional-language, and global
              publishers—strictly separating original EIOS journalism from external reporting.
            </p>
          </div>

          {/* Individual Editor Account & Role-Based Permissions Control */}
          <div className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-3.5 min-w-[300px] space-y-2">
            <div className="flex items-center justify-between gap-2 text-[11px] font-mono uppercase text-slate-500">
              <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800 dark:text-slate-200">
                <UserCheck className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400" />
                Active Newsroom Account
              </span>
              <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
                {activeAccount.role}
              </span>
            </div>
            <select
              aria-label="Select editorial account"
              value={activeAccountId}
              onChange={(e) => setActiveAccountId(e.target.value)}
              className="w-full px-2.5 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded text-slate-900 dark:text-slate-100 font-medium"
            >
              {EDITORIAL_AUTHOR_ACCOUNTS.map((acct) => (
                <option key={acct.accountId} value={acct.accountId}>
                  {acct.name} — {acct.role} ({acct.location})
                </option>
              ))}
            </select>
            <div className="text-[11px] text-slate-600 dark:text-slate-400 flex flex-wrap gap-x-2 gap-y-0.5 font-mono">
              <span>
                Publish:{' '}
                <strong className={hasEditorialPermission(activeAccount.role, 'publishArticle') ? 'text-emerald-700 dark:text-emerald-400' : 'text-amber-700 dark:text-amber-400'}>
                  {hasEditorialPermission(activeAccount.role, 'publishArticle') ? 'ALLOWED' : 'APPROVAL REQ'}
                </strong>
              </span>
              <span>·</span>
              <span>
                Fact Verify:{' '}
                <strong>{hasEditorialPermission(activeAccount.role, 'verifyFact') ? 'YES' : 'NO'}</strong>
              </span>
              <span>·</span>
              <span>
                Corrections:{' '}
                <strong>{hasEditorialPermission(activeAccount.role, 'logCorrection') ? 'YES' : 'NO'}</strong>
              </span>
            </div>
          </div>
        </div>

        {/* Sub-navigation tabs */}
        <div className="flex flex-wrap items-center gap-1.5 pt-3 border-t border-slate-200 dark:border-slate-800">
          {(
            [
              {
                id: 'PUBLISHED_DESK',
                label: `Original Journalism (${publicArticles.length})`,
                icon: Newspaper,
              },
              {
                id: 'ARTICLE_EDITOR',
                label: `Editorial Desk & Drafts (${draftAndReviewArticles.length} Pending)`,
                icon: Edit3,
              },
              {
                id: 'STORY_COMPARISON',
                label: `Across the Media Comparison (${storyComparisons.length})`,
                icon: Layers,
              },
              {
                id: 'STORY_INTELLIGENCE',
                label: 'Story Intelligence Briefs',
                icon: Sparkles,
              },
              {
                id: 'PUBLISHER_REGISTER',
                label: `Media Source Register (${mediaPublishers.length})`,
                icon: Globe,
              },
              {
                id: 'ETHICS_AUDIT',
                label: `Ethics Policy & Audit (${editorialAuditLogs.length})`,
                icon: ShieldCheck,
              },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeSubTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveSubTab(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {actionMessage && (
          <div
            role="status"
            className={`px-3.5 py-2.5 rounded-md border text-xs font-medium flex items-center justify-between gap-2 ${
              actionMessage.type === 'ok'
                ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
                : 'bg-rose-50 dark:bg-rose-950/40 border-rose-300 dark:border-rose-800 text-rose-900 dark:text-rose-200'
            }`}
          >
            <span>{actionMessage.text}</span>
            <button
              type="button"
              onClick={() => setActionMessage(null)}
              className="underline font-mono text-[11px]"
            >
              Dismiss
            </button>
          </div>
        )}
      </section>

      {/* TAB 1: PUBLISHED EIOS ORIGINAL JOURNALISM */}
      {activeSubTab === 'PUBLISHED_DESK' && (
        <div className="space-y-4">
          {/* 18 Dedicated Newsroom Categories Bar + 8-Tier Article Length Standards Reference */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="font-mono text-[11px] uppercase tracking-wider font-semibold text-slate-600 dark:text-slate-400">
                18 Newsroom Sections &amp; Beats (Opinion Strictly Separated)
              </div>
              <button
                type="button"
                onClick={() => setShowLengthStandards((prev) => !prev)}
                className="font-mono text-[11px] text-blue-700 dark:text-blue-400 hover:underline font-semibold"
              >
                {showLengthStandards ? 'Hide 8-Tier Length Standards' : 'View 8-Tier Article Length Standards'}
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="18 Newsroom Categories">
              <button
                type="button"
                onClick={() => setCategoryFilter('ALL')}
                className={`px-2.5 py-1 rounded text-[11px] font-semibold transition-colors ${
                  categoryFilter === 'ALL'
                    ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                All 18 Sections ({publicArticles.length})
              </button>
              {NEWSROOM_18_CATEGORIES.map((cat) => {
                const active = categoryFilter === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    title={cat.description}
                    onClick={() => setCategoryFilter(cat.id)}
                    className={`px-2.5 py-1 rounded text-[11px] font-semibold transition-colors ${
                      active
                        ? cat.isOpinionSeparated
                          ? 'bg-purple-800 text-white'
                          : 'bg-blue-700 text-white'
                        : cat.isOpinionSeparated
                        ? 'bg-purple-50 dark:bg-purple-950/40 text-purple-900 dark:text-purple-200 border border-purple-200 dark:border-purple-800 hover:bg-purple-100'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>

            {showLengthStandards && (
              <div className="pt-2 border-t border-slate-200 dark:border-slate-800 overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-slate-50 dark:bg-slate-950 font-mono text-[10px] uppercase text-slate-500">
                    <tr>
                      <th className="p-2 border-b border-slate-200 dark:border-slate-800">Article Type</th>
                      <th className="p-2 border-b border-slate-200 dark:border-slate-800">Minimum Length Standard</th>
                      <th className="p-2 border-b border-slate-200 dark:border-slate-800">Editorial Purpose</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {ARTICLE_LENGTH_STANDARDS.map((std) => (
                      <tr key={std.id}>
                        <td className="p-2 font-semibold text-slate-900 dark:text-slate-100">{std.label}</td>
                        <td className="p-2 font-mono text-blue-700 dark:text-blue-400">{std.rangeLabel}</td>
                        <td className="p-2 text-slate-600 dark:text-slate-300">{std.purpose}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Article List */}
          <aside className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-mono uppercase tracking-wider font-semibold text-slate-600 dark:text-slate-400">
                Published EIOS Originals ({filteredPublicArticles.length})
              </span>
              <button
                type="button"
                onClick={() => {
                  resetNewDraft('ELECTION_REPORT');
                  setActiveSubTab('ARTICLE_EDITOR');
                }}
                className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 rounded"
              >
                <Plus className="w-3 h-3" />
                <span>New Draft</span>
              </button>
            </div>

            <select
              aria-label="Filter by editorial desk"
              value={deskFilter}
              onChange={(e) => setDeskFilter(e.target.value as 'ALL' | EditorialDeskSection)}
              className="w-full px-2.5 py-1.5 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded text-slate-900 dark:text-slate-100"
            >
              <option value="ALL">All Published Desks ({publicArticles.length})</option>
              <option value="EDITORIAL_PICKS">EIOS Editorial Picks</option>
              <option value="INDIA_POLITICAL_NEWSROOM">India Political Newsroom</option>
              <option value="GLOBAL_POLITICAL_DESK">Global Political Desk</option>
              <option value="EIOS_INVESTIGATIONS">EIOS Investigations</option>
              <option value="FACT_CHECK_VERIFICATION">Fact Check &amp; Verification</option>
              <option value="EDITORS_BRIEFING">Editor’s Briefing</option>
              <option value="REGIONAL_SPOTLIGHT">Regional Spotlight</option>
              <option value="LATEST_EIOS_RESEARCH">Latest EIOS Research</option>
              <option value="OPINION_SEPARATED">Opinion (Separated from Reporting)</option>
            </select>

            <div className="divide-y divide-slate-200 dark:divide-slate-800 max-h-[680px] overflow-y-auto">
              {filteredPublicArticles.map((art) => {
                const selected = activeReaderArticle?.id === art.id;
                return (
                  <button
                    key={art.id}
                    type="button"
                    onClick={() => setSelectedArticleId(art.id)}
                    className={`w-full text-left py-3 px-2.5 transition-colors space-y-1.5 ${
                      selected
                        ? 'bg-blue-50/80 dark:bg-blue-950/40 border-l-2 border-blue-700'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                    }`}
                  >
                    <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-mono">
                      <span className="px-1.5 py-0.5 bg-blue-900 text-white rounded-xs font-semibold">
                        EIOS ORIGINAL
                      </span>
                      <span className="text-slate-600 dark:text-slate-400">
                        {art.contentKind.replace(/_/g, ' ')}
                      </span>
                      {art.corrections.length > 0 && (
                        <span className="text-amber-700 dark:text-amber-400 font-semibold">
                          · {art.corrections.length} Correction
                        </span>
                      )}
                    </div>
                    <div className="font-serif-editorial text-sm font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                      {art.headline}
                    </div>
                    <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                      By {art.authorName} · {(art.publishedAt || art.updatedAt).slice(0, 10)}
                    </div>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Right Article Reader */}
          <article className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8 space-y-6">
            {activeReaderArticle ? (
              <>
                <div className="space-y-3 pb-5 border-b border-slate-200 dark:border-slate-800">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
                      <span
                        data-testid="eios-original-badge"
                        className="px-2 py-0.5 bg-blue-900 text-white font-semibold rounded-xs tracking-wide"
                      >
                        EIOS ORIGINAL JOURNALISM
                      </span>
                      <span className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-700 rounded-xs">
                        {activeReaderArticle.contentKind.replace(/_/g, ' ')}
                      </span>
                      <span className="text-slate-500">
                        Stage: {activeReaderArticle.workflowStage}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => loadArticleIntoEditor(activeReaderArticle)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold border border-slate-300 dark:border-slate-700 rounded text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Open in Editorial Desk</span>
                    </button>
                  </div>

                  <h2 className="font-serif-editorial text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-50 leading-tight">
                    {activeReaderArticle.headline}
                  </h2>
                  <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                    {activeReaderArticle.subtitle}
                  </p>

                  {/* Author, Publication Date & Verification Chain */}
                  <div className="pt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-mono text-slate-600 dark:text-slate-400">
                    <span>
                      Author: <strong className="text-slate-900 dark:text-slate-100">{activeReaderArticle.authorName}</strong> ({activeReaderArticle.authorRole})
                    </span>
                    <span>
                      Published:{' '}
                      <strong className="text-slate-900 dark:text-slate-100 tabular-nums">
                        {(activeReaderArticle.publishedAt || activeReaderArticle.updatedAt).slice(0, 10)}
                      </strong>
                    </span>
                    {activeReaderArticle.factVerifiedBy && (
                      <span className="text-emerald-700 dark:text-emerald-400">
                        Fact-Checked by {activeReaderArticle.factVerifiedBy}
                      </span>
                    )}
                    {activeReaderArticle.approvedBy && (
                      <span>Approved by {activeReaderArticle.approvedBy}</span>
                    )}
                  </div>

                  {/* Geographic & Entity Tags */}
                  <div className="flex flex-wrap items-center gap-1.5 pt-1 text-[11px] font-mono">
                    {activeReaderArticle.stateNames.map((st, idx) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() =>
                          activeReaderArticle.stateCodes[idx] &&
                          onOpenStateCode?.(activeReaderArticle.stateCodes[idx])
                        }
                        className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 rounded-xs hover:border-blue-600"
                      >
                        State: {st}
                      </button>
                    ))}
                    {activeReaderArticle.constituencyCodes.map((code) => (
                      <button
                        key={code}
                        type="button"
                        onClick={() => onOpenConstituencyCode?.(code)}
                        className="px-2 py-0.5 bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800 text-blue-900 dark:text-blue-200 rounded-xs hover:border-blue-600"
                      >
                        Constituency: {code}
                      </button>
                    ))}
                    {activeReaderArticle.partyCodes.map((party) => (
                      <span
                        key={party}
                        className="px-2 py-0.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 rounded-xs"
                      >
                        Party: {party}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Visible Corrections & Updates Log (Acceptance Test #9) */}
                {activeReaderArticle.corrections.length > 0 && (
                  <div
                    data-testid="article-corrections-history"
                    className="p-4 bg-amber-50/80 dark:bg-amber-950/30 border border-amber-300 dark:border-amber-800 rounded-lg space-y-2"
                  >
                    <div className="flex items-center gap-2 text-xs font-mono uppercase font-semibold text-amber-900 dark:text-amber-300">
                      <History className="w-3.5 h-3.5" />
                      <span>
                        Transparent Corrections &amp; Updates History ({activeReaderArticle.corrections.length})
                      </span>
                    </div>
                    {activeReaderArticle.corrections.map((corr) => (
                      <div key={corr.id} className="text-xs text-slate-800 dark:text-slate-200 space-y-1">
                        <div className="font-mono text-[11px] text-amber-800 dark:text-amber-400">
                          [{corr.correctionType}] {corr.timestamp.slice(0, 10)} · Logged by {corr.editorName} ({corr.editorRole})
                        </div>
                        <p>
                          <strong>Previous:</strong> {corr.previousText}
                        </p>
                        <p>
                          <strong>Corrected:</strong> {corr.correctedText}
                        </p>
                        <p className="text-slate-600 dark:text-slate-400">
                          <strong>Evidence:</strong> {corr.evidenceNote}
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                {/* Strict Opinion Separation Banner */}
                {activeReaderDossier?.isOpinionSeparated && (
                  <div
                    data-testid="opinion-separation-banner"
                    className="p-3.5 rounded-lg border-2 border-purple-300 dark:border-purple-800 bg-purple-50 dark:bg-purple-950/30 text-xs text-purple-950 dark:text-purple-100 space-y-1"
                  >
                    <div className="font-mono text-[11px] uppercase font-bold tracking-wider">
                      OPINION — STRICTLY SEPARATED FROM EIOS FACTUAL NEWS REPORTING
                    </div>
                    <p>
                      This article is a signed analytical column reflecting the named author’s reasoned
                      perspective. Underlying constitutional and statutory citations remain fact-checked,
                      while news reporting stays strictly neutral and separate.
                    </p>
                  </div>
                )}

                {/* Article Depth Standard Indicator */}
                {activeReaderDepth && (
                  <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-[11px] font-mono text-slate-600 dark:text-slate-400">
                    <span>
                      Format Tier: <strong className="text-slate-900 dark:text-slate-100">{activeReaderDepth.tier.label}</strong> ({activeReaderDepth.tier.rangeLabel})
                    </span>
                    <span>
                      Structured Dossier: <strong>{activeReaderDepth.wordCount.toLocaleString('en-IN')} words</strong> · ~{activeReaderDepth.estimatedReadMinutes} min read · 15-Section Newsroom Standard
                    </span>
                  </div>
                )}

                {/* Section 3: Key Facts Box */}
                {activeReaderDossier && (
                  <section
                    data-testid="newsroom-key-facts-box"
                    className="p-4 rounded-xl bg-blue-50/60 dark:bg-blue-950/25 border border-blue-200 dark:border-blue-900 space-y-2"
                  >
                    <div className="font-mono text-[11px] uppercase tracking-wider font-bold text-blue-900 dark:text-blue-300">
                      Key Facts Summary
                    </div>
                    <ul className="list-disc list-inside space-y-1.5 text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                      {activeReaderDossier.keyFacts.map((fact, idx) => (
                        <li key={idx}>{fact}</li>
                      ))}
                    </ul>
                  </section>
                )}

                {/* Section 5: What Happened & Why It Matters */}
                {activeReaderDossier && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <section className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 space-y-1.5">
                      <h3 className="font-serif-editorial text-base font-bold text-slate-900 dark:text-slate-50">
                        What Happened
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                        {activeReaderDossier.whatHappened}
                      </p>
                    </section>
                    <section className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 space-y-1.5">
                      <h3 className="font-serif-editorial text-base font-bold text-slate-900 dark:text-slate-50">
                        Why It Matters
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                        {activeReaderDossier.whyItMatters}
                      </p>
                    </section>
                  </div>
                )}

                {/* Section 6: Detailed Report Body */}
                <section className="space-y-2">
                  <h3 className="font-serif-editorial text-lg font-bold text-slate-900 dark:text-slate-50 border-b border-slate-200 dark:border-slate-800 pb-1">
                    Background &amp; Detailed Report
                  </h3>
                  <div className="space-y-3 text-sm text-slate-800 dark:text-slate-200 leading-relaxed whitespace-pre-line">
                    {activeReaderArticle.bodyMarkdown}
                  </div>
                </section>

                {/* Section 7 & 8: Timeline + Verified On-Record Quotes */}
                {activeReaderDossier && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <section className="space-y-2.5">
                      <h3 className="font-serif-editorial text-base font-bold text-slate-900 dark:text-slate-50 border-b border-slate-200 dark:border-slate-800 pb-1">
                        Timeline of Events
                      </h3>
                      <div className="space-y-2.5 border-l-2 border-slate-200 dark:border-slate-700 pl-3.5 text-xs">
                        {activeReaderDossier.timeline.map((t, idx) => (
                          <div key={idx} className="space-y-0.5">
                            <div className="font-mono font-bold text-blue-700 dark:text-blue-400">
                              {t.date}
                            </div>
                            <div className="text-slate-700 dark:text-slate-300 leading-relaxed">
                              {t.event}
                            </div>
                          </div>
                        ))}
                      </div>
                    </section>

                    <section className="space-y-2.5">
                      <h3 className="font-serif-editorial text-base font-bold text-slate-900 dark:text-slate-50 border-b border-slate-200 dark:border-slate-800 pb-1">
                        Verified Quotes &amp; Official Record Excerpts
                      </h3>
                      <div className="space-y-2.5">
                        {activeReaderDossier.verifiedQuotes.map((q, idx) => (
                          <blockquote
                            key={idx}
                            className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950 border-l-4 border-slate-900 dark:border-slate-300 text-xs space-y-1"
                          >
                            <p className="italic text-slate-800 dark:text-slate-200 leading-relaxed">
                              “{q.quote}”
                            </p>
                            <footer className="font-mono text-[10px] text-slate-500">
                              — <strong>{q.speaker}</strong> ({q.role}) · {q.context}
                            </footer>
                          </blockquote>
                        ))}
                      </div>
                    </section>
                  </div>
                )}

                {/* Section 9: Data & Evidence Table */}
                {activeReaderDossier && activeReaderDossier.dataEvidenceRows.length > 0 && (
                  <section className="space-y-2">
                    <h3 className="font-serif-editorial text-base font-bold text-slate-900 dark:text-slate-50 border-b border-slate-200 dark:border-slate-800 pb-1">
                      Data &amp; Primary Evidence Table
                    </h3>
                    <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-lg">
                      <table className="w-full text-left text-xs border-collapse">
                        <thead className="bg-slate-50 dark:bg-slate-950 font-mono text-[10px] uppercase text-slate-500">
                          <tr>
                            <th className="p-2.5 border-b border-slate-200 dark:border-slate-800">Metric / Document</th>
                            <th className="p-2.5 border-b border-slate-200 dark:border-slate-800">Verified Value / Finding</th>
                            <th className="p-2.5 border-b border-slate-200 dark:border-slate-800">Primary Source</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                          {activeReaderDossier.dataEvidenceRows.map((row, idx) => (
                            <tr key={idx}>
                              <td className="p-2.5 font-semibold text-slate-900 dark:text-slate-100">{row.metric}</td>
                              <td className="p-2.5 font-mono text-slate-700 dark:text-slate-200">{row.value}</td>
                              <td className="p-2.5 text-slate-500">{row.source}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </section>
                )}

                {/* Section 10 & 11: Multiple Perspectives & Official Responses + Fact-Check Box */}
                {activeReaderDossier && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <section className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 space-y-2 text-xs">
                      <h3 className="font-serif-editorial text-base font-bold text-slate-900 dark:text-slate-50">
                        Responses, Reactions &amp; Multiple Perspectives
                      </h3>
                      <div className="space-y-2">
                        {activeReaderDossier.perspectivesAndResponses.map((resp, idx) => (
                          <div key={idx} className="p-2.5 rounded bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                            <div className="font-mono text-[10px] uppercase font-bold text-slate-700 dark:text-slate-300">
                              {resp.actor}
                            </div>
                            <p className="text-slate-700 dark:text-slate-300 mt-0.5 leading-relaxed">
                              {resp.stance}
                            </p>
                          </div>
                        ))}
                      </div>
                    </section>

                    <section className="p-4 rounded-lg border border-emerald-200 dark:border-emerald-900 bg-emerald-50/40 dark:bg-emerald-950/20 space-y-2 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-serif-editorial text-base font-bold text-slate-900 dark:text-slate-50">
                          Fact-Check Assessment
                        </h3>
                        <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-900 text-emerald-900 dark:text-emerald-100">
                          {activeReaderDossier.factCheckBox.verdict.replace(/_/g, ' ')}
                        </span>
                      </div>
                      <div className="font-semibold text-slate-900 dark:text-slate-100">
                        Claim Audited: {activeReaderDossier.factCheckBox.claimChecked}
                      </div>
                      <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                        {activeReaderDossier.factCheckBox.evidenceSummary}
                      </p>
                    </section>
                  </div>
                )}

                {/* Section 12: What Is Verified, Disputed, and Unknown (3-Column Epistemic Triage) */}
                {activeReaderDossier && (
                  <section
                    data-testid="newsroom-epistemic-triage"
                    className="space-y-2"
                  >
                    <h3 className="font-serif-editorial text-base font-bold text-slate-900 dark:text-slate-50 border-b border-slate-200 dark:border-slate-800 pb-1">
                      What Is Verified, Disputed, and Unknown
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                      <div className="p-3.5 rounded-lg border border-emerald-200 dark:border-emerald-900 bg-emerald-50/50 dark:bg-emerald-950/20 space-y-1.5">
                        <div className="font-mono text-[10px] uppercase font-bold text-emerald-800 dark:text-emerald-300">
                          Verified by Primary Record
                        </div>
                        <ul className="list-disc list-inside space-y-1 text-slate-700 dark:text-slate-300">
                          {activeReaderDossier.epistemicTriage.verified.map((v, i) => (
                            <li key={i}>{v}</li>
                          ))}
                        </ul>
                      </div>
                      <div className="p-3.5 rounded-lg border border-amber-200 dark:border-amber-900 bg-amber-50/50 dark:bg-amber-950/20 space-y-1.5">
                        <div className="font-mono text-[10px] uppercase font-bold text-amber-800 dark:text-amber-300">
                          Disputed / Attributed
                        </div>
                        <ul className="list-disc list-inside space-y-1 text-slate-700 dark:text-slate-300">
                          {activeReaderDossier.epistemicTriage.disputed.map((d, i) => (
                            <li key={i}>{d}</li>
                          ))}
                        </ul>
                      </div>
                      <div className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 space-y-1.5">
                        <div className="font-mono text-[10px] uppercase font-bold text-slate-600 dark:text-slate-400">
                          Unknown / Pending Official Release
                        </div>
                        <ul className="list-disc list-inside space-y-1 text-slate-700 dark:text-slate-300">
                          {activeReaderDossier.epistemicTriage.unknown.map((u, i) => (
                            <li key={i}>{u}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </section>
                )}

                {/* Traceable Primary Sources & Citations */}
                <div className="pt-5 border-t border-slate-200 dark:border-slate-800 space-y-3">
                  <div className="text-xs font-mono uppercase tracking-wider font-semibold text-slate-700 dark:text-slate-300">
                    Traceable Evidence &amp; Source Citations ({activeReaderArticle.sources.length})
                  </div>
                  <div className="space-y-2">
                    {activeReaderArticle.sources.map((src) => (
                      <div
                        key={src.id}
                        className="p-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                      >
                        <div className="space-y-0.5">
                          <div className="font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                            <span>{src.title}</span>
                          </div>
                          <div className="font-mono text-[11px] text-slate-500">
                            {src.publisher} · {src.documentType.replace(/_/g, ' ')} · Pub: {src.publicationDate} ·{' '}
                            {src.verified
                              ? `Verified by ${src.verifiedBy || 'Editorial Desk'}`
                              : 'Pending verification'}
                          </div>
                        </div>
                        <a
                          href={src.url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 font-mono text-[11px] text-blue-700 dark:text-blue-400 underline shrink-0"
                        >
                          <span>Primary Source</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <div className="text-sm text-slate-500">No published EIOS articles match this category filter yet.</div>
            )}
          </article>
        </div>
        </div>
      )}

      {/* TAB 2: ORIGINAL ARTICLE EDITOR & 10-STAGE WORKFLOW PIPELINE */}
      {activeSubTab === 'ARTICLE_EDITOR' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Drafts & Pipeline Queue */}
          <aside className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono uppercase font-semibold text-slate-700 dark:text-slate-300">
                Editorial Queue ({articles.length} Total)
              </span>
              <button
                type="button"
                onClick={() => resetNewDraft('ELECTION_REPORT')}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold bg-blue-700 text-white rounded hover:bg-blue-800"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>New Draft</span>
              </button>
            </div>

            <div className="p-2.5 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded text-[11px] text-amber-900 dark:text-amber-200">
              <strong>Workflow Guard:</strong> Unapproved drafts and AI-assisted briefs are strictly
              isolated here and never appear publicly until Fact Verification, Editorial Review, and
              Editor Approval are complete.
            </div>

            <div className="divide-y divide-slate-200 dark:divide-slate-800 max-h-[620px] overflow-y-auto">
              {articles.map((art) => (
                <button
                  key={art.id}
                  type="button"
                  onClick={() => loadArticleIntoEditor(art)}
                  className={`w-full text-left py-2.5 px-2 transition-colors space-y-1 ${
                    editingArticleId === art.id
                      ? 'bg-slate-100 dark:bg-slate-800 border-l-2 border-slate-900 dark:border-slate-100'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-1 text-[10px] font-mono">
                    <span
                      className={`px-1.5 py-0.5 rounded-xs font-semibold ${
                        isArticlePubliclyVisible(art)
                          ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300'
                          : 'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300'
                      }`}
                    >
                      {art.workflowStage}
                    </span>
                    {art.aiAssisted && (
                      <span className="text-purple-700 dark:text-purple-400 font-semibold">
                        AI-ASSISTED ({art.aiHumanReviewedBy ? 'REVIEWED' : 'NEEDS HUMAN REVIEW'})
                      </span>
                    )}
                  </div>
                  <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 line-clamp-2">
                    {art.headline}
                  </div>
                  <div className="text-[10px] font-mono text-slate-500">
                    {art.authorName} · {art.sources.filter((s) => s.verified).length}/{art.sources.length} verified sources · v{art.versions.length}
                  </div>
                </button>
              ))}
            </div>
          </aside>

          {/* Main Article Editor Workspace */}
          <section className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
              <div>
                <h2 className="font-serif-editorial text-xl font-bold text-slate-900 dark:text-slate-50">
                  {editingArticleId ? `Editing ${editingArticleId}` : 'Compose New EIOS Original Draft'}
                </h2>
                <div className="text-[11px] font-mono text-slate-500 flex items-center gap-2 mt-0.5">
                  <Clock className="w-3 h-3" />
                  <span>{autosaveStatus}</span>
                  {activeEditingArticle && (
                    <span>· Current Stage: {activeEditingArticle.workflowStage}</span>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setEditorPreviewMode((p) => !p)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border border-slate-300 dark:border-slate-700 rounded text-slate-700 dark:text-slate-200"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>{editorPreviewMode ? 'Edit Mode' : 'Preview'}</span>
                </button>
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => void handleSaveDraft()}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 rounded hover:opacity-90 disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{editingArticleId ? 'Save New Version' : 'Save Draft'}</span>
                </button>
              </div>
            </div>

            {editorPreviewMode ? (
              <div className="p-5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg space-y-3">
                <div className="text-[11px] font-mono uppercase text-blue-700 dark:text-blue-400 font-semibold">
                  PRE-PUBLICATION PREVIEW · EIOS ORIGINAL · {editorTemplate.replace(/_/g, ' ')}
                </div>
                <h3 className="font-serif-editorial text-2xl font-bold text-slate-900 dark:text-slate-50">
                  {editorHeadline || 'Untitled Editorial Draft'}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300">{editorSubtitle}</p>
                <div className="text-xs font-mono text-slate-500">
                  By {activeAccount.name} ({activeAccount.role}) · States: {editorStatesInput} · Constituencies: {editorConstituenciesInput}
                </div>
                <div className="pt-3 border-t border-slate-200 dark:border-slate-800 text-sm text-slate-800 dark:text-slate-200 whitespace-pre-line leading-relaxed">
                  {editorBody}
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-mono uppercase text-slate-500 mb-1">
                      Article Template (12 Types)
                    </label>
                    <select
                      value={editorTemplate}
                      onChange={(e) => {
                        const nextTpl = e.target.value as EditorialArticleTemplate;
                        setEditorTemplate(nextTpl);
                        const found = EDITORIAL_ARTICLE_TEMPLATES.find((t) => t.id === nextTpl);
                        if (found && !editingArticleId) {
                          setEditorDesk(found.defaultDesk);
                          setEditorBody(found.starterBody);
                        }
                      }}
                      className="w-full px-2.5 py-1.5 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded text-slate-900 dark:text-slate-100"
                    >
                      {EDITORIAL_ARTICLE_TEMPLATES.map((tpl) => (
                        <option key={tpl.id} value={tpl.id}>
                          {tpl.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-mono uppercase text-slate-500 mb-1">
                      Homepage Editorial Desk
                    </label>
                    <select
                      value={editorDesk}
                      onChange={(e) => setEditorDesk(e.target.value as EditorialDeskSection)}
                      className="w-full px-2.5 py-1.5 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded text-slate-900 dark:text-slate-100"
                    >
                      <option value="EDITORIAL_PICKS">A. EIOS Editorial Picks</option>
                      <option value="INDIA_POLITICAL_NEWSROOM">B. India Political Newsroom</option>
                      <option value="GLOBAL_POLITICAL_DESK">C. Global Political Desk</option>
                      <option value="ELECTION_WATCH">D. Election Watch</option>
                      <option value="EIOS_INVESTIGATIONS">F. EIOS Investigations</option>
                      <option value="FACT_CHECK_VERIFICATION">G. Fact Check &amp; Verification</option>
                      <option value="EDITORS_BRIEFING">H. Editor’s Briefing</option>
                      <option value="REGIONAL_SPOTLIGHT">I. Regional Spotlight</option>
                      <option value="LATEST_EIOS_RESEARCH">J. Latest EIOS Research</option>
                      <option value="OPINION_SEPARATED">K. Opinion (Strictly Separated from News)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-mono uppercase text-slate-500 mb-1">
                    Headline
                  </label>
                  <input
                    type="text"
                    value={editorHeadline}
                    onChange={(e) => setEditorHeadline(e.target.value)}
                    placeholder="Enter neutral, evidence-led editorial headline..."
                    className="w-full px-3 py-2 text-sm font-semibold bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded text-slate-900 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono uppercase text-slate-500 mb-1">
                    Subtitle / Deck
                  </label>
                  <input
                    type="text"
                    value={editorSubtitle}
                    onChange={(e) => setEditorSubtitle(e.target.value)}
                    placeholder="Concise summary of verified findings and geographic scope..."
                    className="w-full px-3 py-1.5 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded text-slate-900 dark:text-slate-100"
                  />
                </div>

                {/* Rich Text Formatting Toolbar + Body */}
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                    <label className="text-[11px] font-mono uppercase text-slate-500">
                      Article Body (Structured Editorial Editor)
                    </label>
                    <div className="flex flex-wrap items-center gap-1 text-[11px] font-mono">
                      <button
                        type="button"
                        onClick={() => applyRichFormat('## ')}
                        className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded"
                      >
                        + Heading
                      </button>
                      <button
                        type="button"
                        onClick={() => applyRichFormat('**', '**')}
                        className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded"
                      >
                        + Bold
                      </button>
                      <button
                        type="button"
                        onClick={() => applyRichFormat('> ')}
                        className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded"
                      >
                        + Attributed Quote
                      </button>
                      <button
                        type="button"
                        onClick={() => applyRichFormat('- ')}
                        className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded"
                      >
                        + Bullet
                      </button>
                    </div>
                  </div>
                  <textarea
                    rows={8}
                    value={editorBody}
                    onChange={(e) => setEditorBody(e.target.value)}
                    className="w-full px-3 py-2 text-xs font-mono bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded text-slate-900 dark:text-slate-100 leading-relaxed"
                  />
                  {/* Live Article Length Tier Standard Meter */}
                  <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-500">
                    <span>
                      Word Count: <strong className="text-slate-900 dark:text-slate-100">{editorDepth.wordCount}</strong> / Target {editorDepth.tier.rangeLabel} ({editorDepth.tier.label})
                    </span>
                    <span className={editorDepth.meetsMinimumTarget ? 'text-emerald-700 dark:text-emerald-400 font-semibold' : 'text-amber-700 dark:text-amber-400'}>
                      {editorDepth.meetsMinimumTarget
                        ? 'Meets Long-Form Depth Target'
                        : `${editorDepth.progressPct}% of ${editorDepth.tier.minWords}-word minimum`}
                    </span>
                  </div>
                </div>

                {/* Tagging: States, Districts, Constituencies, Parties, Media & SEO */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                  <div>
                    <label className="block text-[10px] font-mono uppercase text-slate-500 mb-1">
                      States Tagged
                    </label>
                    <input
                      type="text"
                      value={editorStatesInput}
                      onChange={(e) => setEditorStatesInput(e.target.value)}
                      className="w-full px-2.5 py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded text-slate-900 dark:text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono uppercase text-slate-500 mb-1">
                      Districts
                    </label>
                    <input
                      type="text"
                      value={editorDistrictsInput}
                      onChange={(e) => setEditorDistrictsInput(e.target.value)}
                      className="w-full px-2.5 py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded text-slate-900 dark:text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono uppercase text-slate-500 mb-1">
                      Constituencies (Codes)
                    </label>
                    <input
                      type="text"
                      value={editorConstituenciesInput}
                      onChange={(e) => setEditorConstituenciesInput(e.target.value)}
                      className="w-full px-2.5 py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded text-slate-900 dark:text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono uppercase text-slate-500 mb-1">
                      Parties / Elections
                    </label>
                    <input
                      type="text"
                      value={editorPartiesInput}
                      onChange={(e) => setEditorPartiesInput(e.target.value)}
                      className="w-full px-2.5 py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded text-slate-900 dark:text-slate-100"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div>
                    <label className="block text-[10px] font-mono uppercase text-slate-500 mb-1">
                      Image Caption
                    </label>
                    <input
                      type="text"
                      value={editorImageCaption}
                      onChange={(e) => setEditorImageCaption(e.target.value)}
                      placeholder="Photo credit & factual caption"
                      className="w-full px-2.5 py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded text-slate-900 dark:text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono uppercase text-slate-500 mb-1">
                      SEO Meta Description
                    </label>
                    <input
                      type="text"
                      value={editorSeoDescription}
                      onChange={(e) => setEditorSeoDescription(e.target.value)}
                      placeholder="Concise search snippet"
                      className="w-full px-2.5 py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded text-slate-900 dark:text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono uppercase text-slate-500 mb-1">
                      Schedule Publication (ISO)
                    </label>
                    <input
                      type="text"
                      value={editorScheduledAt}
                      onChange={(e) => setEditorScheduledAt(e.target.value)}
                      placeholder="e.g. 2026-12-01T09:00:00Z"
                      className="w-full px-2.5 py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded text-slate-900 dark:text-slate-100"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-5 text-xs">
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editorRequiresLegal}
                      onChange={(e) => setEditorRequiresLegal(e.target.checked)}
                    />
                    <span className="text-slate-700 dark:text-slate-300">
                      High-impact legal / election claim (Mandatory Legal Review)
                    </span>
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editorIsPick}
                      onChange={(e) => setEditorIsPick(e.target.checked)}
                    />
                    <span className="text-slate-700 dark:text-slate-300">
                      Feature in Homepage Editorial Picks
                    </span>
                  </label>
                </div>
              </div>
            )}

            {/* Source Verification, 10-Stage Workflow Transitions & Correction Logger */}
            {activeEditingArticle && (
              <div className="pt-5 border-t border-slate-200 dark:border-slate-800 space-y-5">
                {/* 10-Stage Pipeline Tracker */}
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-mono uppercase font-semibold text-slate-700 dark:text-slate-300">
                      10-Stage Editorial Publication Pipeline
                    </span>
                    {activeEditingArticle.aiAssisted && !activeEditingArticle.aiHumanReviewedBy && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-mono text-purple-700 dark:text-purple-300 font-semibold">
                        <Lock className="w-3 h-3" />
                        AI-Assisted Draft Locked Until Human Review
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {EDITORIAL_WORKFLOW_STAGES.map((stage) => {
                      const isCurrent = activeEditingArticle.workflowStage === stage;
                      return (
                        <button
                          key={stage}
                          type="button"
                          disabled={isBusy || isCurrent}
                          onClick={() =>
                            void handleStageTransition(
                              activeEditingArticle.id,
                              stage,
                              activeEditingArticle.aiAssisted && stage === 'EDITORIAL_REVIEW'
                            )
                          }
                          className={`px-2 py-1 text-[10px] font-mono rounded border transition-colors ${
                            isCurrent
                              ? 'bg-blue-700 text-white border-blue-700 font-semibold'
                              : 'bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700 hover:border-slate-900 dark:hover:border-slate-300'
                          }`}
                        >
                          {stage.replace(/_/g, ' ')}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Source Attachment Panel */}
                <div className="p-4 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg space-y-3">
                  <div className="text-xs font-mono uppercase font-semibold text-slate-700 dark:text-slate-300">
                    Attach &amp; Verify Primary Sources ({activeEditingArticle.sources.length})
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                    <input
                      type="text"
                      value={newSourceTitle}
                      onChange={(e) => setNewSourceTitle(e.target.value)}
                      placeholder="Source document title..."
                      className="px-2.5 py-1.5 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded"
                    />
                    <input
                      type="text"
                      value={newSourcePublisher}
                      onChange={(e) => setNewSourcePublisher(e.target.value)}
                      placeholder="Publisher / Authority (e.g. ECI)..."
                      className="px-2.5 py-1.5 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded"
                    />
                    <input
                      type="url"
                      value={newSourceUrl}
                      onChange={(e) => setNewSourceUrl(e.target.value)}
                      placeholder="https://official-source.gov.in/..."
                      className="px-2.5 py-1.5 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded"
                    />
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <label className="inline-flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={newSourceVerified}
                        onChange={(e) => setNewSourceVerified(e.target.checked)}
                      />
                      <span>Mark source verified (requires Fact Checker / Editor role)</span>
                    </label>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => void handleAttachSource()}
                      className="px-3 py-1 bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 rounded font-semibold"
                    >
                      Attach Citation
                    </button>
                  </div>
                </div>

                {/* Correction Logger for Published Articles */}
                {isArticlePubliclyVisible(activeEditingArticle) && (
                  <div className="p-4 bg-amber-50/60 dark:bg-amber-950/20 border border-amber-300 dark:border-amber-800 rounded-lg space-y-2.5 text-xs">
                    <div className="font-mono uppercase font-semibold text-amber-900 dark:text-amber-300">
                      Log Transparent Correction / Material Update
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <select
                        value={corrType}
                        onChange={(e) =>
                          setCorrType(e.target.value as EditorialCorrectionEntry['correctionType'])
                        }
                        className="px-2 py-1.5 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded"
                      >
                        <option value="FACTUAL_CORRECTION">Factual Correction</option>
                        <option value="CLARIFICATION">Clarification</option>
                        <option value="MATERIAL_UPDATE">Material Update</option>
                      </select>
                      <input
                        type="text"
                        value={corrPrev}
                        onChange={(e) => setCorrPrev(e.target.value)}
                        placeholder="Previous text..."
                        className="px-2.5 py-1.5 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded"
                      />
                      <input
                        type="text"
                        value={corrNext}
                        onChange={(e) => setCorrNext(e.target.value)}
                        placeholder="Corrected text..."
                        className="px-2.5 py-1.5 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded"
                      />
                    </div>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        value={corrEvidence}
                        onChange={(e) => setCorrEvidence(e.target.value)}
                        placeholder="Traceable evidence note (document / notification reference)..."
                        className="flex-1 px-2.5 py-1.5 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded"
                      />
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleLogCorrection(activeEditingArticle.id)}
                        className="px-3 py-1.5 bg-amber-800 text-white font-semibold rounded shrink-0"
                      >
                        Publish Visible Correction
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </section>
        </div>
      )}

      {/* TAB 3: MULTI-SOURCE STORY COMPARISON (ACROSS THE MEDIA) */}
      {activeSubTab === 'STORY_COMPARISON' && activeComparison && activeWireAnalysis && (
        <section className="space-y-5" data-testid="multi-source-comparison-panel">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-[11px] font-mono uppercase text-blue-700 dark:text-blue-400 font-semibold">
                  ACROSS THE MEDIA · ARTICLE-LEVEL EVIDENCE AUDIT (NO AUTOMATED PUBLISHER SCORES)
                </div>
                <h2 className="font-serif-editorial text-xl font-bold text-slate-900 dark:text-slate-50 mt-0.5">
                  Multi-Source Story Comparison &amp; Wire-Duplicate Detector
                </h2>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {storyComparisons.map((cmp) => (
                  <button
                    key={cmp.id}
                    type="button"
                    onClick={() => setSelectedComparisonId(cmp.id)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-md border transition-colors ${
                      activeComparison.id === cmp.id
                        ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 border-slate-900'
                        : 'bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700'
                    }`}
                  >
                    {cmp.storyTitle.slice(0, 36)}…
                  </button>
                ))}
              </div>
            </div>

            {/* Synthesis & Wire Duplication Summary Strip */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-xs">
              <div className="lg:col-span-8 space-y-1.5">
                <div className="font-semibold text-slate-900 dark:text-slate-100 text-sm">
                  {activeComparison.storyTitle}
                </div>
                <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                  <strong>EIOS Synthesis Assessment:</strong> {activeComparison.eiosSynthesisAssessment}
                </p>
                <div className="text-[11px] font-mono text-slate-600 dark:text-slate-400">
                  Primary Evidence: {activeComparison.primaryDocumentSummary}
                </div>
              </div>
              <div className="lg:col-span-4 flex flex-col justify-between gap-2 border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-slate-800 pt-3 lg:pt-0 lg:pl-4 font-mono">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Independent Reports:</span>
                  <strong className="text-emerald-700 dark:text-emerald-400">
                    {activeWireAnalysis.independentReportCount}
                  </strong>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Syndicated Wire Copies Flagged:</span>
                  <strong className="text-amber-700 dark:text-amber-400">
                    {activeWireAnalysis.syndicatedDuplicateCount}
                  </strong>
                </div>
                <div className="text-[11px] text-slate-500">
                  Duplicate wire feeds (PTI/ANI/Reuters/AP) are never counted as independent corroboration.
                </div>
              </div>
            </div>

            {/* 11-Field Structured Comparison Table */}
            <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-lg">
              <table className="w-full text-left border-collapse text-xs">
                <thead className="bg-slate-100 dark:bg-slate-800 text-[10px] font-mono uppercase text-slate-600 dark:text-slate-300">
                  <tr>
                    <th className="p-3 border-b border-slate-200 dark:border-slate-700">Publisher &amp; Time</th>
                    <th className="p-3 border-b border-slate-200 dark:border-slate-700">Original Headline</th>
                    <th className="p-3 border-b border-slate-200 dark:border-slate-700">Main Claims &amp; Evidence</th>
                    <th className="p-3 border-b border-slate-200 dark:border-slate-700">Corroboration / Wire Check</th>
                    <th className="p-3 border-b border-slate-200 dark:border-slate-700">Contradictions &amp; Missing Info</th>
                    <th className="p-3 border-b border-slate-200 dark:border-slate-700">Official Response &amp; EIOS Assessment</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {activeComparison.reports.map((row) => {
                    const wireFlag = activeWireAnalysis.reportFlags[row.id];
                    return (
                      <tr
                        key={row.id}
                        className={
                          wireFlag?.isSyndicatedWireDuplicate
                            ? 'bg-amber-50/50 dark:bg-amber-950/20'
                            : 'bg-white dark:bg-slate-900'
                        }
                      >
                        <td className="p-3 align-top min-w-[165px] space-y-1">
                          <div className="font-semibold text-slate-900 dark:text-slate-100">
                            {row.publisherName}
                          </div>
                          <div className="font-mono text-[10px] text-slate-500">
                            {row.publisherScope.replace(/_/g, ' ')} · {row.language}
                          </div>
                          <div className="font-mono text-[10px] text-slate-500 tabular-nums">
                            {row.publicationTime.slice(0, 16).replace('T', ' ')}Z
                          </div>
                          <a
                            href={row.originalUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 font-mono text-[10px] text-blue-700 dark:text-blue-400 underline"
                          >
                            <span>Original Link</span>
                            <ExternalLink className="w-2.5 h-2.5" />
                          </a>
                        </td>
                        <td className="p-3 align-top min-w-[180px] font-medium text-slate-900 dark:text-slate-100">
                          {row.originalHeadline}
                        </td>
                        <td className="p-3 align-top min-w-[220px] space-y-1.5 text-slate-700 dark:text-slate-300">
                          <div>{row.mainClaims}</div>
                          <div className="text-[11px] text-slate-500">
                            <strong>Evidence:</strong> {row.evidenceCited} ({row.namedSourcesCount} named sources)
                          </div>
                        </td>
                        <td className="p-3 align-top min-w-[190px] space-y-1.5">
                          {wireFlag?.isSyndicatedWireDuplicate ? (
                            <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-950 border border-amber-300 dark:border-amber-700 text-amber-900 dark:text-amber-300 font-mono text-[10px] font-semibold">
                              <AlertTriangle className="w-3 h-3" />
                              <span>SYNDICATED WIRE DUPLICATE</span>
                            </div>
                          ) : (
                            <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-300 font-mono text-[10px] font-semibold">
                              <CheckCircle2 className="w-3 h-3" />
                              <span>INDEPENDENT SOURCE</span>
                            </div>
                          )}
                          <div className="text-[11px] text-slate-600 dark:text-slate-400">
                            {wireFlag?.reason}
                          </div>
                        </td>
                        <td className="p-3 align-top min-w-[200px] space-y-1 text-slate-700 dark:text-slate-300">
                          <div>
                            <strong>Differences:</strong> {row.contradictions}
                          </div>
                          <div className="text-slate-500">
                            <strong>Missing:</strong> {row.missingInformation}
                          </div>
                        </td>
                        <td className="p-3 align-top min-w-[210px] space-y-1 text-slate-700 dark:text-slate-300">
                          <div>
                            <strong>Response:</strong> {row.officialResponse}
                          </div>
                          <div className="font-medium text-blue-900 dark:text-blue-300">
                            <strong>EIOS Audit:</strong> {row.eiosArticleEvidenceNote}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {/* TAB 4: STORY INTELLIGENCE & ORIGINAL RESEARCH BRIEF GENERATOR */}
      {activeSubTab === 'STORY_INTELLIGENCE' && (
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
          <div className="space-y-1">
            <div className="text-[11px] font-mono uppercase text-blue-700 dark:text-blue-400 font-semibold">
              EIOS STORY INTELLIGENCE LAB · HUMAN-VERIFIED RESEARCH BRIEFS
            </div>
            <h2 className="font-serif-editorial text-xl font-bold text-slate-900 dark:text-slate-50">
              Generate Structured Editorial Research Briefs from Verified EIOS Records
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-300 max-w-3xl">
              Creates a starting draft outline grounded in statutory EIOS databases. Every generated
              brief is strictly locked in DRAFT stage with AI-assistance disclosure and cannot
              publish until human fact-checking and editorial approval are recorded.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {STORY_BRIEF_PROMPTS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setBriefPromptId(item.id);
                  setBriefFocusTopic(item.defaultTopic);
                }}
                className={`text-left p-4 rounded-lg border transition-colors space-y-1.5 ${
                  briefPromptId === item.id
                    ? 'bg-blue-50/70 dark:bg-blue-950/40 border-blue-600'
                    : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 hover:border-slate-400'
                }`}
              >
                <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                  {item.label}
                </div>
                <p className="text-[11px] text-slate-600 dark:text-slate-400">{item.description}</p>
              </button>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <input
              type="text"
              value={briefFocusTopic}
              onChange={(e) => setBriefFocusTopic(e.target.value)}
              placeholder="Enter state, constituency, election cycle, or policy topic..."
              className="flex-1 px-3 py-2 text-xs font-mono bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded text-slate-900 dark:text-slate-100"
            />
            <button
              type="button"
              disabled={isBusy}
              onClick={() => void handleGenerateStoryBrief()}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 rounded hover:opacity-90 shrink-0"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Generate Research Brief Draft (Human Review Required)</span>
            </button>
          </div>
        </section>
      )}

      {/* TAB 5: PERMANENT MEDIA SOURCE REGISTER */}
      {activeSubTab === 'PUBLISHER_REGISTER' && (
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div>
              <div className="text-[11px] font-mono uppercase text-blue-700 dark:text-blue-400 font-semibold">
                PERMANENT MEDIA SOURCE REGISTER · INDIA NATIONAL, REGIONAL-LANGUAGE &amp; GLOBAL PUBLISHERS
              </div>
              <h2 className="font-serif-editorial text-xl font-bold text-slate-900 dark:text-slate-50">
                Documented Publisher Directory ({filteredPublishers.length} of {mediaPublishers.length})
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                Transparent institutional documentation (ownership, corrections policy, RSS/API, licensing). EIOS strictly prohibits automated universal honesty/bias scores.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2 pointer-events-none" />
                <input
                  type="text"
                  value={pubSearch}
                  onChange={(e) => setPubSearch(e.target.value)}
                  placeholder="Search regional or global publisher..."
                  className="pl-8 pr-3 py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded text-xs"
                />
              </div>
              <select
                value={pubCountryFilter}
                onChange={(e) => setPubCountryFilter(e.target.value)}
                className="px-2.5 py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded text-xs"
              >
                <option value="ALL">India &amp; Global</option>
                <option value="INDIA">India Only</option>
                <option value="INTERNATIONAL">International Only</option>
              </select>
              <select
                value={pubLanguageFilter}
                onChange={(e) => setPubLanguageFilter(e.target.value)}
                className="px-2.5 py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded text-xs"
              >
                <option value="ALL">All Languages</option>
                <option value="English">English</option>
                <option value="Hindi">Hindi</option>
                <option value="Marathi">Marathi</option>
                <option value="Malayalam">Malayalam</option>
                <option value="Tamil">Tamil</option>
                <option value="Bengali">Bengali</option>
                <option value="Telugu">Telugu</option>
                <option value="Kannada">Kannada</option>
                <option value="Gujarati">Gujarati</option>
              </select>
              <select
                value={pubCategoryFilter}
                onChange={(e) => setPubCategoryFilter(e.target.value)}
                className="px-2.5 py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded text-xs"
              >
                <option value="ALL">All Categories</option>
                <option value="NATIONAL_NEWSPAPER">National Newspaper</option>
                <option value="REGIONAL_NEWSPAPER">Regional Newspaper</option>
                <option value="INDEPENDENT_JOURNALISM">Independent Journalism</option>
                <option value="INTERNATIONAL_AGENCY">Wire / International Agency</option>
                <option value="PUBLIC_BROADCASTER">Public Broadcaster</option>
                <option value="OFFICIAL_ELECTION_AUTHORITY">Official Election Authority</option>
                <option value="GOVERNMENT_ANNOUNCEMENT">Govt / Parliamentary</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredPublishers.map((pub) => (
              <div
                key={pub.id}
                className="p-4 border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50/50 dark:bg-slate-950/50 space-y-2 text-xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-bold text-sm text-slate-900 dark:text-slate-100">
                      {pub.publisherName}
                    </div>
                    <div className="font-mono text-[11px] text-slate-500">
                      {pub.country} · {pub.stateOrRegion} · {pub.language}
                    </div>
                  </div>
                  <a
                    href={pub.website}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-mono text-[10px] text-blue-700 dark:text-blue-400 underline shrink-0"
                  >
                    <span>Website</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
                <div className="flex flex-wrap gap-1.5 font-mono text-[10px]">
                  <span className="px-1.5 py-0.5 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xs">
                    {pub.category.replace(/_/g, ' ')}
                  </span>
                  <span className="px-1.5 py-0.5 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 rounded-xs">
                    {pub.operationalStatus.replace(/_/g, ' ')}
                  </span>
                  <span className="px-1.5 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-xs">
                    Article-Level Evidence Only (No Honesty Score)
                  </span>
                </div>
                <div className="space-y-1 text-slate-700 dark:text-slate-300">
                  <div>
                    <strong>Ownership:</strong> {pub.ownershipInfo}
                  </div>
                  <div>
                    <strong>Standards &amp; Corrections:</strong> {pub.editorialStandards} {pub.correctionsPolicy}
                  </div>
                  <div>
                    <strong>RSS / API &amp; Terms:</strong> {pub.rssOrApiAvailability} · {pub.contentAccessTerms}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* TAB 6: PUBLIC EDITORIAL ETHICS POLICY & AUDIT LOG */}
      {activeSubTab === 'ETHICS_AUDIT' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <section className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
            <div className="flex items-center gap-2 text-xs font-mono uppercase text-emerald-700 dark:text-emerald-400 font-semibold">
              <Scale className="w-4 h-4" />
              <span>Public Editorial Independence &amp; Ethics Charter (13 Mandatory Principles)</span>
            </div>
            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              {EIOS_EDITORIAL_ETHICS_CHARTER.map((rule) => (
                <div key={rule.id} className="py-3 space-y-0.5">
                  <div className="text-xs font-bold text-slate-900 dark:text-slate-100">
                    <span className="font-mono text-slate-500 mr-2">{rule.id}</span>
                    {rule.principle}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {rule.standard}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
            <div className="flex items-center gap-2 text-xs font-mono uppercase text-slate-700 dark:text-slate-300 font-semibold">
              <FileCheck2 className="w-4 h-4" />
              <span>Immutable Editorial Audit Log ({editorialAuditLogs.length})</span>
            </div>
            <div className="divide-y divide-slate-200 dark:divide-slate-800 max-h-[600px] overflow-y-auto">
              {editorialAuditLogs.map((log) => (
                <div key={log.id} className="py-2.5 space-y-1 text-xs">
                  <div className="flex items-center justify-between font-mono text-[10px] text-slate-500">
                    <span className="font-semibold text-blue-700 dark:text-blue-400">
                      {log.action}
                    </span>
                    <span className="tabular-nums">{log.timestamp.slice(0, 16).replace('T', ' ')}Z</span>
                  </div>
                  <div className="text-slate-800 dark:text-slate-200">{log.detail}</div>
                  <div className="font-mono text-[10px] text-slate-500">
                    Actor: {log.actorName} ({log.actorRole}) · Target: {log.targetId}
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
              <div className="text-[11px] font-mono uppercase font-semibold text-slate-600 dark:text-slate-400">
                10 Configurable Editorial Roles
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(Object.keys(EDITORIAL_ROLE_PERMISSIONS) as EditorialRole[]).map((role) => (
                  <span
                    key={role}
                    className="px-2 py-0.5 text-[10px] font-mono bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded text-slate-700 dark:text-slate-300"
                  >
                    {role} ({EDITORIAL_ROLE_PERMISSIONS[role].size} perms)
                  </span>
                ))}
              </div>
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
