"""Content models: the single source of truth for everything in content/.

`scripts/export_schemas.py` turns them into JSON Schema, and `pnpm gen:types` turns those into
TypeScript. The website, the API and the checks therefore always agree on the shape of the data.
"""

from datetime import date
from typing import Annotated, Literal, Self

from pydantic import BaseModel, ConfigDict, EmailStr, Field, StringConstraints, model_validator

Text = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1)]
Slug = Annotated[str, StringConstraints(pattern=r"^[a-z0-9]+(-[a-z0-9]+)*$")]
Url = Annotated[str, StringConstraints(pattern=r"^https://\S+$")]
Link = Annotated[str, StringConstraints(pattern=r"^(https://\S+|/\S*)$")]
"""An address on another site, or a path on this one."""

ProjectType = Literal["major", "internship", "client", "personal"]
ProjectStatus = Literal["in_progress", "complete", "foundation"]
ProjectTag = Literal[
    "django", "fastapi", "flask", "payments", "auth", "testing", "frontend", "java", "python"
]
NodeIcon = Literal[
    "user",
    "browser",
    "credit-card",
    "webhook",
    "shield-check",
    "database",
    "star",
    "search",
    "shopping-cart",
    "package",
    "file-text",
    "layers",
    "mail",
    "list",
    "mic",
    "cpu",
    "monitor",
    "server",
]


class ContentModel(BaseModel):
    model_config = ConfigDict(extra="forbid", populate_by_name=True)


class Receipt(ContentModel):
    """Where the proof of a claim lives. `url` is null when the code is private."""

    label: Text
    path: Text
    url: Link | None


class Metric(ContentModel):
    """A number on the site. It cannot exist without its receipt."""

    value: Text
    label: Text
    receipt: Receipt


class Repo(ContentModel):
    url: Url | None
    public: bool
    # True while a public repository is being cleaned up: no link, and no "Private code" label.
    paused: bool = False

    @model_validator(mode="after")
    def private_code_has_no_link(self) -> Self:
        if self.public != (self.url is not None):
            raise ValueError("a public repository needs a url, and a private one must not have it")
        if self.paused and self.public:
            raise ValueError("a paused repository must not be linked")
        return self


class Screenshot(ContentModel):
    src: Annotated[str, StringConstraints(pattern=r"^/work/\S+\.(avif|webp|png)$")]
    alt: Annotated[str, StringConstraints(min_length=15)]
    width: Annotated[int, Field(gt=0)]
    height: Annotated[int, Field(gt=0)]


class ArchitectureNode(ContentModel):
    id: Slug
    label: Text
    icon: NodeIcon


class ArchitectureEdge(ContentModel):
    source: Annotated[Slug, Field(alias="from")]
    target: Annotated[Slug, Field(alias="to")]
    label: Text | None = None


class Architecture(ContentModel):
    explanation: Annotated[list[Text], Field(min_length=1, max_length=3)]
    nodes: Annotated[list[ArchitectureNode], Field(min_length=2)]
    edges: Annotated[list[ArchitectureEdge], Field(min_length=1)]

    @model_validator(mode="after")
    def edges_connect_known_nodes(self) -> Self:
        known = {node.id for node in self.nodes}
        for edge in self.edges:
            if missing := {edge.source, edge.target} - known:
                raise ValueError(f"edge uses unknown node: {', '.join(sorted(missing))}")
        return self


class Project(ContentModel):
    slug: Slug
    title: Text
    outcome: Text
    description: Annotated[str, Field(min_length=50, max_length=155)]
    """Search-engine description."""
    published: bool
    """False keeps a project off the site and out of the API until it is ready."""
    depth: Literal["full", "short"]
    types: Annotated[list[ProjectType], Field(min_length=1)]
    status: ProjectStatus
    featured: bool
    order: Annotated[int, Field(ge=1)]
    year: Annotated[int, Field(ge=2024, le=2100)]
    role: Text
    timeline: Text
    stack: Annotated[list[Text], Field(min_length=1)]
    tags: Annotated[list[ProjectTag], Field(min_length=1)]
    key_facts: Annotated[list[Text], Field(min_length=3, max_length=3)]
    repo: Repo
    live: Url | None
    metrics: list[Metric]
    counted_on: date | None = None
    """The day the numbers were last counted in the code."""
    last_commit: date | None = None
    """The newest commit, for sorting. Empty for private client code."""
    architecture: Architecture | None
    screenshots: list[Screenshot]

    @model_validator(mode="after")
    def full_case_studies_are_complete(self) -> Self:
        if self.repo.public and self.last_commit is None:
            raise ValueError("a public project needs the date of its last commit")
        if self.depth == "full":
            if not 3 <= len(self.metrics) <= 4:
                raise ValueError("a full case study shows 3 or 4 key numbers")
            if self.architecture is None:
                raise ValueError("a full case study needs an architecture diagram")
        return self


class Profile(ContentModel):
    name: Text
    short_name: Text
    monogram: Text
    role: Text
    stack_line: Text
    location: Text
    city: Text
    time_zone: Text
    utc_label: Text
    status: Text
    open_to: list[Text]
    availability: Text
    availability_short: Text
    email: EmailStr
    phone: Text
    github: Url
    linkedin: Url
    site_repo: Url
    resume_pdf: Link
    pitch: Text
    bio: Text
    recruiter_summary: Annotated[str, Field(max_length=300)]


class PublicProfile(ContentModel):
    """What GET /api/profile returns. Phone and email stay out of reach of scrapers."""

    name: Text
    role: Text
    stack_line: Text
    location: Text
    time_zone: Text
    status: Text
    open_to: list[Text]
    availability: Text
    github: Url
    linkedin: Url
    site_repo: Url
    resume_pdf: Link
    pitch: Text
    bio: Text

    @classmethod
    def from_profile(cls, profile: Profile) -> "PublicProfile":
        return cls.model_validate(profile.model_dump(include=set(cls.model_fields)))


class Skill(ContentModel):
    name: Text
    projects: list[Slug] = []
    receipt: Receipt | None = None

    @model_validator(mode="after")
    def every_skill_has_proof(self) -> Self:
        if not self.projects and self.receipt is None:
            raise ValueError(f"'{self.name}' links to no proof")
        return self


class SkillGroup(ContentModel):
    group: Text
    skills: Annotated[list[Skill], Field(min_length=1)]


class Skills(ContentModel):
    logos: list[Slug]
    groups: list[SkillGroup]
    learning_now: Text


class Experience(ContentModel):
    role: Text
    company: Text
    period: Text
    bullets: Annotated[list[Text], Field(min_length=1)]
    projects: list[Slug]


class Education(ContentModel):
    degree: Text
    school: Text
    place: Text
    period: Text


class Certification(ContentModel):
    name: Text
    issuer: Text
    url: Url | None


class FaqItem(ContentModel):
    question: Text
    answer: Text


class Now(ContentModel):
    updated: Text
    items: list[Text]


class CodeExcerpt(ContentModel):
    """A piece of code shown on the site. The code itself is content/code/<id>.txt."""

    id: Slug
    tab: Text
    language: Literal["python", "typescript", "java"]
    project: Slug
    accessible_label: Text
    illustration: bool
    highlight: list[Annotated[int, Field(ge=1)]]
    receipt: Receipt

    @model_validator(mode="after")
    def illustrations_never_link_to_code(self) -> Self:
        if self.illustration and self.receipt.url is not None:
            raise ValueError("a simplified illustration must not claim to be repository code")
        return self


class SectionIntro(ContentModel):
    eyebrow: Text | None = None
    title: Text
    intro: Text | None = None


class Rule(ContentModel):
    title: Text
    copy_text: Annotated[Text, Field(alias="copy")]
    short: Text
    receipts: Annotated[list[Receipt], Field(min_length=1)]


class Hero(ContentModel):
    eyebrow: Text
    headline_first: Text
    headline_second: Text
    highlight: Text
    """The words of the second line that get the yellow highlighter stroke."""
    copy_text: Annotated[Text, Field(alias="copy")]
    excerpts: Annotated[list[Slug], Field(min_length=3, max_length=3)]

    @model_validator(mode="after")
    def highlight_is_in_the_headline(self) -> Self:
        if self.highlight not in self.headline_second:
            raise ValueError("the highlighted words must be part of the headline")
        return self


class RecruiterBrief(ContentModel):
    """The one-screen view. Everything else on it comes from the other content files."""

    title: Text
    stack: Annotated[list[Text], Field(min_length=1)]
    proof: Annotated[list[Text], Field(min_length=1)]
    projects: Annotated[list[Slug], Field(min_length=3, max_length=3)]


class ReactDemo(ContentModel):
    """A React component from one of the projects that visitors can use on the home page."""

    id: Literal["postcode", "consent", "booking"]
    name: Text
    what: Text
    uses: Annotated[list[Text], Field(min_length=1)]
    receipt: Receipt


class Home(ContentModel):
    hero: Hero
    recruiter: RecruiterBrief
    stats: Annotated[list[Metric], Field(min_length=4, max_length=4)]
    selected_work: SectionIntro
    how_i_build: SectionIntro
    rules: Annotated[list[Rule], Field(min_length=4, max_length=4)]
    request_flow: Architecture
    toolbox: SectionIntro
    react: SectionIntro
    react_demos: Annotated[list[ReactDemo], Field(min_length=1)]
    experience: SectionIntro
    github: SectionIntro
    api: SectionIntro
    ask: SectionIntro
    ask_placeholder: Text
    ask_suggestions: list[Text]
    faq: SectionIntro
    closing: Text


class TimelineEntry(ContentModel):
    when: Text
    what: Text


class AboutPage(ContentModel):
    title: Text
    description: Annotated[str, Field(max_length=155)]
    lead: Text
    story: Annotated[list[Text], Field(min_length=1)]
    timeline: list[TimelineEntry]


class SimplePage(ContentModel):
    title: Text
    description: Annotated[str, Field(max_length=155)]
    lead: Text


class UsesItem(ContentModel):
    name: Text
    what: Text


class UsesPage(SimplePage):
    items: list[UsesItem]


class PageMeta(ContentModel):
    """What search engines and link previews show."""

    title: Text
    description: Annotated[str, Field(max_length=155)]


class Pages(ContentModel):
    home: PageMeta
    about: AboutPage
    work: SimplePage
    resume: SimplePage
    now: SimplePage
    notes: SimplePage
    uses: UsesPage
    contact: SimplePage


class Note(ContentModel):
    """A write-up. The text itself is content/notes/<slug>.mdx."""

    slug: Slug
    title: Text
    summary: Annotated[str, Field(min_length=20, max_length=155)]
    draft: bool = True
    published_on: date | None = None

    @model_validator(mode="after")
    def published_notes_have_a_date(self) -> Self:
        if not self.draft and self.published_on is None:
            raise ValueError("a published note needs its date")
        return self


class ExperienceBundle(ContentModel):
    """What GET /api/experience returns."""

    experience: list[Experience]
    education: list[Education]
    certifications: list[Certification]


class ProjectSummary(ContentModel):
    """One row of GET /api/projects."""

    slug: Slug
    title: Text
    outcome: Text
    types: list[ProjectType]
    status: ProjectStatus
    featured: bool
    year: int
    stack: list[Text]
    tags: list[ProjectTag]
    repo: Repo
    live: Url | None

    @classmethod
    def from_project(cls, project: Project) -> "ProjectSummary":
        return cls.model_validate(project.model_dump(include=set(cls.model_fields)))
