import { useEffect, useState } from "react";
import { ArrowDown, ArrowUp, Plus, Save, Trash2 } from "lucide-react";
import { apiRequest } from "../api";
import type {
  AboutContent,
  HeroContent,
  PersonalProfile,
  SocialLink,
  WebsiteSettings,
} from "../types";
import {
  AdminCard,
  Button,
  ConfirmModal,
  Field,
  Input,
  Select,
  StatusBadge,
  TextArea,
  UploadInput,
} from "../components/UI";

type NotifyFn = (type: "success" | "error", message: string) => void;

const ALL_SECTIONS = [
  "hero",
  "about",
  "skills",
  "projects",
  "experience",
  "education",
  "certifications",
  "contact",
];

function ensureCertificationsSection(order: string[]): string[] {
  const next = order.length ? [...order] : [...ALL_SECTIONS];
  if (!next.includes("certifications")) {
    const idx = next.indexOf("education");
    if (idx >= 0) next.splice(idx + 1, 0, "certifications");
    else next.push("certifications");
  }
  return next;
}

export default function ProfileSectionsPanel({ notify }: { notify: NotifyFn }) {
  const [subTab, setSubTab] = useState<"profile" | "hero" | "about" | "social" | "settings">("profile");
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);

  const [profile, setProfile] = useState<PersonalProfile | null>(null);
  const [hero, setHero] = useState<HeroContent | null>(null);
  const [about, setAbout] = useState<AboutContent | null>(null);
  const [socials, setSocials] = useState<SocialLink[]>([]);
  const [settings, setSettings] = useState<WebsiteSettings | null>(null);

  const [paragraphsText, setParagraphsText] = useState("");
  const [interestsText, setInterestsText] = useState("");

  const [newLink, setNewLink] = useState({
    platform: "",
    label: "",
    handle: "",
    url: "",
    icon: "link",
    is_visible: true,
    publish_status: "published" as "draft" | "published",
  });
  const [deleteTarget, setDeleteTarget] = useState<SocialLink | null>(null);
  const [pendingTab, setPendingTab] = useState<typeof subTab | null>(null);

  useEffect(() => {
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (dirty) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty]);

  useEffect(() => {
    void (async () => {
      try {
        const [p, h, a, s, cfg] = await Promise.all([
          apiRequest<PersonalProfile | null>("/api/admin/profile"),
          apiRequest<HeroContent | null>("/api/admin/hero"),
          apiRequest<AboutContent | null>("/api/admin/about"),
          apiRequest<SocialLink[]>("/api/admin/social-links"),
          apiRequest<WebsiteSettings | null>("/api/admin/settings"),
        ]);
        if (p) setProfile(p);
        if (h) setHero(h);
        if (a) {
          setAbout(a);
          setParagraphsText(a.body_paragraphs.join("\n\n"));
          setInterestsText(a.career_interests.join(", "));
        }
        setSocials(s);
        if (cfg) {
          setSettings({
            ...cfg,
            section_order: ensureCertificationsSection(cfg.section_order),
            section_visibility: {
              certifications: true,
              ...cfg.section_visibility,
            },
          });
        }
      } catch (err) {
        notify("error", err instanceof Error ? err.message : "Failed to load profile sections.");
      }
    })();
  }, [notify]);

  const requestTabChange = (next: typeof subTab) => {
    if (next === subTab) return;
    if (dirty) {
      setPendingTab(next);
      return;
    }
    setSubTab(next);
  };

  const saveProfile = async () => {
    if (!profile) return;
    setSaving(true);
    try {
      const updated = await apiRequest<PersonalProfile>("/api/admin/profile", {
        method: "PUT",
        body: JSON.stringify(profile),
      });
      setProfile(updated);
      setDirty(false);
      notify("success", "Personal profile saved.");
    } catch (err) {
      notify("error", err instanceof Error ? err.message : "Save failed.");
    } finally {
      setSaving(false);
    }
  };

  const saveHero = async () => {
    if (!hero) return;
    setSaving(true);
    try {
      const updated = await apiRequest<HeroContent>("/api/admin/hero", {
        method: "PUT",
        body: JSON.stringify(hero),
      });
      setHero(updated);
      setDirty(false);
      notify("success", "Hero section saved.");
    } catch (err) {
      notify("error", err instanceof Error ? err.message : "Save failed.");
    } finally {
      setSaving(false);
    }
  };

  const saveAbout = async () => {
    if (!about) return;
    setSaving(true);
    try {
      const payload: AboutContent = {
        ...about,
        body_paragraphs: paragraphsText
          .split(/\n{2,}/)
          .map((t) => t.trim())
          .filter(Boolean),
        career_interests: interestsText
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
      };
      const updated = await apiRequest<AboutContent>("/api/admin/about", {
        method: "PUT",
        body: JSON.stringify(payload),
      });
      setAbout(updated);
      setDirty(false);
      notify("success", "About section saved.");
    } catch (err) {
      notify("error", err instanceof Error ? err.message : "Save failed.");
    } finally {
      setSaving(false);
    }
  };

  const addSocialLink = async () => {
    if (!newLink.platform.trim() || !newLink.url.trim()) return;
    setSaving(true);
    try {
      const created = await apiRequest<SocialLink>("/api/admin/social-links", {
        method: "POST",
        body: JSON.stringify({
          ...newLink,
          label: newLink.label.trim() || newLink.platform.trim(),
          display_order: socials.length,
        }),
      });
      setSocials((prev) => [...prev, created]);
      setNewLink({
        platform: "",
        label: "",
        handle: "",
        url: "",
        icon: "link",
        is_visible: true,
        publish_status: "published",
      });
      notify("success", "Social link added.");
    } catch (err) {
      notify("error", err instanceof Error ? err.message : "Failed to add link.");
    } finally {
      setSaving(false);
    }
  };

  const moveSocialLink = async (idx: number, dir: -1 | 1) => {
    const next = [...socials];
    const target = idx + dir;
    if (target < 0 || target >= next.length) return;
    [next[idx], next[target]] = [next[target], next[idx]];
    setSocials(next);
    try {
      await apiRequest("/api/admin/social-links/reorder", {
        method: "PUT",
        body: JSON.stringify({ ordered_ids: next.map((s) => s.id) }),
      });
    } catch {
      notify("error", "Reorder failed.");
    }
  };

  const toggleSocialVisibility = async (link: SocialLink) => {
    try {
      const updated = await apiRequest<SocialLink>(`/api/admin/social-links/${link.id}`, {
        method: "PATCH",
        body: JSON.stringify({ is_visible: !link.is_visible }),
      });
      setSocials((prev) => prev.map((s) => (s.id === link.id ? updated : s)));
      notify("success", `Link ${updated.is_visible ? "shown" : "hidden"}.`);
    } catch (err) {
      notify("error", err instanceof Error ? err.message : "Update failed.");
    }
  };

  const confirmDeleteSocial = async () => {
    if (!deleteTarget) return;
    try {
      await apiRequest(`/api/admin/social-links/${deleteTarget.id}`, { method: "DELETE" });
      setSocials((prev) => prev.filter((s) => s.id !== deleteTarget.id));
      notify("success", "Social link deleted.");
    } catch (err) {
      notify("error", err instanceof Error ? err.message : "Delete failed.");
    } finally {
      setDeleteTarget(null);
    }
  };

  const moveSection = (idx: number, dir: -1 | 1) => {
    if (!settings) return;
    const order = [...settings.section_order];
    const target = idx + dir;
    if (target < 0 || target >= order.length) return;
    [order[idx], order[target]] = [order[target], order[idx]];
    setSettings({ ...settings, section_order: order });
    setDirty(true);
  };

  const saveSettings = async () => {
    if (!settings) return;
    setSaving(true);
    try {
      const updated = await apiRequest<WebsiteSettings>("/api/admin/settings", {
        method: "PUT",
        body: JSON.stringify(settings),
      });
      setSettings(updated);
      setDirty(false);
      notify("success", "Website settings saved.");
    } catch (err) {
      notify("error", err instanceof Error ? err.message : "Save failed.");
    } finally {
      setSaving(false);
    }
  };

  const tabs = [
    { id: "profile", label: "Personal Profile" },
    { id: "hero", label: "Hero Section" },
    { id: "about", label: "About Section" },
    { id: "social", label: "Social Links" },
    { id: "settings", label: "Website Settings" },
  ] as const;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#202C3B] sm:text-3xl">
            Profile &amp; Settings
          </h1>
          <p className="mt-1 text-sm text-[#526071]">
            Edit public copy, portraits, social links, SEO metadata, and section visibility.
          </p>
        </div>
        {dirty && <StatusBadge status="draft" />}
      </div>

      <div className="flex flex-wrap gap-2">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => requestTabChange(tab.id)}
            className={`rounded-lg border px-3.5 py-2 text-xs font-medium transition ${
              subTab === tab.id
                ? "border-[#294F78] bg-[#E8EEF5] text-[#294F78]"
                : "border-[#E3E0D7] bg-white text-[#526071] hover:text-[#202C3B]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {subTab === "profile" && profile && (
        <AdminCard className="space-y-5">
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Full Name">
              <Input
                value={profile.full_name}
                onChange={(e) => {
                  setProfile({ ...profile, full_name: e.target.value });
                  setDirty(true);
                }}
              />
            </Field>
            <Field label="Short Name">
              <Input
                value={profile.short_name}
                onChange={(e) => {
                  setProfile({ ...profile, short_name: e.target.value });
                  setDirty(true);
                }}
              />
            </Field>
            <Field label="Professional Title">
              <Input
                value={profile.professional_title}
                onChange={(e) => {
                  setProfile({ ...profile, professional_title: e.target.value });
                  setDirty(true);
                }}
              />
            </Field>
            <Field label="Location">
              <Input
                value={profile.location}
                onChange={(e) => {
                  setProfile({ ...profile, location: e.target.value });
                  setDirty(true);
                }}
              />
            </Field>
            <Field label="Email">
              <Input
                type="email"
                value={profile.email}
                onChange={(e) => {
                  setProfile({ ...profile, email: e.target.value });
                  setDirty(true);
                }}
              />
            </Field>
            <Field label="Phone (optional)">
              <Input
                value={profile.phone ?? ""}
                onChange={(e) => {
                  setProfile({ ...profile, phone: e.target.value || null });
                  setDirty(true);
                }}
                placeholder="Optional"
              />
            </Field>
            <Field label="Availability Status">
              <Input
                value={profile.availability_status}
                onChange={(e) => {
                  setProfile({ ...profile, availability_status: e.target.value });
                  setDirty(true);
                }}
              />
            </Field>
            <Field label="Short Availability Badge">
              <Input
                value={profile.availability_short}
                onChange={(e) => {
                  setProfile({ ...profile, availability_short: e.target.value });
                  setDirty(true);
                }}
              />
            </Field>
          </div>

          <Field label="Short Introduction">
            <TextArea
              rows={3}
              value={profile.introduction}
              onChange={(e) => {
                setProfile({ ...profile, introduction: e.target.value });
                setDirty(true);
              }}
            />
          </Field>

          <div className="grid gap-4 md:grid-cols-2">
            <UploadInput
              label="Profile Photograph"
              value={profile.portrait_url ?? ""}
              onChange={(url) => {
                setProfile({ ...profile, portrait_url: url || null });
                setDirty(true);
              }}
              subdir="images"
            />
            <UploadInput
              label="Fallback Portrait URL"
              value={profile.portrait_fallback_url ?? ""}
              onChange={(url) => {
                setProfile({ ...profile, portrait_fallback_url: url || null });
                setDirty(true);
              }}
              subdir="images"
            />
          </div>

          <div className="flex justify-end border-t border-[#ECEAE3] pt-4">
            <Button onClick={saveProfile} loading={saving}>
              <Save size={14} />
              <span>Save Personal Profile</span>
            </Button>
          </div>
        </AdminCard>
      )}

      {subTab === "hero" && hero && (
        <AdminCard className="space-y-5">
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Hero Heading">
              <Input
                value={hero.heading}
                onChange={(e) => {
                  setHero({ ...hero, heading: e.target.value });
                  setDirty(true);
                }}
              />
            </Field>
            <Field label="Professional Subtitle">
              <Input
                value={hero.subtitle}
                onChange={(e) => {
                  setHero({ ...hero, subtitle: e.target.value });
                  setDirty(true);
                }}
              />
            </Field>
          </div>
          <Field label="Hero Description">
            <TextArea
              rows={3}
              value={hero.description}
              onChange={(e) => {
                setHero({ ...hero, description: e.target.value });
                setDirty(true);
              }}
            />
          </Field>
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Availability Indicator Text">
              <Input
                value={hero.availability_indicator}
                onChange={(e) => {
                  setHero({ ...hero, availability_indicator: e.target.value });
                  setDirty(true);
                }}
              />
            </Field>
            <Field label="Publish Status">
              <Select
                value={hero.publish_status}
                onChange={(e) => {
                  setHero({ ...hero, publish_status: e.target.value as "draft" | "published" });
                  setDirty(true);
                }}
              >
                <option value="published">Published</option>
                <option value="draft">Draft</option>
              </Select>
            </Field>
          </div>
          <label className="flex items-center gap-2 text-sm text-[#202C3B]">
            <input
              type="checkbox"
              checked={hero.show_availability}
              onChange={(e) => {
                setHero({ ...hero, show_availability: e.target.checked });
                setDirty(true);
              }}
              className="rounded border-[#D4D0C5] accent-[#294F78]"
            />
            <span>Show availability badge in hero</span>
          </label>
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Primary CTA Label">
              <Input
                value={hero.primary_cta_label}
                onChange={(e) => {
                  setHero({ ...hero, primary_cta_label: e.target.value });
                  setDirty(true);
                }}
              />
            </Field>
            <Field label="Primary CTA Link">
              <Input
                value={hero.primary_cta_href}
                onChange={(e) => {
                  setHero({ ...hero, primary_cta_href: e.target.value });
                  setDirty(true);
                }}
              />
            </Field>
            <Field label="Resume CTA Label">
              <Input
                value={hero.secondary_cta_label}
                onChange={(e) => {
                  setHero({ ...hero, secondary_cta_label: e.target.value });
                  setDirty(true);
                }}
              />
            </Field>
            <Field label="Resume CTA Link">
              <Input
                value={hero.secondary_cta_href}
                onChange={(e) => {
                  setHero({ ...hero, secondary_cta_href: e.target.value });
                  setDirty(true);
                }}
              />
            </Field>
            <Field label="Secondary Button Label">
              <Input
                value={hero.tertiary_cta_label}
                onChange={(e) => {
                  setHero({ ...hero, tertiary_cta_label: e.target.value });
                  setDirty(true);
                }}
              />
            </Field>
            <Field label="Secondary Button Link">
              <Input
                value={hero.tertiary_cta_href}
                onChange={(e) => {
                  setHero({ ...hero, tertiary_cta_href: e.target.value });
                  setDirty(true);
                }}
              />
            </Field>
          </div>
          <div className="flex justify-end border-t border-[#ECEAE3] pt-4">
            <Button onClick={saveHero} loading={saving}>
              <Save size={14} />
              <span>Save Hero Section</span>
            </Button>
          </div>
        </AdminCard>
      )}

      {subTab === "about" && about && (
        <AdminCard className="space-y-5">
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Eyebrow">
              <Input
                value={about.eyebrow}
                onChange={(e) => {
                  setAbout({ ...about, eyebrow: e.target.value });
                  setDirty(true);
                }}
              />
            </Field>
            <Field label="Publish Status">
              <Select
                value={about.publish_status}
                onChange={(e) => {
                  setAbout({ ...about, publish_status: e.target.value as "draft" | "published" });
                  setDirty(true);
                }}
              >
                <option value="published">Published</option>
                <option value="draft">Draft</option>
              </Select>
            </Field>
            <Field label="Section Title">
              <Input
                value={about.section_title}
                onChange={(e) => {
                  setAbout({ ...about, section_title: e.target.value });
                  setDirty(true);
                }}
              />
            </Field>
            <Field label="Section Subtitle">
              <Input
                value={about.section_description}
                onChange={(e) => {
                  setAbout({ ...about, section_description: e.target.value });
                  setDirty(true);
                }}
              />
            </Field>
            <Field label="Degree Badge Label">
              <Input
                value={about.degree_badge_label}
                onChange={(e) => {
                  setAbout({ ...about, degree_badge_label: e.target.value });
                  setDirty(true);
                }}
              />
            </Field>
            <Field label="Experience Badge Label">
              <Input
                value={about.internship_badge_label}
                onChange={(e) => {
                  setAbout({ ...about, internship_badge_label: e.target.value });
                  setDirty(true);
                }}
              />
            </Field>
          </div>
          <Field label="About Lead Sentence">
            <TextArea
              rows={2}
              value={about.lead_text}
              onChange={(e) => {
                setAbout({ ...about, lead_text: e.target.value });
                setDirty(true);
              }}
            />
          </Field>
          <Field label="About Paragraphs" hint="Separate paragraphs with a blank line">
            <TextArea
              rows={7}
              value={paragraphsText}
              onChange={(e) => {
                setParagraphsText(e.target.value);
                setDirty(true);
              }}
            />
          </Field>
          <Field label="Career Interests" hint="Comma-separated">
            <Input
              value={interestsText}
              onChange={(e) => {
                setInterestsText(e.target.value);
                setDirty(true);
              }}
            />
          </Field>
          <div className="flex justify-end border-t border-[#ECEAE3] pt-4">
            <Button onClick={saveAbout} loading={saving}>
              <Save size={14} />
              <span>Save About Section</span>
            </Button>
          </div>
        </AdminCard>
      )}

      {subTab === "social" && (
        <div className="space-y-5">
          <AdminCard className="space-y-4">
            <h2 className="font-display text-base font-bold text-[#202C3B]">Add Social Link</h2>
            <div className="grid gap-3 md:grid-cols-4">
              <Field label="Platform">
                <Input
                  placeholder="LinkedIn"
                  value={newLink.platform}
                  onChange={(e) => setNewLink({ ...newLink, platform: e.target.value })}
                />
              </Field>
              <Field label="Label">
                <Input
                  placeholder="Connect on LinkedIn"
                  value={newLink.label}
                  onChange={(e) => setNewLink({ ...newLink, label: e.target.value })}
                />
              </Field>
              <Field label="URL">
                <Input
                  placeholder="https://linkedin.com/in/..."
                  value={newLink.url}
                  onChange={(e) => setNewLink({ ...newLink, url: e.target.value })}
                />
              </Field>
              <Field label="Icon">
                <Select
                  value={newLink.icon}
                  onChange={(e) => setNewLink({ ...newLink, icon: e.target.value })}
                >
                  <option value="github">GitHub</option>
                  <option value="linkedin">LinkedIn</option>
                  <option value="mail">Email</option>
                  <option value="twitter">Twitter / X</option>
                  <option value="link">Website / Link</option>
                </Select>
              </Field>
            </div>
            <div className="flex justify-end">
              <Button onClick={addSocialLink} loading={saving}>
                <Plus size={14} />
                <span>Add Link</span>
              </Button>
            </div>
          </AdminCard>

          <AdminCard>
            <h2 className="font-display text-base font-bold text-[#202C3B]">Configured Links</h2>
            <div className="mt-4 space-y-2.5">
              {socials.map((link, idx) => (
                <div
                  key={link.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E3E0D7] bg-[#F8F7F3] px-4 py-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-[#202C3B]">{link.platform}</span>
                      <StatusBadge status={link.is_visible ? "published" : "hidden"} />
                    </div>
                    <p className="truncate text-xs text-[#526071]">{link.url}</p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Button
                      variant="ghost"
                      onClick={() => void moveSocialLink(idx, -1)}
                      disabled={idx === 0}
                      aria-label={`Move ${link.platform} up`}
                    >
                      <ArrowUp size={13} />
                    </Button>
                    <Button
                      variant="ghost"
                      onClick={() => void moveSocialLink(idx, 1)}
                      disabled={idx === socials.length - 1}
                      aria-label={`Move ${link.platform} down`}
                    >
                      <ArrowDown size={13} />
                    </Button>
                    <Button variant="secondary" onClick={() => void toggleSocialVisibility(link)}>
                      {link.is_visible ? "Hide" : "Show"}
                    </Button>
                    <Button variant="danger" onClick={() => setDeleteTarget(link)}>
                      <Trash2 size={13} />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </AdminCard>
        </div>
      )}

      {subTab === "settings" && settings && (
        <AdminCard className="space-y-5">
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Website Title">
              <Input
                value={settings.site_title}
                onChange={(e) => {
                  setSettings({ ...settings, site_title: e.target.value });
                  setDirty(true);
                }}
              />
            </Field>
            <Field label="Footer Text">
              <Input
                value={settings.footer_text}
                onChange={(e) => {
                  setSettings({ ...settings, footer_text: e.target.value });
                  setDirty(true);
                }}
              />
            </Field>
          </div>
          <Field label="SEO Description">
            <TextArea
              rows={3}
              value={settings.seo_description}
              onChange={(e) => {
                setSettings({ ...settings, seo_description: e.target.value });
                setDirty(true);
              }}
            />
          </Field>
          <div className="grid gap-4 md:grid-cols-2">
            <UploadInput
              label="Favicon"
              value={settings.favicon_url ?? ""}
              onChange={(url) => {
                setSettings({ ...settings, favicon_url: url || null });
                setDirty(true);
              }}
              subdir="images"
            />
            <UploadInput
              label="Social Sharing (OG) Image"
              value={settings.og_image_url ?? ""}
              onChange={(url) => {
                setSettings({ ...settings, og_image_url: url || null });
                setDirty(true);
              }}
              subdir="images"
            />
          </div>

          <label className="flex items-center gap-2 text-sm text-[#202C3B]">
            <input
              type="checkbox"
              checked={settings.internship_availability_enabled}
              onChange={(e) => {
                setSettings({ ...settings, internship_availability_enabled: e.target.checked });
                setDirty(true);
              }}
              className="accent-[#294F78]"
            />
            <span>Internship availability enabled globally</span>
          </label>

          <div>
            <p className="mb-2 text-xs font-medium text-[#202C3B]">
              Section Visibility &amp; Ordering
            </p>
            <div className="space-y-2">
              {settings.section_order.map((sec, idx) => (
                <div
                  key={sec}
                  className="flex items-center justify-between rounded-xl border border-[#E3E0D7] bg-[#F8F7F3] px-4 py-2.5"
                >
                  <label className="flex items-center gap-3 text-sm capitalize text-[#202C3B]">
                    <input
                      type="checkbox"
                      checked={settings.section_visibility[sec] !== false}
                      onChange={(e) => {
                        setSettings({
                          ...settings,
                          section_visibility: {
                            ...settings.section_visibility,
                            [sec]: e.target.checked,
                          },
                        });
                        setDirty(true);
                      }}
                      className="accent-[#294F78]"
                    />
                    <span>{sec}</span>
                  </label>
                  <div className="flex gap-1">
                    <Button
                      variant="ghost"
                      onClick={() => moveSection(idx, -1)}
                      disabled={idx === 0}
                      aria-label={`Move ${sec} up`}
                    >
                      <ArrowUp size={13} />
                    </Button>
                    <Button
                      variant="ghost"
                      onClick={() => moveSection(idx, 1)}
                      disabled={idx === settings.section_order.length - 1}
                      aria-label={`Move ${sec} down`}
                    >
                      <ArrowDown size={13} />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end border-t border-[#ECEAE3] pt-4">
            <Button onClick={saveSettings} loading={saving}>
              <Save size={14} />
              <span>Save Website Settings</span>
            </Button>
          </div>
        </AdminCard>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete social link?"
        message={`Remove ${deleteTarget?.platform ?? "this link"} from your portfolio?`}
        onConfirm={() => void confirmDeleteSocial()}
        onCancel={() => setDeleteTarget(null)}
      />

      <ConfirmModal
        open={Boolean(pendingTab)}
        title="Discard unsaved changes?"
        message="You have unsaved edits in this tab. Switching now will discard them."
        confirmLabel="Discard Changes"
        onConfirm={() => {
          setDirty(false);
          if (pendingTab) setSubTab(pendingTab);
          setPendingTab(null);
        }}
        onCancel={() => setPendingTab(null)}
      />
    </div>
  );
}
